import type { AiProvider } from "./types";

/**
 * Provider-agnostic AI bridge.
 *
 * Keys can come from two places, in order of preference:
 *   1. BYOK — the visitor's own key, sent per request from the browser and never stored.
 *   2. The deployment's server key (GEMINI_API_KEY / AI_API_KEY / OPENAI_API_KEY ...).
 *
 * The key is never echoed back, logged, or persisted.
 */

export interface AiCredential {
  provider: Exclude<AiProvider, "none">;
  model: string;
  key: string;
  source: "byok" | "server";
}

const PROVIDERS: Exclude<AiProvider, "none">[] = ["gemini", "openai", "anthropic", "openrouter", "groq"];
const SAFE_MODEL = /^[a-zA-Z0-9._:\/-]{1,80}$/;

const ENV_KEYS: Record<string, Exclude<AiProvider, "none">> = {
  GEMINI_API_KEY: "gemini",
  GOOGLE_API_KEY: "gemini",
  OPENAI_API_KEY: "openai",
  ANTHROPIC_API_KEY: "anthropic",
  OPENROUTER_API_KEY: "openrouter",
  GROQ_API_KEY: "groq",
};

const DEFAULT_MODELS: Record<Exclude<AiProvider, "none">, string> = {
  gemini: "gemini-2.5-flash",
  openai: "gpt-4o-mini",
  anthropic: "claude-3-5-haiku-latest",
  openrouter: "google/gemini-2.5-flash",
  groq: "llama-3.3-70b-versatile",
};

export function serverCredential(): AiCredential | null {
  for (const [name, provider] of Object.entries(ENV_KEYS)) {
    const key = process.env[name]?.trim();
    if (!key) continue;
    const model =
      (provider === "gemini" ? process.env.GEMINI_MODEL : process.env.AI_MODEL)?.trim() || DEFAULT_MODELS[provider];
    if (!SAFE_MODEL.test(model)) continue;
    return { provider, model, key, source: "server" };
  }
  return null;
}

export function byokCredential(request: Request): AiCredential | null {
  const key = request.headers.get("x-ai-key")?.trim();
  const provider = request.headers.get("x-ai-provider")?.trim() as Exclude<AiProvider, "none"> | null;
  const model = request.headers.get("x-ai-model")?.trim() || DEFAULT_MODELS[provider ?? "gemini"];
  if (!key || key.length < 12 || key.length > 400) return null;
  if (!provider || !PROVIDERS.includes(provider)) return null;
  if (!SAFE_MODEL.test(model)) return null;
  return { provider, model, key, source: "byok" };
}

export function resolveCredential(request: Request): AiCredential | null {
  return byokCredential(request) ?? serverCredential();
}

export function aiConfigured(): boolean {
  return serverCredential() !== null;
}

interface GenerateOptions {
  system: string;
  prompt: string;
  json?: boolean;
  maxTokens?: number;
  temperature?: number;
}

interface GenerateResult {
  ok: boolean;
  text: string;
  error?: string;
}

async function post(url: string, init: RequestInit): Promise<Response> {
  return fetch(url, { ...init, signal: AbortSignal.timeout(12_000) });
}

export async function generate(cred: AiCredential, options: GenerateOptions): Promise<GenerateResult> {
  const { system, prompt, json = false, maxTokens = 700, temperature = 0.2 } = options;

  try {
    if (cred.provider === "gemini") {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        cred.model,
      )}:generateContent?key=${encodeURIComponent(cred.key)}`;
      const response = await post(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: system }] },
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig: {
            temperature,
            maxOutputTokens: maxTokens,
            ...(json ? { responseMimeType: "application/json" } : {}),
          },
        }),
      });
      if (!response.ok) return { ok: false, text: "", error: `Gemini responded ${response.status}` };
      const data = await response.json();
      const text = data?.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text ?? "").join("") ?? "";
      return { ok: true, text };
    }

    if (cred.provider === "anthropic") {
      const response = await post("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": cred.key,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: cred.model,
          max_tokens: maxTokens,
          temperature,
          system,
          messages: [{ role: "user", content: prompt }],
        }),
      });
      if (!response.ok) return { ok: false, text: "", error: `Anthropic responded ${response.status}` };
      const data = await response.json();
      const text = Array.isArray(data?.content)
        ? data.content.map((block: { text?: string }) => block.text ?? "").join("")
        : "";
      return { ok: true, text };
    }

    const base =
      cred.provider === "openai"
        ? "https://api.openai.com/v1/chat/completions"
        : cred.provider === "openrouter"
          ? "https://openrouter.ai/api/v1/chat/completions"
          : "https://api.groq.com/openai/v1/chat/completions";

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${cred.key}`,
    };
    if (cred.provider === "openrouter") {
      headers["HTTP-Referer"] = "https://yesitshere.app";
      headers["X-Title"] = "yesitshere";
    }

    const response = await post(base, {
      method: "POST",
      headers,
      body: JSON.stringify({
        model: cred.model,
        temperature,
        max_tokens: maxTokens,
        ...(json ? { response_format: { type: "json_object" } } : {}),
        messages: [
          { role: "system", content: system },
          { role: "user", content: prompt },
        ],
      }),
    });
    if (!response.ok) return { ok: false, text: "", error: `Provider responded ${response.status}` };
    const data = await response.json();
    return { ok: true, text: data?.choices?.[0]?.message?.content ?? "" };
  } catch (error) {
    return { ok: false, text: "", error: error instanceof Error ? error.message : "AI request failed" };
  }
}

/** Extracts the first JSON object/array from a model response, tolerating code fences. */
export function parseJson<T>(raw: string): T | null {
  if (!raw) return null;
  const cleaned = raw.replace(/```(?:json)?/gi, "").trim();
  const start = cleaned.search(/[[{]/);
  if (start === -1) return null;
  const end = Math.max(cleaned.lastIndexOf("}"), cleaned.lastIndexOf("]"));
  if (end <= start) return null;
  try {
    return JSON.parse(cleaned.slice(start, end + 1)) as T;
  } catch {
    return null;
  }
}

export async function verifyCredential(
  cred: Pick<AiCredential, "provider" | "model" | "key">,
): Promise<{ ok: boolean; message: string }> {
  const result = await generate({ ...cred, source: "byok" }, {
    system: "You are a connectivity probe. Reply with exactly: ok",
    prompt: "Reply with exactly: ok",
    maxTokens: 12,
    temperature: 0,
  });
  if (!result.ok) return { ok: false, message: result.error ?? "Could not reach the provider." };
  if (!result.text.trim()) return { ok: false, message: "The provider replied with an empty response." };
  return { ok: true, message: `${cred.provider} · ${cred.model}` };
}
