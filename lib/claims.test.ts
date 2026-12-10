import { describe, expect, it } from "vitest";
import { scoreClaims, similarity, verdictLabel } from "./claims";

describe("ownership check", () => {
  it("ignores case and punctuation", () => {
    expect(similarity("Blue", "blue.")).toBe(1);
    expect(similarity("TW", "tw")).toBe(1);
  });

  it("treats number words and digits the same", () => {
    expect(similarity("three", "3")).toBe(1);
  });

  it("scores a partial answer lower than an exact one", () => {
    const exact = similarity("crescent moon", "crescent moon");
    const partial = similarity("crescent moon", "a moon shape");
    expect(exact).toBe(1);
    expect(partial).toBeGreaterThan(0);
    expect(partial).toBeLessThan(1);
  });

  it("gives unrelated answers no credit", () => {
    expect(similarity("blue", "green")).toBe(0);
  });

  it("ranks the closest claimant first and explains why", () => {
    const scores = scoreClaims(
      ["blue", "TW"],
      [
        { id: "weak", answers: ["green", "SR"] },
        { id: "strong", answers: ["blue", "TW"] },
      ],
    );
    expect(scores[0].id).toBe("strong");
    expect(scores[0].score).toBe(100);
    expect(scores[0].strong).toBe(2);
    expect(scores[0].reasons[0]).toContain("matches closely");
    expect(scores[1].score).toBe(0);
  });

  it("uses plain words for every band", () => {
    expect(verdictLabel(90)).toBe("Strong fit");
    expect(verdictLabel(60)).toBe("Partial fit");
    expect(verdictLabel(20)).toBe("Weak fit");
    expect(verdictLabel(0)).toBe("No overlap");
  });
});
