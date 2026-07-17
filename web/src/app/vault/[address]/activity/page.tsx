"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import { isAddress, type Address } from "viem";
import { ChevronDown } from "lucide-react";
import { ActivityTimeline } from "@/components/activity-timeline";
import { Card } from "@/components/ui/card";
import { useVaultActivity } from "@/hooks/use-vault-activity";

export default function ActivityPage() {
  const params = useParams<{ address: string }>();
  const address = isAddress(params.address) ? (params.address as Address) : undefined;
  const activity = useVaultActivity(address);
  const [filter, setFilter] = useState<"all" | "money" | "protection">("all");
  if (!address) return null;
  const historySetupRequired = (activity.error as Error & { code?: string } | null)?.code === "history_store_not_configured";
  const logs = (activity.data ?? []).filter((log) => {
    if (filter === "all") return true;
    if (filter === "money") return ["Deposited", "WithdrawalExecuted", "EmergencyExit"].includes(log.eventName ?? "");
    return !["Deposited", "WithdrawalExecuted", "EmergencyExit"].includes(log.eventName ?? "");
  });
  return (
    <div className="app-page max-w-4xl">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end"><div className="max-w-2xl"><p className="text-sm font-semibold text-lilac-dark">Activity</p><h1 className="font-display mt-3 text-4xl font-medium tracking-[-0.04em] sm:text-5xl">Your vault’s story.</h1><p className="mt-4 text-base leading-7 text-muted">A human-readable timeline of deposits, transfers, and protection changes.</p></div><label className="relative block"><span className="sr-only">Filter activity</span><select value={filter} onChange={(event) => setFilter(event.target.value as typeof filter)} className="min-h-11 appearance-none rounded-[var(--radius-control)] border border-line bg-surface py-2 pl-3 pr-10 text-sm font-semibold"><option value="all">All activity</option><option value="money">Money movement</option><option value="protection">Protection changes</option></select><ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted" /></label></div>
      <div className="mt-8 max-w-3xl">{activity.isLoading ? <div className="space-y-4"><div className="h-20 animate-pulse rounded-[var(--radius-card)] bg-lilac-soft/35" /><div className="h-20 animate-pulse rounded-[var(--radius-card)] bg-lilac-soft/35" /></div> : activity.isError ? <Card className="p-5 text-sm text-rose-strong"><p className="font-semibold">{historySetupRequired ? "Activity history needs a database." : "Activity is temporarily unavailable."}</p><p className="mt-2 leading-6 text-rose-strong/80">{historySetupRequired ? <>Set <code className="font-mono text-xs">DATABASE_URL</code> to your Postgres or Supabase connection string, then run <code className="font-mono text-xs">pnpm db:migrate</code> from <code className="font-mono text-xs">web/</code>. Monad RPC continues to power live vault state and pending changes.</> : "The network did not return recent events. Your active vault state is still available, and this timeline will retry automatically."}</p></Card> : <ActivityTimeline logs={logs} />}</div>
    </div>
  );
}
