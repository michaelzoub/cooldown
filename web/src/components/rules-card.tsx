import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function RulesCard({ icon: Icon, title, description, activeValue, mode, children }: { icon: LucideIcon; title: string; description: string; activeValue: ReactNode; mode: "immediate" | "delayed" | "mixed"; children: ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-start justify-between gap-4">
          <Icon className="mt-0.5 size-5 shrink-0 text-lilac-dark" strokeWidth={1.8} aria-hidden="true" />
          <Badge className={mode === "immediate" ? "border-sage-strong/20 bg-sage-soft text-sage-strong" : mode === "delayed" ? "border-sand-strong/20 bg-sand-soft text-sand-strong" : "bg-lilac-soft text-lilac-dark"}>{mode === "mixed" ? "Direction matters" : mode === "immediate" ? "Immediate" : "Cooldown required"}</Badge>
        </div>
        <CardTitle className="mt-3">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
        <div className="mt-3 rounded-[var(--radius-control)] border border-line bg-canvas/55 p-3"><span className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">Active now</span><div className="mt-1 font-semibold">{activeValue}</div></div>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}
