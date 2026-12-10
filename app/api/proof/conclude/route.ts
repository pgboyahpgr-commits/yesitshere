import { NextResponse } from "next/server";
import { z } from "zod";
import { generate, parseJson, resolveCredential } from "@/lib/ai";
import { rateLimit, tooManyRequests } from "@/lib/rate-limit";
import { readJson } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  item: z.object({
    category: z.string().max(40),
    title: z.string().max(140),
    publicDescription: z.string().max(900),
    privateQuestionCount: z.number().int().min(0).max(6),
  }),
  claims: z
    .array(
      z.object({
        label: z.string().max(30),
        confidence: z.number().min(0).max(100),
        strongAnswers: z.number().int().min(0).max(6),
        statements: z.array(z.string().max(300)).max(8),
      }),
    )
    .max(8),
  topIndex: z.number().int().min(0).max(10),
});

interface Conclusion {
  headline?: string;
  reasoning?: string[];
  openQuestions?: string[];
}

export async function POST(request: Request) {
  const limit = rateLimit(request, { scope: "proof", limit: 14, windowMs: 60_000 });
  if (!limit.allowed) return tooManyRequests(limit.retryAfter);

  try {
    const parsed = schema.safeParse(await readJson(request, 24_000));
    if (!parsed.success) return NextResponse.json({ error: "Could not read that evidence." }, { status: 400 });

    const credential = resolveCredential(request);
    if (!credential) return NextResponse.json({ ok: false, error: "No AI key configured." }, { status: 400 });

    const { item, claims, topIndex } = parsed.data;

    const result = await generate(credential, {
      system:
        "You are a neutral evidence clerk for a neighbourhood lost-and-found. You are given anonymised claimants, a deterministic evidence score, and their statements. You never make legal claims, never identity anyone, and never declare ownership as fact. You explain which account the recorded proofs support, what remains unverified, and what to ask next. Plain English, calm, under 120 words total.",
      prompt: `Item category: ${item.category}. Public post: ${item.title} — ${item.publicDescription}
Private checks configured: ${item.privateQuestionCount}
Claimants (already anonymised):
${claims
  .map(
    (claim, index) =>
      `${index === topIndex ? "[best supported]" : ""} ${claim.label}: evidence score ${claim.confidence}%, ${claim.strongAnswers} private checks matched. Statements: ${claim.statements.join(" | ") || "none"}`,
  )
  .join("\n")}

Return JSON only: {"headline":"one short sentence","reasoning":["two to three short evidence bullets"],"openQuestions":["one or two questions to ask next"]}. Do not invent facts. Do not say anyone legally owns the item.`,
      json: true,
      maxTokens: 420,
      temperature: 0.25,
    });

    if (!result.ok) return NextResponse.json({ ok: false, error: "The agent could not write this up." }, { status: 502 });

    const conclusion = parseJson<Conclusion>(result.text);
    if (!conclusion?.headline) return NextResponse.json({ ok: false, error: "The agent returned nothing usable." }, { status: 502 });

    return NextResponse.json(
      {
        ok: true,
        engine: "ai",
        headline: conclusion.headline.slice(0, 160),
        reasoning: (conclusion.reasoning ?? []).filter((line) => typeof line === "string").slice(0, 4).map((line) => line.slice(0, 220)),
        openQuestions: (conclusion.openQuestions ?? [])
          .filter((line) => typeof line === "string")
          .slice(0, 2)
          .map((line) => line.slice(0, 180)),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json({ ok: false, error: "Could not conclude this review." }, { status: 400 });
  }
}
