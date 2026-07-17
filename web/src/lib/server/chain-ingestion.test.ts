import { createHmac } from "node:crypto";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { encodeAbiParameters, encodeEventTopics, parseAbiItem, type Address, type Hash } from "viem";

vi.mock("server-only", () => ({}));

const { upsertChainEvent, upsertVault } = vi.hoisted(() => ({
  upsertChainEvent: vi.fn(),
  upsertVault: vi.fn(),
}));
vi.mock("@/lib/server/chain-repository", () => ({ upsertChainEvent, upsertVault }));

import { ingestCanonicalLog, ingestWebhook, parseWebhookPayload, verifyWebhookSignature } from "@/lib/server/chain-ingestion";

const hash = `0x${"1".repeat(64)}` as Hash;
const blockHash = `0x${"2".repeat(64)}` as Hash;
const vault = "0x1111111111111111111111111111111111111111" as Address;
const sender = "0x2222222222222222222222222222222222222222" as Address;
const recipient = "0x3333333333333333333333333333333333333333" as Address;
const config = {
  rpcUrl: "https://rpc.monad.xyz",
  factoryAddress: "0x4444444444444444444444444444444444444444" as Address,
  factoryDeploymentBlock: 1n,
  confirmationThreshold: 5,
  logBlockRange: 100n,
  webhookSigningSecret: "secret",
  reconciliationSecret: "reconcile",
};

function fakeClient(receiptStatus: "success" | "reverted" = "success") {
  return {
    getTransaction: vi.fn().mockResolvedValue({ from: sender, to: vault, nonce: 7 }),
    getTransactionReceipt: vi.fn().mockResolvedValue({ status: receiptStatus, blockNumber: 100n, blockHash, logs: [] }),
    getBlock: vi.fn().mockResolvedValue({ timestamp: 1_700_000_000n }),
    getBlockNumber: vi.fn().mockResolvedValue(106n),
  };
}

describe("webhook authentication and validation", () => {
  it("accepts only the exact HMAC signature", () => {
    const body = JSON.stringify({ type: "monad.transaction" });
    const signature = `sha256=${createHmac("sha256", "secret").update(body).digest("hex")}`;
    expect(verifyWebhookSignature(body, signature, "secret")).toBe(true);
    expect(verifyWebhookSignature(`${body} `, signature, "secret")).toBe(false);
    expect(verifyWebhookSignature(body, null, "secret")).toBe(false);
  });

  it("rejects malformed, wrong-chain, and unsupported replacement payloads", () => {
    expect(() => parseWebhookPayload("{")) .toThrow("Malformed webhook JSON");
    expect(() => parseWebhookPayload(JSON.stringify({ type: "monad.transaction", event: { chainId: 10143 } }))).toThrow();
    expect(() => parseWebhookPayload(JSON.stringify({ type: "monad.transaction", event: { chainId: 143, transactionHash: hash, logIndex: -1, eventType: "TransactionReplaced", status: "replaced" } }))).toThrow();
  });
});

describe("RPC-backed ingestion", () => {
  beforeEach(() => {
    upsertChainEvent.mockReset();
    upsertVault.mockReset();
  });

  it("stores failed transactions with final confirmation state", async () => {
    const client = fakeClient("reverted");
    await ingestWebhook({ type: "monad.transaction", event: { chainId: 143, transactionHash: hash, logIndex: -1, eventType: "TransactionFailed", status: "failed" } }, client as never, config);
    expect(upsertChainEvent).toHaveBeenCalledWith(expect.objectContaining({ status: "failed", confirmationState: "final", confirmationCount: 7, logIndex: -1 }));
  });

  it("turns a missed withdrawal log into a complete canonical record and keeps retries idempotent", async () => {
    const topics = encodeEventTopics({ abi: [parseAbiItem("event WithdrawalExecuted(address indexed destination,uint256 amount,uint256 spentToday,uint256 remainingAllowance)")], eventName: "WithdrawalExecuted", args: { destination: recipient } });
    const data = encodeAbiParameters(
      [{ type: "uint256" }, { type: "uint256" }, { type: "uint256" }],
      [10n, 10n, 90n],
    );
    const log = { address: vault, blockHash, blockNumber: 100n, data, logIndex: 3, removed: false, topics, transactionHash: hash, transactionIndex: 0 };
    const client = fakeClient("success");
    await ingestCanonicalLog(log as never, client as never, config);
    await ingestCanonicalLog(log as never, client as never, config);
    expect(upsertChainEvent).toHaveBeenCalledTimes(2);
    const first = upsertChainEvent.mock.calls[0][0];
    const retry = upsertChainEvent.mock.calls[1][0];
    expect([first.chainId, first.transactionHash, first.logIndex, first.eventType]).toEqual([retry.chainId, retry.transactionHash, retry.logIndex, retry.eventType]);
    expect(first).toEqual(expect.objectContaining({ recipient, valueWei: 10n, vaultAddress: vault, confirmationState: "final", canonical: true }));
  });
});
