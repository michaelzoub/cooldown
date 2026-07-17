import { zeroAddress, type Address } from "viem";
import { monad } from "viem/chains";

export type VaultRouteState = "disconnected" | "wrong-network" | "checking" | "error" | "onboarding" | "dashboard";

export function resolveVaultRoute(input: { connected: boolean; chainId?: number; loading: boolean; error: boolean; vault?: Address }): VaultRouteState {
  if (!input.connected) return "disconnected";
  if (input.chainId !== monad.id) return "wrong-network";
  if (input.loading) return "checking";
  if (input.error) return "error";
  if (input.vault && input.vault !== zeroAddress) return "dashboard";
  return "onboarding";
}
