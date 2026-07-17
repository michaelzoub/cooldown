"use client";

import { useState } from "react";
import { Check, Clock3 } from "lucide-react";

type ExampleChange = "strengthen" | "weaken";

const changes = {
  strengthen: {
    label: "Lower to 0.50 MON",
    value: "0.50 MON",
    status: "Applies immediately",
    body: "The lower allowance becomes the active rule as soon as the transaction confirms.",
    icon: Check,
    resultClass: "bg-sage-soft/55 text-sage-strong",
  },
  weaken: {
    label: "Raise to 2.00 MON",
    value: "2.00 MON",
    status: "Wait 48 hours",
    body: "The 1.00 MON rule stays active. After the wait, you must confirm the increase again.",
    icon: Clock3,
    resultClass: "bg-sand-soft/60 text-sand-strong",
  },
} satisfies Record<
  ExampleChange,
  {
    label: string;
    value: string;
    status: string;
    body: string;
    icon: typeof Check;
    resultClass: string;
  }
>;

export function LandingRuleExample() {
  const [selected, setSelected] = useState<ExampleChange>("strengthen");
  const result = changes[selected];
  const ResultIcon = result.icon;

  return (
    <div className="overflow-hidden rounded-[var(--radius-preview)] border border-line bg-surface">
      <div className="flex items-start justify-between gap-4 px-5 py-5 sm:px-7 sm:py-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-lilac-dark">Interactive example</p>
          <h3 className="mt-2 text-xl font-semibold tracking-[-0.025em]">Change a daily allowance</h3>
        </div>
        <span className="shrink-0 text-xs text-muted">Example only</span>
      </div>

      <div className="flex items-end justify-between gap-4 border-y border-line bg-canvas/45 px-5 py-4 sm:px-7">
        <div>
          <p className="text-xs font-medium text-muted">Active now</p>
          <p className="mt-1 font-display text-3xl font-medium tabular-nums tracking-[-0.04em]">1.00 MON</p>
        </div>
        <p className="pb-1 text-xs text-muted">Current rule stays enforced</p>
      </div>

      <div className="px-5 py-5 sm:px-7" role="group" aria-label="Choose an example allowance change">
        <p className="text-xs font-semibold text-muted">Request a change</p>
        <div className="mt-3 grid overflow-hidden rounded-[var(--radius-control)] border border-line sm:grid-cols-2 sm:divide-x sm:divide-line">
          {(Object.keys(changes) as ExampleChange[]).map((change) => {
            const option = changes[change];
            const active = selected === change;

            return (
              <button
                key={change}
                type="button"
                aria-pressed={active}
                onClick={() => setSelected(change)}
                className={`selectable-card min-h-12 border-b border-line px-4 py-3 text-left text-sm font-medium last:border-b-0 focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-lilac-dark sm:border-b-0 ${
                  active
                    ? "bg-lilac-soft text-lilac-dark"
                    : "bg-surface text-ink"
                }`}
              >
                <span className="flex items-center justify-between gap-3">
                  {option.label}
                  {active ? <Check className="size-4 shrink-0" aria-hidden="true" /> : null}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className={`border-t border-line px-5 py-4 sm:px-7 ${result.resultClass}`} aria-live="polite">
        <div className="flex items-start gap-3">
          <ResultIcon className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="text-sm font-semibold">{result.status}</p>
            <p className="mt-1 text-sm leading-6 text-ink">
              Requested: <strong>{result.value}</strong>. {result.body}
            </p>
          </div>
        </div>
      </div>

      <p className="border-t border-line px-5 py-3 text-xs leading-5 text-muted sm:px-7">
        Educational example only. Nothing here connects to your wallet or changes a vault.
      </p>
    </div>
  );
}
