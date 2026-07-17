"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { isAddress, parseEther } from "viem";
import { useAccount, usePublicClient, useReadContract, useWriteContract } from "wagmi";
import { monad } from "wagmi/chains";
import { z } from "zod";
import { toast } from "sonner";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Check,
  CircleDollarSign,
  Clock3,
  Gamepad2,
  Gauge,
  LockKeyhole,
  LoaderCircle,
  RouteOff,
  Shield,
  ShieldAlert,
  ShieldCheck,
  WalletCards,
} from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { OnboardingStepper } from "@/components/onboarding-stepper";
import { NetworkWarning } from "@/components/network-warning";
import { WalletButton } from "@/components/wallet-button";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cooldownFactoryAbi, factoryAddress, transactionConfirmations } from "@/lib/contracts";
import { cn, friendlyError, formatDuration } from "@/lib/utils";
import { resolveVaultRoute } from "@/lib/vault-routing";

const problems = [
  { id: "gambling", label: "Gambling", icon: Gamepad2, note: "Put space between an urge and access to funds." },
  { id: "trading", label: "Trading / revenge trading", icon: Gauge, note: "Keep a firm boundary after a stressful market moment." },
  { id: "spending", label: "Impulsive spending", icon: CircleDollarSign, note: "Leave room for plans without opening everything." },
  { id: "destinations", label: "Risky destinations", icon: RouteOff, note: "Send only to addresses you approved while calm." },
  { id: "general", label: "General self-control", icon: Shield, note: "Add a steady pause to onchain decisions." },
] as const;

const cooldownOptions = [
  { label: "2 minutes", value: 120, demo: true },
  { label: "5 minutes", value: 300, demo: true },
  { label: "10 minutes", value: 600, demo: true },
  { label: "24 hours", value: 86_400 },
  { label: "48 hours", value: 172_800 },
  { label: "72 hours", value: 259_200 },
  { label: "7 days", value: 604_800 },
] as const;

const stepContent = [
  {
    eyebrow: "Step 1 of 3",
    title: "What would you like help with?",
    description: "Your choice stays on this device. It is never written onchain.",
  },
  {
    eyebrow: "Step 2 of 3",
    title: "Choose a daily allowance",
    description: "Set how much this vault can send in one day before transfers are blocked.",
  },
  {
    eyebrow: "Step 3 of 3",
    title: "Connect and create your vault",
    description: "Review each protection before asking your wallet to create the contract.",
  },
] as const;

const zeroAddress = "0x0000000000000000000000000000000000000000";
const addressSchema = z
  .string()
  .refine(isAddress, "Enter a complete wallet address.")
  .refine((value) => value.toLowerCase() !== zeroAddress, "Use a non-zero wallet address.");

const onboardingDraftSchema = z.object({
  version: z.literal(1),
  step: z.number().int().min(1).max(3),
  problem: z.string().optional(),
  dailyLimit: z.string(),
  safeAddress: z.string(),
  guardian: z.string().default(""),
  cooldown: z.number().int().positive(),
});

const onboardingDraftKey = "cooldown:onboarding-draft";

export default function OnboardingPage() {
  const router = useRouter();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const hasMounted = useRef(false);
  const creationInFlight = useRef(false);
  const [step, setStep] = useState(1);
  const [problem, setProblem] = useState<string>();
  const [dailyLimit, setDailyLimit] = useState("1");
  const [safeAddress, setSafeAddress] = useState("");
  const [guardian, setGuardian] = useState("");
  const [cooldown, setCooldown] = useState(172_800);
  const [isCreating, setIsCreating] = useState(false);
  const [draftLoaded, setDraftLoaded] = useState(false);
  const { address, chainId } = useAccount();
  const publicClient = usePublicClient();
  const { writeContractAsync } = useWriteContract();
  const {
    data: existingVault,
    isLoading: isCheckingVault,
    isError: isVaultLookupError,
    refetch: refetchExistingVault,
  } = useReadContract({
    address: factoryAddress,
    abi: cooldownFactoryAbi,
    functionName: "vaultOf",
    args: address ? [address] : undefined,
    query: { enabled: Boolean(factoryAddress && address) },
  });
  const {
    data: factoryVersion,
    isLoading: isCheckingFactoryVersion,
    isError: isFactoryVersionError,
  } = useReadContract({
    address: factoryAddress,
    abi: cooldownFactoryAbi,
    functionName: "factoryVersion",
    query: { enabled: Boolean(factoryAddress) },
  });

  const limitError = useMemo(() => {
    try {
      return parseEther(dailyLimit) > 0n ? undefined : "Choose an amount above 0 MON.";
    } catch {
      return "Enter a valid MON amount.";
    }
  }, [dailyLimit]);

  const safeError = safeAddress ? addressSchema.safeParse(safeAddress).error?.issues[0]?.message : undefined;
  const guardianError = guardian
    ? addressSchema.safeParse(guardian).error?.issues[0]?.message ?? (guardian.toLowerCase() === address?.toLowerCase() ? "Guardian must be a different wallet." : undefined)
    : undefined;
  const selectedProblem = problems.find((item) => item.id === problem);
  const hasExistingVault = Boolean(existingVault && existingVault !== zeroAddress);
  const vaultLookupBlocked = Boolean(address && factoryAddress && (isCheckingVault || isVaultLookupError));
  const activeStep = stepContent[step - 1];
  const vaultRouteState = resolveVaultRoute({
    connected: Boolean(address),
    chainId,
    loading: isCheckingVault,
    error: isVaultLookupError,
    vault: existingVault,
  });

  useEffect(() => {
    let draft: z.infer<typeof onboardingDraftSchema> | undefined;
    try {
      const stored = localStorage.getItem(onboardingDraftKey);
      const parsed = onboardingDraftSchema.safeParse(stored ? JSON.parse(stored) : undefined);
      if (parsed.success) draft = parsed.data;
    } catch {
      localStorage.removeItem(onboardingDraftKey);
    }

    const restoreDraft = window.setTimeout(() => {
      if (draft) {
        setStep(draft.step);
        setProblem(draft.problem);
        setDailyLimit(draft.dailyLimit);
        setSafeAddress(draft.safeAddress);
        setGuardian(draft.guardian);
        setCooldown(draft.cooldown);
      }
      setDraftLoaded(true);
    }, 0);

    return () => window.clearTimeout(restoreDraft);
  }, []);

  useEffect(() => {
    if (!draftLoaded) return;
    localStorage.setItem(onboardingDraftKey, JSON.stringify({
      version: 1,
      step,
      problem,
      dailyLimit,
      safeAddress,
      guardian,
      cooldown,
    }));
  }, [cooldown, dailyLimit, draftLoaded, guardian, problem, safeAddress, step]);

  useEffect(() => {
    if (!hasMounted.current) {
      hasMounted.current = true;
      return;
    }
    contentRef.current?.scrollTo({ top: 0 });
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  useEffect(() => {
    if (!hasExistingVault || !existingVault) return;
    localStorage.removeItem(onboardingDraftKey);
    localStorage.setItem("cooldown:last-vault", existingVault);
    router.replace(`/vault/${existingVault}`);
  }, [existingVault, hasExistingVault, router]);

  async function createVault() {
    if (creationInFlight.current) return;
    if (!factoryAddress) {
      toast.error("The factory address is not configured yet.");
      return;
    }
    if (!address || chainId !== monad.id || !publicClient) {
      toast.error("Connect your wallet on Monad mainnet first.");
      return;
    }
    const safe = addressSchema.safeParse(safeAddress);
    if (!safe.success || guardianError || limitError || vaultLookupBlocked || hasExistingVault) return;

    creationInFlight.current = true;
    setIsCreating(true);
    try {
      const request = {
        address: factoryAddress,
        abi: cooldownFactoryAbi,
        functionName: "createVault" as const,
        args: [safe.data as `0x${string}`, parseEther(dailyLimit), BigInt(cooldown), (guardian || zeroAddress) as `0x${string}`] as const,
        account: address,
      };
      await publicClient.simulateContract(request);
      const estimate = await publicClient.estimateContractGas(request);
      const hash = await writeContractAsync({ ...request, gas: estimate + estimate / 10n });
      const toastId = toast.loading("Creating your vault…", {
        description: "Waiting for Monad’s verified-state confirmation threshold.",
      });
      const receipt = await publicClient.waitForTransactionReceipt({
        hash,
        confirmations: transactionConfirmations,
        onReplaced: (replacement) => toast.message(replacement.reason === "cancelled" ? "Vault creation was cancelled in your wallet. No vault was created." : "Your wallet replaced this transaction. Confirming the replacement onchain…"),
      });
      if (receipt.status !== "success") throw new Error("Vault creation reverted onchain.");
      const vault = await publicClient.readContract({
        address: factoryAddress,
        abi: cooldownFactoryAbi,
        functionName: "vaultOf",
        args: [address],
      });
      localStorage.removeItem(onboardingDraftKey);
      localStorage.setItem("cooldown:last-vault", vault);
      await fetch(`/api/vaults?owner=${address}`, { cache: "no-store" }).catch(() => undefined);
      toast.success("Your protections are active.", { id: toastId });
      router.replace(`/vault/${vault}`);
    } catch (error) {
      toast.error(friendlyError(error));
    } finally {
      creationInFlight.current = false;
      setIsCreating(false);
    }
  }

  if (!factoryAddress) {
    return <main className="grid min-h-[100dvh] place-items-center bg-canvas p-6"><Card className="w-full max-w-md p-6 text-center"><ShieldAlert className="mx-auto size-8 text-rose-strong" /><h1 className="mt-4 font-display text-balance text-3xl font-medium">Mainnet deployment is not configured</h1><p className="mt-3 text-pretty text-sm leading-6 text-muted">Set NEXT_PUBLIC_FACTORY_ADDRESS to the verified Monad mainnet factory. Cooldown will not fall back to testnet or create a simulated vault.</p></Card></main>;
  }

  if (vaultRouteState === "wrong-network") {
    return <main className="grid min-h-[100dvh] place-items-center bg-canvas p-6"><Card className="w-full max-w-md p-6 text-center"><ShieldAlert className="mx-auto size-8 text-sand-strong" /><h1 className="mt-4 font-display text-balance text-3xl font-medium">Switch to Monad mainnet</h1><p className="mt-3 text-pretty text-sm leading-6 text-muted">Vault ownership is resolved only from Monad mainnet. Setup stays hidden until the wallet is on the canonical network.</p><div className="mt-6 flex justify-center"><WalletButton /></div></Card></main>;
  }

  if (vaultRouteState === "checking" || vaultRouteState === "dashboard") {
    return <main className="grid min-h-[100dvh] place-items-center bg-canvas p-6" aria-live="polite"><div className="text-center"><LoaderCircle className="mx-auto size-6 animate-spin text-lilac-dark" /><h1 className="mt-4 font-display text-2xl font-medium">{hasExistingVault ? "Opening your vault…" : "Checking Monad mainnet…"}</h1><p className="mt-2 text-sm text-muted">Onchain ownership is checked before setup is shown.</p></div></main>;
  }

  if (vaultRouteState === "error") {
    return <main className="grid min-h-[100dvh] place-items-center bg-canvas p-6"><Card className="w-full max-w-md p-6 text-center"><ShieldAlert className="mx-auto size-8 text-rose-strong" /><h1 className="mt-4 font-display text-balance text-3xl font-medium">Vault lookup unavailable</h1><p className="mt-3 text-pretty text-sm leading-6 text-muted">Setup is paused because the app could not prove that this wallet has no vault. No vault will be recreated.</p><Button className="mt-6" onClick={() => refetchExistingVault()}>Try again</Button></Card></main>;
  }

  if (!isCheckingFactoryVersion && (isFactoryVersionError || factoryVersion !== 2n)) {
    return <main className="grid min-h-[100dvh] place-items-center bg-canvas p-6"><Card className="w-full max-w-md p-6 text-center"><ShieldAlert className="mx-auto size-8 text-rose-strong" /><h1 className="mt-4 font-display text-balance text-3xl font-medium">Configured factory is outdated</h1><p className="mt-3 text-pretty text-sm leading-6 text-muted">This app requires a verified Cooldown factory version 2. Vault creation is disabled until the deployed factory address is updated.</p></Card></main>;
  }

  const stepDescription = step === 2 && selectedProblem
    ? `Choose a calm, daily boundary for ${selectedProblem.label.toLowerCase()} moments. The contract enforces it onchain.`
    : activeStep.description;

  return (
    <main className="relative isolate flex h-[100svh] h-[100dvh] min-h-0 flex-col overflow-hidden bg-canvas">
      <header className="relative z-10 h-[var(--header-height)] shrink-0 border-b border-line bg-canvas/95">
        <div className="mx-auto flex h-full w-full max-w-[var(--flow-max)] items-center justify-between px-5 sm:px-8">
          <Link
            href="/"
            className="flex items-center gap-2.5 font-semibold tracking-[-0.02em] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lilac-dark"
            aria-label="Cooldown home"
          >
            <BrandMark />
            <span>Cooldown</span>
          </Link>
          <span className="flex items-center gap-2 text-xs font-medium text-muted sm:text-sm">
            <ShieldCheck className="size-4 text-lilac-dark" />
            <span className="hidden sm:inline">Private, local personalization</span>
            <span className="sm:hidden">Private setup</span>
          </span>
        </div>
      </header>

      <div className="relative z-10 mx-auto flex min-h-0 w-full max-w-[var(--flow-max)] flex-1 flex-col px-3 pb-3 sm:px-8 sm:pb-5">
        <div className="mx-auto w-full max-w-[var(--onboarding-max)] shrink-0 py-3 sm:py-4">
          <OnboardingStepper step={step} />
        </div>

        <Card className="mx-auto grid min-h-0 w-full max-w-[var(--onboarding-max)] flex-1 grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden rounded-[var(--radius-card)] border-line bg-surface">
          <div className="shrink-0 border-b border-line px-5 py-3.5 sm:px-7 sm:py-4">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-lilac-dark">{activeStep.eyebrow}</p>
            <h1
              id="onboarding-heading"
              ref={headingRef}
              tabIndex={-1}
              className="font-display mt-1 text-[1.75rem] font-medium leading-tight tracking-[-0.035em] outline-none sm:text-[2rem]"
            >
              {activeStep.title}
            </h1>
            <p className="mt-1 max-w-2xl text-xs leading-5 text-muted sm:text-sm">{stepDescription}</p>
          </div>

          <div
            ref={contentRef}
            className="min-h-0 overflow-y-auto overscroll-contain"
            aria-labelledby="onboarding-heading"
          >
            <div key={step} className="step-panel min-h-full p-3 sm:p-5">
              {step === 1 ? (
                <div className="mx-auto grid max-w-3xl gap-2 sm:grid-cols-2" role="group" aria-label="Support focus">
                  {problems.map(({ id, label, icon: Icon, note }, index) => {
                    const selected = problem === id;
                    const descriptionId = `problem-${id}-description`;
                    return (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={selected}
                        aria-describedby={descriptionId}
                        onClick={() => setProblem(id)}
                        className={cn(
                          "selectable-card relative flex min-h-[68px] items-start gap-3 rounded-[var(--radius-compact)] border px-3.5 py-3 text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-dark",
                          index === problems.length - 1 && "sm:col-span-2",
                          selected ? "border-lilac bg-lilac-soft" : "border-line bg-surface hover:bg-[var(--surface-subtle)]",
                        )}
                      >
                        <Icon className="mt-0.5 size-4.5 shrink-0 text-lilac-dark" strokeWidth={1.8} />
                        <span className="min-w-0 pr-6">
                          <strong className="block text-sm font-semibold tracking-[-0.01em]">{label}</strong>
                          <span id={descriptionId} className="mt-0.5 block text-xs leading-4 text-muted">{note}</span>
                        </span>
                        <span
                          className={cn(
                            "absolute right-3 top-3 grid size-5 place-items-center rounded-full border",
                            selected ? "border-lilac-dark bg-lilac-dark text-white" : "border-line text-transparent",
                          )}
                          aria-hidden="true"
                        >
                          <Check className="size-3.5" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : null}

              {step === 2 ? (
                <div className="mx-auto grid max-w-3xl overflow-hidden rounded-[var(--radius-control)] border border-line lg:grid-cols-[1.08fr_0.92fr]">
                  <section className="p-4 sm:p-6">
                    <label className="text-sm font-semibold" htmlFor="daily-limit">Daily allowance</label>
                    <p id="daily-limit-help" className="mt-1 text-xs leading-5 text-muted">The contract enforces this amount in mainnet MON.</p>
                    <div className="mt-5 flex items-end gap-3 border-b border-[var(--border-control)] pb-3 focus-within:border-lilac-dark">
                      <Input
                        id="daily-limit"
                        inputMode="decimal"
                        value={dailyLimit}
                        onChange={(event) => setDailyLimit(event.target.value)}
                        className="h-auto min-w-0 border-0 bg-transparent p-0 font-display text-5xl font-medium leading-none tracking-[-0.04em] focus:ring-0 sm:text-[3.5rem]"
                        aria-invalid={Boolean(limitError)}
                        aria-describedby={limitError ? "daily-limit-help daily-limit-error" : "daily-limit-help"}
                      />
                      <span className="pb-1 text-sm font-semibold text-muted">MON</span>
                    </div>
                    {limitError ? <p id="daily-limit-error" className="mt-2 text-sm text-rose-strong" role="alert">{limitError}</p> : null}

                    <div className="mt-4 grid grid-cols-4 overflow-hidden rounded-[var(--radius-compact)] border border-line divide-x divide-line" aria-label="Allowance presets">
                      {["0.25", "0.5", "1", "2.5"].map((value) => {
                        const selected = dailyLimit === value;
                        return (
                          <button
                            key={value}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => setDailyLimit(value)}
                            className={cn(
                              "selectable-card min-h-10 px-2 text-xs font-semibold focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-lilac-dark",
                              selected ? "bg-lilac-soft text-lilac-dark" : "bg-surface text-muted",
                            )}
                          >
                            {value}
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-3 text-xs">
                      <span className="font-medium text-ink">Mainnet MON</span>
                      <span className="text-right text-muted">No offchain price conversion</span>
                    </div>
                  </section>

                  <section className="flex flex-col border-t border-line bg-canvas/50 p-4 sm:p-6 lg:border-l lg:border-t-0">
                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-lilac-dark">How the boundary works</p>
                    <p className="mt-2 text-sm leading-6 text-muted">Transfers stop when today&apos;s allowance is used. Deposits and stronger protections remain available.</p>
                    <div className="mt-4 divide-y divide-line border-y border-line">
                      <div className="flex gap-3 py-3.5">
                        <ArrowDown className="mt-0.5 size-5 shrink-0 text-sage-strong" />
                        <div>
                          <strong className="text-sm text-sage-strong">Lowering is immediate</strong>
                          <p className="mt-0.5 text-xs leading-5 text-muted">A stricter allowance becomes active in the same transaction.</p>
                        </div>
                      </div>
                      <div className="flex gap-3 py-3.5">
                        <Clock3 className="mt-0.5 size-5 shrink-0 text-sand-strong" />
                        <div>
                          <strong className="text-sm text-sand-strong">Raising requires a wait</strong>
                          <p className="mt-0.5 text-xs leading-5 text-muted">The current limit stays active until the wait ends and you confirm again.</p>
                        </div>
                      </div>
                    </div>
                  </section>
                </div>
              ) : null}

              {step === 3 ? (
                <div className="mx-auto grid max-w-4xl overflow-hidden rounded-[var(--radius-control)] border border-line lg:grid-cols-[1.15fr_0.85fr]">
                  <div className="divide-y divide-line">
                    <section className="p-4">
                      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div className="flex gap-3">
                          <WalletCards className="mt-0.5 size-4.5 shrink-0 text-lilac-dark" />
                          <div>
                            <h2 className="text-sm font-semibold">1. Connect wallet</h2>
                            <p className="mt-0.5 text-xs leading-5 text-muted">Your wallet remains the only owner.</p>
                          </div>
                        </div>
                        <WalletButton />
                      </div>
                      {hasExistingVault ? (
                        <div className="mt-3 rounded-[var(--radius-compact)] bg-sage-soft px-3 py-2 text-xs text-sage-strong">
                          This wallet already has a vault. <Link className="font-semibold underline underline-offset-2" href={`/vault/${existingVault}`}>Open it</Link>
                        </div>
                      ) : null}
                    </section>

                    <section className="p-4">
                      <div className="flex gap-3">
                        <ShieldCheck className="mt-0.5 size-4.5 shrink-0 text-lilac-dark" />
                        <div className="min-w-0 flex-1">
                          <label htmlFor="guardian-address" className="text-sm font-semibold">4. Optional guardian</label>
                          <p id="guardian-address-help" className="mt-0.5 text-xs leading-5 text-muted">A guardian can freeze the vault and cancel pending risky changes, but cannot withdraw or use emergency exit.</p>
                          <Input id="guardian-address" className="mt-3 font-mono text-sm" placeholder="0x… (optional)" value={guardian} onChange={(event) => setGuardian(event.target.value.trim())} aria-invalid={Boolean(guardianError)} aria-describedby={guardianError ? "guardian-address-help guardian-address-error" : "guardian-address-help"} />
                          {guardianError ? <p id="guardian-address-error" className="mt-2 text-sm text-rose-strong" role="alert">{guardianError}</p> : null}
                        </div>
                      </div>
                    </section>

                    <section className="p-4">
                      <div className="flex gap-3">
                        <Clock3 className="mt-0.5 size-4.5 shrink-0 text-lilac-dark" />
                        <div>
                          <h2 className="text-sm font-semibold">2. Choose cooldown duration</h2>
                          <p className="mt-0.5 text-xs leading-5 text-muted">Shortening it later must wait for the active duration.</p>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Cooldown duration">
                        {cooldownOptions.map((option) => {
                          const selected = cooldown === option.value;
                          return (
                            <button
                              key={option.value}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => setCooldown(option.value)}
                              className={cn(
                                "selectable-card min-h-10 whitespace-nowrap rounded-[var(--radius-compact)] border px-2.5 py-1.5 text-xs font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lilac-dark",
                                selected ? "border-lilac bg-lilac-soft text-lilac-dark" : "border-line bg-surface text-muted",
                              )}
                            >
                              {option.label}{"demo" in option && option.demo ? " · demo" : ""}
                            </button>
                          );
                        })}
                      </div>
                    </section>

                    <section className="p-4">
                      <div className="flex gap-3">
                        <LockKeyhole className="mt-0.5 size-4.5 shrink-0 text-lilac-dark" />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <label htmlFor="safe-address" className="text-sm font-semibold">3. Configure safe address</label>
                            <Button
                              type="button"
                              size="sm"
                              variant="secondary"
                              disabled={!address}
                              onClick={() => address && setSafeAddress(address)}
                            >
                              Use connected wallet
                            </Button>
                          </div>
                          <p id="safe-address-help" className="mt-0.5 text-xs leading-5 text-muted">Emergency exit sends the full balance here.</p>
                          <Input
                            id="safe-address"
                            className="mt-3 font-mono text-sm"
                            placeholder="0x…"
                            value={safeAddress}
                            onChange={(event) => setSafeAddress(event.target.value.trim())}
                            aria-invalid={Boolean(safeError)}
                            aria-describedby={safeError ? "safe-address-help safe-address-error" : "safe-address-help"}
                          />
                          {safeError ? <p id="safe-address-error" className="mt-2 text-sm text-rose-strong" role="alert">{safeError}</p> : null}
                        </div>
                      </div>
                    </section>
                  </div>

                  <aside className="border-t border-line bg-lilac-soft/40 p-4 lg:border-l lg:border-t-0">
                    <section>
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="size-4 text-lilac-dark" />
                        <h2 className="text-sm font-semibold">Review protections</h2>
                      </div>
                      <dl className="mt-3 divide-y divide-lilac/15 text-xs">
                        <div className="grid grid-cols-[1fr_auto] gap-3 py-2.5 first:pt-0">
                          <dt className="text-muted">Support focus</dt>
                          <dd className="text-right font-semibold">{selectedProblem?.label ?? "Not selected"}</dd>
                        </div>
                        <div className="grid grid-cols-[1fr_auto] gap-3 py-2.5">
                          <dt className="text-muted">Daily allowance</dt>
                          <dd className="font-semibold tabular-nums">{dailyLimit || "—"} MON</dd>
                        </div>
                        <div className="grid grid-cols-[1fr_auto] gap-3 py-2.5">
                          <dt className="text-muted">Cooldown</dt>
                          <dd className="font-semibold">{formatDuration(cooldown)}</dd>
                        </div>
                        <div className="py-2.5">
                          <dt className="text-muted">Owner wallet</dt>
                          <dd className="mt-1 break-all font-mono font-semibold leading-5">{address ?? "Connect wallet"}</dd>
                        </div>
                        <div className="pt-2.5">
                          <dt className="text-muted">Safe address</dt>
                          <dd className="mt-1 break-all font-mono font-semibold leading-5">{safeAddress || "Not entered"}</dd>
                        </div>
                        <div className="pt-2.5">
                          <dt className="text-muted">Guardian</dt>
                          <dd className="mt-1 break-all font-mono font-semibold leading-5">{guardian || "None"}</dd>
                        </div>
                      </dl>
                    </section>

                    {isVaultLookupError ? (
                      <div className="mt-3 border-t border-sand-strong/20 bg-sand-soft/70 p-3 text-xs leading-5 text-sand-strong" role="alert">
                        Couldn&apos;t verify whether this wallet already has a vault. Creation is paused until the check succeeds.
                      </div>
                    ) : null}

                    {!factoryAddress ? (
                      <div className="mt-3 border-t border-sand-strong/20 bg-sand-soft/70 p-3 text-xs leading-5 text-sand-strong">
                        <strong className="block">Deployment required</strong>
                        Set <code>NEXT_PUBLIC_FACTORY_ADDRESS</code>. Cooldown will not simulate vault creation.
                      </div>
                    ) : null}

                    <NetworkWarning className="mt-3 rounded-none border-x-0 border-b-0 bg-transparent px-0 pb-0 text-xs leading-5" />
                  </aside>
                </div>
              ) : null}
            </div>
          </div>

          <div className="flex min-h-16 items-center justify-between gap-3 border-t border-line bg-surface px-4 py-2.5 [padding-bottom:max(0.625rem,env(safe-area-inset-bottom))] sm:px-6">
            <Button type="button" variant="ghost" onClick={() => step === 1 ? router.push("/") : setStep(step - 1)}>
              <ArrowLeft className="size-4" /> Back
            </Button>
            <span className="hidden text-xs text-muted sm:block">You can review every choice before creation.</span>
            {step < 3 ? (
              <Button type="button" onClick={() => setStep(step + 1)} disabled={(step === 1 && !problem) || (step === 2 && Boolean(limitError))}>
                Continue <ArrowRight className="size-4" />
              </Button>
            ) : (
              <Button
                type="button"
                onClick={createVault}
                disabled={isCreating || !factoryAddress || !address || chainId !== monad.id || Boolean(safeError || guardianError) || !safeAddress || Boolean(limitError) || hasExistingVault || vaultLookupBlocked}
              >
                <LockKeyhole className="size-4" /> {isCreating ? "Creating…" : isCheckingVault ? "Checking wallet…" : "Create vault"}
              </Button>
            )}
          </div>
        </Card>
      </div>
    </main>
  );
}
