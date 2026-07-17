import { FlaskConical } from "lucide-react";
import { cn } from "@/lib/utils";

export function NetworkWarning({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <div className={cn("flex items-start gap-2.5 rounded-[var(--radius-control)] border border-sand-strong/20 bg-sand-soft/70 px-4 py-3 text-sm text-sand-strong", compact && "min-h-10 items-center px-3 py-2 text-xs", className)} role="note">
      <FlaskConical className={cn("mt-0.5 size-4 shrink-0", compact && "mt-0")} />
      <p>{compact ? <strong>Experimental · Monad mainnet</strong> : <><strong>Experimental and unaudited.</strong> Cooldown uses real mainnet MON. Review the contract and use small amounts.</>}</p>
    </div>
  );
}
