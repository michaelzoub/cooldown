# Cooldown demo script

Use Monad mainnet with only a minimal controlled balance and the two-minute demo cooldown. Keep the demo wallet and safe-address wallet visible before recording.

## 1. Frame the problem — 30 seconds

Open `/`.

“Cooldown lets my calm self choose rules that my future self cannot weaken instantly. It is self-custodial: my wallet signs, and the vault contract enforces every rule.”

Point out the experimental, unaudited notice.

## 2. Create the vault — 60 seconds

Open setup.

- Select a support focus and note that it stays local.
- Choose `1 MON` per day.
- Connect the wallet and switch to Monad mainnet.
- Choose `2 minutes · demo`.
- Enter the separate safe-address wallet.
- Optionally add a separate guardian and explain its limited freeze/cancel authority.
- Review and create.

“These are the active rules in the constructor. The platform has no custody key and the vault owner cannot be transferred.”

## 3. Deposit and demonstrate a protection — 60 seconds

Deposit `3 MON` from the overview.

Attempt a withdrawal to an unapproved address.

“This is not a generic app error. The destination protection is doing its job.”

Open Rules, enter that destination, and request approval. Show that the destination is still not active.

## 4. Show pending-state integrity — 60 seconds

Open Pending.

Point out:

- active destination remains unchanged
- requested destination is separate
- exact eligibility time and countdown
- immediate Cancel action
- disabled Confirm action

“Cooldown expiry does not execute anything. It only makes a second owner confirmation available.”

After two minutes, confirm. Return to overview and make a withdrawal under the allowance.

## 5. Strengthen immediately — 30 seconds

Open Rules and lower the daily allowance.

“Stronger protection is active in one transaction. Raising it would create another delayed request.”

Freeze the vault and show that normal withdrawal is blocked.

## 6. Emergency exit — 30 seconds

Open Emergency exit.

Show the full amount, current active safe address, and typed `EXIT` confirmation. Explain that a pending safe-address request cannot change this destination.

Only execute if the demo safe wallet is prepared.

## Close

“Cooldown is a caring but firm boundary: easy to strengthen, slower to weaken, and always enforced by the vault.”
