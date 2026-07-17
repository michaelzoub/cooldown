import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn("relative inline-grid size-9 shrink-0 place-items-center rounded-full bg-lilac-soft", className)}
      aria-hidden="true"
    >
      <span className="absolute h-5 w-7 rotate-[-18deg] rounded-[50%] border border-lilac-dark/60" />
      <span className="absolute h-7 w-5 rotate-[28deg] rounded-[50%] border border-lilac/70" />
      <span className="size-2.5 rounded-full bg-lilac-dark" />
    </span>
  );
}

