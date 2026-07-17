"use client";

import { useRef, useState } from "react";
import type { Address, Hash } from "viem";
import { useAccount, usePublicClient, useWriteContract } from "wagmi";
import { monad } from "wagmi/chains";
import { toast } from "sonner";
import { cooldownVaultAbi, monadExplorerUrl, transactionConfirmations } from "@/lib/contracts";
import { friendlyError } from "@/lib/utils";

export type VaultWriteFunction =
  | "deposit"
  | "withdraw"
  | "emergencyExitToSafeAddress"
  | "lowerDailyLimit"
  | "increaseCooldown"
  | "removeApprovedDestination"
  | "freeze"
  | "addGuardian"
  | "cancelPendingChange"
  | "requestDailyLimitIncrease"
  | "requestCooldownReduction"
  | "requestApprovedDestination"
  | "requestSafeAddressChange"
  | "requestUnfreeze"
  | "requestGuardianChange"
  | "executePendingChange";

interface RunAction {
  functionName: VaultWriteFunction;
  args?: readonly unknown[];
  value?: bigint;
  pending: string;
  success: string;
  diagnostics?: Record<string, unknown>;
}

export function useVaultAction(vaultAddress: Address, onConfirmed?: () => void | Promise<void>) {
  const { address: account, chainId } = useAccount();
  const publicClient = usePublicClient();
  const { writeContractAsync } = useWriteContract();
  const [isPending, setIsPending] = useState(false);
  const [hash, setHash] = useState<Hash>();
  const [errorMessage, setErrorMessage] = useState<string>();
  const [trackingWarning, setTrackingWarning] = useState<string>();
  const [phase, setPhase] = useState<"idle" | "awaiting-wallet" | "processing" | "success" | "error">("idle");
  const inFlight = useRef(false);

  async function run(action: RunAction) {
    if (inFlight.current) return;
    if (!account || !publicClient) {
      toast.error("Connect your wallet on Monad mainnet first.");
      setPhase("error");
      return;
    }
    if (chainId !== monad.id) {
      toast.error("Switch your wallet to Monad mainnet first.");
      setPhase("error");
      return;
    }

    inFlight.current = true;
    setIsPending(true);
    setErrorMessage(undefined);
    setTrackingWarning(undefined);
    setPhase("awaiting-wallet");
    try {
      const request = {
        address: vaultAddress,
        abi: cooldownVaultAbi,
        functionName: action.functionName,
        args: action.args ?? [],
        account,
        value: action.value,
      };

      console.info("vault_action_preflight", {
        contractAddress: vaultAddress,
        connectedChainId: chainId,
        caller: account,
        functionName: action.functionName,
        args: action.args ?? [],
        ...action.diagnostics,
      });
      await publicClient.simulateContract(request as any);
      const estimate = await publicClient.estimateContractGas(request as any);
      const gas = estimate + estimate / 10n;
      const txHash = await writeContractAsync({ ...request, gas } as any);
      setHash(txHash);
      setPhase("processing");

      const toastId = toast.loading(action.pending, {
        description: "Your active rules remain unchanged until this transaction is confirmed.",
      });
      const receipt = await publicClient.waitForTransactionReceipt({
        hash: txHash,
        confirmations: transactionConfirmations,
        onReplaced: (replacement) => {
          const message = replacement.reason === "cancelled"
            ? "This transaction was cancelled in your wallet. No vault rule changed."
            : "Your wallet replaced this transaction. Confirming the replacement onchain…";
          toast.message(message);
          setHash(replacement.transaction.hash);
        },
      });
      if (receipt.status !== "success") throw new Error("Transaction receipt reported a reverted withdrawal.");
      const trackingResponse = await fetch("/api/transactions/receipt", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ transactionHash: txHash }),
      }).catch(() => undefined);
      if (!trackingResponse?.ok) {
        setTrackingWarning("The transaction is confirmed onchain, but local history sync is still pending. The reconciliation job will retry it.");
      }
      toast.success(action.success, {
        id: toastId,
        action: {
          label: "View",
          onClick: () => window.open(`${monadExplorerUrl}/tx/${txHash}`, "_blank"),
        },
      });
      await onConfirmed?.();
      setPhase("success");
      return txHash;
    } catch (error) {
      setPhase("error");
      const message = friendlyError(error);
      setErrorMessage(message);
      console.error("vault_action_failed", {
        contractAddress: vaultAddress,
        connectedChainId: chainId,
        caller: account,
        functionName: action.functionName,
        args: action.args ?? [],
        ...action.diagnostics,
        error,
      });
      toast.error(message);
    } finally {
      inFlight.current = false;
      setIsPending(false);
    }
  }

  return {
    run,
    isPending,
    hash,
    phase,
    errorMessage,
    trackingWarning,
    reset: () => {
      setPhase("idle");
      setHash(undefined);
      setErrorMessage(undefined);
      setTrackingWarning(undefined);
    },
  };
}
