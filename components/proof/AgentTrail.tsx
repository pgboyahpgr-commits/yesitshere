"use client";

import { BellRing, CheckCircle2, CircleDashed, Sparkles, UserCheck, ArrowRight } from "lucide-react";
import type { Post } from "@/lib/types";
import type { MatchPair } from "@/lib/types";

interface AgentStep {
  key: string;
  label: string;
  detail: string;
  state: "done" | "active" | "waiting";
  icon: typeof Sparkles;
}

/**
 * The agentic recovery trail: what the system has done on its own, what is
 * waiting for a human, and what happens next. Every step is derived from real
 * state, never simulated.
 */
export function AgentTrail({ post, match }: { post: Post; match?: MatchPair }) {
  const answers = post.claims.reduce((total, claim) => total + claim.answers.filter(Boolean).length, 0);

  const steps: AgentStep[] = [
    {
      key: "match",
      label: "Match agent",
      detail: match ? `Paired at ${match.score}% · ${match.reasons[0] ?? "shared details"}` : "Scanning new reports",
      state: match ? "done" : "active",
      icon: Sparkles,
    },
    {
      key: "verify",
      label: "Verification agent",
      detail: post.clues.length
        ? `${post.clues.length} private checks · ${answers} recorded answer${answers === 1 ? "" : "s"}`
        : "No private checks configured",
      state: post.clues.length ? (answers ? "done" : "active") : "waiting",
      icon: UserCheck,
    },
    {
      key: "notify",
      label: "Notify agent",
      detail: post.claims.length
        ? `${post.claims.length} claimant${post.claims.length === 1 ? "" : "s"} notified in-app`
        : "Waiting for a claimant",
      state: post.claims.length ? "done" : "waiting",
      icon: BellRing,
    },
    {
      key: "recover",
      label: "Recovery agent",
      detail:
        post.status === "reunited"
          ? `Recovered · ${post.reunitedWith ?? "handover complete"}`
          : post.verdict
            ? "Decision recorded, handover pending"
            : "Human decision required",
      state: post.status === "reunited" ? "done" : post.verdict ? "active" : "waiting",
      icon: post.status === "reunited" ? CheckCircle2 : ArrowRight,
    },
  ];

  return (
    <section className="agent-trail" aria-label="Agentic workflow">
      <div className="agent-trail-head">
        <span className="eyebrow">Agentic workflow</span>
        <span className="tiny muted">Autonomous steps, human decisions</span>
      </div>
      <ol className="agent-trail-steps">
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <li key={step.key} className={`trail-step is-${step.state}`}>
              <span className="trail-icon">
                {step.state === "waiting" ? <CircleDashed size={15} aria-hidden /> : <Icon size={15} aria-hidden />}
              </span>
              <span className="trail-text">
                <b>{step.label}</b>
                <small>{step.detail}</small>
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
