import { NextResponse } from "next/server";
import { aiConfigured } from "@/lib/ai";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Liveness probe for Cloud Run, Docker health checks and uptime monitors. */
export function GET() {
  return NextResponse.json(
    {
      ok: true,
      service: "yesitshere",
      ai: aiConfigured() ? "server-key" : "byok-or-local",
      time: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
