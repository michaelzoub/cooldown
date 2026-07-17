"use client";

import { useEffect, useMemo, useState } from "react";
import { formatEther, isAddress, parseEther, type Address } from "viem";
import { ExternalLink, ArrowLeft, ArrowUpRight, Check, LoaderCircle, ShieldAlert, Wallet } from "lucide-react";
import { useAccount, usePublicClient, useReadContract } from "wagmi";
import { monad } from "wagmi/chains";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { cooldownVaultAbi, monadExplorerUrl } from "@/lib/contracts";
import { useVaultAction } from "@/hooks/use-vault-action";
import { formatMon, friendlyError, shortAddress } from "@/lib/utils";
import { validateWithdrawalAmount } from "@/lib/withdrawal-validation";

type WithdrawalStep = "destination" | "amount" | "review" | "complete";

interface WithdrawalFormProps {
  address: Address;
  owner?: Address;
  balance?: bigint;
  remainingAllowance?: bigint;
  frozen?: boolean;
  onConfirmed: () => void | Promise<void>;
}

export function WithdrawalForm({ address, owner, balance, remainingAllowance, frozen, onConfirmed }: WithdrawalFormProps) {
  const account = useAccount();
  const publicClient = usePublicClient();
  const [destination, setDestination] = useState("");
  const [amount, setAmount] = useState("");
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<WithdrawalStep>("destination");
  const [estimatedFee, setEstimatedFee] = useState<bigint>();
  const [preflightError, setPreflightError] = useState<string>();
  const action = useVaultAction(address, async () => {
    await onConfirmed();
    setStep("complete");
  });
  const parsedDestination = isAddress(destination) ? destination : undefined;
  const approved = useReadContract({
    address,
    abi: cooldownVaultAbi,
    functionName: "approvedDestination",
    args: parsedDestination ? [parsedDestination] : undefined,
    query: { enabled: Boolean(parsedDestination) },
  });
  const parsedAmount = useMemo(() => {
    try {
      return amount ? parseEther(amount) : 0n;
    } catch {
      return 0n;
    }
  }, [amount]);
  const amountError = useMemo(() => {
    return validateWithdrawalAmount(amount, balance, remainingAllowance, parseEther);
  }, [amount, balance, remainingAllowance]);
  const isOwner = Boolean(account.address && owner && account.address.toLowerCase() === owner.toLowerCase());
  const wrongNetwork = account.isConnected && account.chainId !== monad.id;
  const blockedReason = frozen
    ? "This vault is frozen, so normal withdrawals are disabled."
    : !account.isConnected
      ? "Connect the owner wallet before withdrawing."
      : wrongNetwork
        ? "Switch to Monad mainnet before withdrawing."
        : owner && !isOwner
          ? `Connect the vault owner ${shortAddress(owner)} to withdraw.`
          : parsedDestination && approved.data === false
            ? "This destination is not currently approved."
            : undefined;

  useEffect(() => {
    if (step !== "review" || !publicClient || !account.address || !parsedDestination || parsedAmount <= 0n || blockedReason || amountError) {
      return;
    }
    let cancelled = false;
    const request = {
      address,
      abi: cooldownVaultAbi,
      functionName: "withdraw" as const,
      args: [parsedDestination, parsedAmount] as const,
      account: account.address,
    };
    Promise.all([
      publicClient.simulateContract(request),
      publicClient.estimateContractGas(request),
      publicClient.getGasPrice(),
    ]).then(([, gas, gasPrice]) => {
      if (cancelled) return;
      setEstimatedFee((gas + gas / 10n) * gasPrice);
      setPreflightError(undefined);
    }).catch((error) => {
      if (cancelled) return;
      setEstimatedFee(undefined);
      setPreflightError(friendlyError(error));
      console.error("withdrawal_preflight_failed", {
        contractAddress: address,
        connectedChainId: account.chainId,
        caller: account.address,
        vaultAddress: address,
        recipient: parsedDestination,
        requestedAmount: parsedAmount.toString(),
        vaultBalance: balance?.toString(),
        callerIsOwner: isOwner,
        destinationApproved: approved.data,
        frozen,
        error,
      });
    });
    return () => { cancelled = true; };
  }, [account.address, account.chainId, address, amountError, approved.data, balance, blockedReason, frozen, isOwner, parsedAmount, parsedDestination, publicClient, step]);

  function useConnectedWallet() {
    if (account.address) setDestination(account.address);
  }

  function reviewWithdrawal() {
    setEstimatedFee(undefined);
    setPreflightError(undefined);
    setStep("review");
  }

  function resetFlow(nextOpen: boolean) {
    setOpen(nextOpen);
    if (nextOpen && account.address) setDestination(account.address);
    if (!nextOpen) {
      setDestination("");
      setAmount("");
      setStep("destination");
      setEstimatedFee(undefined);
      setPreflightError(undefined);
      action.reset();
    }
  }

  return (
    <Dialog open={open} onOpenChange={resetFlow}>
      <DialogTrigger asChild><Button size="lg" variant="secondary"><ArrowUpRight className="size-4" /> Withdraw</Button></DialogTrigger>
      <DialogContent className="max-w-xl overscroll-contain">
        {step !== "complete" ? <p className="mb-3 text-xs font-semibold tabular-nums text-lilac-dark">{step === "destination" ? "1" : step === "amount" ? "2" : "3"} of 3</p> : null}
        <DialogHeader>
          <DialogTitle className="font-display text-balance text-3xl font-medium">{step === "complete" ? "Withdrawal confirmed." : step === "review" ? "Review your withdrawal" : step === "amount" ? "How much do you need?" : "Where should funds go?"}</DialogTitle>
          <DialogDescription className="text-pretty">{step === "complete" ? "The receipt and final onchain state were confirmed before this result was shown." : step === "review" ? "The contract call is simulated before your wallet is asked to submit it." : step === "amount" ? `The vault holds ${formatMon(balance)} MON and ${formatMon(remainingAllowance)} MON remains in today’s allowance.` : "Protected withdrawals can only go to an active approved destination."}</DialogDescription>
        </DialogHeader>

        {step === "destination" ? <div>
          <div className="flex items-center justify-between gap-3">
            <label htmlFor="withdraw-destination" className="text-sm font-semibold">Recipient</label>
            <Button type="button" size="sm" variant="ghost" disabled={!account.address} onClick={useConnectedWallet}><Wallet className="size-4" /> Use connected wallet</Button>
          </div>
          <Input id="withdraw-destination" className="mt-2 font-mono text-sm" value={destination} onChange={(event) => setDestination(event.target.value.trim())} placeholder="0x…" autoComplete="off" />
          {destination && !parsedDestination ? <p className="mt-2 text-sm text-rose-strong">Enter a valid recipient address.</p> : null}
          {parsedDestination && approved.isLoading ? <p className="mt-2 text-sm text-muted">Checking destination approval…</p> : null}
          {parsedDestination && approved.data === true ? <p className="mt-2 flex items-center gap-1.5 text-sm text-sage-strong"><Check className="size-4" /> Active approved destination</p> : null}
          {parsedDestination && approved.data === false ? <div className="mt-3 flex gap-2 rounded-[var(--radius-control)] bg-sand-soft p-3 text-sm leading-5 text-sand-strong"><ShieldAlert className="mt-0.5 size-4 shrink-0" /> This address is not approved yet. Add it under Rules before withdrawing.</div> : null}
          {blockedReason && approved.data !== false ? <div className="mt-3 flex gap-2 rounded-[var(--radius-control)] bg-sand-soft p-3 text-sm leading-5 text-sand-strong"><ShieldAlert className="mt-0.5 size-4 shrink-0" /> {blockedReason}</div> : null}
          <Button className="mt-6 w-full" disabled={!parsedDestination || approved.data !== true || Boolean(blockedReason)} onClick={() => setStep("amount")}>Continue</Button>
        </div> : null}

        {step === "amount" ? <div>
          <div className="flex items-center justify-between gap-4 text-sm"><label htmlFor="withdraw-amount" className="font-semibold">Amount</label><span className="tabular-nums text-muted">Available: {formatMon(balance)} MON</span></div>
          <div className="relative mt-2"><Input id="withdraw-amount" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0.00" inputMode="decimal" className="pr-16 tabular-nums" /><span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted">MON</span></div>
          {amountError ? <p className="mt-2 text-sm text-rose-strong">{amountError}</p> : null}
          <div className="mt-6 flex gap-3"><Button variant="ghost" onClick={() => setStep("destination")}><ArrowLeft className="size-4" /> Back</Button><Button className="flex-1" disabled={!amount || Boolean(amountError || blockedReason)} onClick={reviewWithdrawal}>Review withdrawal</Button></div>
        </div> : null}

        {step === "review" ? <div>
          <dl className="divide-y divide-line rounded-[var(--radius-card)] bg-[var(--surface-subtle)] px-5">
            <div className="py-4 text-sm"><dt className="text-muted">Recipient</dt><dd className="mt-1 break-all font-mono text-xs font-semibold">{parsedDestination}</dd></div>
            <div className="flex justify-between gap-4 py-4 text-sm"><dt className="text-muted">Amount</dt><dd className="font-semibold tabular-nums">{formatMon(parsedAmount)} MON</dd></div>
            <div className="flex justify-between gap-4 py-4 text-sm"><dt className="text-muted">Vault balance after</dt><dd className="font-semibold tabular-nums">{formatMon((balance ?? 0n) - parsedAmount)} MON</dd></div>
            <div className="flex justify-between gap-4 py-4 text-sm"><dt className="text-muted">Estimated maximum fee</dt><dd className="font-semibold tabular-nums">{estimatedFee === undefined ? "Simulating…" : `${Number(formatEther(estimatedFee)).toLocaleString("en-US", { maximumSignificantDigits: 5 })} MON`}</dd></div>
          </dl>
          {preflightError || action.errorMessage ? <div className="mt-4 flex gap-2 rounded-[var(--radius-control)] bg-rose-soft p-3 text-sm text-rose-strong" role="alert"><ShieldAlert className="mt-0.5 size-4 shrink-0" /> {preflightError ?? action.errorMessage}</div> : null}
          {action.isPending ? <p className="mt-4 flex items-center justify-center gap-2 text-sm text-muted" aria-live="polite"><LoaderCircle className="size-4 animate-spin" />{action.phase === "awaiting-wallet" ? "Confirm this withdrawal in your wallet" : "Waiting for five-block confirmation…"}</p> : null}
          <div className="mt-6 flex gap-3"><Button variant="ghost" disabled={action.isPending} onClick={() => setStep("amount")}><ArrowLeft className="size-4" /> Back</Button><Button className="flex-1" disabled={action.isPending || Boolean(preflightError) || estimatedFee === undefined} onClick={() => action.run({ functionName: "withdraw", args: [parsedDestination!, parsedAmount], pending: "Submitting protected withdrawal…", success: "Withdrawal confirmed.", diagnostics: { vaultAddress: address, recipient: parsedDestination, requestedAmount: parsedAmount.toString(), vaultBalance: balance?.toString(), callerIsOwner: isOwner, destinationApproved: approved.data, frozen } })}>Confirm withdrawal</Button></div>
        </div> : null}

        {step === "complete" ? <div className="py-3 text-center"><span className="mx-auto grid size-12 place-items-center rounded-full bg-sage-soft text-sage-strong"><Check className="size-5" /></span><p className="mt-4 text-sm text-muted">{formatMon(parsedAmount)} MON was sent to {shortAddress(parsedDestination)}.</p>{action.trackingWarning ? <p className="mt-3 rounded-[var(--radius-control)] bg-sand-soft p-3 text-left text-sm text-sand-strong">{action.trackingWarning}</p> : null}{action.hash ? <a className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-lilac-dark underline underline-offset-4" href={`${monadExplorerUrl}/tx/${action.hash}`} target="_blank" rel="noreferrer">View confirmed transaction <ExternalLink className="size-4" /></a> : null}<Button className="mt-6 w-full" onClick={() => resetFlow(false)}>Done</Button></div> : null}
      </DialogContent>
    </Dialog>
  );
}
