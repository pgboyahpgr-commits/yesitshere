import { describe, expect, it } from "vitest";
import { rankMatches, scorePair, tokenize, type MatchInput } from "../lib/matching";

const base = (over: Partial<MatchInput>): MatchInput => ({
  id: "x",
  kind: "found",
  title: "",
  description: "",
  category: "Pets",
  location: "Riverside Park",
  ...over,
});

describe("tokenize", () => {
  it("drops stop words, short words and punctuation", () => {
    expect(tokenize("A small cream CORGI, by the river!")).toEqual(["cream", "corgi", "river"]);
  });
});

describe("scorePair", () => {
  it("never pairs different categories", () => {
    const lost = base({ id: "l", kind: "lost", category: "Pets", title: "Lost corgi" });
    const found = base({ id: "f", category: "Wallets", title: "Found corgi" });
    expect(scorePair(lost, found)).toBeNull();
  });

  it("returns null when the kinds are the same", () => {
    expect(scorePair(base({ kind: "lost" }), base({ kind: "lost" }))).toBeNull();
  });

  it("scores a strongly similar pair high and keeps it under certainty", () => {
    const lost = base({
      id: "l",
      kind: "lost",
      title: "Small cream corgi with a blue collar",
      description: "Blue collar, silver moon tag, last seen on the riverwalk in Riverside Park.",
    });
    const found = base({
      id: "f",
      title: "Small cream corgi by the riverwalk",
      description: "Found in Riverside Park, blue collar, very gentle.",
    });
    const pair = scorePair(lost, found);
    expect(pair).not.toBeNull();
    expect(pair!.score).toBeGreaterThanOrEqual(65);
    expect(pair!.score).toBeLessThanOrEqual(94);
    expect(pair!.reasons.length).toBeGreaterThan(0);
    expect(pair!.engine).toBe("local");
  });

  it("scores a weak pair lower than a strong one", () => {
    const lost = base({ id: "l", kind: "lost", title: "Lost corgi", description: "Cream corgi near the park" });
    const strong = base({ id: "f1", title: "Found cream corgi in the park", description: "Cream corgi, park" });
    const weak = base({ id: "f2", title: "Found keys", description: "A set of keys by the bus stop" });
    expect(scorePair(lost, strong)!.score).toBeGreaterThan(scorePair(lost, weak)!.score);
  });

  it("adds a photo fingerprint reason when the hashes match", () => {
    const hash = "0f0f0f0f0f0f0f0f";
    const pair = scorePair(
      base({ id: "l", kind: "lost", title: "Lost blue backpack", description: "Navy backpack", imageHash: hash }),
      base({ id: "f", title: "Found blue backpack", description: "Navy backpack found", imageHash: hash }),
    );
    expect(pair!.reasons.join(" ")).toMatch(/Photo fingerprint/);
  });
});

describe("rankMatches", () => {
  const items: MatchInput[] = [
    base({ id: "l1", kind: "lost", title: "Lost cream corgi", description: "Blue collar, riverwalk" }),
    base({ id: "f1", title: "Found cream corgi", description: "Blue collar near the riverwalk" }),
    base({ id: "f2", category: "Keys", title: "Found keys", description: "Rocket charm" }),
    base({ id: "l2", kind: "lost", category: "Keys", title: "Lost keys", description: "Rocket charm on the ring" }),
    base({ id: "r1", kind: "found", title: "Found camera", description: "Silver camera", status: "reunited" }),
  ];

  it("returns pairs above the threshold, sorted by score", () => {
    const pairs = rankMatches(items);
    expect(pairs.length).toBeGreaterThanOrEqual(2);
    for (let index = 1; index < pairs.length; index += 1) {
      expect(pairs[index - 1].score).toBeGreaterThanOrEqual(pairs[index].score);
    }
  });

  it("ignores reunited reports", () => {
    const pairs = rankMatches(items);
    expect(pairs.some((pair) => pair.foundId === "r1")).toBe(false);
  });

  it("respects the limit", () => {
    expect(rankMatches(items, 1)).toHaveLength(1);
  });
});
