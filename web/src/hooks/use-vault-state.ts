"use client";

import { useBalance, useReadContracts } from "wagmi";
import type { Address } from "viem";
import { cooldownVaultAbi } from "@/lib/contracts";

export function useVaultState(address?: Address) {
  const enabled = Boolean(address);
  const base = address
    ? { address, abi: cooldownVaultAbi }
    : undefined;

  const reads = useReadContracts({
    contracts: base
      ? [
          { ...base, functionName: "owner" },
          { ...base, functionName: "safeAddress" },
          { ...base, functionName: "guardian" },
          { ...base, functionName: "dailyLimit" },
          { ...base, functionName: "spentToday" },
          { ...base, functionName: "cooldownDuration" },
          { ...base, functionName: "frozen" },
          { ...base, functionName: "remainingDailyAllowance" },
          { ...base, functionName: "changeCount" },
        ]
      : [],
    query: {
      enabled,
      refetchInterval: 8_000,
    },
  });

  const balance = useBalance({
    address,
    query: { enabled, refetchInterval: 8_000 },
  });

  const results = reads.data ?? [];
  const dailyLimit = results[3]?.result as bigint | undefined;
  const storedSpentToday = results[4]?.result as bigint | undefined;
  const remainingAllowance = results[7]?.result as bigint | undefined;

  // `remainingDailyAllowance` applies the contract's UTC-day reset in a view call,
  // while `spentToday` is only reset when the next withdrawal synchronizes storage.
  // Derive both UI values from the same effective day to avoid showing stale spend.
  const spentToday = dailyLimit !== undefined && remainingAllowance !== undefined
    ? dailyLimit > remainingAllowance ? dailyLimit - remainingAllowance : 0n
    : storedSpentToday;

  return {
    owner: results[0]?.result as Address | undefined,
    safeAddress: results[1]?.result as Address | undefined,
    guardian: results[2]?.result as Address | undefined,
    dailyLimit,
    spentToday,
    cooldownDuration: results[5]?.result as bigint | undefined,
    frozen: results[6]?.result as boolean | undefined,
    remainingAllowance,
    changeCount: results[8]?.result as bigint | undefined,
    balance: balance.data?.value,
    isLoading: reads.isLoading || balance.isLoading,
    isError: reads.isError || balance.isError,
    error: reads.error ?? balance.error,
    async refetch() {
      await Promise.all([reads.refetch(), balance.refetch()]);
    },
  };
}
