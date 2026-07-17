"use client";

import { useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { isAddress, parseEther, type Address } from "viem";
import { useAccount, useReadContract } from "wagmi";
import { ArrowLeft, Check, ChevronDown, Clock3, MapPinCheck, ShieldCheck, Snowflake } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { useVaultAction } from "@/hooks/use-vault-action";
import { useVaultState } from "@/hooks/use-vault-state";
import { cooldownVaultAbi } from "@/lib/contracts";
import { formatDuration, formatMon } from "@/lib/utils";

export default function RulesPage() {
  const params = useParams<{ address: string }>();
  const address = isAddress(params.address) ? (params.address as Address) : undefined;
  const state = useVaultState(address);
  const account = useAccount();
  const [limit, setLimit] = useState("");
  const [cooldown, setCooldown] = useState("");
  const [destination, setDestination] = useState("");
  const [safeAddress, setSafeAddress] = useState("");
  const [guardian, setGuardian] = useState("");
  const [step, setStep] = useState(0);
  const [reviewing, setReviewing] = useState(false);
  const [emergencyAction, setEmergencyAction] = useState<"safe" | "freeze">("safe");
  const action = useVaultAction(address!, state.refetch);
  const destinationAddress = isAddress(destination) ? destination : undefined;
  const approved = useReadContract({ address, abi: cooldownVaultAbi, functionName: "approvedDestination", args: destinationAddress ? [destinationAddress] : undefined, query: { enabled: Boolean(address && destinationAddress) } });

  const parsedLimit = useMemo(() => { try { return limit ? parseEther(limit) : undefined; } catch { return undefined; } }, [limit]);
  const parsedCooldown = cooldown ? BigInt(Math.round(Number(cooldown) * 3600)) : undefined;
  const steps = [
    { label: "Spending allowance", short: "Daily allowance", icon: ShieldCheck },
    { label: "Approved destinations", short: "Destinations", icon: MapPinCheck },
    { label: "Cooldown", short: "Cooldown", icon: Clock3 },
    { label: "Emergency protection", short: "Emergency protection", icon: Snowflake },
  ] as const;
  const StepIcon = steps[step].icon;

  function next() {
    setReviewing(false);
    setStep((current) => Math.min(steps.length - 1, current + 1));
  }

  async function save() {
    let result;
    if (step === 0 && parsedLimit) {
      result = await action.run(parsedLimit < (state.dailyLimit ?? 0n)
        ? { functionName: "lowerDailyLimit", args: [parsedLimit], pending: "Lowering the daily allowance…", success: "The safer daily allowance is active." }
        : { functionName: "requestDailyLimitIncrease", args: [parsedLimit], pending: "Creating a pending allowance request…", success: "The higher allowance is waiting for its safety delay." });
    }
    if (step === 1 && destinationAddress) {
      result = await action.run(approved.data
        ? { functionName: "removeApprovedDestination", args: [destinationAddress], pending: "Removing the destination…", success: "Destination removed immediately." }
        : { functionName: "requestApprovedDestination", args: [destinationAddress], pending: "Creating a destination request…", success: "Destination approval is waiting for its safety delay." });
    }
    if (step === 2 && parsedCooldown) {
      result = await action.run(parsedCooldown > (state.cooldownDuration ?? 0n)
        ? { functionName: "increaseCooldown", args: [parsedCooldown], pending: "Increasing the cooldown…", success: "The longer safety delay is active." }
        : { functionName: "requestCooldownReduction", args: [parsedCooldown], pending: "Creating a cooldown request…", success: "The shorter delay is waiting for confirmation." });
    }
    if (step === 3) {
      if (emergencyAction === "safe" && isAddress(safeAddress)) result = await action.run({ functionName: "requestSafeAddressChange", args: [safeAddress as Address], pending: "Creating a safe-address request…", success: "Safe-address change is waiting for its safety delay." });
      if (emergencyAction === "freeze") result = await action.run(state.frozen
        ? { functionName: "requestUnfreeze", pending: "Creating an unfreeze request…", success: "Unfreezing is waiting for its safety delay." }
        : { functionName: "freeze", pending: "Freezing the vault…", success: "Normal withdrawals are now paused." });
    }
    if (result) {
      setReviewing(false);
      await state.refetch();
    }
  }

  const hasChange = step === 0
    ? Boolean(parsedLimit && parsedLimit !== state.dailyLimit)
    : step === 1
      ? Boolean(destinationAddress)
      : step === 2
        ? Boolean(parsedCooldown && parsedCooldown > 0n && parsedCooldown !== state.cooldownDuration)
        : emergencyAction === "freeze" || Boolean(isAddress(safeAddress) && safeAddress.toLowerCase() !== state.safeAddress?.toLowerCase());

  if (!address) return null;

  return (
    <div className="app-page max-w-4xl">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div className="max-w-2xl"><p className="text-sm font-semibold text-lilac-dark">Rules</p><h1 className="font-display mt-2 text-4xl font-medium tracking-[-0.04em]">Shape how your vault protects you.</h1><p className="mt-3 text-sm leading-6 text-muted">Review one safeguard at a time. Changes that reduce protection wait before they can become active.</p></div><label className="relative block"><span className="sr-only">Jump to rule</span><select value={step} onChange={(event) => { setStep(Number(event.target.value)); setReviewing(false); }} className="min-h-11 appearance-none rounded-[var(--radius-control)] border border-line bg-surface py-2 pl-3 pr-10 text-sm font-semibold"><option value={0}>Spending allowance</option><option value={1}>Approved destinations</option><option value={2}>Cooldown</option><option value={3}>Emergency protection</option></select><ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-muted" /></label></div>

      <div className="mt-6 flex items-center gap-3" aria-label={`Rule ${step + 1} of ${steps.length}`}><div className="h-1.5 flex-1 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-lilac transition-[width] duration-200" style={{ width: `${((step + 1) / steps.length) * 100}%` }} /></div><span className="text-xs font-semibold tabular-nums text-muted">{step + 1} of {steps.length}</span></div>

      <Card className="mt-4 min-h-[28rem] p-4 sm:p-5 lg:h-[28rem] lg:overflow-y-auto lg:overscroll-contain">
        <div className="flex size-9 items-center justify-center rounded-full bg-lilac-soft text-lilac-dark"><StepIcon className="size-4" /></div>
        <p className="mt-4 text-xs font-semibold text-lilac-dark">{step + 1} of {steps.length} · {steps[step].short}</p>
        <h2 className="font-display mt-1 text-2xl font-medium tracking-[-0.03em]">{steps[step].label}</h2>

        {!reviewing ? <div className="step-panel mt-4 w-full">
          {step === 0 ? <><p className="text-sm leading-6 text-muted">This is the most you can withdraw through normal protected transfers each day.</p><div className="mt-5 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] p-4"><p className="text-xs text-muted">Current allowance</p><p className="mt-1 text-xl font-semibold tabular-nums">{formatMon(state.dailyLimit)} MON per day</p></div><label className="mt-5 block text-sm font-semibold" htmlFor="rule-limit">New daily allowance</label><div className="relative mt-2"><Input id="rule-limit" value={limit} onChange={(event) => setLimit(event.target.value)} inputMode="decimal" placeholder="0.00" className="pr-16" /><span className="absolute right-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-muted">MON</span></div>{parsedLimit ? <p className="mt-3 text-sm text-muted">{parsedLimit < (state.dailyLimit ?? 0n) ? "A lower allowance protects more and takes effect as soon as the transaction confirms." : "A higher allowance gives more flexibility, so it waits through your current safety delay."}</p> : null}</> : null}
          {step === 1 ? <><p className="text-sm leading-6 text-muted">Normal withdrawals can only reach addresses you have approved ahead of time.</p><label className="mt-5 block text-sm font-semibold" htmlFor="rule-destination">Destination address</label><Input id="rule-destination" className="mt-2 font-mono text-sm" value={destination} onChange={(event) => setDestination(event.target.value.trim())} placeholder="0x…" />{destinationAddress ? <div className="mt-4 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] p-4 text-sm"><p className="font-semibold">{approved.data ? "Currently approved" : "Not currently approved"}</p><p className="mt-1 text-muted">{approved.data ? "Removing access takes effect immediately." : "Approving a new address waits through the safety delay."}</p></div> : null}</> : null}
          {step === 2 ? <><p className="text-sm leading-6 text-muted">The cooldown gives you time to cancel changes that would make your vault less restrictive.</p><div className="mt-5 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] p-4"><p className="text-xs text-muted">Current safety delay</p><p className="mt-1 text-xl font-semibold">{formatDuration(state.cooldownDuration)}</p></div><label className="mt-5 block text-sm font-semibold" htmlFor="rule-cooldown">New duration in hours</label><Input id="rule-cooldown" className="mt-2" value={cooldown} onChange={(event) => setCooldown(event.target.value)} type="number" min="0.04" step="0.5" placeholder="48" />{parsedCooldown ? <p className="mt-3 text-sm text-muted">{parsedCooldown > (state.cooldownDuration ?? 0n) ? "A longer delay adds protection and takes effect immediately." : "A shorter delay waits through the current cooldown before you can confirm it."}</p> : null}</> : null}
          {step === 3 ? <><p className="text-sm leading-6 text-muted">Choose where an emergency exit sends funds, or pause normal withdrawals if something feels wrong.</p><div className="mt-5 grid grid-cols-2 gap-2 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] p-1.5"><button onClick={() => setEmergencyAction("safe")} className={`min-h-11 whitespace-nowrap rounded-lg px-3 text-sm font-semibold ${emergencyAction === "safe" ? "bg-surface shadow-sm" : "text-muted"}`}>Safe address</button><button onClick={() => setEmergencyAction("freeze")} className={`min-h-11 whitespace-nowrap rounded-lg px-3 text-sm font-semibold ${emergencyAction === "freeze" ? "bg-surface shadow-sm" : "text-muted"}`}>Freeze state</button></div>{emergencyAction === "safe" ? <><div className="mt-5 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] p-4"><p className="text-xs text-muted">Active safe address</p><p className="mt-1 break-all font-mono text-xs font-semibold">{state.safeAddress ?? "—"}</p></div><div className="mt-5 flex flex-wrap items-center justify-between gap-3"><label className="text-sm font-semibold" htmlFor="rule-safe">New safe address</label><Button type="button" size="sm" variant="secondary" disabled={!account.address} onClick={() => account.address && setSafeAddress(account.address)}>Use connected wallet</Button></div><Input id="rule-safe" className="mt-2 font-mono text-sm" value={safeAddress} onChange={(event) => setSafeAddress(event.target.value.trim())} placeholder="0x…" /><p className="mt-3 text-sm text-muted">Changing this address waits through the safety delay.</p></> : <><div className="mt-5 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] p-4"><p className="text-xs text-muted">Current state</p><p className="mt-1 text-xl font-semibold">{state.frozen ? "Normal withdrawals paused" : "Normal withdrawals active"}</p></div><p className="mt-4 text-sm text-muted">{state.frozen ? "Unfreezing waits through the safety delay. Deposits and emergency exit remain available." : "Freezing takes effect immediately. Deposits and emergency exit remain available."}</p></>}</> : null}
        </div> : <div className="step-panel mt-4 w-full"><div className="rounded-[var(--radius-card)] bg-lilac-soft p-4"><p className="text-xs font-semibold text-lilac-dark">Review this change</p><p className="mt-3 font-semibold">{step === 0 ? `${formatMon(state.dailyLimit)} → ${formatMon(parsedLimit)} MON per day` : step === 1 ? `${approved.data ? "Remove" : "Approve"} ${destinationAddress}` : step === 2 ? `${formatDuration(state.cooldownDuration)} → ${formatDuration(parsedCooldown)}` : emergencyAction === "safe" ? `Change safe address to ${safeAddress}` : state.frozen ? "Request normal withdrawals to resume" : "Pause normal withdrawals now"}</p><p className="mt-3 text-sm leading-6 text-muted">{(step === 0 && parsedLimit! > (state.dailyLimit ?? 0n)) || (step === 1 && !approved.data) || (step === 2 && parsedCooldown! < (state.cooldownDuration ?? 0n)) || (step === 3 && (emergencyAction === "safe" || state.frozen)) ? "This reduces a protection, so it will become a pending request. You will need to return after the safety delay and confirm it." : "This adds protection and becomes active as soon as the transaction confirms."}</p></div>{action.phase === "success" ? <p className="mt-4 flex items-center gap-2 text-sm text-sage-strong"><Check className="size-4" /> Change submitted successfully.</p> : null}</div>}

        <div className="sticky bottom-0 mt-4 flex flex-col-reverse justify-between gap-3 border-t border-line bg-surface py-4 sm:flex-row"><Button variant="ghost" disabled={action.isPending || (!reviewing && step === 0)} onClick={() => reviewing ? setReviewing(false) : setStep((current) => Math.max(0, current - 1))}><ArrowLeft className="size-4" /> Back</Button><div className="flex flex-wrap justify-end gap-3"><Button variant="secondary" disabled={step === steps.length - 1 || action.isPending} onClick={next}>Continue</Button>{reviewing ? <Button disabled={action.isPending} onClick={save}>{action.isPending ? action.phase === "awaiting-wallet" ? "Confirm in wallet…" : "Applying change…" : "Save change"}</Button> : <Button disabled={!hasChange} onClick={() => setReviewing(true)}>Review change</Button>}</div></div>
      </Card>

      <Card className="mt-6 max-w-3xl p-5 sm:p-6">
        <p className="text-xs font-semibold text-lilac-dark">Guardian</p>
        <h2 className="font-display mt-2 text-2xl font-medium tracking-[-0.03em]">Add a trusted pause button.</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">A guardian can freeze the vault and cancel pending risky changes. They cannot withdraw, change rules, or trigger the emergency exit.</p>
        <div className="mt-5 rounded-[var(--radius-control)] bg-[var(--surface-subtle)] p-4 text-sm"><p className="text-xs text-muted">Active guardian</p><p className="mt-1 break-all font-mono font-semibold">{state.guardian && state.guardian !== "0x0000000000000000000000000000000000000000" ? state.guardian : "No guardian"}</p></div>
        <label className="mt-5 block text-sm font-semibold" htmlFor="rule-guardian">{state.guardian && state.guardian !== "0x0000000000000000000000000000000000000000" ? "Replacement guardian" : "Guardian address"}</label>
        <Input id="rule-guardian" className="mt-2 font-mono text-sm" value={guardian} onChange={(event) => setGuardian(event.target.value.trim())} placeholder="0x…" aria-invalid={Boolean(guardian && !isAddress(guardian))} />
        {guardian && !isAddress(guardian) ? <p className="mt-2 text-sm text-rose-strong" role="alert">Enter a complete wallet address.</p> : null}
        <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          {state.guardian && state.guardian !== "0x0000000000000000000000000000000000000000" ? <Button variant="ghost" disabled={action.isPending} onClick={() => action.run({ functionName: "requestGuardianChange", args: ["0x0000000000000000000000000000000000000000"], pending: "Creating a guardian-removal request…", success: "Guardian removal is waiting for its safety delay." })}>Request removal</Button> : null}
          <Button disabled={action.isPending || !isAddress(guardian) || guardian.toLowerCase() === state.owner?.toLowerCase()} onClick={() => action.run(state.guardian && state.guardian !== "0x0000000000000000000000000000000000000000" ? { functionName: "requestGuardianChange", args: [guardian as Address], pending: "Creating a guardian-change request…", success: "Guardian change is waiting for its safety delay." } : { functionName: "addGuardian", args: [guardian as Address], pending: "Adding guardian…", success: "Guardian is active immediately." })}>{state.guardian && state.guardian !== "0x0000000000000000000000000000000000000000" ? "Request replacement" : "Add guardian"}</Button>
        </div>
      </Card>
    </div>
  );
}
