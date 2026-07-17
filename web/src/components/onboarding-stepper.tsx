import { cn } from "@/lib/utils";

const labels = ["What you want help with", "Daily allowance", "Wallet and vault"];

export function OnboardingStepper({ step }: { step: number }) {
  return (
    <nav className="flex items-center gap-4" aria-label="Setup progress">
      <span className="shrink-0 text-xs font-medium tabular-nums text-muted">
        {step} of {labels.length}
      </span>
      <div className="grid flex-1 grid-cols-3 gap-1.5" aria-hidden="true">
        {labels.map((label, index) => (
          <span
            key={label}
            className={cn(
              "h-1 rounded-full bg-line",
              index + 1 < step && "bg-sage-strong",
              index + 1 === step && "bg-lilac",
            )}
          />
        ))}
      </div>
      <span className="hidden shrink-0 text-xs font-medium text-ink sm:block" aria-current="step">
        {labels[step - 1]}
      </span>
    </nav>
  );
}
