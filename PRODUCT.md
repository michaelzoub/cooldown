# Cooldown product brief

## Product promise

Cooldown is a self-custodial smart-contract vault on Monad mainnet. It lets someone choose protective money rules while calm, then makes those rules easy to strengthen and deliberately slower to weaken.

The vault never claims to treat or cure harmful behavior. It only protects native MON deposited into that vault. The software is experimental and unaudited.

## Who it is for

Cooldown is for people who want more friction between an impulse and an onchain transfer, including people concerned about gambling, revenge trading, impulsive spending, risky destinations, or general self-control. The selected concern is private, local personalization and never written onchain.

## Safety invariant

> Safer changes happen immediately. Riskier changes require waiting, visibility, and explicit reconfirmation.

Immediate actions are lowering the daily limit, increasing the cooldown, removing an approved destination, adding a guardian, freezing, cancelling a pending change, and exiting to the active safe address.

Delayed actions are raising the daily limit, reducing the cooldown, approving a new destination, changing the safe address, replacing or removing a guardian, and unfreezing. A delayed action is never automatically executed. Its current rule stays active until a second owner transaction executes it.

## Primary journeys

1. A visitor understands the product and its limitations before connecting a wallet.
2. During onboarding, the visitor privately selects what they want help with, chooses a daily limit, connects a wallet, sets a cooldown, safe address, and optional guardian, then reviews everything before creating a vault.
3. On the dashboard, the owner sees protected balance, remaining allowance, active rules, pending changes, and recent onchain activity without confusing requested state for active state.
4. A normal transfer succeeds only when the vault is unfrozen, the destination is approved, the amount is within today's remaining allowance, and the balance is sufficient.
5. A risky rule change creates a visible pending request. The owner can cancel immediately or explicitly execute after the full effective cooldown.
6. Emergency exit sends the entire balance to the current active safe address, including while frozen. A pending safe-address request cannot affect it.

## Source-of-truth rules

- The smart contract is authoritative for policy, balances, pending state, and authorization.
- The connected wallet signs every state-changing transaction.
- The client reads public state and logs directly from Monad mainnet and refetches after receipts.
- Client event watching improves freshness; polling is the fallback. Neither path mutates or overrides contract state.
- Local storage may keep the non-sensitive onboarding concern and an unfinished setup draft only.
- No mock vault, fake transaction, simulated success, or frontend-only rule enforcement is presented as real.

## MVP boundaries

Included: native MON, one vault per wallet, daily allowance, approved destinations, cooldown changes, safe address, constrained guardian controls, freeze/unfreeze, pending request replacement/cancellation/execution, emergency exit, event history, wallet/network states, deploy and verify scripts.

Excluded: ERC-20s, arbitrary execution, plugins, proxies, platform custody, medical claims, and any universal restrictions bypass.

## Success criteria

- Every weakening action takes at least the safer of the request-time cooldown and current active cooldown.
- Pending values never replace active values in labels or calculations.
- Every write path has pending, wallet-rejected, reverted, confirmed, and wrong-network feedback.
- The application remains usable from direct RPC reads when live event watching is unavailable.
- Contract tests cover the policy transitions and adversarial timing cases named in the project brief.
