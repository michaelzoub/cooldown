import { NextResponse } from "next/server";
import { verifyBearer } from "@/lib/server/auth";
import { getServerConfig } from "@/lib/server/config";
import { reconcileChain } from "@/lib/server/reconciliation";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const config = getServerConfig();
    if (!verifyBearer(request.headers.get("authorization"), config.reconciliationSecret)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    return NextResponse.json(await reconcileChain());
  } catch (error) {
    console.error("reconciliation_failed", { error });
    return NextResponse.json({ error: error instanceof Error ? error.message : "Reconciliation failed" }, { status: 503 });
  }
}
