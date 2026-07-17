# Cooldown

Cooldown is a self-custodial, impulse-resistant smart wallet for Monad mainnet. A user deposits native MON into an owner-specific vault, and the vault enforces daily allowances, approved destinations, cooldowns, guardian controls, freezing, delayed policy changes, and emergency exit onchain.

Experimental, unaudited software. Cooldown protects only MON deposited into a Cooldown vault.

## Architecture

```mermaid
flowchart LR
    U["User"] --> W["Wallet"]
    W -->|"signs transactions"| F["Next.js client"]
    F -->|"eth_call, logs, receipts"| R["Monad mainnet RPC"]
    W -->|"signed transaction"| R
    R --> C["CooldownVaultFactory"]
    C --> V["One CooldownVault per owner"]
    V -->|"native MON only"| D["Approved destination"]
    V -->|"full emergency balance"| S["Active safe address"]
    R -. "event watch + polling" .-> F
```

The vault is the enforcement layer and source of truth. The client cannot bypass policy. Event watching and polling only improve freshness.

## Repository

- `contracts/` — Foundry contracts, tests, and deployment script
- `web/` — Next.js App Router client using wagmi, viem, TanStack Query, Zod, Tailwind, and shadcn-style Radix primitives
- `scripts/verify-contract.sh` — MONSKILLS multi-explorer verification helper
- `PRODUCT.md` and `DESIGN.md` — product contract and visual system
- `THREAT_MODEL.md` — security boundaries and residual risk
- `DEMO_SCRIPT.md` and `SUBMISSION.md` — demo and submission handoff

## Prerequisites

- Node.js 22+
- A browser wallet that supports Monad mainnet
- Mainnet MON for the deployer and test wallet
- Monad Foundry:

```bash
curl -L https://foundry.category.xyz | bash
foundryup --network monad
```

Monad mainnet uses chain ID `143`, RPC `https://rpc.monad.xyz`, and [Monadscan](https://monadscan.com/) for exploration.

## Contracts

Install dependencies and run the full suite:

```bash
cd contracts
forge install --no-git OpenZeppelin/openzeppelin-contracts foundry-rs/forge-std
forge test -vvv
```

The suite includes unit, fuzz, replacement/timing, and invariant coverage.

Deploy the factory:

```bash
cd contracts
export MONAD_RPC_URL=https://rpc.monad.xyz
export PRIVATE_KEY=0xYOUR_MAINNET_DEPLOYER_PRIVATE_KEY
forge script script/DeployCooldown.s.sol:DeployCooldown \
  --rpc-url "$MONAD_RPC_URL" \
  --broadcast
```

Do not commit private keys. No factory address is hardcoded and no deployment was performed by this repository build.

Verify the deployed factory with the MONSKILLS verification API:

```bash
./scripts/verify-contract.sh \
  0xYOUR_FACTORY_ADDRESS \
  src/CooldownVaultFactory.sol:CooldownVaultFactory
```

Vaults created by the factory must be verified separately because each is a distinct deployment with constructor arguments. The verification helper intentionally does not guess those arguments.

## Web app

```bash
cd web
cp .env.example .env.local
npm install
npm run dev
```

Set the deployed factory in `web/.env.local`:

```ini
NEXT_PUBLIC_MONAD_RPC_URL=https://rpc.monad.xyz
NEXT_PUBLIC_FACTORY_ADDRESS=0xYOUR_FACTORY_ADDRESS
```

Quality checks:

```bash
npm run typecheck
npm run lint
npm run build
```

If `NEXT_PUBLIC_FACTORY_ADDRESS` is absent or invalid, the UI stays usable as a product preview but explicitly blocks creation with a deployment-required state. It never creates a simulated vault.

## Policy behavior

| Immediate safer action | Delayed riskier action |
|---|---|
| Lower daily limit | Raise daily limit |
| Increase cooldown | Reduce cooldown |
| Remove destination | Add destination |
| Freeze vault | Unfreeze vault |
| Add a guardian | Replace or remove a guardian |
| Cancel pending request | Change safe address |
| Emergency exit to active safe address | — |

Riskier requests use the safer of their request-time cooldown and the current active cooldown. Replacing a request restarts its wait. Expiry never auto-executes; the owner must explicitly confirm.

## Realtime behavior

The client watches contract events through wagmi and refetches direct contract reads. An eight-second read interval and ten-second activity interval provide fallback behavior. This MVP does not run an authoritative offchain service. A hosted SSE watcher can later publish event notifications that only trigger the same refetch path.

## Scope

Native MON only. Guardians can only freeze and cancel pending risky changes; they cannot withdraw, change rules, or use emergency exit. No ERC-20s, arbitrary calls, plugins, proxies, ownership transfer, admin bypass, or medical claims.
