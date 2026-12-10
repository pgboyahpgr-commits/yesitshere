import { overlap, tokenize } from "./matching";
import { scoreClaims } from "./claims";
import { suggestClues } from "./safety";
import type { Claim, Post } from "./types";

/**
 * Two-agent evidence review.
 *
 * Agent A (Corroborator) builds the strongest honest case for each claimant.
 * Agent B (Skeptic) hunts for guesswork, copied public wording and gaps.
 *
 * Everything here is deterministic and explainable. The output is a *ranking of
 * evidence*, not a legal decision and not a claim of identity.
 */

export interface ClaimAnalysis {
  claimId: string;
  name: string;
  clueFit: number;
  strongAnswers: number;
  confidence: number;
  positives: string[];
  concerns: string[];
}

export interface ProofAnalysis {
  perClaim: ClaimAnalysis[];
  verdict: {
    claimId: string;
    confidence: number;
    headline: string;
    reasoning: string[];
    openQuestions: string[];
    engine: "local";
  };
}

const MAX_CONFIDENCE = 92;

function publicText(post: Post): string {
  return `${post.title} ${post.description}`;
}

export function analyseProof(post: Post): ProofAnalysis {
  const publicWords = tokenize(publicText(post));
  const answers = post.clues.map((clue) => clue.answer);
  const scored = scoreClaims(answers, post.claims.map((claim) => ({ id: claim.id, answers: claim.answers })));

  const perClaim: ClaimAnalysis[] = post.claims.map((claim) => {
    const base = scored.find((entry) => entry.id === claim.id);
    const clueFit = base?.score ?? 0;
    const strong = base?.strong ?? 0;
    const positives: string[] = [];
    const concerns: string[] = [];

    if (!post.clues.length) {
      positives.push("This claim is on record with a written statement.");
      concerns.push("The finder did not set private questions, so nothing here can be verified.");
    } else if (strong === post.clues.length) {
      positives.push(`Answered all ${post.clues.length} private checks consistently.`);
    } else if (strong > 0) {
      positives.push(`Matched ${strong} of ${post.clues.length} private checks.`);
    } else {
      concerns.push("None of the private answers line up with what you recorded.");
    }

    if (strong > 0 && strong < post.clues.length) {
      concerns.push("Part of the account is unverified — ask about the missing detail.");
    }

    const followUps = (claim.transcript ?? []).filter((statement) => statement.source === "follow-up");
    let bonus = 0;
    for (const statement of followUps) {
      const statementWords = tokenize(statement.body);
      if (statementWords.length < 3) {
        concerns.push("A follow-up reply was very short — easy to guess, hard to trust.");
        continue;
      }
      const copied = overlap(statementWords, publicWords);
      if (copied > 0.55) {
        bonus -= 6;
        concerns.push("A follow-up reply repeated the public description, which anyone can read.");
      } else if (copied < 0.2 && statementWords.length >= 5) {
        bonus += 4;
        positives.push("A follow-up reply added specific detail that is not in the public post.");
      } else {
        bonus += 1;
      }
    }

    if (claim.note && claim.note.trim().length > 40) {
      positives.push("Left a detailed note rather than a one-line claim.");
      bonus += 2;
    }

    if (claim.status === "declined") {
      concerns.push("This claimant was already closed out by the finder.");
      bonus -= 10;
    }

    const confidence = Math.max(
      0,
      Math.min(MAX_CONFIDENCE, Math.round((post.clues.length ? clueFit : 52) + bonus)),
    );

    return {
      claimId: claim.id,
      name: claim.author.name,
      clueFit,
      strongAnswers: strong,
      confidence,
      positives: Array.from(new Set(positives)).slice(0, 3),
      concerns: Array.from(new Set(concerns)).slice(0, 3),
    };
  });

  perClaim.sort((a, b) => b.confidence - a.confidence);
  const top = perClaim[0];
  const runnerUp = perClaim[1];

  let headline: string;
  let confidence = top?.confidence ?? 0;
  const reasoning: string[] = [];

  if (!top) {
    headline = "No claims to review yet";
    confidence = 0;
    reasoning.push("When someone claims this item, their statements will be recorded here.");
  } else if (!post.clues.length) {
    headline = "Add private questions before deciding";
    confidence = Math.min(48, confidence);
    reasoning.push("Without private checks the agents can only read statements, not test them.");
    reasoning.push("Ask something only the owner would know, then record the reply.");
  } else if (runnerUp && Math.abs(top.confidence - runnerUp.confidence) < 8 && top.confidence >= 45) {
    headline = "Two accounts are too close to separate";
    confidence = Math.round((top.confidence + runnerUp.confidence) / 2);
    reasoning.push(`${top.name} and ${runnerUp.name} are within ${Math.abs(top.confidence - runnerUp.confidence)} points.`);
    reasoning.push("Ask both the same new question and compare the recorded answers.");
  } else if (top.confidence < 55) {
    headline = "Not enough proof to favour anyone";
    confidence = top.confidence;
    reasoning.push(`${top.name}'s account is the closest, but the evidence is thin.`);
    reasoning.push("Record one more follow-up answer before arranging a handover.");
  } else {
    headline = `${top.name}'s account is the best supported`;
    reasoning.push(`${top.confidence}% of the available evidence points this way.`);
    reasoning.push(
      top.strongAnswers === post.clues.length
        ? "All private checks were answered consistently."
        : `${top.strongAnswers} of ${post.clues.length} private checks were answered consistently.`,
    );
  }

  if (top?.positives.length) reasoning.push(top.positives[0]);
  if (top?.concerns.length) reasoning.push(top.concerns[0]);

  const askedQuestions = post.clues.map((clue) => tokenize(clue.question));
  const openQuestions = suggestClues(post.category).filter(
    (question) => !askedQuestions.some((asked) => overlap(tokenize(question), asked) > 0.45),
  );

  return {
    perClaim,
    verdict: {
      claimId: top?.claimId ?? "",
      confidence,
      headline,
      reasoning: Array.from(new Set(reasoning)).slice(0, 4),
      openQuestions: openQuestions.slice(0, 2),
      engine: "local",
    },
  };
}

export function suggestFollowUp(post: Post, claim: Claim): string {
  const asked = new Set(
    [...post.clues.map((clue) => clue.question), ...(claim.transcript ?? []).map((statement) => statement.question ?? "")]
      .map((question) => question.toLowerCase()),
  );
  const candidates = [
    ...suggestClues(post.category),
    "In one sentence, how did you realise it was missing?",
    "What is something about it that photos online would not show?",
    "Which detail would you change if you had to describe it to a friend?",
  ];
  return candidates.find((question) => !asked.has(question.toLowerCase())) ?? candidates[0];
}

export function claimSummary(claim: Claim): string {
  const statements = claim.transcript ?? [];
  if (!statements.length) return claim.note ?? "No written statement.";
  return statements.map((statement) => statement.body).join(" · ").slice(0, 220);
}
