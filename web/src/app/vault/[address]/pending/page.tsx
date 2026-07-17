"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { isAddress, type Address } from "viem";
import { ChevronLeft, ChevronRight, Clock3 } from "lucide-react";
import { PendingChangeCard } from "@/components/pending-change-card";
import { Card } from "@/components/ui/card";
import { usePendingChanges } from "@/hooks/use-pending-changes";
import { useVaultState } from "@/hooks/use-vault-state";
import { formatDuration, formatMon, shortAddress } from "@/lib/utils";

export default function PendingPage() {
  const params = useParams<{ address: string }>();
  const address = isAddress(params.address) ? (params.address as Address) : undefined;
  const state = useVaultState(address);
  const changes = usePendingChanges(address);
  const [selected, setSelected] = useState(0);
  if (!address) return null;

  function currentValue(type: number) {
    if (type === 0) return `${formatMon(state.dailyLimit)} MON per day`;
    if (type === 1) return formatDuration(state.cooldownDuration);
    if (type === 2) return "Not approved";
    if (type === 3) return shortAddress(state.safeAddress, 10, 8);
    if (type === 5) return state.guardian && state.guardian !== "0x0000000000000000000000000000000000000000" ? shortAddress(state.guardian, 10, 8) : "No guardian";
    return state.frozen ? "Frozen" : "Active";
  }

  return (
    <div className="app-page max-w-4xl">
      <div className="max-w-2xl"><p className="text-sm font-semibold text-sand-strong">Pending</p><h1 className="font-display mt-2 text-4xl font-medium tracking-[-0.04em]">Changes waiting for you.</h1><p className="mt-3 text-sm leading-6 text-muted">Your current protections stay active while a request waits. Nothing changes automatically.</p></div>
      <div className="mt-6 space-y-3">
        {changes.isLoading ? <Card className="h-40 animate-pulse bg-lilac-soft/35" /> : null}
        {!changes.isLoading && !changes.pending.length ? <Card className="grid min-h-64 place-content-center p-8 text-center"><Clock3 className="mx-auto size-8 text-lilac-dark" /><h2 className="mt-4 font-semibold">No pending changes</h2><p className="mt-2 text-sm text-muted">Your active rules are the only rules currently in force.</p></Card> : null}
        {changes.pending.length ? <><div className="flex items-center justify-between"><p className="text-xs font-semibold tabular-nums text-muted">{Math.min(selected + 1, changes.pending.length)} of {changes.pending.length}</p>{changes.pending.length > 1 ? <div className="flex gap-1"><button className="ui-icon-button grid size-11 place-items-center rounded-full text-muted" aria-label="Previous pending change" disabled={selected === 0} onClick={() => setSelected((value) => Math.max(0, value - 1))}><ChevronLeft className="size-4" /></button><button className="ui-icon-button grid size-11 place-items-center rounded-full text-muted" aria-label="Next pending change" disabled={selected >= changes.pending.length - 1} onClick={() => setSelected((value) => Math.min(changes.pending.length - 1, value + 1))}><ChevronRight className="size-4" /></button></div> : null}</div><PendingChangeCard className="overflow-hidden lg:h-[30rem]" vaultAddress={address} change={changes.pending[Math.min(selected, changes.pending.length - 1)]} currentValue={currentValue(changes.pending[Math.min(selected, changes.pending.length - 1)].changeType)} onConfirmed={async () => { setSelected(0); await Promise.all([changes.refetch(), state.refetch()]); }} /></> : null}
      </div>
    </div>
  );
}
