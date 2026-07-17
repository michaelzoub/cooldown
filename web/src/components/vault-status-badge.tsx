import { CirclePause, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function VaultStatusBadge({ frozen }: { frozen?: boolean }) {
  return frozen ? (
    <Badge className="border-sand-strong/20 bg-sand-soft text-sand-strong"><CirclePause className="size-3.5" /> Frozen</Badge>
  ) : (
    <Badge className="border-sage-strong/20 bg-sage-soft text-sage-strong"><ShieldCheck className="size-3.5" /> Protected</Badge>
  );
}

