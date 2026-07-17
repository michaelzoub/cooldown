import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { Button } from "@/components/ui/button";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-canvas">
      <div className="landing-rail flex h-[var(--header-height)] items-center justify-between">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-xl font-semibold tracking-[-0.02em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lilac-dark"
          aria-label="Cooldown home"
        >
          <BrandMark />
          <span>Cooldown</span>
        </Link>
        <nav className="hidden items-center gap-5 sm:flex" aria-label="Primary navigation">
          <a
            href="#how-it-works"
            className="nav-link rounded-lg text-sm font-medium text-muted focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lilac-dark"
          >
            How it works
          </a>
          <Button asChild size="sm">
            <Link href="/onboarding">
              Start setup <ArrowRight className="size-3.5" />
            </Link>
          </Button>
        </nav>
      </div>
    </header>
  );
}
