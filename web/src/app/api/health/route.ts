import { NextResponse } from "next/server";
import { getDatabase } from "@/lib/server/db";
import { getMonadClient, getServerConfig, MONAD_MAINNET_CHAIN_ID } from "@/lib/server/config";

export const runtime = "nodejs";

export async function GET() {
  try {
    const config = getServerConfig();
    const client = getMonadClient(config);
    const [chainId, code] = await Promise.all([
      client.getChainId(),
      client.getCode({ address: config.factoryAddress }),
      getDatabase()`SELECT 1`,
    ]);
    if (chainId !== MONAD_MAINNET_CHAIN_ID) throw new Error(`RPC chain mismatch: expected 143, received ${chainId}`);
    if (!code || code === "0x") throw new Error("Configured factory has no mainnet code");
    return NextResponse.json({ ok: true, chainId, factoryAddress: config.factoryAddress, confirmationThreshold: config.confirmationThreshold });
  } catch (error) {
    return NextResponse.json({ ok: false, error: error instanceof Error ? error.message : "Health check failed" }, { status: 503 });
  }
}
