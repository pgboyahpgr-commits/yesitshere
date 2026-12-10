import { hashSimilarity } from "./image-hash";
import type { MatchPair } from "./types";

/**
 * Explainable, deterministic matcher.
 *
 * It never decides anything for a human: it only proposes pairs and says why.
 * The AI pass (if a key is configured) re-ranks these candidates, it never adds
 * pairs that the deterministic pass would not consider.
 */

const STOP = new Set(
  `the a an and or of for to at on in by near with from my our their this that was were is are be been have has had
   lost found missing item items very really just small large little please help looking owner owners
   set pair one two three we i you it its my me he she they them there here
   about after before around today yesterday tonight morning evening night pm am o clock street road lane park`
    .split(/\s+/)
    .filter(Boolean),
);

export interface MatchInput {
  id: string;
  kind: "lost" | "found";
  title: string;
  description: string;
  category: string;
  location: string;
  occurredAt?: string;
  createdAt?: string;
  status?: string;
  imageHash?: string;
}

export function tokenize(value: string): string[] {
  return (value.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((word) => word.length > 2 && !STOP.has(word));
}

function unique(words: string[]): string[] {
  return Array.from(new Set(words));
}

export function overlap(a: string[], b: string[]): number {
  if (!a.length || !b.length) return 0;
  const setB = new Set(b);
  let shared = 0;
  for (const word of new Set(a)) if (setB.has(word)) shared += 1;
  return shared / Math.min(new Set(a).size, setB.size);
}

export function sharedWords(a: string[], b: string[]): string[] {
  const setB = new Set(b);
  return unique(a.filter((word) => setB.has(word))).slice(0, 3);
}

function hoursBetween(a?: string, b?: string): number | null {
  if (!a || !b) return null;
  const first = Date.parse(a);
  const second = Date.parse(b);
  if (Number.isNaN(first) || Number.isNaN(second)) return null;
  return Math.abs(first - second) / 3_600_000;
}

export function scorePair(lost: MatchInput, found: MatchInput): MatchPair | null {
  if (lost.kind !== "lost" || found.kind !== "found") return null;
  if (lost.category.toLowerCase() !== found.category.toLowerCase()) return null;

  const lostTitle = unique(tokenize(lost.title));
  const foundTitle = unique(tokenize(found.title));
  const lostAll = unique([...lostTitle, ...tokenize(lost.description)]);
  const foundAll = unique([...foundTitle, ...tokenize(found.description)]);
  const lostPlace = unique(tokenize(lost.location));
  const foundPlace = unique(tokenize(found.location));

  const titleScore = overlap(lostTitle, foundTitle);
  const detailScore = overlap(lostAll, foundAll);
  const placeScore = overlap(lostPlace, foundPlace);
  const samePlace = lost.location.trim().toLowerCase() === found.location.trim().toLowerCase();
  const gap = hoursBetween(lost.occurredAt ?? lost.createdAt, found.occurredAt ?? found.createdAt);
  const timeScore = gap === null ? 0.35 : Math.max(0, 1 - gap / 96);

  const imageScore = hashSimilarity(lost.imageHash, found.imageHash);
  const foundSet = new Set(foundAll);
  const sharedCount = new Set(lostAll.filter((word) => foundSet.has(word))).size;
  const evidenceBonus = Math.min(20, sharedCount * 3);

  let score =
    33 +
    28 * Math.max(titleScore, detailScore) +
    12 * Math.max(placeScore, samePlace ? 1 : 0) +
    6 * timeScore +
    evidenceBonus +
    18 * imageScore;
  score = Math.max(0, Math.min(94, Math.round(score)));

  const reasons: string[] = [];
  const words = sharedWords(lostAll, foundAll);
  if (titleScore > 0.24 || detailScore > 0.22) {
    reasons.push(words.length ? `Shared details: ${words.join(", ")}` : "Similar item details");
  }
  if (samePlace) reasons.push(`Same spot: ${found.location}`);
  else if (placeScore > 0.19) reasons.push("Nearby reported location");
  if (gap !== null && gap <= 12) reasons.push(`Reported ${Math.max(1, Math.round(gap))}h apart`);
  if (imageScore >= 0.84) reasons.push(`Photo fingerprint ${Math.round(imageScore * 100)}% similar`);
  reasons.push(`${lost.category} category`);

  return { lostId: lost.id, foundId: found.id, score, reasons: unique(reasons).slice(0, 3), engine: "local" };
}

export function rankMatches(items: MatchInput[], limit = 12): MatchPair[] {
  const lost = items.filter((item) => item.kind === "lost" && item.status !== "reunited");
  const found = items.filter((item) => item.kind === "found" && item.status !== "reunited");

  const pairs: MatchPair[] = [];
  for (const l of lost) {
    for (const f of found) {
      const pair = scorePair(l, f);
      if (pair && pair.score >= 42) pairs.push(pair);
    }
  }

  return pairs.sort((a, b) => b.score - a.score).slice(0, limit);
}

export function matchesForItem(matches: MatchPair[], itemId: string): MatchPair | undefined {
  return matches.find((match) => match.lostId === itemId || match.foundId === itemId);
}
