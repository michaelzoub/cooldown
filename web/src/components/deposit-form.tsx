"use client";

import { useMemo, useState } from "react";
import { parseEther } from "viem";
import type { Address } from "viem";
import { ArrowDownToLine, ArrowLeft, Check, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useVaultAction } from "@/hooks/use-vault-action";
import { formatMon } from "@/lib/utils";

export function DepositForm({ address, balance, onConfirmed }: { address: Address; balance?: bigint; onConfirmed: () => void | Promise<void> }) {
  const [amount, setAmount] = useState("");
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"amount" | "review" | "complete">("amount");
  const action = useVaultAction(address, async () => {
    await onConfirmed();
    setStep("complete");
  });
  const error = useMemo(() => {
    if (!amount) return undefined;
    try { return parseEther(amount) > 0n ? undefined : "Enter an amount above 0."; } catch { return "Enter a valid MON amount."; }
  }, [amount]);

  const parsedAmount = !error && amount ? parseEther(amount) : 0n;

  function resetFlow(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) {
      setAmount("");
      setStep("amount");
      action.reset();
    }
  }

  return (
    <Dialog open={open} onOpenChange={resetFlow}>
      <DialogTrigger asChild><Button size="lg"><ArrowDownToLine className="size-4" /> Add funds</Button></DialogTrigger>
      <DialogContent className="max-w-xl">
        {step !== "complete" ? <p className="mb-3 text-xs font-semibold text-lilac-dark">{step === "amount" ? "1 of 2" : "2 of 2"}</p> : null}
        <DialogHeader>
          <DialogTitle className="font-display text-3xl font-medium">{step === "complete" ? "Funds are protected." : step === "review" ? "Review your deposit" : "Add funds to your vault"}</DialogTitle>
          <DialogDescription>{step === "complete" ? "The transaction has been confirmed onchain." : step === "review" ? "Your vault rules will protect the new total as soon as the transaction confirms." : "Choose how much MON you want the vault to protect."}</DialogDescription>
        </DialogHeader>
        {step === "amount" ? <>
        <div className="relative">
          <Input value={amount} onChange={(event) => setAmount(event.target.value)} placeholder="0.00" inputMode="decimal" aria-label="Deposit amount in MON" className="pr-16" />
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted">MON</span>
        </div>
        {error ? <p className="mt-2 text-sm text-rose-strong">{error}</p> : null}
        <Button className="mt-6 w-full" disabled={!amount || Boolean(error)} onClick={() => setStep("review")}>Review deposit</Button>
        </> : null}
        {step === "review" ? <>
          <dl className="divide-y divide-line rounded-[var(--radius-card)] bg-[var(--surface-subtle)] px-5">
            <div className="flex justify-between gap-4 py-4 text-sm"><dt className="text-muted">You are adding</dt><dd className="font-semibold tabular-nums">{formatMon(parsedAmount)} MON</dd></div>
            <div className="flex justify-between gap-4 py-4 text-sm"><dt className="text-muted">Protected after deposit</dt><dd className="font-semibold tabular-nums">{formatMon((balance ?? 0n) + parsedAmount)} MON</dd></div>
          </dl>
          {action.isPending ? <p className="mt-4 flex items-center justify-center gap-2 text-sm text-muted"><LoaderCircle className="size-4 animate-spin" />{action.phase === "awaiting-wallet" ? "Confirm this deposit in your wallet" : "Deposit submitted. Waiting for confirmation…"}</p> : null}
          <div className="mt-6 flex gap-3"><Button variant="ghost" disabled={action.isPending} onClick={() => setStep("amount")}><ArrowLeft className="size-4" /> Back</Button><Button className="flex-1" disabled={action.isPending} onClick={() => action.run({ functionName: "deposit", value: parsedAmount, pending: "Depositing MON…", success: "Deposit confirmed." })}>Confirm deposit</Button></div>
        </> : null}
        {step === "complete" ? <div className="py-3 text-center"><span className="mx-auto grid size-12 place-items-center rounded-full bg-sage-soft text-sage-strong"><Check className="size-5" /></span><p className="mt-4 text-sm text-muted">{formatMon(parsedAmount)} MON was added to your vault.</p><Button className="mt-6 w-full" onClick={() => resetFlow(false)}>Done</Button></div> : null}
      </DialogContent>
    </Dialog>
  );
}

