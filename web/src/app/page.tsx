import Link from "next/link";
import { ArrowRight, Check, Clock3, HeartHandshake, ShieldCheck } from "lucide-react";
import { MobileSetupCta } from "@/components/mobile-setup-cta";
import { ProtectiveOrbit } from "@/components/protective-orbit";
import { SiteHeader } from "@/components/site-header";
import { NetworkWarning } from "@/components/network-warning";
import { Button } from "@/components/ui/button";

const principles = [
  {
    icon: HeartHandshake,
    title: "Choose while calm",
    body: "Set a daily allowance, cooldown, safe address, and destinations that reflect what you want before an impulse arrives.",
  },
  {
    icon: Check,
    title: "Strengthen right away",
    body: "Lower limits, increase waiting time, remove a destination, freeze, or cancel a risky request immediately.",
  },
  {
    icon: Clock3,
    title: "Wait to weaken",
    body: "Riskier changes stay pending. After the cooldown, you still need a second explicit transaction to make one active.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen overflow-x-clip">
      <SiteHeader />

      <main>
        <section
          id="landing-hero"
          className="landing-rail grid items-center gap-12 pb-24 pt-12 sm:py-16 lg:min-h-[calc(100svh_-_var(--header-height))] lg:grid-cols-[minmax(0,0.92fr)_minmax(420px,1.08fr)] lg:gap-14 lg:py-[clamp(3rem,7vh,5.5rem)]"
        >
          <div className="max-w-[640px]">
            <div className="mb-6 inline-flex items-center gap-2 text-xs font-semibold tracking-[0.06em] text-lilac-dark">
              <ShieldCheck className="size-4" aria-hidden="true" /> Self-custodial protection on Monad
            </div>
            <h1
              className="max-w-[640px] font-display font-medium leading-[0.95] tracking-[-0.05em]"
              style={{ fontSize: "clamp(3.2rem, min(5.4vw, 8.5vh), 4.75rem)" }}
            >
              <span className="sm:block">Let your calm self</span>
              <span>protect your future self.</span>
            </h1>
            <p className="mt-7 max-w-[34rem] text-balance text-lg leading-7 text-muted">
              Cooldown creates money rules that are easy to strengthen and slower to weaken. Your funds remain yours; the vault enforces the protections you choose.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button asChild size="lg" className="w-full sm:w-auto">
                <Link id="hero-start-setup" href="/onboarding">
                  Start setup <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="secondary" className="w-full sm:w-auto">
                <a href="#how-it-works">See how it works</a>
              </Button>
            </div>
            <NetworkWarning className="mt-6 max-w-[34rem] rounded-none border-x-0 border-b-0 bg-transparent px-0 py-3 text-xs leading-5" />
          </div>

          <ProtectiveOrbit />
        </section>

        <section id="how-it-works" className="editorial-rule scroll-mt-[var(--header-height)] border-t border-line">
          <div className="landing-rail grid gap-10 py-[var(--section-space)] lg:grid-cols-[0.82fr_1.18fr] lg:items-start lg:gap-24">
            <div className="lg:sticky lg:top-[calc(var(--header-height)+3rem)]">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lilac-dark">A caring but firm system</p>
              <h2 className="mt-3 max-w-xl font-display text-balance text-4xl font-medium tracking-[-0.04em] sm:text-5xl">
                Protections that stay true when the moment gets hard.
              </h2>
            </div>

            <ol className="border-t border-line">
              {principles.map(({ icon: Icon, title, body }, index) => (
                <li key={title} className="grid grid-cols-[2.5rem_1fr] gap-4 border-b border-line py-6 sm:grid-cols-[3rem_1fr] sm:py-7">
                  <span className="pt-0.5 font-display text-lg tabular-nums text-lilac-dark/70">0{index + 1}</span>
                  <div>
                    <h3 className="flex items-center gap-2 text-base font-semibold tracking-[-0.02em]">
                      <Icon className="size-4 text-lilac-dark" aria-hidden="true" /> {title}
                    </h3>
                    <p className="mt-2 max-w-xl text-sm leading-6 text-muted">{body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="editorial-rule border-t border-line">
          <div className="landing-rail grid gap-8 py-[var(--section-space)] lg:grid-cols-[0.85fr_1fr] lg:gap-20">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lilac-dark">Built around your rules</p>
              <h2 className="mt-3 max-w-md font-display text-4xl font-medium tracking-[-0.04em] sm:text-5xl">The contract is the boundary.</h2>
            </div>
            <div className="max-w-2xl space-y-5 text-lg leading-8 text-muted">
              <p>The interface never overrides your active rules. A transfer is signed by your wallet and checked by the vault onchain.</p>
              <p>A pending request cannot quietly become active, and the app cannot execute it for you. When the wait ends, you choose again.</p>
            </div>
          </div>
        </section>

        <section className="landing-rail border-t border-line py-[var(--section-space)]">
          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-lilac-dark">Start with the calm decision</p>
              <h2 className="mt-3 font-display text-balance text-4xl font-medium tracking-[-0.04em] sm:text-5xl">
                Set the boundary before you need it.
              </h2>
              <p className="mt-4 text-sm leading-6 text-muted">Wallet connection happens only when setup needs it.</p>
            </div>
            <Button asChild size="lg" className="w-full shrink-0 sm:w-auto">
              <Link href="/onboarding">
                Create a mainnet vault <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-line px-[var(--page-gutter)] py-8 text-sm text-muted">
        <div className="mx-auto flex w-full max-w-[var(--content-max)] flex-col justify-between gap-2 sm:flex-row">
          <span>Cooldown · Monad mainnet</span>
          <span>Experimental software. Not financial or medical advice.</span>
        </div>
      </footer>

      <MobileSetupCta />
    </div>
  );
}
