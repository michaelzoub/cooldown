import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { formatEther } from "viem";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function shortAddress(value?: string, start = 6, end = 4) {
  if (!value) return "—";
  return `${value.slice(0, start)}…${value.slice(-end)}`;
}

export function formatMon(value?: bigint, maximumFractionDigits = 4) {
  if (value === undefined) return "—";
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits,
  }).format(Number(formatEther(value)));
}

export function formatDuration(seconds?: bigint | number) {
  if (seconds === undefined) return "—";
  const total = Number(seconds);
  if (total < 60) return `${total}s`;
  if (total < 3600) return `${Math.round(total / 60)}m`;
  if (total < 86400) return `${Math.round(total / 3600)}h`;
  const days = total / 86400;
  return `${Number.isInteger(days) ? days : days.toFixed(1)}d`;
}

export function formatTimestamp(seconds: bigint | number) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(Number(seconds) * 1000));
}

export function friendlyError(error: unknown) {
  const candidate = error as {
    shortMessage?: string;
    details?: string;
    message?: string;
  };
  const message = candidate?.shortMessage ?? candidate?.details ?? candidate?.message;
  if (!message) return "The transaction could not be completed.";
  if (/user rejected|denied transaction|rejected the request/i.test(message)) {
    return "You chose not to sign. Nothing changed.";
  }
  if (/0xf4d678b8|InsufficientBalance/i.test(message)) {
    return "The withdrawal is larger than the vault’s current onchain balance. Refresh the vault balance and choose a smaller amount.";
  }
  if (/InvalidWithdrawalAmount/i.test(message)) {
    return "Enter a withdrawal amount greater than zero.";
  }
  if (/NotOwner/i.test(message)) {
    return "Only the wallet that owns this vault can withdraw.";
  }
  if (/VaultIsFrozen/i.test(message)) {
    return "This vault is frozen, so normal withdrawals are disabled.";
  }
  if (/DailyAllowanceExceeded/i.test(message)) {
    return "This transfer exceeds today’s remaining allowance.";
  }
  if (/DestinationNotApproved/i.test(message)) {
    return "This destination is not currently approved.";
  }
  if (/wrong network|chain mismatch|does not match the target chain/i.test(message)) {
    return "Switch your wallet to Monad mainnet before continuing.";
  }
  if (/ChangeNotReady/i.test(message)) {
    return "This request is still cooling down. Your current rule remains active.";
  }
  return message.length > 180 ? `${message.slice(0, 177)}…` : message;
}
