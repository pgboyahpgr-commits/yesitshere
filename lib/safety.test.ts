import { describe, expect, it } from "vitest";
import { looksLikeRealAnswer, scanText, suggestClues, tidyDescription } from "./safety";

describe("privacy scan", () => {
  it("finds an email address", () => {
    const findings = scanText("Message me at alex@example.com please");
    expect(findings.map((finding) => finding.id)).toContain("email");
  });

  it("finds a phone number and a long ID number", () => {
    const findings = scanText("Call 0800 123 4567 or use serial 123456789012");
    const ids = findings.map((finding) => finding.id);
    expect(ids).toContain("phone");
    expect(ids).toContain("long-number");
  });

  it("finds a house number and a money offer", () => {
    const findings = scanText("Left at house 42. Reward is £200 for its return.");
    const ids = findings.map((finding) => finding.id);
    expect(ids).toContain("address");
    expect(ids).toContain("money");
  });

  it("leaves a safe post alone", () => {
    expect(scanText("A blue umbrella left near the bus stop on Elm Street.")).toHaveLength(0);
  });

  it("rejects empty or vague private answers", () => {
    expect(looksLikeRealAnswer("idk")).toBe(false);
    expect(looksLikeRealAnswer("  ")).toBe(false);
    expect(looksLikeRealAnswer("crescent moon")).toBe(true);
  });

  it("tidies a draft into full sentences", () => {
    expect(tidyDescription("  found a wallet. it has a blue card ")).toBe("Found a wallet. It has a blue card.");
    expect(tidyDescription("a camera with a sticker")).toBe("A camera with a sticker.");
  });

  it("offers private questions for each category", () => {
    expect(suggestClues("Keys")).toHaveLength(3);
    expect(suggestClues("Pets")[0].toLowerCase()).toContain("collar");
    expect(suggestClues("Unknown")).toHaveLength(3);
  });
});
