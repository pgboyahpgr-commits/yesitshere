import { describe, expect, it } from "vitest";
import { normalize, scoreClaims, similarity, verdictLabel } from "../lib/claims";
import { hashSimilarity } from "../lib/image-hash";
import { scanText, suggestClues, tidyDescription } from "../lib/safety";

describe("claim similarity", () => {
  it("normalises case, punctuation and accents", () => {
    expect(normalize("  BLUE—card!! ")).toBe("blue card");
    expect(normalize("Café")).toBe("cafe");
  });

  it("treats number words and digits as equal", () => {
    expect(similarity("three", "3")).toBe(1);
  });

  it("scores an exact answer at 1 and an unrelated one near 0", () => {
    expect(similarity("crescent moon", "crescent moon")).toBe(1);
    expect(similarity("crescent moon", "blue wallet")).toBeLessThan(0.2);
  });

  it("gives partial credit for a word inside a longer answer", () => {
    const score = similarity("blue", "it is a light blue card");
    expect(score).toBeGreaterThan(0.8);
  });
});

describe("scoreClaims", () => {
  const claims = [
    { id: "a", answers: ["blue", "TW"] },
    { id: "b", answers: ["green", "SR"] },
  ];

  it("orders claimants by evidence consistency", () => {
    const [first, second] = scoreClaims(["blue", "TW"], claims);
    expect(first.id).toBe("a");
    expect(first.score).toBe(100);
    expect(second.score).toBeLessThan(40);
  });

  it("counts how many answers matched strongly", () => {
    const [first] = scoreClaims(["blue", "TW"], [{ id: "a", answers: ["blue", "SR"] }]);
    expect(first.strong).toBe(1);
    expect(first.score).toBeGreaterThan(30);
    expect(first.score).toBeLessThan(80);
  });

  it("never invents a perfect score from missing answers", () => {
    const [only] = scoreClaims(["blue"], [{ id: "a", answers: [] }]);
    expect(only.score).toBe(0);
  });
});

describe("verdict labels", () => {
  it("maps scores to plain language", () => {
    expect(verdictLabel(85)).toBe("Strong fit");
    expect(verdictLabel(60)).toBe("Partial fit");
    expect(verdictLabel(10)).toBe("Weak fit");
    expect(verdictLabel(0)).toBe("No overlap");
  });
});

describe("privacy scanner", () => {
  it("flags an email address", () => {
    const findings = scanText("email me at hello@example.com");
    expect(findings.map((finding) => finding.id)).toContain("email");
  });

  it("flags a phone number and a long ID number", () => {
    const findings = scanText("call 07700 900123 or serial 123456789012");
    expect(findings.map((finding) => finding.id)).toEqual(expect.arrayContaining(["phone", "long-number"]));
  });

  it("asks for no password or PIN", () => {
    expect(scanText("what is the pin code").map((finding) => finding.id)).toContain("password");
  });

  it("leaves a clean description alone", () => {
    expect(scanText("Small cream corgi, blue collar, found by the footbridge.")).toHaveLength(0);
  });
});

describe("helper copy", () => {
  it("tidies a description without inventing facts", () => {
    expect(tidyDescription("  found a wallet.  it is blue  ")).toBe("Found a wallet. It is blue.");
  });

  it("suggests two category questions", () => {
    expect(suggestClues("Wallets").length).toBeGreaterThanOrEqual(2);
    expect(suggestClues("Unknown category")[0]).toContain("owner");
  });
});

describe("image fingerprints", () => {
  it("matches identical hashes", () => {
    expect(hashSimilarity("0f0f0f0f0f0f0f0f", "0f0f0f0f0f0f0f0f")).toBe(1);
  });

  it("scores unrelated hashes low", () => {
    expect(hashSimilarity("0000000000000000", "ffffffffffffffff")).toBe(0);
  });

  it("ignores missing or malformed hashes", () => {
    expect(hashSimilarity(undefined, "0f0f0f0f0f0f0f0f")).toBe(0);
    expect(hashSimilarity("abc", "abd")).toBe(0);
  });
});
