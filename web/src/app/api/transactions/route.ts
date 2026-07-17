import { NextResponse } from "next/server";
import { getAddress, isAddress } from "viem";
import { MONAD_MAINNET_CHAIN_ID } from "@/lib/server/config";
import { listVaultEvents } from "@/lib/server/chain-repository";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const vault = new URL(request.url).searchParams.get("vault");
  if (!vault || !isAddress(vault)) return NextResponse.json({ error: "A valid vault address is required" }, { status: 400 });
  try {
    const events = await listVaultEvents(MONAD_MAINNET_CHAIN_ID, getAddress(vault));
    return NextResponse.json({ chainId: MONAD_MAINNET_CHAIN_ID, vault: getAddress(vault), events });
  } catch (error) {
    console.error("transaction_history_failed", { vault, error });
    const databaseMissing = error instanceof Error && error.message.includes("DATABASE_URL");
    return NextResponse.json({
      code: databaseMissing ? "history_store_not_configured" : "transaction_history_unavailable",
      error: databaseMissing
        ? "Activity history needs a configured Postgres database. Set DATABASE_URL and run the migrations."
        : "Transaction history is unavailable",
    }, { status: 503 });
  }
}
