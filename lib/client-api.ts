import type {
  AiSettings,
  AssistResponse,
  AssistTask,
  ClaimScore,
  MatchPair,
  MatchResponse,
} from "./types";

export interface AiProviderStatus {
  configured: boolean;
  provider: string | null;
  model: string | null;
}

function aiHeaders(ai: AiSettings): Record<string, string> {
  if (!ai.enabled || ai.provider === "none" || !ai.apiKey.trim()) return {};
  return {
    "x-ai-key": ai.apiKey.trim(),
    "x-ai-provider": ai.provider,
    "x-ai-model": ai.model,
  };
}

async function postJson<T>(url: string, body: unknown, ai?: AiSettings): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(ai ? aiHeaders(ai) : {}),
    },
    body: JSON.stringify(body),
  });
  const data = (await response.json().catch(() => ({}))) as T & { error?: string };
  if (!response.ok) throw new Error(data?.error || "Something went wrong. Try again.");
  return data;
}

export async function requestMatches(
  items: unknown[],
  ai: AiSettings,
): Promise<MatchResponse & { matches: MatchPair[] }> {
  return postJson<MatchResponse>("/api/matches", { items }, ai);
}

export async function requestClaimScores(
  payload: { clues: string[]; answers: string[]; claims: { id: string; name?: string; answers: string[] }[] },
  ai: AiSettings,
): Promise<{ claims: ClaimScore[]; note: string }> {
  return postJson("/api/claims/score", payload, ai);
}

export async function requestAssist(
  task: AssistTask,
  input: Record<string, string>,
  ai: AiSettings,
): Promise<AssistResponse> {
  return postJson<AssistResponse>("/api/ai/assist", { task, input }, ai);
}

export async function fetchAiStatus(): Promise<AiProviderStatus> {
  const response = await fetch("/api/ai/test", { cache: "no-store" });
  if (!response.ok) return { configured: false, provider: null, model: null };
  return response.json();
}

export async function testAiKey(
  provider: string,
  model: string,
  key: string,
): Promise<{ ok: boolean; message: string }> {
  return postJson("/api/ai/test", { provider, model, key });
}

/** Reads a File into a resized JPEG data URL — keeps local storage small. */
export function fileToImage(file: File, maxEdge = 1000): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Choose an image file."));
      return;
    }
    if (file.size > 12 * 1024 * 1024) {
      reject(new Error("That photo is quite large. Try one under 12MB."));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read that photo."));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("That photo could not be opened."));
      image.onload = () => {
        const scale = Math.min(maxEdge / image.width, maxEdge / image.height, 1);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        const context = canvas.getContext("2d");
        if (!context) {
          reject(new Error("Could not prepare that photo."));
          return;
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
