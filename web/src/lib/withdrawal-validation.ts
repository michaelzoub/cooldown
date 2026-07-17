export function validateWithdrawalAmount(amount: string, balance?: bigint, remainingAllowance?: bigint, parse: (value: string) => bigint = BigInt) {
  if (!amount) return undefined;
  try {
    const value = parse(amount);
    if (value <= 0n) return "Enter an amount above 0.";
    if (balance !== undefined && value > balance) return "This withdrawal exceeds the vault’s current onchain balance.";
    if (remainingAllowance !== undefined && value > remainingAllowance) return "This transfer exceeds today’s remaining allowance.";
    return undefined;
  } catch {
    return "Enter a valid MON amount.";
  }
}
