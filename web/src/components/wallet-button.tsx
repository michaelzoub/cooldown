"use client";

import Link from "next/link";
import { useAccount, useConnect, useDisconnect, useReadContract, useSwitchChain } from "wagmi";
import { monad } from "wagmi/chains";
import { LogOut, WalletCards } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cooldownFactoryAbi, factoryAddress } from "@/lib/contracts";
import { shortAddress } from "@/lib/utils";

const zeroAddress = "0x0000000000000000000000000000000000000000";

export function WalletButton({ compact = false }: { compact?: boolean }) {
  const { address, isConnected, chainId } = useAccount();
  const { connectors, connect, isPending } = useConnect();
  const { disconnect } = useDisconnect();
  const { switchChain, isPending: isSwitching } = useSwitchChain();
  const { data: vault } = useReadContract({
    address: factoryAddress,
    abi: cooldownFactoryAbi,
    functionName: "vaultOf",
    args: address ? [address] : undefined,
    query: { enabled: Boolean(factoryAddress && address) },
  });

  if (!isConnected) {
    return (
      <Button
        size={compact ? "sm" : "default"}
        onClick={() => connectors[0] && connect({ connector: connectors[0] })}
        disabled={!connectors[0] || isPending}
      >
        <WalletCards className="size-4" />
        {isPending ? "Opening wallet…" : "Connect wallet"}
      </Button>
    );
  }

  if (chainId !== monad.id) {
    return (
      <Button
        size={compact ? "sm" : "default"}
        variant="secondary"
        onClick={() => switchChain({ chainId: monad.id })}
        disabled={isSwitching}
      >
        {isSwitching ? "Switching…" : "Switch to Monad mainnet"}
      </Button>
    );
  }

  return (
    <div className="flex max-w-full min-w-0 flex-wrap items-center gap-2">
      {vault && vault !== zeroAddress ? (
        <Button asChild size={compact ? "sm" : "default"} variant="secondary">
          <Link href={`/vault/${vault}`}>Open vault</Link>
        </Button>
      ) : null}
      <Button
        size={compact ? "sm" : "default"}
        variant="ghost"
        onClick={() => disconnect()}
        aria-label={`Disconnect ${address}`}
      >
        {!compact ? <span className="hidden sm:inline">{shortAddress(address)}</span> : null}
        <LogOut className="size-4" />
      </Button>
    </div>
  );
}
