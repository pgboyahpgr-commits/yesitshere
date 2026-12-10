import { NextResponse } from "next/server";
import { generate, parseJson, resolveCredential } from "@/lib/ai";
import { rankMatches, type MatchInput } from "@/lib/matching";
import { rateLimit, tooManyRequests } from "@/lib/rate-limit";
import { matchesRequestSchema, readJson } from "@/lib/validation";
import type { MatchPair } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface AiReRank {
  pairs?: { index?: number; score?: number; reason?: string }[];
}

export async function POST(request: Request) {
  const limit = rateLimit(request, { scope: "matches", limit: 30, windowMs: 60_000 });
  if (!limit.allowed) return tooManyRequests(limit.retryAfter);

  try {
    const body = await readJson(request);
    const parsed = matchesRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Send a list of up to 200 reports to compare." }, { status: 400 });
    }

    const items: MatchInput[] = parsed.data.items;
    const byId = new Map(items.map((item) => [item.id, item]));
    let matches = rankMatches(items);
    let engine: "local" | "ai" = "local";
    let notice: string | undefined;

    const credential = resolveCredential(request);
    if (credential && matches.length) {
      const candidates = matches.slice(0, 8).map((match, index) => {
        const lost = byId.get(match.lostId);
        const found = byId.get(match.foundId);
        return {
          index,
          lost: { title: lost?.title, details: lost?.description.slice(0, 320), place: lost?.location },
          found: { title: found?.title, details: found?.description.slice(0, 320), place: found?.location },
          category: lost?.category,
        };
      });

      const result = await generate(credential, {
        system:
          "You are a careful lost-and-found assistant. You compare public listing text only. You never assert ownership, never identify people, and never claim a match is confirmed. Reply with JSON only.",
        prompt: `Score each candidate pair 0-100 for how likely the two public reports describe the same physical item. Use only the given public text. Return {"pairs":[{"index":0,"score":0,"reason":"short evidence-based phrase"}]}. Keep each reason under 90 characters and phrase it as evidence, not certainty.\n\n${JSON.stringify(
          candidates,
        )}`,
        json: true,
        maxTokens: 600,
        temperature: 0,
      });

      const ai = result.ok ? parseJson<AiReRank>(result.text) : null;
      if (ai?.pairs?.length) {
        const blended = new Map<number, { score: number; reason?: string }>();
        for (const pair of ai.pairs) {
          if (typeof pair.index !== "number" || typeof pair.score !== "number") continue;
          if (pair.index < 0 || pair.index >= matches.length) continue;
          blended.set(pair.index, {
            score: Math.max(0, Math.min(100, Math.round(pair.score))),
            reason: typeof pair.reason === "string" ? pair.reason.slice(0, 110) : undefined,
          });
        }

        if (blended.size) {
          matches = matches
            .map((match, index): MatchPair => {
              const aiPair = blended.get(index);
              if (!aiPair) return match;
              const score = Math.max(0, Math.min(96, Math.round(match.score * 0.55 + aiPair.score * 0.45)));
              const reasons = [aiPair.reason, ...match.reasons].filter((reason): reason is string => Boolean(reason));
              return { ...match, score, reasons: Array.from(new Set(reasons)).slice(0, 3), engine: "ai" };
            })
            .sort((a, b) => b.score - a.score);
          engine = "ai";
          notice = "Re-ranked by your AI key. Still evidence, not a verdict.";
        }
      } else if (credential.source === "byok") {
        notice = "Your AI key could not be used just now, so these are local matches.";
      }
    }

    if (!notice) {
      notice = matches.length
        ? "Ranked by shared details, place and timing. Always verify privately."
        : "No close pairs yet. New reports are compared as they arrive.";
    }

    return NextResponse.json({ matches, engine, notice }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Could not compare reports." }, { status: 400 });
  }
}
