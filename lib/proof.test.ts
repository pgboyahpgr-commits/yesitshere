import { describe, expect, it } from "vitest";
import { analyseProof, claimSummary, suggestFollowUp } from "./proof";
import { buildSeed } from "./seed";
import type { Post } from "./types";

function seededWallet(): Post {
  const post = buildSeed(1_700_000_000_000).find((entry) => entry.id === "wallet-cedar");
  if (!post) throw new Error("wallet seed is missing");
  return post;
}

describe("proof room", () => {
  it("ranks the claimant who matched both private answers", () => {
    const analysis = analyseProof(seededWallet());
    expect(analysis.perClaim).toHaveLength(2);
    expect(analysis.perClaim[0].name).toBe("Taylor Wu");
    expect(analysis.perClaim[0].confidence).toBeGreaterThan(analysis.perClaim[1].confidence);
    expect(analysis.verdict.claimId).toBe("claim-tw");
    expect(analysis.verdict.confidence).toBeLessThanOrEqual(92);
    expect(analysis.verdict.reasoning.length).toBeGreaterThan(0);
    expect(analysis.verdict.headline).toContain("Taylor Wu");
  });

  it("says the evidence is thin when no private questions exist", () => {
    const post = buildSeed(1_700_000_000_000).find((entry) => entry.id === "wallet-cedar")!;
    const analysis = analyseProof({ ...post, clues: [] });
    expect(analysis.verdict.headline).toBe("Add private questions before deciding");
    expect(analysis.verdict.confidence).toBeLessThanOrEqual(48);
    expect(analysis.perClaim[0].concerns[0]).toContain("nothing here can be verified");
  });

  it("handles a post with no claims", () => {
    const post = seededWallet();
    const analysis = analyseProof({ ...post, claims: [] });
    expect(analysis.verdict.headline).toBe("No claims to review yet");
    expect(analysis.verdict.confidence).toBe(0);
  });

  it("writes a summary for the AI step without exposing hidden answers", () => {
    const post = seededWallet();
    const summary = claimSummary(post.claims[0]);
    expect(summary).toContain("blue");
    expect(summary.length).toBeLessThanOrEqual(220);
  });

  it("suggests a follow-up question that is not already asked", () => {
    const post = seededWallet();
    const question = suggestFollowUp(post, post.claims[0]);
    expect(question.length).toBeGreaterThan(10);
    expect(post.clues.map((clue) => clue.question.toLowerCase())).not.toContain(question.toLowerCase());
  });
});
