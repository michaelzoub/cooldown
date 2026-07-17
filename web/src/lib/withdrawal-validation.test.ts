import { describe, expect, it } from "vitest";
import { parseEther } from "viem";
import { validateWithdrawalAmount } from "@/lib/withdrawal-validation";

describe("withdrawal validation", () => {
  it("rejects zero and malformed amounts", () => {
    expect(validateWithdrawalAmount("0", 1n, 1n, BigInt)).toBe("Enter an amount above 0.");
    expect(validateWithdrawalAmount("MON", 1n, 1n, BigInt)).toBe("Enter a valid MON amount.");
  });

  it("checks actual vault balance before daily allowance", () => {
    expect(validateWithdrawalAmount("0.2", parseEther("0.1"), parseEther("0.5"), parseEther))
      .toBe("This withdrawal exceeds the vault’s current onchain balance.");
  });

  it("rejects an allowance breach and accepts a valid amount", () => {
    expect(validateWithdrawalAmount("0.6", parseEther("1"), parseEther("0.5"), parseEther))
      .toBe("This transfer exceeds today’s remaining allowance.");
    expect(validateWithdrawalAmount("0.1", parseEther("1"), parseEther("0.5"), parseEther)).toBeUndefined();
  });
});
