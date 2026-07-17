"use client";

import { useParams } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { isAddress, type Address } from "viem";
import { ChevronDown, CircleGauge, Clock3, ShieldCheck } from "lucide-react";
import { DepositForm } from "@/components/deposit-form";
import { EmergencyExitDialog } from "@/components/emergency-exit-dialog";
import { WithdrawalForm } from "@/components/withdrawal-form";
import { VaultStatusBadge } from "@/components/vault-status-badge";
import { Card } from "@/components/ui/card";
import { usePendingChanges } from "@/hooks/use-pending-changes";
import { useVaultState } from "@/hooks/use-vault-state";
import { formatDuration, formatMon, shortAddress } from "@/lib/utils";

export default function VaultOverviewPage() {
  const params = useParams<{ address: string }>();
  const address = isAddress(params.address) ? (params.address as Address) : undefined;
  const state = useVaultState(address);
  const pending = usePendingChanges(address);
  const queryClient = useQueryClient();

  if (!address) return null;

  async function refreshAll() {
    await Promise.all([state.refetch(), queryClient.invalidateQueries({ queryKey: ["vault-activity", address] })]);
  }

  return (
    <div className="app-page">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold text-lilac-dark">Overview</p>
        <h1 className="font-display mt-3 text-4xl font-medium tracking-[-0.04em] sm:text-5xl">Your protected vault.</h1>
        <p className="mt-4 text-base leading-7 text-muted">See what is protected, what you can use today, and whether your safeguards are working.</p>
      </div>

      <section className="mt-10 max-w-4xl overflow-hidden rounded-[var(--radius-preview)] border border-line bg-surface shadow-[var(--shadow-frame)]" aria-label="Vault summary">
        {state.isLoading ? <div className="space-y-5 p-6 sm:p-9"><div className="h-5 w-28 animate-pulse rounded bg-lilac-soft" /><div className="h-14 w-64 animate-pulse rounded bg-lilac-soft/70" /><div className="h-24 animate-pulse rounded-[var(--radius-card)] bg-[var(--surface-subtle)]" /></div> : (
          <>
            <div className="p-6 sm:p-9">
              <div className="flex flex-wrap items-center gap-2"><VaultStatusBadge frozen={state.frozen} />{pending.pending.length ? <a href={`/vault/${address}/pending`} className="rounded-full bg-sand-soft px-2.5 py-1 text-xs font-semibold text-sand-strong">{pending.pending.length} pending</a> : null}</div>
              <p className="mt-8 text-sm font-medium text-muted">{state.balance === 0n ? "Ready to protect" : "Protected balance"}</p>
              <p className="font-display mt-1 text-5xl font-medium tracking-[-0.05em] tabular-nums sm:text-6xl">{formatMon(state.balance)} <span className="text-2xl text-muted sm:text-3xl">MON</span></p>
              <div className="mt-8 rounded-[var(--radius-card)] bg-[var(--surface-subtle)] p-5">
                <div className="flex items-start justify-between gap-4"><div><p className="flex items-center gap-2 text-sm font-semibold"><CircleGauge className="size-4 text-lilac-dark" /> Available today</p><p className="mt-2 text-2xl font-semibold tabular-nums">{formatMon(state.remainingAllowance)} MON</p></div><p className="text-right text-xs leading-5 text-muted">{formatMon(state.spentToday)} MON used<br />of {formatMon(state.dailyLimit)} MON</p></div>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-line" aria-label={`${formatMon(state.remainingAllowance)} MON available today`}><div className="h-full rounded-full bg-lilac transition-[width] duration-300" style={{ width: `${state.dailyLimit && state.dailyLimit > 0n ? Math.max(0, Math.min(100, Number(((state.remainingAllowance ?? 0n) * 100n) / state.dailyLimit))) : 0}%` }} /></div>
                <p className="mt-3 flex items-center gap-2 text-sm text-sage-strong"><ShieldCheck className="size-4" /> {state.frozen ? "Normal withdrawals are paused. Your balance remains protected." : "Everything is working normally."}</p>
              </div>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row"><DepositForm address={address} balance={state.balance} onConfirmed={refreshAll} /><WithdrawalForm address={address} owner={state.owner} balance={state.balance} remainingAllowance={state.remainingAllowance} frozen={state.frozen} onConfirmed={refreshAll} /></div>
            </div>
            <details className="group border-t border-line">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between px-6 text-sm font-semibold sm:px-9">Vault details <ChevronDown className="size-4 text-muted transition-transform duration-150 group-open:rotate-180" /></summary>
              <dl className="grid gap-x-8 gap-y-5 border-t border-line bg-[var(--surface-subtle)] px-6 py-6 text-sm sm:grid-cols-2 sm:px-9">
                <div><dt className="text-muted">Cooldown</dt><dd className="mt-1 font-semibold">{formatDuration(state.cooldownDuration)}</dd></div>
                <div><dt className="text-muted">Network</dt><dd className="mt-1 font-semibold">Monad mainnet · chain 143</dd></div>
                <div><dt className="text-muted">Vault contract</dt><dd className="mt-1 break-all font-mono text-xs font-semibold">{address}</dd></div>
                <div><dt className="text-muted">Owner</dt><dd className="mt-1 font-mono text-xs font-semibold">{shortAddress(state.owner, 12, 10)}</dd></div>
                <div className="sm:col-span-2"><dt className="text-muted">Active safe address</dt><dd className="mt-1 break-all font-mono text-xs font-semibold">{state.safeAddress ?? "—"}</dd></div>
                <div className="sm:col-span-2"><dt className="text-muted">Guardian</dt><dd className="mt-1 break-all font-mono text-xs font-semibold">{state.guardian && state.guardian !== "0x0000000000000000000000000000000000000000" ? state.guardian : "No guardian configured"}</dd></div>
              </dl>
            </details>
          </>
        )}
      </section>

      {pending.pending.length ? (
        <Card className="mt-6 max-w-4xl flex flex-col justify-between gap-4 border-sand-strong/20 bg-sand-soft/65 p-5 sm:flex-row sm:items-center">
          <div><p className="text-sm font-semibold text-sand-strong">Requested changes are waiting</p><p className="mt-1 text-sm text-sand-strong/80">Your current rules remain active. Nothing executes automatically.</p></div>
          <a href={`/vault/${address}/pending`} className="text-sm font-semibold text-sand-strong underline underline-offset-4">Review pending changes</a>
        </Card>
      ) : null}

      <section className="mt-14 max-w-4xl border-t border-line pt-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><p className="flex items-center gap-2 text-sm font-semibold"><ShieldCheck className="size-4 text-muted" /> Emergency controls</p><p className="mt-2 max-w-xl text-sm leading-6 text-muted">Use only when you need to move the full balance to your safe address outside the normal rules.</p></div><EmergencyExitDialog address={address} safeAddress={state.safeAddress} balance={state.balance} onConfirmed={state.refetch} /></div>
      </section>
    </div>
  );
}
