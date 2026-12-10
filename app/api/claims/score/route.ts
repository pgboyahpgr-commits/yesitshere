import { NextResponse } from "next/server";
import { generate, resolveCredential } from "@/lib/ai";
import { scoreClaims } from "@/lib/claims";
import { rateLimit, tooManyRequests } from "@/lib/rate-limit";
import { claimScoreRequestSchema, readJson } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const limit = rateLimit(request, { scope: "claims", limit: 20, windowMs: 60_000 });
  if (!limit.allowed) return tooManyRequests(limit.retryAfter);

  try {
    const parsed = claimScoreRequestSchema.safeParse(await readJson(request));
    if (!parsed.success) {
      return NextResponse.json({ error: "Private questions and answers are required before comparing." }, { status: 400 });
    }

    const { clues, answers, claims } = parsed.data;
    if (clues.length !== answers.length) {
      return NextResponse.json({ error: "Each private question needs a stored answer." }, { status: 400 });
    }

    const scored = scoreClaims(
      answers,
      claims.map((claim) => ({ id: claim.id, answers: claim.answers })),
    );

    let note =
      "Consistency is a hint, not proof. Similar answers can be guessed, so ask a follow-up privately before you hand anything over.";

    const credential = resolveCredential(request);
    if (credential && scored.length) {
      const result = await generate(credential, {
        system:
          "You advise a finder who is deciding between claimants. You cannot see the correct answers. You must not pick a winner. Be brief, calm and practical.",
        prompt: `A finder posted a found item with ${clues.length} private ownership questions. Two or more people claimed it. Their word-level consistency with the stored answers is: ${scored
          .map((claim) => `${Math.round(claim.score)}%`)
          .join(", ")}. Write ONE sentence reminding the finder how to verify safely (ask a live follow-up question, meet in public, never share codes). Do not name anyone and do not choose a claimant.`,
        maxTokens: 120,
        temperature: 0.3,
      });
      if (result.ok && result.text.trim().length > 20 && result.text.length < 400) {
        note = result.text.trim();
      }
    }

    return NextResponse.json(
      {
        claims: scored,
        note,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json({ error: "Could not compare private evidence." }, { status: 400 });
  }
}
