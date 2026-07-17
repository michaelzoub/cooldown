import { describe, expect, it } from "vitest";
import { chainEventKey, missingCanonicalEvents } from "@/lib/chain-event-keys";

describe("reorg reconciliation", () => {
  it("marks only events missing from the canonical RPC range", () => {
    const kept = { transactionHash: "0xABC", logIndex: 1, eventType: "Deposited" };
    const reorged = { transactionHash: "0xDEF", logIndex: 2, eventType: "WithdrawalExecuted" };
    expect(missingCanonicalEvents([kept, reorged], [chainEventKey(kept)])).toEqual([reorged]);
  });
});
