"use client";

import { useState } from "react";
import type { Address } from "viem";
import { useQueryClient } from "@tanstack/react-query";
import { useWatchContractEvent } from "wagmi";
import { cooldownVaultAbi } from "@/lib/contracts";

export function useRealtimeRefresh(address?: Address) {
  const queryClient = useQueryClient();
  const [lastEventAt, setLastEventAt] = useState<number>();

  useWatchContractEvent({
    address,
    abi: cooldownVaultAbi,
    enabled: Boolean(address),
    pollingInterval: 2_000,
    onLogs() {
      setLastEventAt(Date.now());
      void queryClient.invalidateQueries({ queryKey: ["vault-activity", address] });
      void queryClient.invalidateQueries({ queryKey: ["readContracts"] });
    },
  });

  return { status: address ? "live" : "syncing", lastEventAt } as const;
}

