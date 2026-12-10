/**
 * Privacy guardrails.
 *
 * Public listings should never carry the details that prove ownership, so the
 * composer runs these checks as you type and the server repeats them before a
 * post is shared. Findings are advisory and always paired with plain language.
 */

export interface SafetyFinding {
  id: string;
  label: string;
  advice: string;
  severity: "high" | "medium";
}

const RULES: { id: string; pattern: RegExp; label: string; advice: string; severity: "high" | "medium" }[] = [
  {
    id: "email",
    pattern: /[\w.+-]+@[\w-]+\.[\w.]{2,}/i,
    label: "An email address",
    advice: "Swap it for “message me here” so it is not scraped.",
    severity: "high",
  },
  {
    id: "phone",
    pattern: /(?:\+?\d[\d\s().-]{7,}\d)/,
    label: "Something that looks like a phone number",
    advice: "Keep contact details in private messages, not the public post.",
    severity: "high",
  },
  {
    id: "long-number",
    pattern: /\b\d{9,}\b/,
    label: "A long number",
    advice: "Serial numbers and ID numbers are exactly what a resolver needs to verify.",
    severity: "high",
  },
  {
    id: "address",
    pattern: /\b(?:flat|apartment|apt|unit|house)\s?\d+[a-z]?\b/i,
    label: "A specific address",
    advice: "Use a landmark or street instead of a door number.",
    severity: "medium",
  },
  {
    id: "money",
    pattern: /(?:£|rs\.?|₹|\$)\s?\d{3,}|\b(?:reward|bounty)\b[^\n]{0,16}?\d{3,}|\b\d{3,}\s?(?:reward|bounty)\b/i,
    label: "A money offer",
    advice: "A finder's fee is never required. Say thank you instead.",
    severity: "medium",
  },
  {
    id: "password",
    pattern: /\b(?:password|passcode|pin number|pin code)\b/i,
    label: "Password or PIN wording",
    advice: "Never ask for or share passwords, even to prove ownership.",
    severity: "high",
  },
];

export function scanText(text: string): SafetyFinding[] {
  if (!text) return [];
  return RULES.filter((rule) => rule.pattern.test(text)).map(({ pattern, ...rest }) => rest);
}

const PRIVATE_ANSWER_PATTERNS = [/^\s*$/, /^(?:idk|dunno|not sure|n\/a)$/i];

export function looksLikeRealAnswer(value: string): boolean {
  return value.trim().length > 1 && !PRIVATE_ANSWER_PATTERNS.some((pattern) => pattern.test(value));
}

export function tidyDescription(value: string): string {
  const clean = value.replace(/\s+/g, " ").trim();
  if (!clean) return "";
  const sentences = clean
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.charAt(0).toUpperCase() + sentence.slice(1))
    .join(" ");
  return sentences.length > 0 && !/[.!?]$/.test(sentences) ? `${sentences}.` : sentences;
}

const CLUE_LIBRARY: Record<string, string[]> = {
  Pets: ["What is on the collar tag?", "What does the pet answer to?", "Any markings only family would know?"],
  Phones: ["What colour is the case?", "What is on the lock screen?", "Which corner is cracked?"],
  Electronics: ["What sticker or mark is on it?", "What was the last thing you used it for?", "Any engraving or scratch?"],
  Wallets: ["What colour is the card inside?", "What initials are embossed?", "How many slots in the back?"],
  Keys: ["How many keys are on the ring?", "What shape is the charm?", "Which key is the odd one out?"],
  Bags: ["What is inside the front pocket?", "Any pin or patch on the strap?", "What is the lining colour?"],
  Bikes: ["What is the frame colour and size?", "Any sticker on the top tube?", "What is unusual about a pedal or brake?"],
  Glasses: ["What colour is the case?", "Any repair on the frame?", "What is written on the temple arm?"],
  Jewellery: ["What is engraved on the back?", "What is the clasp like?", "Any stone missing or loose?"],
  Documents: ["What is stitched or embossed on the cover?", "What is on the first page tab?", "Which corner is bent?"],
  Everyday: ["What is a detail only the owner would know?", "Where exactly did you last use it?", "Any name label hidden inside?"],
};

export function suggestClues(category: string): string[] {
  return (CLUE_LIBRARY[category] ?? CLUE_LIBRARY.Everyday).slice(0, 3);
}
