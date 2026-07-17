import { Radio } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export function RealtimeStatusIndicator({ isError, isLoading }: { isError?: boolean; isLoading?: boolean }) {
  if (isError) {
    return <Badge className="border-sand-strong/20 bg-sand-soft text-sand-strong"><Radio className="size-3.5" /> Offline · polling paused</Badge>;
  }
  if (isLoading) {
    return <Badge className="bg-lilac-soft text-lilac-dark"><Radio className="size-3.5" /> Syncing</Badge>;
  }
  return <Badge className="border-sage-strong/20 bg-sage-soft text-sage-strong"><span className="size-1.5 rounded-full bg-sage-strong" /> Live · Monad RPC</Badge>;
}
