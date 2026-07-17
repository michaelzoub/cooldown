# Cooldown threat model

## Security objective

Funds deposited in a Cooldown vault should move only under the owner's active onchain policy, with protection-strengthening actions available immediately and protection-weakening actions delayed, visible, cancellable, and explicitly reconfirmed.

## Assets

- Native MON held by each `CooldownVault`
- Active daily limit, cooldown, destination approvals, frozen state, and safe address
- Pending change timing and requested values
- Owner authorization and wallet signatures
- Truthful distinction between active and pending state in the client

## Trust boundaries

- The owner wallet is trusted to protect its key and sign intentionally.
- The deployed bytecode and Monad consensus are trusted for enforcement.
- The safe address is user-selected and trusted to remain controlled by the user.
- The frontend, RPC, explorer, event watcher, and local onboarding preference are not trusted for enforcement.
- There is no operator, platform wallet, proxy admin, or upgrade key. An optional guardian can only freeze and cancel pending risky changes; it cannot move funds or alter policy.

## Adversaries

1. An impulsive but authenticated owner trying to weaken rules immediately.
2. A compromised frontend or RPC attempting to misrepresent state or prepare a harmful transaction.
3. An external attacker probing authorization, reentrancy, timing, accounting, or replacement behavior.
4. A thief with the owner key.
5. A malicious or compromised safe/destination address.

## Controls

### Immediate policy bypass

Every weakening action is represented by an explicit change type. Requesting stores the request-time cooldown and `executeAfter`; execution requires the safer of request-time and current cooldown. Reducing the active cooldown cannot accelerate older requests. There is no generic policy setter or arbitrary execution function.

### Pending-state confusion

Pending changes never mutate active storage. Each policy key has one active pending request. Replacement marks the previous request superseded and restarts the cooldown. Cancellation is immediate. Execution checks both pending status and the key's active request ID, preventing stale, cancelled, replaced, or duplicate execution.

### Safe-address substitution

Emergency exit reads only `safeAddress`. A pending safe-address change is stored separately and cannot affect exit until executed after cooldown.

### Unauthorized calls

The owner is immutable and every policy or withdrawal function checks `msg.sender`. There is no ownership transfer or renounce path. Factory creation binds ownership to the calling wallet and permits one vault per owner.

### Reentrancy and failed sends

Withdrawals and emergency exit use OpenZeppelin `ReentrancyGuard` and `Address.sendValue`. Withdrawal accounting updates before value transfer. A failed transfer reverts the whole transaction and accounting change.

### Daily accounting

The vault uses UTC day epochs derived from `block.timestamp / 1 days`. A new day resets spending lazily on the next withdrawal; the view reports the full new allowance before that write. Lowering a limit below already-spent value makes remaining allowance zero without underflow.

### Frontend compromise

Wallets display and sign the actual contract call. The contract rejects invalid calls regardless of UI. The client labels active and requested state separately, waits for two confirmations, refetches chain state after receipts, and presents RPC activity as a convenience rather than authority.

### Monad gas behavior

Monad charges against gas limit. Client writes first estimate the exact contract call and apply only a 10% buffer instead of using a broad hardcoded ceiling.

## Residual risks and known limits

- The contracts are unaudited. Tests are not a substitute for professional review or formal verification.
- A thief with the owner key can use any active allowance and approved destination, freeze, cancel pending protections, initiate weaker rules, and later execute them. Cooldown adds time; it does not restore a compromised key.
- If the safe address is lost or compromised, emergency exit may permanently lose funds or send them to an attacker. Changing it is intentionally delayed.
- Once an approved destination is active, transfers to it are allowed within the daily limit until removed.
- An owner can make protections weaker after the full cooldown and explicit reconfirmation. The system creates reflection time, not permanent lockup.
- Block timestamps are validator-provided within consensus rules. Cooldown windows do not require sub-second precision.
- Daily limits reset at UTC boundaries, not rolling 24-hour windows. A user can spend near both sides of midnight.
- Emergency exit intentionally bypasses freeze, destination approvals, and daily allowance, but only to the active safe address.
- Direct MON transfers to the vault are accepted. Accidentally sending other assets is unsupported and may strand them.
- The onchain `changeIds` list grows for the life of the vault. It is read in bounded pages by the client, but storage is not pruned.
- The activity UI scans the most recent 25,000 blocks. Older history needs an indexer; missing activity does not change active state.
- Public RPC outages can make the client unavailable or stale. Direct contract calls through another trusted wallet/client remain possible.
- No deployment in this repository is audited, verified, or endorsed merely because the scripts exist.

## Deployment checklist

- Run all tests with the current Monad Foundry release.
- Review compiler, optimizer, bytecode, and constructor parameters.
- Deploy from a dedicated mainnet key and record the transaction hash.
- Verify factory and every vault on explorers; compare runtime bytecode.
- Configure the exact verified factory address in the client.
- Exercise deposit, approval, withdrawal, guardian freeze/cancellation, and emergency exit with small amounts.
- Obtain an independent smart-contract audit before scaling use beyond controlled deposits.
