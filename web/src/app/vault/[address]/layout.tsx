"use client";

import Link from "next/link";
import { useParams, usePathname } from "next/navigation";
import { isAddress, type Address } from "viem";
import { useAccount } from "wagmi";
import { monad } from "wagmi/chains";
import { Activity, Check, ChevronDown, Clock3, ExternalLink, LayoutDashboard, ListChecks, Plus, TriangleAlert } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { RealtimeStatusIndicator } from "@/components/realtime-status-indicator";
import { NetworkWarning } from "@/components/network-warning";
import { WalletButton } from "@/components/wallet-button";
import { useRealtimeRefresh } from "@/hooks/use-realtime-refresh";
import { useVaultState } from "@/hooks/use-vault-state";
import { cn, shortAddress } from "@/lib/utils";
import { monadExplorerUrl } from "@/lib/contracts";

const navigation = [
  { label: "Overview", suffix: "", icon: LayoutDashboard },
  { label: "Rules", suffix: "/rules", icon: ListChecks },
  { label: "Pending", suffix: "/pending", icon: Clock3 },
  { label: "Activity", suffix: "/activity", icon: Activity },
];

export default function VaultLayout({ children }: { children: React.ReactNode }) {
  const params = useParams<{ address: string }>();
  const pathname = usePathname();
  const vaultAddress = isAddress(params.address) ? (params.address as Address) : undefined;
  const state = useVaultState(vaultAddress);
  const account = useAccount();
  useRealtimeRefresh(vaultAddress);

  if (!vaultAddress) {
    return <main className="grid min-h-screen place-items-center p-6"><div className="max-w-md text-center"><TriangleAlert className="mx-auto size-8 text-rose-strong" /><h1 className="mt-4 text-2xl font-semibold">Invalid vault address</h1><p className="mt-2 text-muted">Open a complete deployed Cooldown vault address.</p></div></main>;
  }

  const base = `/vault/${vaultAddress}`;
  const isOwner = account.address && state.owner && account.address.toLowerCase() === state.owner.toLowerCase();

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="min-w-0 overflow-hidden border-b border-line bg-surface/65 lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r">
        <div className="flex h-full min-w-0 flex-col p-4 sm:p-5">
          <div className="flex items-center justify-between lg:block">
            <Link href="/" className="flex items-center gap-2.5 font-semibold"><BrandMark /> Cooldown</Link>
            <div className="min-w-0 lg:mt-7"><WalletButton compact /></div>
          </div>
          <details className="group relative mt-5 hidden lg:block">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between rounded-[var(--radius-control)] border border-line bg-surface px-3.5">
              <span className="min-w-0"><span className="block text-xs text-muted">Selected vault</span><span className="mt-0.5 block truncate font-mono text-xs font-semibold">{shortAddress(vaultAddress, 7, 5)}</span></span>
              <ChevronDown className="size-4 text-muted transition-transform duration-150 group-open:rotate-180" />
            </summary>
            <div className="absolute left-0 right-0 z-20 mt-2 rounded-[var(--radius-control)] border border-line bg-surface p-1.5 shadow-[var(--shadow-float)]">
              <div className="flex min-h-10 items-center gap-2 rounded-lg bg-lilac-soft px-3 text-xs font-semibold text-lilac-dark"><Check className="size-3.5" /> Current vault</div>
              <Link href="/onboarding" className="mt-1 flex min-h-10 items-center gap-2 rounded-lg px-3 text-xs font-semibold text-muted hover:bg-[var(--surface-subtle)] hover:text-ink"><Plus className="size-3.5" /> Create another vault</Link>
            </div>
          </details>
          <nav className="mt-4 grid grid-cols-4 gap-1 lg:mt-6 lg:flex lg:flex-col" aria-label="Vault navigation">
            {navigation.map(({ label, suffix, icon: Icon }) => {
              const href = `${base}${suffix}`;
              const active = suffix ? pathname.startsWith(href) : pathname === href;
              return (
                <Link
                  key={label}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "vault-nav-link flex min-h-11 min-w-0 items-center justify-center gap-1 rounded-[var(--radius-control)] px-1 text-xs font-medium text-muted lg:justify-start lg:gap-3 lg:px-3 lg:text-sm",
                    active && "bg-lilac-soft text-lilac-dark",
                  )}
                >
                  <Icon className="size-4" /> {label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-auto hidden space-y-3 lg:block">
            <div className="space-y-2 border-t border-line pt-4">
              <RealtimeStatusIndicator isError={state.isError} isLoading={state.isLoading} />
              <a className="flex min-h-10 items-center gap-2 text-xs font-semibold text-muted" href={`${monadExplorerUrl}/address/${vaultAddress}`} target="_blank" rel="noreferrer">View on Monadscan <ExternalLink className="size-3.5" /></a>
            </div>
            <NetworkWarning compact className="[@media(max-height:760px)]:hidden" />
          </div>
        </div>
      </aside>

      <main className="min-w-0">
        {account.isConnected && account.chainId !== monad.id ? <div className="mx-5 mt-5 flex gap-2 rounded-[var(--radius-control)] border border-sand-strong/20 bg-sand-soft p-4 text-sm text-sand-strong sm:mx-8 lg:mx-10"><TriangleAlert className="size-4 shrink-0" /><div><p className="font-semibold">Switch to Monad mainnet</p><p className="mt-1">Transactions are unavailable on the connected network. Your vault state has not changed.</p></div></div> : null}
        {!isOwner && account.isConnected && state.owner ? (
          <div className="mx-5 mt-5 flex gap-2 rounded-[var(--radius-control)] border border-sand-strong/20 bg-sand-soft p-4 text-sm text-sand-strong sm:mx-8 lg:mx-10"><TriangleAlert className="size-4 shrink-0" /> This wallet can view the vault but cannot change it. Connect the owner wallet {shortAddress(state.owner)} to act.</div>
        ) : null}
        <div className="page-reveal p-5 sm:p-8 lg:p-10">{children}</div>
      </main>
    </div>
  );
}
