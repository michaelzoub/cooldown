import "server-only";

import { getAddress, http, createPublicClient, type Address } from "viem";
import { monad } from "viem/chains";

export const MONAD_MAINNET_CHAIN_ID = 143;

export interface ServerConfig {
  rpcUrl: string;
  factoryAddress: Address;
  factoryDeploymentBlock: bigint;
  confirmationThreshold: number;
  logBlockRange: bigint;
  webhookSigningSecret: string;
  reconciliationSecret: string;
}

function required(name: string) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing required production configuration: ${name}`);
  return value;
}

export function getServerConfig(): ServerConfig {
  const rpcUrl = required("NEXT_PUBLIC_MONAD_RPC_URL");
  const factoryAddress = getAddress(required("NEXT_PUBLIC_FACTORY_ADDRESS"));
  const factoryDeploymentBlock = BigInt(required("MONAD_FACTORY_DEPLOYMENT_BLOCK"));
  const confirmationThreshold = Number(process.env.MONAD_CONFIRMATION_THRESHOLD ?? "5");
  const logBlockRange = BigInt(process.env.MONAD_LOG_BLOCK_RANGE ?? "100");
  if (!Number.isInteger(confirmationThreshold) || confirmationThreshold < 2) {
    throw new Error("MONAD_CONFIRMATION_THRESHOLD must be an integer of at least 2");
  }
  if (logBlockRange < 1n || logBlockRange > 10_000n) {
    throw new Error("MONAD_LOG_BLOCK_RANGE must be between 1 and 10000 blocks");
  }
  return {
    rpcUrl,
    factoryAddress,
    factoryDeploymentBlock,
    confirmationThreshold,
    logBlockRange,
    webhookSigningSecret: required("WEBHOOK_SIGNING_SECRET"),
    reconciliationSecret: required("RECONCILIATION_SECRET"),
  };
}

export function getMonadClient(config = getServerConfig()) {
  return createPublicClient({ chain: monad, transport: http(config.rpcUrl) });
}
