import { describe, expect, it } from "vitest";
import { matchesForItem, rankMatches, scorePair, tokenize } from "./matching";

const lost = {
  id: "lost-camera",
  kind: "lost" as const,
  title: "Lost silver Olympus camera",
  description: "Silver point-and-shoot with a red flower sticker on the back.",
  category: "Electronics",
  location: "Central Market · flower row",
  occurredAt: "2025-01-01T12:00:00.000Z",
};

const found = {
  id: "found-camera",
  kind: "found" as const,
  title: "Silver Olympus camera found",
  description: "Small silver camera with a red flower sticker, kept at the market office.",
  category: "Electronics",
  location: "Central Market · flower row",
  occurredAt: "2025-01-01T15:00:00.000Z",
};

describe("matcher", () => {
  it("drops common words when tokenizing", () => {
    expect(tokenize("The lost camera near the fountain")).toEqual(["camera", "fountain"]);
  });

  it("only compares one lost item with one found item", () => {
    expect(scorePair(lost, found)).not.toBeNull();
    expect(scorePair(found, lost)).toBeNull();
    expect(scorePair(lost, { ...found, kind: "lost" })).toBeNull();
  });

  it("never pairs different categories", () => {
    expect(scorePair(lost, { ...found, category: "Pets" })).toBeNull();
  });

  it("gives a strong score and reasons for the same item", () => {
    const pair = scorePair(lost, found);
    expect(pair).not.toBeNull();
    expect(pair!.score).toBeGreaterThanOrEqual(55);
    expect(pair!.score).toBeLessThanOrEqual(94);
    expect(pair!.reasons.length).toBeGreaterThan(0);
    expect(pair!.reasons.join(" ")).toContain("Shared details");
  });

  it("ranks the closest pair first", () => {
    const unrelated = {
      id: "found-keys",
      kind: "found" as const,
      title: "Found a set of keys",
      description: "Three keys with a rocket charm.",
      category: "Keys",
      location: "Maple Garden",
    };
    const matches = rankMatches([lost, found, unrelated]);
    expect(matches).toHaveLength(1);
    expect(matches[0].lostId).toBe(lost.id);
    expect(matches[0].foundId).toBe(found.id);
    expect(matchesForItem(matches, found.id)?.score).toBe(matches[0].score);
  });
});
