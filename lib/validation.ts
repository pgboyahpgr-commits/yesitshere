import { z } from "zod";

const shortText = z.string().trim().max(140);
const mediumText = z.string().trim().max(1200);

export const matchItemSchema = z.object({
  id: z.string().trim().min(1).max(80),
  kind: z.enum(["lost", "found"]),
  title: shortText,
  description: mediumText,
  category: z.string().trim().max(40),
  location: z.string().trim().max(140),
  occurredAt: z.string().max(40).optional(),
  createdAt: z.string().max(40).optional(),
  status: z.string().max(20).optional(),
  imageHash: z.string().max(32).optional(),
});

export const matchesRequestSchema = z.object({
  items: z.array(matchItemSchema).max(200),
});

export const claimScoreRequestSchema = z.object({
  clues: z.array(z.string().trim().max(160)).min(1).max(4),
  answers: z.array(z.string().trim().max(220)).min(1).max(4),
  claims: z
    .array(
      z.object({
        id: z.string().trim().max(80),
        name: z.string().trim().max(60).optional(),
        answers: z.array(z.string().trim().max(220)).max(4),
      }),
    )
    .max(40),
});

export const assistTasks = ["polish", "suggest-clues", "safety", "summarize-claims", "suggest-category"] as const;

export const assistRequestSchema = z.object({
  task: z.enum(assistTasks),
  input: z.record(z.string().max(4000)).default({}),
});

export const aiTestRequestSchema = z.object({
  provider: z.enum(["gemini", "openai", "anthropic", "openrouter", "groq"]),
  model: z.string().trim().min(1).max(80),
  key: z.string().trim().min(12).max(400),
});

export type MatchesRequest = z.infer<typeof matchesRequestSchema>;
export type ClaimScoreRequest = z.infer<typeof claimScoreRequestSchema>;
export type AssistRequestInput = z.infer<typeof assistRequestSchema>;

/** Reads a JSON body with a hard size ceiling so big payloads cannot be used to burn CPU. */
export async function readJson(request: Request, maxBytes = 64_000): Promise<unknown> {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > maxBytes) throw new Error("Payload too large");
  const text = await request.text();
  if (text.length > maxBytes) throw new Error("Payload too large");
  if (!text) return {};
  return JSON.parse(text);
}
