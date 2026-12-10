import type { ClaimScore } from "./types";

/**
 * Private ownership-check scoring.
 *
 * This compares a claimant's wording to the finder's stored answers and reports
 * consistency. It is deliberately conservative and always framed as evidence,
 * never proof: similar answers can be guessed, so a human still decides.
 */

export function normalize(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const NUMBER_WORDS: Record<string, string> = {
  one: "1",
  two: "2",
  three: "3",
  four: "4",
  five: "5",
  six: "6",
  seven: "7",
  eight: "8",
  nine: "9",
  ten: "10",
};

function canonical(value: string): string {
  return normalize(value)
    .split(" ")
    .map((word) => NUMBER_WORDS[word] ?? word)
    .join(" ");
}

export function similarity(expected: string, submitted: string): number {
  const a = canonical(expected);
  const b = canonical(submitted);
  if (!a || !b) return 0;
  if (a === b) return 1;
  if (b.includes(a) || a.includes(b)) {
    return 0.82 + 0.18 * (Math.min(a.length, b.length) / Math.max(a.length, b.length));
  }

  const tokensA = new Set(a.split(" ").filter(Boolean));
  const tokensB = new Set(b.split(" ").filter(Boolean));
  if (tokensA.size === 1 && tokensB.size === 1) return 0;

  let shared = 0;
  for (const token of tokensA) if (tokensB.has(token)) shared += 1;
  if (shared === 0) return 0;

  const jaccard = shared / (tokensA.size + tokensB.size - shared);
  return Math.min(0.95, jaccard);
}

export interface ClaimInput {
  id: string;
  answers: string[];
}

export function scoreClaims(expectedAnswers: string[], claims: ClaimInput[]): ClaimScore[] {
  return claims
    .map((claim) => {
      const marks = expectedAnswers.map((expected, index) => similarity(expected, claim.answers[index] ?? ""));
      const average = marks.length ? marks.reduce((sum, mark) => sum + mark, 0) / marks.length : 0;
      const reasons = marks.map((mark, index) => {
        if (mark >= 0.78) return `Question ${index + 1}: answer matches closely`;
        if (mark >= 0.4) return `Question ${index + 1}: partly right, worth a follow-up`;
        return `Question ${index + 1}: does not match`;
      });
      return {
        id: claim.id,
        score: Math.round(average * 100),
        reasons: reasons.slice(0, 3),
        strong: marks.filter((mark) => mark >= 0.78).length,
      };
    })
    .sort((a, b) => b.score - a.score);
}

export function verdictLabel(score: number): string {
  if (score >= 80) return "Strong fit";
  if (score >= 55) return "Partial fit";
  if (score > 0) return "Weak fit";
  return "No overlap";
}
