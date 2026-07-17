import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

export function VaultSummaryCard({ label, value, note, icon: Icon, emphasis = false }: { label: string; value: React.ReactNode; note?: string; icon: LucideIcon; emphasis?: boolean }) {
  return (
    <Card className={emphasis ? "border-lilac/40 bg-lilac-soft/45 p-5" : "p-5"}>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">{label}</p>
          <div className="mt-3 font-display text-3xl font-medium tracking-[-0.04em] sm:text-4xl">{value}</div>
          {note ? <p className="mt-1 text-xs text-muted">{note}</p> : null}
        </div>
        <Icon className="mt-0.5 size-5 shrink-0 text-lilac-dark" strokeWidth={1.8} aria-hidden="true" />
      </div>
    </Card>
  );
}
