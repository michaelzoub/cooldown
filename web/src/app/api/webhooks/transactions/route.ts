import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getServerConfig } from "@/lib/server/config";
import { ingestWebhook, parseWebhookPayload, verifyWebhookSignature } from "@/lib/server/chain-ingestion";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const rawBody = await request.text();
  try {
    const config = getServerConfig();
    if (!verifyWebhookSignature(rawBody, request.headers.get("x-cooldown-signature"), config.webhookSigningSecret)) {
      console.warn("webhook_rejected", { reason: "invalid_signature" });
      return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
    }
    const payload = parseWebhookPayload(rawBody);
    const event = await ingestWebhook(payload);
    return NextResponse.json({ accepted: true, transactionHash: event.transactionHash, status: event.status });
  } catch (error) {
    const malformed = error instanceof ZodError || (error instanceof Error && /Malformed webhook JSON/.test(error.message));
    console.error("webhook_ingestion_failed", { error });
    return NextResponse.json(
      { error: malformed ? "Malformed or unsupported webhook payload" : "Webhook event could not be reconciled with Monad mainnet" },
      { status: malformed ? 400 : 409 },
    );
  }
}
