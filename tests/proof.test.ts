import { describe, expect, it } from "vitest";
import { analyseProof, suggestFollowUp } from "../lib/proof";
import { buildSeed } from "../lib/seed";
import type { Post } from "../lib/types";

const seed = buildSeed(1_800_000_000_000);
const wallet = seed.find((post) => post.id === "wallet-cedar") as Post;
const corgi = seed.find((post) => post.id === "milo-found") as Post;

describe("analyseProof", () => {
  it("ranks the consistent claimant first", () => {
    const analysis = analyseProof(wallet);
    expect(analysis.perClaim).toHaveLength(2);
    expect(analysis.perClaim[0].claimId).toBe("claim-tw");
    expect(analysis.perClaim[0].confidence).toBeGreaterThan(analysis.perClaim[1].confidence);
    expect(analysis.verdict.claimId).toBe("claim-tw");
  });

  it("never claims certainty", () => {
    const analysis = analyseProof(wallet);
    expect(analysis.verdict.confidence).toBeLessThanOrEqual(92);
    expect(analysis.verdict.headline.toLowerCase()).not.toContain("definitely");
    expect(analysis.verdict.reasoning.length).toBeGreaterThan(0);
  });

  it("warns when the finder set no private questions", () => {
    const noClues: Post = { ...corgi, clues: [], claims: [{ ...wallet.claims[0], postId: corgi.id }] };
    const analysis = analyseProof(noClues);
    expect(analysis.verdict.headline).toMatch(/private questions/i);
    expect(analysis.verdict.confidence).toBeLessThan(55);
  });

  it("says so when there are no claims", () => {
    const analysis = analyseProof({ ...corgi, claims: [] });
    expect(analysis.perClaim).toHaveLength(0);
    expect(analysis.verdict.headline).toMatch(/no claims/i);
  });

  it("flags a follow-up that just repeats the public post", () => {
    const claim = wallet.claims[0];
    const copied: Post = {
      ...wallet,
      claims: [
        {
          ...claim,
          transcript: [
            ...(claim.transcript ?? []),
            {
              id: "s1",
              body: "Black leather wallet found outside the bookshop on Cedar Lane",
              createdAt: new Date().toISOString(),
              source: "follow-up",
            },
          ],
        },
        wallet.claims[1],
      ],
    };
    const analysis = analyseProof(copied);
    const top = analysis.perClaim.find((entry) => entry.claimId === claim.id)!;
    expect(top.concerns.join(" ")).toMatch(/repeated the public description/i);
  });

  it("keeps two close claims together instead of picking", () => {
    const [first, second] = wallet.claims;
    const twin: Post = {
      ...wallet,
      claims: [
        { ...first, answers: ["blue", "TW"] },
        { ...second, id: "claim-twin", answers: ["blue", "TW"] },
      ],
    };
    const analysis = analyseProof(twin);
    expect(analysis.verdict.headline).toMatch(/too close/i);
  });
});

describe("suggestFollowUp", () => {
  it("suggests a question that has not been asked yet", () => {
    const question = suggestFollowUp(wallet, wallet.claims[0]);
    expect(wallet.clues.some((clue) => clue.question === question)).toBe(false);
    expect(question.length).toBeGreaterThan(8);
  });
});
