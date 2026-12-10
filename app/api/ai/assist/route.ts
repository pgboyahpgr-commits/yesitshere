import { NextResponse } from "next/server";
import { generate, resolveCredential } from "@/lib/ai";
import { rateLimit, tooManyRequests } from "@/lib/rate-limit";
import { scanText, suggestClues, tidyDescription } from "@/lib/safety";
import { assistRequestSchema, readJson } from "@/lib/validation";
import type { AssistTask } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CATEGORY_HINTS: Record<string, string[]> = {
  Pets: ["dog", "cat", "puppy", "kitten", "corgi", "retriever", "parrot", "rabbit", "collar", "lead", "cage"],
  Phones: ["phone", "iphone", "android", "pixel", "sim", "screen", "handset"],
  Electronics: ["camera", "laptop", "tablet", "airpods", "earbuds", "charger", "watch", "headphones", "kindle"],
  Wallets: ["wallet", "purse", "cardholder", "cards", "cash", "notes"],
  Keys: ["key", "keys", "fob", "keyring", "charm"],
  Bags: ["bag", "backpack", "rucksack", "tote", "handbag", "satchel", "luggage"],
  Bikes: ["bike", "bicycle", "cycle", "scooter", "helmet", "pedal"],
  Glasses: ["glasses", "spectacles", "sunglasses", "shades", "frames"],
  Jewellery: ["ring", "necklace", "bracelet", "earring", "chain", "locket", "watch"],
  Documents: ["passport", "licence", "license", "id card", "certificate", "folder", "holder"],
};

function localAssist(task: AssistTask, input: Record<string, string>): string {
  const text = [input.title, input.description, input.location].filter(Boolean).join(" ");

  switch (task) {
    case "polish": {
      const tidied = tidyDescription(input.description ?? "");
      const findings = scanText([input.title, input.description].filter(Boolean).join(" "));
      if (!tidied) return "Add a sentence or two about the item and where it went missing.";
      const note = findings.length
        ? `\n\nHeads up: ${findings.map((finding) => finding.advice).join(" ")}`
        : "\n\nNo obvious private details found. Add a photo if it is not identifying.";
      return tidied + note;
    }
    case "suggest-clues": {
      const clues = suggestClues(input.category ?? "Everyday");
      return `Two questions only the owner could answer:\n1. ${clues[0]}\n2. ${clues[1] ?? clues[0]}\n\nKeep the answers out of the public post.`;
    }
    case "safety": {
      const findings = scanText(text);
      if (!findings.length) {
        return "Nothing risky spotted. Public posts are safest when they describe the item without the details that prove ownership.";
      }
      return findings.map((finding) => `• ${finding.label}: ${finding.advice}`).join("\n");
    }
    case "summarize-claims": {
      const note = input.note ?? "";
      return note || "Compare each answer yourself. Similar wording can be guessed — ask one live follow-up before you hand anything over.";
    }
    case "suggest-category": {
      const haystack = text.toLowerCase();
      let best = "Everyday";
      let bestScore = 0;
      for (const [category, hints] of Object.entries(CATEGORY_HINTS)) {
        const score = hints.reduce((total, hint) => (haystack.includes(hint) ? total + 1 : total), 0);
        if (score > bestScore) {
          best = category;
          bestScore = score;
        }
      }
      return best;
    }
    default:
      return "";
  }
}

const PROMPTS: Record<AssistTask, { system: string; prompt: (input: Record<string, string>) => string; max: number }> = {
  polish: {
    system:
      "You help a neighbour write a clear, kind lost-and-found post. Plain English, no emoji spam, never invent details, never add contact information, keep it under 70 words. Return only the rewritten description.",
    prompt: (input) =>
      `Item type: ${input.kind ?? "lost item"}. Category: ${input.category ?? "unknown"}. Title: ${
        input.title ?? ""
      }. Location: ${input.location ?? ""}. Draft description: ${input.description ?? ""}`,
    max: 260,
  },
  "suggest-clues": {
    system:
      "You write private ownership-verification questions for a found item. Questions must be answerable by the owner but not guessable from the public post. Return exactly two questions, numbered 1. and 2., nothing else.",
    prompt: (input) => `Category: ${input.category ?? "Everyday"}. Public post: ${input.description ?? input.title ?? ""}`,
    max: 160,
  },
  safety: {
    system:
      "You are a privacy reviewer for community lost-and-found posts. List only real risks in at most three short bullets. If it is fine, say so in one sentence. No preamble.",
    prompt: (input) => `Post text: ${input.description ?? input.text ?? ""}`,
    max: 160,
  },
  "summarize-claims": {
    system:
      "You help a finder compare private ownership answers. Never pick a winner, never imply certainty. In two short sentences, say which answers line up, that this is only a hint, and what to ask next.",
    prompt: (input) => `Item: ${input.title ?? ""}\nClaim answers: ${input.claims ?? ""}`,
    max: 160,
  },
  "suggest-category": {
    system:
      "Pick the single best category from this list: Pets, Phones, Electronics, Wallets, Keys, Bags, Bikes, Glasses, Jewellery, Documents, Everyday. Reply with the category name only.",
    prompt: (input) => `${input.title ?? ""} ${input.description ?? ""}`,
    max: 12,
  },
};

export async function POST(request: Request) {
  const limit = rateLimit(request, { scope: "assist", limit: 25, windowMs: 60_000 });
  if (!limit.allowed) return tooManyRequests(limit.retryAfter);

  try {
    const parsed = assistRequestSchema.safeParse(await readJson(request));
    if (!parsed.success) return NextResponse.json({ error: "Unknown assistant task." }, { status: 400 });

    const { task, input } = parsed.data;
    const fallback = localAssist(task, input);
    const credential = resolveCredential(request);

    if (!credential) {
      return NextResponse.json(
        { ok: true, engine: "local", text: fallback },
        { headers: { "Cache-Control": "no-store" } },
      );
    }

    const config = PROMPTS[task];
    const result = await generate(credential, {
      system: config.system,
      prompt: config.prompt(input),
      maxTokens: config.max,
      temperature: task === "suggest-clues" || task === "safety" ? 0.3 : 0.4,
    });

    if (!result.ok || !result.text.trim()) {
      return NextResponse.json(
        {
          ok: true,
          engine: "local",
          text: fallback,
          meta: { degraded: "1" },
        },
        { headers: { "Cache-Control": "no-store" } },
      );
    }

    return NextResponse.json(
      { ok: true, engine: "ai", text: result.text.trim().slice(0, 900) },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json({ error: "The assistant could not help with that." }, { status: 400 });
  }
}
