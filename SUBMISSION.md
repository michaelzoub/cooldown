# Cooldown submission

## One-line pitch

Cooldown is a self-custodial Monad vault that helps your calm self protect your future self by making money rules easy to strengthen and slower to weaken.

## Problem

Wallets optimize for immediate action. That is useful until someone is gambling, revenge trading, spending impulsively, or about to send funds somewhere they already know is risky. A warning dialog is easy to dismiss because the same impulsive moment controls both the decision and the escape hatch.

## Solution

Cooldown moves the boundary onchain. A user deposits native MON and chooses a daily limit, approved destinations, cooldown, safe address, and optional guardian. Stronger protections apply immediately. Weaker protections become visible pending requests, wait through the safer applicable cooldown, and still require a second explicit owner transaction.

## What is built

- `CooldownVaultFactory` with one vault per owner
- Native MON deposits and allowance-limited withdrawals
- Approved destination enforcement
- Immediate lower-limit, longer-cooldown, destination removal, freeze, cancellation, and emergency exit
- Delayed limit increase, cooldown reduction, destination approval, safe-address change, and unfreeze
- Guardian: immediate addition; delayed replacement or removal; freeze/cancel only
- Replacement requests that restart cooldown
- Active-safe-address-only emergency exit
- Next.js landing, private onboarding personalization, wallet/network handling, overview, rules, pending, activity, and typed emergency confirmation
- Direct RPC state reads, event watching, receipt refetch, and polling fallback
- Monad-aware gas estimation with a 10% buffer
- 31 passing contract tests including fuzz, invariants, and guardian authority boundaries
- Deployment and multi-explorer verification scripts

## Integrity

There is no mock vault, fake transaction success, arbitrary contract execution, proxy, platform custody key, ownership-transfer escape hatch, or restrictions-disable function. An unconfigured deployment is shown as unconfigured.

## Network

Monad mainnet, chain ID `143`. Deploy, verify, and then set the factory address using the documented scripts.

## Limitations

Experimental and unaudited. Native MON only. No tokens, rolling 24-hour limit, or indexer-backed long-term history. Cooldown is not treatment and cannot guarantee prevention of harmful behavior.

## Why Monad

Monad preserves EVM compatibility while providing fast block cadence and finality, making a two-transaction safety flow feel responsive without moving enforcement offchain. The project uses Monad Foundry and viem `2.55.1`.
