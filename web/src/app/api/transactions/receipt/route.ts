import { NextResponse } from "next/server";
import { getAddress, isHash } from "viem";
import { cooldownFactoryAbi, cooldownVaultAbi } from "@/lib/contracts";
import { ingestCanonicalLog } from "@/lib/server/chain-ingestion";
import { getMonadClient, getServerConfig, MONAD_MAINNET_CHAIN_ID } from "@/lib/server/config";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const body = await request.json() as { transactionHash?: string };
    if (!body.transactionHash || !isHash(body.transactionHash)) return NextResponse.json({ error: "Valid transactionHash required" }, { status: 400 });
    const config = getServerConfig();
    const client = getMonadClient(config);
    if (await client.getChainId() !== MONAD_MAINNET_CHAIN_ID) throw new Error("RPC is not Monad mainnet");
    const receipt = await client.getTransactionReceipt({ hash: body.transactionHash });
    if (receipt.status !== "success") return NextResponse.json({ tracked: false, status: "failed" }, { status: 409 });
    let ingested = 0;
    for (const log of receipt.logs) {
      const logAddress = getAddress(log.address);
      let tracked = logAddress === config.factoryAddress;
      if (!tracked) {
        try {
          const owner = await client.readContract({ address: logAddress, abi: cooldownVaultAbi, functionName: "owner" });
          const canonicalVault = await client.readContract({ address: config.factoryAddress, abi: cooldownFactoryAbi, functionName: "vaultOf", args: [owner] });
          tracked = canonicalVault.toLowerCase() === logAddress.toLowerCase();
        } catch {
          tracked = false;
        }
      }
      if (!tracked) continue;
      await ingestCanonicalLog(log, client, config);
      ingested += 1;
    }
    return NextResponse.json({ tracked: true, transactionHash: body.transactionHash, events: ingested });
  } catch (error) {
    console.error("receipt_tracking_failed", { error });
    return NextResponse.json({ error: "Receipt could not be tracked" }, { status: 503 });
  }
}
