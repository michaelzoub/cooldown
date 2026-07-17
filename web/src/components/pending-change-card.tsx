"use client";

import type { Address } from "viem";
import { Clock3, RotateCcw, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Countdown } from "@/components/countdown";
import { useVaultAction } from "@/hooks/use-vault-action";
import type { PendingChange } from "@/hooks/use-pending-changes";
import { cn, formatDuration, formatMon, formatTimestamp, shortAddress } from "@/lib/utils";

const labels = ["Daily allowance increase", "Cooldown reduction", "Approve destination", "Safe address change", "Unfreeze vault", "Guardian change"];

function requestedValue(change: PendingChange) {
  if (change.changeType === 0) return `${formatMon(change.uintValue)} MON per day`;
  if (change.changeType === 1) return formatDuration(change.uintValue);
  if (change.changeType === 2 || change.changeType === 3 || change.changeType === 5) return change.addressValue === "0x0000000000000000000000000000000000000000" ? "No guardian" : shortAddress(change.addressValue, 10, 8);
  return "Unfrozen";
}

export function PendingChangeCard({ vaultAddress, change, currentValue, onConfirmed, className }: { vaultAddress: Address; change: PendingChange; currentValue: React.ReactNode; onConfirmed: () => void | Promise<void>; className?: string }) {
  const action = useVaultAction(vaultAddress, onConfirmed);
  const ready = change.timeRemaining === 0n;

  return (
    <Card className={cn("flex flex-col border-sand-strong/20 p-5 sm:p-6", className)}>
      <p className="text-xs font-semibold text-sand-strong">Pending change</p>
      <h2 className="font-display mt-2 text-3xl font-medium">{labels[change.changeType] ?? "Requested change"}</h2>
      <div className="mt-5 divide-y divide-line rounded-[var(--radius-control)] bg-[var(--surface-subtle)] px-4">
        <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center"><p className="text-sm text-muted">Active now</p><div className="font-semibold">{currentValue}</div></div>
        <div className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center"><p className="text-sm text-muted">Requested</p><div className="font-semibold">{requestedValue(change)}</div></div>
      </div>
      <div className="mt-4 flex items-start gap-3 rounded-[var(--radius-control)] bg-sand-soft p-3 text-sand-strong"><Clock3 className="mt-0.5 size-4 shrink-0" /><div><p className="font-semibold"><Countdown target={change.effectiveExecuteAfter} /></p><p className="mt-1 text-sm">Available to confirm {formatTimestamp(change.effectiveExecuteAfter)}</p><p className="mt-1 text-sm leading-5 text-sand-strong/80">Your current setting stays active throughout the wait.</p></div></div>
      <details className="mt-2 text-sm"><summary className="min-h-10 cursor-pointer py-2.5 font-semibold text-muted">Why confirm again?</summary><p className="pb-2 leading-5 text-muted">A second confirmation proves you still want the change after the waiting period.</p></details>
      <div className="mt-auto flex flex-col-reverse gap-2 border-t border-line pt-5 sm:flex-row sm:justify-end">
        <Button variant="ghost" disabled={action.isPending} onClick={() => action.run({ functionName: "cancelPendingChange", args: [change.id], pending: "Cancelling the request…", success: "Pending change cancelled." })}><X className="size-4" /> Cancel now</Button>
        <Button disabled={!ready || action.isPending} onClick={() => action.run({ functionName: "executePendingChange", args: [change.id], pending: "Confirming the requested change…", success: "Requested change is now active." })}><RotateCcw className="size-4" /> {ready ? "Confirm change" : "Still cooling down"}</Button>
      </div>
    </Card>
  );
}
