import { Check, Clock3 } from "lucide-react";

export function ProtectiveOrbit() {
  return (
    <figure className="relative mx-auto aspect-[5/4] w-full max-w-[560px]">
      <figcaption className="sr-only">
        Example Cooldown vault showing a protected balance and active rules.
      </figcaption>
      <div
        className="absolute inset-[4%_1%] rounded-[42%] opacity-75"
        style={{ backgroundImage: "var(--gradient-vault-atmosphere)" }}
        aria-hidden="true"
      />
      <div className="orbit-ring absolute inset-[9%_4%] rounded-[48%] border border-lilac/35" aria-hidden="true" />
      <div className="absolute inset-[15%_1%] rotate-6 rounded-[50%] border border-periwinkle/25" aria-hidden="true" />

      <div className="absolute inset-[8%_3%_7%_9%] flex flex-col rounded-[var(--radius-preview)] border border-line bg-surface p-5 shadow-[var(--shadow-preview)] sm:p-7">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-muted">Example vault</span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-soft px-2.5 py-1 text-xs font-semibold text-sage-strong">
            <Check className="size-3.5" aria-hidden="true" /> Protected
          </span>
        </div>

        <div className="mt-5 sm:mt-6">
          <p className="text-xs font-medium text-muted">Protected balance</p>
          <p className="mt-1 font-display text-4xl font-medium tabular-nums tracking-[-0.05em] sm:text-5xl">8.40</p>
          <p className="mt-0.5 text-sm text-muted">MON</p>
        </div>

        <dl className="mt-auto grid grid-cols-2 divide-x divide-line border-y border-line py-4">
          <div className="pr-3">
            <dt className="text-xs text-muted">Daily allowance</dt>
            <dd className="mt-1 text-sm font-semibold tabular-nums sm:text-base">1.00 MON</dd>
          </div>
          <div className="pl-4">
            <dt className="text-xs text-muted">Remaining today</dt>
            <dd className="mt-1 text-sm font-semibold tabular-nums sm:text-base">0.74 MON</dd>
          </div>
        </dl>

        <div className="mt-4 flex items-center justify-between gap-3 text-sm">
          <span className="flex items-center gap-2 text-muted">
            <Clock3 className="size-4 text-lilac-dark" aria-hidden="true" /> Weaker changes
          </span>
          <strong className="shrink-0">wait 48h</strong>
        </div>
      </div>
    </figure>
  );
}
