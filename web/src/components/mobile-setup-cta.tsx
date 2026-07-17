"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export function MobileSetupCta() {
  const [mainCtaPassed, setMainCtaPassed] = useState(false);

  useEffect(() => {
    const mainCta = document.getElementById("hero-start-setup");

    if (!mainCta) return;

    const ctaObserver = new IntersectionObserver(
      ([entry]) => setMainCtaPassed(!entry.isIntersecting && entry.boundingClientRect.bottom < 0),
      { threshold: 0.25 },
    );

    ctaObserver.observe(mainCta);

    return () => {
      ctaObserver.disconnect();
    };
  }, []);

  const visible = mainCtaPassed;

  return (
    <div
      className={`mobile-setup-dock fixed inset-x-0 z-40 px-[var(--page-gutter)] transition-[opacity,transform] duration-200 md:hidden ${
        visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"
      }`}
      style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
      aria-hidden={!visible}
    >
      <div className="mx-auto max-w-md rounded-[var(--radius-card)] border border-line bg-surface p-2 shadow-[var(--shadow-preview)]">
        <Button asChild size="lg" className="w-full">
          <Link href="/onboarding" tabIndex={visible ? undefined : -1}>
            Start setup <ArrowRight className="size-4" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
