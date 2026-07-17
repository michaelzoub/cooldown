import "server-only";

import type { Address, Hash, Log } from "viem";
import { getMonadClient, getServerConfig, MONAD_MAINNET_CHAIN_ID } from "@/lib/server/config";
import { getSyncCursor, listVaultAddresses, markMissingEventsReorged, setSyncCursor } from "@/lib/server/chain-repository";
import { ingestCanonicalLog } from "@/lib/server/chain-ingestion";

export async function reconcileChain() {
  const config = getServerConfig();
  const client = getMonadClient(config);
  const chainId = await client.getChainId();
  if (chainId !== MONAD_MAINNET_CHAIN_ID) throw new Error(`RPC chain mismatch: expected 143, received ${chainId}`);
  const factoryCode = await client.getCode({ address: config.factoryAddress });
  if (!factoryCode || factoryCode === "0x") throw new Error("Configured mainnet factory address has no contract code");

  const latest = await client.getBlockNumber();
  if (latest < BigInt(config.confirmationThreshold)) return { scanned: 0, latest: latest.toString() };
  const target = latest - BigInt(config.confirmationThreshold - 1);
  const currentCursor = await getSyncCursor(MONAD_MAINNET_CHAIN_ID, config.factoryAddress);
  let fromBlock = currentCursor === undefined ? config.factoryDeploymentBlock : currentCursor + 1n;
  let scanned = 0;
  let ingested = 0;

  while (fromBlock <= target) {
    const toBlock = fromBlock + config.logBlockRange - 1n > target ? target : fromBlock + config.logBlockRange - 1n;
    const factoryLogs = await client.getLogs({ address: config.factoryAddress, fromBlock, toBlock });
    for (const log of factoryLogs) {
      await ingestCanonicalLog(log as Log<bigint, number, false>, client, config);
      ingested += 1;
    }
    const vaults = await listVaultAddresses(MONAD_MAINNET_CHAIN_ID, config.factoryAddress);
    const vaultLogs = vaults.length
      ? await client.getLogs({ address: vaults as Address[], fromBlock, toBlock })
      : [];
    for (const log of vaultLogs) {
      await ingestCanonicalLog(log as Log<bigint, number, false>, client, config);
      ingested += 1;
    }
    const canonicalKeys = [...factoryLogs, ...vaultLogs].map(
      (log) => `${log.transactionHash?.toLowerCase()}:${log.logIndex}`,
    );
    await markMissingEventsReorged(MONAD_MAINNET_CHAIN_ID, fromBlock, toBlock, canonicalKeys);
    const block = await client.getBlock({ blockNumber: toBlock });
    await setSyncCursor(MONAD_MAINNET_CHAIN_ID, config.factoryAddress, toBlock, block.hash as Hash);
    scanned += Number(toBlock - fromBlock + 1n);
    fromBlock = toBlock + 1n;
  }
  console.info("chain_reconciliation_complete", { chainId, latest: latest.toString(), scanned, ingested });
  return { scanned, ingested, latest: latest.toString(), finalizedThrough: target.toString() };
}
