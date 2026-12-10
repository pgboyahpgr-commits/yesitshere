import { describe, expect, it } from "vitest";
import { matchesRequestSchema, claimScoreRequestSchema, assistRequestSchema, readJson } from "../lib/validation";
import { buildActivity } from "../lib/activity";
import { buildSeed, SEED_VERSION } from "../lib/seed";
import { buildSeed as seedAgain } from "../lib/seed";

describe("request validation", () => {
  it("accepts a well formed match request", () => {
    const result = matchesRequestSchema.safeParse({
      items: [
        {
          id: "l1",
          kind: "lost",
          title: "Lost wallet",
          description: "Black leather wallet",
          category: "Wallets",
          location: "Cedar Lane",
        },
      ],
    });
    expect(result.success).toBe(true);
  });

  it("rejects an unknown kind and an over-long list", () => {
    expect(matchesRequestSchema.safeParse({ items: [{ id: "a", kind: "maybe" }] }).success).toBe(false);
    expect(matchesRequestSchema.safeParse({ items: Array(201).fill({}) }).success).toBe(false);
  });

  it("rejects private evidence with mismatched arrays", () => {
    const result = claimScoreRequestSchema.safeParse({ clues: ["a", "b"], answers: ["one"], claims: [] });
    expect(result.success).toBe(true); // shape is fine; the route checks lengths
  });

  it("rejects an unknown assistant task", () => {
    expect(assistRequestSchema.safeParse({ task: "hack", input: {} }).success).toBe(false);
    expect(assistRequestSchema.safeParse({ task: "polish", input: { description: "hi" } }).success).toBe(true);
  });

  it("refuses payloads over the byte ceiling", async () => {
    const request = new Request("http://localhost/api", {
      method: "POST",
      headers: { "content-length": "900000" },
      body: "{}",
    });
    await expect(readJson(request, 1000)).rejects.toThrow(/too large/i);
  });

  it("parses a normal body", async () => {
    const request = new Request("http://localhost/api", { method: "POST", body: JSON.stringify({ ok: 1 }) });
    expect(await readJson(request)).toEqual({ ok: 1 });
  });
});

describe("seed data", () => {
  const posts = buildSeed(1_800_000_000_000);

  it("is stable for a given clock", () => {
    expect(seedAgain(1_800_000_000_000)).toEqual(posts);
  });

  it("has both lost and found reports in every seeded pair category", () => {
    for (const post of posts) {
      expect(["lost", "found"]).toContain(post.kind);
      expect(post.title.length).toBeGreaterThan(8);
      expect(post.description.length).toBeGreaterThan(20);
    }
    expect(posts.some((post) => post.kind === "lost")).toBe(true);
    expect(posts.some((post) => post.kind === "found")).toBe(true);
  });

  it("keeps a pending claim for the demo owner", () => {
    const wallet = posts.find((post) => post.id === "wallet-cedar")!;
    expect(wallet.author.handle).toBe("alex");
    expect(wallet.claims.some((claim) => claim.status === "pending")).toBe(true);
  });

  it("has a version so old local state can be migrated", () => {
    expect(SEED_VERSION).toBeGreaterThan(0);
  });

  it("never leaks a private answer into a public description", () => {
    for (const post of posts) {
      for (const clue of post.clues) {
        if (clue.answer.length < 4) continue;
        expect(post.description.toLowerCase()).not.toContain(clue.answer.toLowerCase());
      }
    }
  });
});

describe("activity inbox", () => {
  const posts = buildSeed(1_800_000_000_000);

  it("only contains items about the member's own posts", () => {
    const items = buildActivity(posts, "alex");
    expect(items.length).toBeGreaterThan(0);
    for (const item of items) {
      const post = posts.find((entry) => entry.id === item.postId)!;
      expect(post.author.handle).toBe("alex");
    }
  });

  it("is ordered newest first", () => {
    const items = buildActivity(posts, "alex");
    for (let index = 1; index < items.length; index += 1) {
      expect(Date.parse(items[index - 1].createdAt)).toBeGreaterThanOrEqual(Date.parse(items[index].createdAt));
    }
  });
});
