import { ArrowDownToLine, ArrowUpRight, Ban, Check, ChevronDown, Clock3, ShieldAlert, Snowflake, X } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";
import { formatMon, shortAddress } from "@/lib/utils";
import { monadExplorerUrl } from "@/lib/contracts";

type ActivityLog = {
  eventName?: string;
  args?: unknown;
  transactionHash?: `0x${string}` | null;
  blockNumber?: bigint | null;
  logIndex?: number | null;
  status?: string;
  confirmationCount?: number;
  confirmationState?: "pending" | "confirmed" | "final";
};

const iconMap: Record<string, LucideIcon> = {
  Deposited: ArrowDownToLine,
  WithdrawalExecuted: ArrowUpRight,
  EmergencyExit: ShieldAlert,
  ChangeRequested: Clock3,
  ChangeCancelled: X,
  ChangeExecuted: Check,
  PendingChangeSuperseded: Ban,
  VaultFrozen: Snowflake,
  GuardianAdded: ShieldAlert,
  GuardianChanged: ShieldAlert,
};

const titleMap: Record<string, string> = {
  Deposited: "Deposit received",
  WithdrawalExecuted: "Protected withdrawal",
  EmergencyExit: "Emergency exit",
  DailyLimitLowered: "Daily limit lowered",
  CooldownIncreased: "Cooldown increased",
  DestinationRemoved: "Destination removed",
  VaultFrozen: "Vault frozen",
  GuardianAdded: "Guardian added",
  GuardianChanged: "Guardian changed",
  ChangeRequested: "Riskier change requested",
  ChangeCancelled: "Pending change cancelled",
  ChangeExecuted: "Pending change confirmed",
  PendingChangeSuperseded: "Pending request replaced",
};

function describe(log: ActivityLog) {
  const args = (log.args ?? {}) as Record<string, unknown>;
  if (log.eventName === "Deposited") return `${formatMon(args.amount as bigint)} MON added`;
  if (log.eventName === "WithdrawalExecuted") return `${formatMon(args.amount as bigint)} MON to ${shortAddress(args.destination as string)}`;
  if (log.eventName === "EmergencyExit") return `${formatMon(args.amount as bigint)} MON to the active safe address`;
  if (log.eventName === "DailyLimitLowered") return `New active limit: ${formatMon(args.newLimit as bigint)} MON`;
  if (log.eventName === "CooldownIncreased") return "The stronger cooldown became active immediately";
  if (log.eventName === "DestinationRemoved") return `${shortAddress(args.destination as string)} is no longer approved`;
  if (log.eventName === "GuardianAdded") return `${shortAddress(args.guardian as string)} can now freeze and cancel pending changes`;
  if (log.eventName === "GuardianChanged") return args.newGuardian === "0x0000000000000000000000000000000000000000" ? "Guardian removed after the cooldown" : `Guardian changed to ${shortAddress(args.newGuardian as string)}`;
  if (log.eventName === "ChangeRequested") return "Current protection remains active during the wait";
  if (log.eventName === "ChangeExecuted") return "The owner reconfirmed after the cooldown";
  return "Recorded by the vault contract";
}

export function ActivityTimeline({ logs, limit }: { logs: ActivityLog[]; limit?: number }) {
  const visible = limit ? logs.slice(0, limit) : logs;
  if (!visible.length) return <Card className="p-8 text-center"><p className="font-semibold">No new events</p><p className="mt-2 text-sm text-muted">Live Monad events will appear here after they confirm. Use Monadscan for the complete contract history.</p></Card>;

  return (
    <ol className="relative before:absolute before:bottom-6 before:left-5 before:top-6 before:w-px before:bg-line">
      {visible.map((log, index) => {
        const eventName = log.eventName ?? "Vault event";
        const Icon = iconMap[eventName] ?? Check;
        return (
          <li key={`${log.transactionHash}-${log.logIndex ?? index}`} className="relative flex gap-4 py-5 first:pt-0">
            <span className="relative z-10 grid size-10 shrink-0 place-items-center rounded-full border border-line bg-surface"><Icon className="size-4 text-lilac-dark" strokeWidth={1.8} aria-hidden="true" /></span>
            <div className="min-w-0 flex-1 pt-1.5"><div className="flex flex-wrap items-center gap-2"><p className="font-semibold">{titleMap[eventName] ?? eventName}</p><span className="rounded-full bg-[var(--surface-subtle)] px-2 py-0.5 text-[0.7rem] font-semibold text-muted">{log.confirmationState === "final" ? "Final" : `${log.confirmationCount ?? 0} confirmations`}</span></div><p className="mt-1 text-sm text-muted">{describe(log)}</p><details className="group mt-2"><summary className="flex min-h-10 cursor-pointer list-none items-center gap-1.5 text-xs font-semibold text-muted">Transaction details <ChevronDown className="size-3.5 transition-transform duration-150 group-open:rotate-180" /></summary><div className="rounded-[var(--radius-control)] bg-[var(--surface-subtle)] p-3 text-xs text-muted"><p>Monad mainnet · chain 143</p><p className="mt-1">Block <span className="font-mono text-ink">{log.blockNumber?.toString() ?? "pending"}</span></p>{log.transactionHash ? <><p className="mt-2 break-all font-mono">{log.transactionHash}</p><a className="mt-3 inline-block font-semibold text-lilac-dark underline underline-offset-4" href={`${monadExplorerUrl}/tx/${log.transactionHash}`} target="_blank" rel="noreferrer">Open in explorer</a></> : null}</div></details></div>
          </li>
        );
      })}
    </ol>
  );
}
