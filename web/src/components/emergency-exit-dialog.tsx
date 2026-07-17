"use client";

import { useState } from "react";
import type { Address } from "viem";
import { ArrowRight, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useVaultAction } from "@/hooks/use-vault-action";
import { formatMon } from "@/lib/utils";

export function EmergencyExitDialog({ address, safeAddress, balance, onConfirmed }: { address: Address; safeAddress?: Address; balance?: bigint; onConfirmed: () => void | Promise<void> }) {
  const [confirmation, setConfirmation] = useState("");
  const [open, setOpen] = useState(false);
  const action = useVaultAction(address, async () => {
    setOpen(false);
    setConfirmation("");
    await onConfirmed();
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button variant="ghost" className="text-rose-strong">Review emergency exit <ArrowRight className="size-4" /></Button></DialogTrigger>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle className="font-display text-3xl font-medium">Exit to your safe address</DialogTitle>
          <DialogDescription>Emergency exit is a last-resort transfer. It sends the entire vault balance to your active safe address.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 rounded-[var(--radius-card)] border border-line p-4 text-sm leading-6">
          <p><span className="font-semibold">What it bypasses:</span> the daily allowance, approved destinations, and frozen state.</p>
          <p><span className="font-semibold">What happens next:</span> there is no cooldown and no partial transfer. Once confirmed onchain, the transfer cannot be reversed.</p>
        </div>
        <div className="rounded-[var(--radius-control)] bg-rose-soft/65 p-4">
          <dl className="space-y-3 text-sm">
            <div><dt className="text-rose-strong/80">Full amount</dt><dd className="mt-1 text-lg font-semibold text-rose-strong">{formatMon(balance)} MON</dd></div>
            <div><dt className="text-rose-strong/80">Active safe address</dt><dd className="mt-1 break-all font-mono text-xs font-semibold text-rose-strong">{safeAddress ?? "—"}</dd></div>
          </dl>
        </div>
        <div className="mt-5">
          <label htmlFor="exit-confirmation" className="text-sm font-semibold">To continue, type <span className="font-mono">EXIT</span></label>
          <Input id="exit-confirmation" className="mt-2" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="off" />
        </div>
        <Button variant="destructive" className="mt-4 w-full" disabled={confirmation !== "EXIT" || !balance || action.isPending} onClick={() => action.run({ functionName: "emergencyExitToSafeAddress", pending: "Sending the full balance to your safe address…", success: "Emergency exit confirmed." })}>
          {action.isPending ? action.phase === "awaiting-wallet" ? "Confirm in your wallet…" : "Emergency exit processing…" : `Send ${formatMon(balance)} MON to safe address`}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
