"use client";

import { useQuery } from "@tanstack/react-query";
import type { Address } from "viem";

interface StoredEvent {
  transaction_hash: `0x${string}`;
  log_index: number;
  block_number?: string;
  status: string;
  confirmation_count: number;
  confirmation_state: "pending" | "confirmed" | "final";
  raw_event: { eventName?: string; args?: Record<string, unknown> };
}

interface ActivityHistoryError extends Error {
  code?: string;
}

const bigintFields = new Set(["amount", "balance", "spentToday", "remainingAllowance", "newLimit", "previousLimit", "previousDuration", "newDuration", "executeAfter", "uintValue"]);

function deserializeArgs(args?: Record<string, unknown>) {
  return Object.fromEntries(Object.entries(args ?? {}).map(([key, value]) => [
    key,
    bigintFields.has(key) && typeof value === "string" && /^\d+$/.test(value) ? BigInt(value) : value,
  ]));
}

export function useVaultActivity(address?: Address) {
  return useQuery({
    queryKey: ["vault-activity", address],
    enabled: Boolean(address),
    refetchInterval: 10_000,
    queryFn: async () => {
      if (!address) return [];
      const response = await fetch(`/api/transactions?vault=${address}`, { cache: "no-store" });
      if (!response.ok) {
        const body = await response.json().catch(() => ({})) as { error?: string; code?: string };
        const error: ActivityHistoryError = new Error(body.error ?? "Transaction history is unavailable");
        error.code = body.code;
        throw error;
      }
      const body = await response.json() as { events: StoredEvent[] };
      return body.events.map((event) => ({
        eventName: event.raw_event.eventName,
        args: deserializeArgs(event.raw_event.args),
        transactionHash: event.transaction_hash,
        logIndex: event.log_index,
        blockNumber: event.block_number ? BigInt(event.block_number) : null,
        status: event.status,
        confirmationCount: event.confirmation_count,
        confirmationState: event.confirmation_state,
      }));
    },
  });
}
