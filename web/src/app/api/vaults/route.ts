import { NextResponse } from "next/server";
import { getAddress, isAddress, zeroAddress } from "viem";
import { cooldownFactoryAbi } from "@/lib/contracts";
import { getMonadClient, getServerConfig, MONAD_MAINNET_CHAIN_ID } from "@/lib/server/config";
import { upsertVault } from "@/lib/server/chain-repository";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const ownerValue = new URL(request.url).searchParams.get("owner");
  if (!ownerValue || !isAddress(ownerValue)) return NextResponse.json({ error: "A valid owner address is required" }, { status: 400 });
  try {
    const owner = getAddress(ownerValue);
    const config = getServerConfig();
    const client = getMonadClient(config);
    const chainId = await client.getChainId();
    if (chainId !== MONAD_MAINNET_CHAIN_ID) throw new Error(`RPC chain mismatch: expected 143, received ${chainId}`);
    const factoryCode = await client.getCode({ address: config.factoryAddress });
    if (!factoryCode || factoryCode === "0x") throw new Error("Configured factory has no mainnet code");
    const vault = await client.readContract({
      address: config.factoryAddress,
      abi: cooldownFactoryAbi,
      functionName: "vaultOf",
      args: [owner],
    });
    if (vault === zeroAddress) return NextResponse.json({ chainId, owner, vault: null, source: "onchain" });
    const vaultCode = await client.getCode({ address: vault });
    if (!vaultCode || vaultCode === "0x") throw new Error("Factory returned an address without contract code");
    await upsertVault({ chainId, factoryAddress: config.factoryAddress, owner, vault });
    return NextResponse.json({ chainId, owner, vault, source: "onchain", reconciled: true });
  } catch (error) {
    console.error("vault_reconciliation_failed", { owner: ownerValue, error });
    return NextResponse.json({ error: error instanceof Error ? error.message : "Vault lookup failed" }, { status: 503 });
  }
}
