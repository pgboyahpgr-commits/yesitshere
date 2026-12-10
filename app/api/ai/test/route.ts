import { NextResponse } from "next/server";
import { aiConfigured, serverCredential, verifyCredential } from "@/lib/ai";
import { rateLimit, tooManyRequests } from "@/lib/rate-limit";
import { aiTestRequestSchema, readJson } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Reports whether the deployment ships with its own key, without ever exposing it. */
export async function GET() {
  const cred = serverCredential();
  return NextResponse.json(
    {
      configured: aiConfigured(),
      provider: cred?.provider ?? null,
      model: cred?.model ?? null,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}

/** Validates a visitor-supplied (BYOK) key so Settings can show a truthful status. */
export async function POST(request: Request) {
  const limit = rateLimit(request, { scope: "ai-test", limit: 8, windowMs: 60_000 });
  if (!limit.allowed) return tooManyRequests(limit.retryAfter);

  try {
    const parsed = aiTestRequestSchema.safeParse(await readJson(request, 4_000));
    if (!parsed.success) return NextResponse.json({ ok: false, message: "Check the provider, model and key." }, { status: 400 });

    const result = await verifyCredential(parsed.data);
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ ok: false, message: "Could not test that key." }, { status: 400 });
  }
}
