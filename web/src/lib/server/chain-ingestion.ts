import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import {
  decodeEventLog,
  getAddress,
  isAddress,
  isHash,
  type Address,
  type Hash,
  type Hex,
  type Log,
  type PublicClient,
} from "viem";
import { z } from "zod";
import { cooldownFactoryAbi, cooldownVaultAbi } from "@/lib/contracts";
import { getMonadClient, getServerConfig, MONAD_MAINNET_CHAIN_ID, type ServerConfig } from "@/lib/server/config";
import { upsertChainEvent, upsertVault, type ChainEventRecord } from "@/lib/server/chain-repository";

const transactionState = z.enum(["pending", "success", "failed", "replaced"]);
const webhookEventSchema = z.object({
  type: z.literal("monad.transaction"),
  event: z.object({
    chainId: z.literal(MONAD_MAINNET_CHAIN_ID),
    transactionHash: z.string().refine(isHash, "Invalid transaction hash"),
    logIndex: z.number().int().min(-1),
    eventType: z.string().min(1).max(80),
    status: transactionState,
    replacementHash: z.string().refine(isHash, "Invalid replacement hash").optional(),
    sender: z.string().refine(isAddress, "Invalid sender").optional(),
    nonce: z.string().regex(/^\d+$/).optional(),
  }).superRefine((event, ctx) => {
    if (event.status === "replaced" && (!event.replacementHash || !event.sender || event.nonce === undefined)) {
      ctx.addIssue({ code: "custom", message: "Replaced transactions require replacementHash, sender, and nonce" });
    }
    if ((event.status === "failed" || event.status === "pending" || event.status === "replaced") && event.logIndex !== -1) {
      ctx.addIssue({ code: "custom", message: "Transaction state events must use logIndex -1" });
    }
  }),
});

export type WebhookPayload = z.infer<typeof webhookEventSchema>;

function jsonSafe(value: unknown): unknown {
  return JSON.parse(JSON.stringify(value, (_, item) => typeof item === "bigint" ? item.toString() : item));
}

export function verifyWebhookSignature(rawBody: string, signature: string | null, secret: string) {
  if (!signature?.startsWith("sha256=")) return false;
  const supplied = Buffer.from(signature.slice(7), "hex");
  const expected = createHmac("sha256", secret).update(rawBody).digest();
  return supplied.length === expected.length && timingSafeEqual(supplied, expected);
}

export function parseWebhookPayload(rawBody: string) {
  let json: unknown;
  try {
    json = JSON.parse(rawBody);
  } catch {
    throw new Error("Malformed webhook JSON");
  }
  return webhookEventSchema.parse(json);
}

function decodeLog(log: Pick<Log, "data" | "topics">) {
  return decodeEventLog({
    abi: [...cooldownFactoryAbi, ...cooldownVaultAbi],
    data: log.data,
    topics: log.topics as [] | [Hex, ...Hex[]],
    strict: true,
  });
}

function eventFields(eventName: string, args: Record<string, unknown>, contractAddress: Address) {
  let recipient: Address | undefined;
  let valueWei: bigint | undefined;
  let vaultAddress: Address | undefined = contractAddress;
  if (eventName === "VaultCreated") {
    recipient = args.owner as Address;
    vaultAddress = args.vault as Address;
  } else if (eventName === "Deposited") {
    recipient = contractAddress;
    valueWei = args.amount as bigint;
  } else if (eventName === "WithdrawalExecuted") {
    recipient = args.destination as Address;
    valueWei = args.amount as bigint;
  } else if (eventName === "EmergencyExit") {
    recipient = args.safeAddress as Address;
    valueWei = args.amount as bigint;
  }
  return { recipient, valueWei, vaultAddress };
}

export async function ingestCanonicalLog(
  log: Log<bigint, number, false>,
  client: PublicClient,
  config: ServerConfig,
) {
  if (log.blockNumber === null || log.blockHash === null || log.transactionHash === null || log.logIndex === null) {
    throw new Error("Cannot ingest an unmined log");
  }
  const decoded = decodeLog(log);
  const args = decoded.args as Record<string, unknown>;
  const [transaction, receipt, block, latestBlock] = await Promise.all([
    client.getTransaction({ hash: log.transactionHash }),
    client.getTransactionReceipt({ hash: log.transactionHash }),
    client.getBlock({ blockHash: log.blockHash }),
    client.getBlockNumber(),
  ]);
  const confirmations = Math.max(0, Number(latestBlock - log.blockNumber + 1n));
  const confirmationState = confirmations >= config.confirmationThreshold ? "final" : "confirmed";
  const fields = eventFields(decoded.eventName, args, getAddress(log.address));
  const record: ChainEventRecord = {
    chainId: MONAD_MAINNET_CHAIN_ID,
    contractAddress: getAddress(log.address),
    transactionHash: log.transactionHash,
    logIndex: log.logIndex,
    eventType: decoded.eventName,
    blockNumber: log.blockNumber,
    blockHash: log.blockHash,
    status: receipt.status === "success" ? "success" : "failed",
    sender: transaction.from,
    recipient: fields.recipient ?? transaction.to ?? undefined,
    valueWei: fields.valueWei,
    token: "native:MON",
    vaultAddress: fields.vaultAddress,
    blockTimestamp: new Date(Number(block.timestamp) * 1000),
    confirmationCount: confirmations,
    confirmationState,
    canonical: true,
    rawEvent: jsonSafe({ eventName: decoded.eventName, args, topics: log.topics, data: log.data }),
    nonce: BigInt(transaction.nonce),
  };
  await upsertChainEvent(record);
  if (decoded.eventName === "VaultCreated") {
    await upsertVault({
      chainId: MONAD_MAINNET_CHAIN_ID,
      factoryAddress: config.factoryAddress,
      owner: getAddress(args.owner as string),
      vault: getAddress(args.vault as string),
      blockNumber: log.blockNumber,
    });
  }
  console.info("chain_event_ingested", {
    chainId: record.chainId,
    transactionHash: record.transactionHash,
    logIndex: record.logIndex,
    eventType: record.eventType,
    confirmationState: record.confirmationState,
  });
  return record;
}

export async function ingestWebhook(payload: WebhookPayload, client = getMonadClient(), config = getServerConfig()) {
  const event = payload.event;
  const hash = event.transactionHash as Hash;
  if (event.status === "replaced") {
    const replacement = await client.getTransaction({ hash: event.replacementHash as Hash });
    if (replacement.from.toLowerCase() !== event.sender?.toLowerCase() || replacement.nonce.toString() !== event.nonce) {
      throw new Error("Replacement transaction does not match sender and nonce");
    }
    const record: ChainEventRecord = {
      chainId: MONAD_MAINNET_CHAIN_ID,
      contractAddress: config.factoryAddress,
      transactionHash: hash,
      logIndex: -1,
      eventType: event.eventType,
      status: "replaced",
      sender: getAddress(event.sender!),
      replacementHash: event.replacementHash as Hash,
      nonce: BigInt(event.nonce!),
      token: "native:MON",
      confirmationCount: 0,
      confirmationState: "pending",
      canonical: false,
      rawEvent: jsonSafe(event),
    };
    await upsertChainEvent(record);
    return record;
  }

  const receipt = await client.getTransactionReceipt({ hash }).catch(() => undefined);
  if (!receipt) {
    if (event.status !== "pending") throw new Error("RPC has no receipt for the claimed transaction state");
    const transaction = await client.getTransaction({ hash });
    const record: ChainEventRecord = {
      chainId: MONAD_MAINNET_CHAIN_ID,
      contractAddress: getAddress(transaction.to ?? config.factoryAddress),
      transactionHash: hash,
      logIndex: -1,
      eventType: event.eventType,
      status: "pending",
      sender: transaction.from,
      recipient: transaction.to ?? undefined,
      nonce: BigInt(transaction.nonce),
      token: "native:MON",
      confirmationCount: 0,
      confirmationState: "pending",
      canonical: true,
      rawEvent: jsonSafe(event),
    };
    await upsertChainEvent(record);
    return record;
  }

  if (receipt.status === "reverted") {
    if (event.status !== "failed") throw new Error("Webhook status conflicts with the onchain receipt");
    const [transaction, block, latestBlock] = await Promise.all([
      client.getTransaction({ hash }),
      client.getBlock({ blockHash: receipt.blockHash }),
      client.getBlockNumber(),
    ]);
    const confirmations = Math.max(0, Number(latestBlock - receipt.blockNumber + 1n));
    const record: ChainEventRecord = {
      chainId: MONAD_MAINNET_CHAIN_ID,
      contractAddress: getAddress(transaction.to ?? config.factoryAddress),
      transactionHash: hash,
      logIndex: -1,
      eventType: event.eventType,
      blockNumber: receipt.blockNumber,
      blockHash: receipt.blockHash,
      status: "failed",
      sender: transaction.from,
      recipient: transaction.to ?? undefined,
      nonce: BigInt(transaction.nonce),
      token: "native:MON",
      blockTimestamp: new Date(Number(block.timestamp) * 1000),
      confirmationCount: confirmations,
      confirmationState: confirmations >= config.confirmationThreshold ? "final" : "confirmed",
      canonical: true,
      rawEvent: jsonSafe(event),
    };
    await upsertChainEvent(record);
    return record;
  }

  const log = receipt.logs.find((candidate) => candidate.logIndex === event.logIndex);
  if (!log) throw new Error("Webhook log index is not present in the transaction receipt");
  const decoded = decodeLog(log);
  if (decoded.eventName !== event.eventType) throw new Error("Webhook event type does not match the receipt log");
  return ingestCanonicalLog(log, client, config);
}
