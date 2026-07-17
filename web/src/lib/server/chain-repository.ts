import "server-only";

import type { Address, Hash } from "viem";
import { getDatabase } from "@/lib/server/db";
import { missingCanonicalEvents } from "@/lib/chain-event-keys";

export interface ChainEventRecord {
  chainId: number;
  contractAddress: Address;
  transactionHash: Hash;
  logIndex: number;
  eventType: string;
  blockNumber?: bigint;
  blockHash?: Hash;
  status: "pending" | "success" | "failed" | "replaced" | "reorged";
  sender?: Address;
  recipient?: Address;
  valueWei?: bigint;
  token: string;
  vaultAddress?: Address;
  blockTimestamp?: Date;
  confirmationCount: number;
  confirmationState: "pending" | "confirmed" | "final";
  canonical: boolean;
  rawEvent: unknown;
  nonce?: bigint;
  replacementHash?: Hash;
}

export async function upsertVault(input: { chainId: number; factoryAddress: Address; owner: Address; vault: Address; blockNumber?: bigint }) {
  const sql = getDatabase();
  await sql`
    INSERT INTO cooldown_vaults (chain_id, factory_address, owner_address, vault_address, discovered_block)
    VALUES (${input.chainId}, ${input.factoryAddress.toLowerCase()}, ${input.owner.toLowerCase()}, ${input.vault.toLowerCase()}, ${input.blockNumber?.toString() ?? null})
    ON CONFLICT (chain_id, factory_address, owner_address) DO UPDATE SET
      vault_address = EXCLUDED.vault_address,
      discovered_block = COALESCE(EXCLUDED.discovered_block, cooldown_vaults.discovered_block),
      last_verified_at = now()
  `;
}

export async function upsertChainEvent(event: ChainEventRecord) {
  const sql = getDatabase();
  await sql.begin(async (tx) => {
    await tx`
      INSERT INTO cooldown_transactions (
        chain_id, transaction_hash, block_number, block_hash, status, sender, recipient,
        nonce, replacement_hash, confirmation_count, confirmation_state
      ) VALUES (
        ${event.chainId}, ${event.transactionHash.toLowerCase()}, ${event.blockNumber?.toString() ?? null},
        ${event.blockHash?.toLowerCase() ?? null}, ${event.status}, ${event.sender?.toLowerCase() ?? null},
        ${event.recipient?.toLowerCase() ?? null}, ${event.nonce?.toString() ?? null},
        ${event.replacementHash?.toLowerCase() ?? null}, ${event.confirmationCount}, ${event.confirmationState}
      )
      ON CONFLICT (chain_id, transaction_hash) DO UPDATE SET
        block_number = EXCLUDED.block_number,
        block_hash = EXCLUDED.block_hash,
        status = EXCLUDED.status,
        sender = COALESCE(EXCLUDED.sender, cooldown_transactions.sender),
        recipient = COALESCE(EXCLUDED.recipient, cooldown_transactions.recipient),
        nonce = COALESCE(EXCLUDED.nonce, cooldown_transactions.nonce),
        replacement_hash = COALESCE(EXCLUDED.replacement_hash, cooldown_transactions.replacement_hash),
        confirmation_count = EXCLUDED.confirmation_count,
        confirmation_state = EXCLUDED.confirmation_state,
        updated_at = now()
    `;
    await tx`
      INSERT INTO cooldown_chain_events (
        chain_id, contract_address, transaction_hash, log_index, event_type, block_number,
        block_hash, status, sender, recipient, value_wei, token, vault_address,
        block_timestamp, confirmation_count, confirmation_state, canonical, raw_event
      ) VALUES (
        ${event.chainId}, ${event.contractAddress.toLowerCase()}, ${event.transactionHash.toLowerCase()},
        ${event.logIndex}, ${event.eventType}, ${event.blockNumber?.toString() ?? null},
        ${event.blockHash?.toLowerCase() ?? null}, ${event.status}, ${event.sender?.toLowerCase() ?? null},
        ${event.recipient?.toLowerCase() ?? null}, ${event.valueWei?.toString() ?? null}, ${event.token},
        ${event.vaultAddress?.toLowerCase() ?? null}, ${event.blockTimestamp?.toISOString() ?? null},
        ${event.confirmationCount}, ${event.confirmationState}, ${event.canonical},
        ${sql.json(event.rawEvent as never)}
      )
      ON CONFLICT (chain_id, transaction_hash, log_index, event_type) DO UPDATE SET
        block_number = EXCLUDED.block_number,
        block_hash = EXCLUDED.block_hash,
        status = EXCLUDED.status,
        sender = COALESCE(EXCLUDED.sender, cooldown_chain_events.sender),
        recipient = COALESCE(EXCLUDED.recipient, cooldown_chain_events.recipient),
        value_wei = COALESCE(EXCLUDED.value_wei, cooldown_chain_events.value_wei),
        vault_address = COALESCE(EXCLUDED.vault_address, cooldown_chain_events.vault_address),
        block_timestamp = COALESCE(EXCLUDED.block_timestamp, cooldown_chain_events.block_timestamp),
        confirmation_count = EXCLUDED.confirmation_count,
        confirmation_state = EXCLUDED.confirmation_state,
        canonical = EXCLUDED.canonical,
        raw_event = EXCLUDED.raw_event,
        updated_at = now()
    `;
  });
}

export async function listVaultAddresses(chainId: number, factoryAddress: Address) {
  const sql = getDatabase();
  const rows = await sql<{ vault_address: Address }[]>`
    SELECT vault_address FROM cooldown_vaults
    WHERE chain_id = ${chainId} AND factory_address = ${factoryAddress.toLowerCase()}
  `;
  return rows.map((row) => row.vault_address);
}

export async function listVaultEvents(chainId: number, vaultAddress: Address, limit = 100) {
  const sql = getDatabase();
  return sql`
    SELECT chain_id, contract_address, transaction_hash, log_index, event_type, block_number,
      block_hash, status, sender, recipient, value_wei, token, vault_address,
      block_timestamp, confirmation_count, confirmation_state, canonical, raw_event
    FROM cooldown_chain_events
    WHERE chain_id = ${chainId} AND vault_address = ${vaultAddress.toLowerCase()} AND canonical = true
    ORDER BY block_number DESC NULLS LAST, log_index DESC
    LIMIT ${Math.min(Math.max(limit, 1), 250)}
  `;
}

export async function getSyncCursor(chainId: number, factoryAddress: Address) {
  const sql = getDatabase();
  const rows = await sql<{ last_scanned_block: string }[]>`
    SELECT last_scanned_block FROM cooldown_chain_sync_state
    WHERE chain_id = ${chainId} AND factory_address = ${factoryAddress.toLowerCase()}
  `;
  return rows[0] ? BigInt(rows[0].last_scanned_block) : undefined;
}

export async function setSyncCursor(chainId: number, factoryAddress: Address, blockNumber: bigint, blockHash: Hash) {
  const sql = getDatabase();
  await sql`
    INSERT INTO cooldown_chain_sync_state (chain_id, factory_address, last_scanned_block, last_scanned_hash)
    VALUES (${chainId}, ${factoryAddress.toLowerCase()}, ${blockNumber.toString()}, ${blockHash.toLowerCase()})
    ON CONFLICT (chain_id, factory_address) DO UPDATE SET
      last_scanned_block = EXCLUDED.last_scanned_block,
      last_scanned_hash = EXCLUDED.last_scanned_hash,
      updated_at = now()
  `;
}

export async function markMissingEventsReorged(chainId: number, fromBlock: bigint, toBlock: bigint, canonicalKeys: string[]) {
  const sql = getDatabase();
  const rows = await sql<{ transaction_hash: string; log_index: number; event_type: string }[]>`
    SELECT transaction_hash, log_index, event_type FROM cooldown_chain_events
    WHERE chain_id = ${chainId} AND block_number BETWEEN ${fromBlock.toString()} AND ${toBlock.toString()} AND canonical = true AND log_index >= 0
  `;
  const missing = missingCanonicalEvents(
    rows.map((row) => ({ ...row, transactionHash: row.transaction_hash, logIndex: row.log_index })),
    canonicalKeys,
  );
  for (const row of missing) {
    await sql`
      UPDATE cooldown_chain_events SET canonical = false, status = 'reorged', confirmation_state = 'pending', updated_at = now()
      WHERE chain_id = ${chainId} AND transaction_hash = ${row.transaction_hash} AND log_index = ${row.log_index} AND event_type = ${row.event_type}
    `;
  }
}
