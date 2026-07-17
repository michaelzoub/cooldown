"use client";

import type { Address, Hex } from "viem";
import { useReadContract, useReadContracts } from "wagmi";
import { cooldownVaultAbi } from "@/lib/contracts";

export interface PendingChange {
  id: Hex;
  changeType: number;
  status: number;
  key: Hex;
  requestedAt: bigint;
  executeAfter: bigint;
  requestCooldown: bigint;
  uintValue: bigint;
  addressValue: Address;
  timeRemaining: bigint;
  effectiveExecuteAfter: bigint;
}

export function usePendingChanges(address?: Address) {
  const count = useReadContract({
    address,
    abi: cooldownVaultAbi,
    functionName: "changeCount",
    query: { enabled: Boolean(address), refetchInterval: 8_000 },
  });

  const total = Number(count.data ?? 0n);
  const start = Math.max(0, total - 50);
  const idReads = useReadContracts({
    contracts: address
      ? Array.from({ length: total - start }, (_, offset) => ({
          address,
          abi: cooldownVaultAbi,
          functionName: "changeIds" as const,
          args: [BigInt(start + offset)] as const,
        }))
      : [],
    query: { enabled: Boolean(address && total), refetchInterval: 8_000 },
  });

  const ids = (idReads.data ?? [])
    .map((item) => item.result as Hex | undefined)
    .filter((item): item is Hex => Boolean(item));

  const detailReads = useReadContracts({
    contracts: address
      ? ids.flatMap((id) => [
          { address, abi: cooldownVaultAbi, functionName: "pendingChanges" as const, args: [id] as const },
          { address, abi: cooldownVaultAbi, functionName: "timeUntilExecutable" as const, args: [id] as const },
          { address, abi: cooldownVaultAbi, functionName: "effectiveExecuteAfter" as const, args: [id] as const },
        ])
      : [],
    query: { enabled: Boolean(address && ids.length), refetchInterval: 4_000 },
  });

  const changes: PendingChange[] = ids.flatMap((id, index) => {
    const tuple = detailReads.data?.[index * 3]?.result as
      | readonly [number, number, Hex, bigint, bigint, bigint, bigint, Address]
      | undefined;
    if (!tuple) return [];
    return [
      {
        id,
        changeType: Number(tuple[0]),
        status: Number(tuple[1]),
        key: tuple[2],
        requestedAt: tuple[3],
        executeAfter: tuple[4],
        requestCooldown: tuple[5],
        uintValue: tuple[6],
        addressValue: tuple[7],
        timeRemaining: (detailReads.data?.[index * 3 + 1]?.result as bigint | undefined) ?? 0n,
        effectiveExecuteAfter: (detailReads.data?.[index * 3 + 2]?.result as bigint | undefined) ?? tuple[4],
      },
    ];
  });

  return {
    changes,
    pending: changes.filter((change) => change.status === 1),
    isLoading: count.isLoading || idReads.isLoading || detailReads.isLoading,
    isError: count.isError || idReads.isError || detailReads.isError,
    async refetch() {
      await Promise.all([count.refetch(), idReads.refetch(), detailReads.refetch()]);
    },
  };
}

