"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronDown,
  Eye,
  EyeOff,
  Gavel,
  Loader2,
  Lock,
  MessageSquarePlus,
  Scale,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Wand2,
} from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Sheet } from "@/components/ui/Sheet";
import { TimeAgo } from "@/components/ui/TimeAgo";
import { useToast } from "@/components/ui/Toast";
import { AgentTrail } from "@/components/proof/AgentTrail";
import { rankMatches } from "@/lib/matching";
import { analyseProof, claimSummary, suggestFollowUp } from "@/lib/proof";
import { useApp } from "@/lib/store";
import { track } from "@/lib/analytics";
import type { Claim, Verdict } from "@/lib/types";

export function ProofRoom({ postId }: { postId: string }) {
  const { state, ready, addFollowUp, reunite, saveVerdict } = useApp();
  const { push } = useToast();
  const router = useRouter();

  const post = state.posts.find((entry) => entry.id === postId);
  const analysis = useMemo(() => (post ? analyseProof(post) : null), [post]);
  const trailMatch = useMemo(
    () => rankMatches(state.posts).find((pair) => pair.lostId === postId || pair.foundId === postId),
    [state.posts, postId],
  );

  const [ran, setRan] = useState(false);
  const [running, setRunning] = useState(false);
  const [aiVerdict, setAiVerdict] = useState<Verdict | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [revealAnswers, setRevealAnswers] = useState(false);
  const [followUpFor, setFollowUpFor] = useState<Claim | null>(null);
  const [confirmFor, setConfirmFor] = useState<{ claim: Claim; name: string } | null>(null);
  const [place, setPlace] = useState("");

  if (!ready) {
    return (
      <div className="stack">
        <div className="skeleton" style={{ height: 120, borderRadius: 20 }} />
        <div className="skeleton" style={{ height: 260, borderRadius: 20 }} />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="empty">
        <span className="empty-icon">
          <AlertTriangle aria-hidden />
        </span>
        <h3>This proof room has no item</h3>
        <p>The post may have been created in a different browser. Proof rooms only open on the device that holds the post.</p>
        <Link href="/feed" className="btn btn-primary btn-sm">
          Back to the feed
        </Link>
      </div>
    );
  }

  const verdict = aiVerdict ?? (post.verdict && ran ? post.verdict : null);
  const active = verdict ?? analysis?.verdict;
  const engine = aiVerdict ? "ai" : (post.verdict?.engine ?? "local");
  const analysed = ran || Boolean(post.verdict);
  const top = analysis?.perClaim[0];

  async function runReview() {
    setRunning(true);
    setRan(true);
    await new Promise((resolve) => window.setTimeout(resolve, 620));
    setRunning(false);
    track("proof_review_run", { claims: post ? post.claims.length : 0 });
  }

  async function writeWithAi() {
    if (!post || !analysis) return;
    setAiBusy(true);
    try {
      const claims = post.claims.map((claim, index) => ({
        label: `Claimant ${String.fromCharCode(65 + index)}`,
        confidence: analysis.perClaim.find((entry) => entry.claimId === claim.id)?.confidence ?? 0,
        strongAnswers: analysis.perClaim.find((entry) => entry.claimId === claim.id)?.strongAnswers ?? 0,
        statements: (claim.transcript ?? []).map((statement) => statement.body.slice(0, 200)),
      }));
      const topIndex = post.claims.findIndex((claim) => claim.id === analysis.verdict.claimId);
      const response = await fetch("/api/proof/conclude", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(state.settings.ai.enabled && state.settings.ai.apiKey
            ? {
                "x-ai-key": state.settings.ai.apiKey,
                "x-ai-provider": state.settings.ai.provider,
                "x-ai-model": state.settings.ai.model,
              }
            : {}),
        },
        body: JSON.stringify({
          item: {
            category: post.category,
            title: post.title,
            publicDescription: post.description.slice(0, 600),
            privateQuestionCount: post.clues.length,
          },
          claims,
          topIndex: Math.max(0, topIndex),
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.ok) throw new Error(data.error ?? "The agent could not write this up.");

      const mapped: Verdict = {
        claimId: analysis.verdict.claimId,
        confidence: analysis.verdict.confidence,
        headline: data.headline,
        reasoning: data.reasoning,
        openQuestions: data.openQuestions,
        createdAt: new Date().toISOString(),
        engine: "ai",
      };
      setAiVerdict(mapped);
      saveVerdict(post.id, mapped);
      push("Conclusion written. Evidence scores are unchanged.", "info");
    } catch (error) {
      push(error instanceof Error ? error.message : "Could not reach the agent.", "error");
    } finally {
      setAiBusy(false);
    }
  }

  function returnItem() {
    if (!confirmFor || !post) return;
    reunite(post.id, confirmFor.claim.id, place.trim() || undefined);
    saveVerdict(post.id, {
      claimId: confirmFor.claim.id,
      confidence: analysis?.perClaim.find((entry) => entry.claimId === confirmFor.claim.id)?.confidence ?? 0,
      headline: `Returned to ${confirmFor.name}`,
      reasoning: ["Confirmed by the finder after reviewing the recorded evidence."],
      openQuestions: [],
      createdAt: new Date().toISOString(),
      engine: "local",
    });
    track("item_reunited", { via: "proof_room" });
    push("Marked reunited. Lovely work.");
    setConfirmFor(null);
    router.push(`/item/${post.id}`);
  }

  return (
    <div className="proof">
      <Link href="/profile" className="back-link">
        <ArrowLeft size={15} aria-hidden /> Back to your posts
      </Link>

      <header className="proof-head">
        <span className={`trend-thumb palette-${post.palette}`} aria-hidden>
          {post.emoji}
        </span>
        <div className="grow">
          <span className="eyebrow">Proof room · two agents, one human call</span>
          <h1>{post.title}</h1>
          <p>
            {post.location} · posted <TimeAgo iso={post.createdAt} /> · {post.claims.length} claimant
            {post.claims.length === 1 ? "" : "s"}
          </p>
        </div>
        <span className={`badge ${post.status === "reunited" ? "badge-reunited" : "badge-found"}`}>
          {post.status === "reunited" ? "Reunited" : "Open"}
        </span>
      </header>

      <AgentTrail post={post} match={trailMatch} />

      <div className="proof-steps" aria-label="How this room works">
        <div className="proof-step">
          <b>1</b>
          <span>
            <b>Statements recorded</b>
            Each claimant answers your private questions.
          </span>
        </div>
        <div className="proof-step">
          <b>2</b>
          <span>
            <b>Two agents compare</b>
            One builds the case, one hunts for holes.
          </span>
        </div>
        <div className="proof-step">
          <b>3</b>
          <span>
            <b>You decide</b>
            The room never awards anything by itself.
          </span>
        </div>
      </div>

      <section className="proof-card">
        <div className="section-head">
          <h2>
            <MessageSquarePlus size={16} aria-hidden /> Recorded statements
          </h2>
          <span className="tiny muted">{post.claims.length} on record</span>
        </div>

        {post.claims.length ? (
          <div className="claimant-list">
            {post.claims.map((claim) => {
              const scored = analysis?.perClaim.find((entry) => entry.claimId === claim.id);
              return (
                <article key={claim.id} className={`claimant${analysed && scored?.claimId === top?.claimId ? " is-top" : ""}`}>
                  <header>
                    <Avatar author={claim.author} size="sm" />
                    <div className="grow">
                      <b>
                        {claim.author.name}
                        {analysed && scored?.claimId === top?.claimId ? (
                          <span className="you-tag" style={{ marginLeft: 6 }}>
                            strongest so far
                          </span>
                        ) : null}
                      </b>
                      <small>
                        claimed <TimeAgo iso={claim.createdAt} /> · {(claim.transcript ?? []).length} statement
                        {(claim.transcript ?? []).length === 1 ? "" : "s"}
                      </small>
                    </div>
                    {analysed && scored ? (
                      <div className="claimant-score">
                        <b>{scored.confidence}%</b>
                        <small>evidence</small>
                      </div>
                    ) : (
                      <span className={`badge ${claim.status === "pending" ? "badge-lost" : "badge-neutral"}`}>
                        {claim.status === "pending" ? "Pending" : claim.status}
                      </span>
                    )}
                  </header>

                  <ul className="statement-list">
                    {(claim.transcript ?? []).map((statement) => (
                      <li key={statement.id}>
                        {statement.question ? <span className="statement-q">{statement.question}</span> : null}
                        <p>{statement.body}</p>
                      </li>
                    ))}
                    {!(claim.transcript ?? []).length && claim.note ? <li><p>{claim.note}</p></li> : null}
                  </ul>

                  {analysed && scored ? (
                    <div className="claimant-agents">
                      {scored.positives[0] ? (
                        <p className="agent-line ok">
                          <CheckCircle2 size={13} aria-hidden /> {scored.positives[0]}
                        </p>
                      ) : null}
                      {scored.concerns[0] ? (
                        <p className="agent-line warn">
                          <AlertTriangle size={13} aria-hidden /> {scored.concerns[0]}
                        </p>
                      ) : null}
                    </div>
                  ) : null}

                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setFollowUpFor(claim)}
                    disabled={post.status === "reunited"}
                  >
                    <MessageSquarePlus size={14} aria-hidden /> Record a follow-up
                  </button>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="empty" style={{ padding: 28 }}>
            <p>Nobody has claimed this yet. When someone does, their answers appear here.</p>
            <Link href={`/item/${post.id}`} className="btn btn-soft btn-sm">
              View the public post
            </Link>
          </div>
        )}
      </section>

      <section className="proof-card">
        <div className="section-head">
          <h2>
            <Scale size={16} aria-hidden /> The agents
          </h2>
          <span className="engine-pill">
            <ShieldCheck size={12} aria-hidden /> Deterministic scoring
          </span>
        </div>

        <div className="agent-grid">
          <div className="agent agent-ok">
            <span className="agent-avatar">A</span>
            <div>
              <b>Corroborator</b>
              <small>Builds the strongest honest case from the answers on record.</small>
              <ul>
                {(ran ? (top?.positives ?? []) : ["Waiting for a review…"]).slice(0, 3).map((line) => (
                  <li key={line}>
                    <Check size={12} aria-hidden /> {line}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="agent agent-warn">
            <span className="agent-avatar">B</span>
            <div>
              <b>Skeptic</b>
              <small>Hunts for guessable answers, copied public wording and gaps.</small>
              <ul>
                {(ran ? top?.concerns.length ? top.concerns : ["No obvious holes in the top account."] : ["Waiting for a review…"])
                  .slice(0, 3)
                  .map((line) => (
                    <li key={line}>
                      <AlertTriangle size={12} aria-hidden /> {line}
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="proof-actions">
          <button type="button" className="btn btn-primary" onClick={runReview} disabled={running || !post.claims.length}>
            {running ? <Loader2 className="spin" size={16} aria-hidden /> : <Gavel size={16} aria-hidden />}
            {running ? "Comparing evidence…" : analysed ? "Re-run review" : "Run the evidence review"}
          </button>
          <button
            type="button"
            className="btn btn-outline"
            onClick={writeWithAi}
            disabled={aiBusy || !post.claims.length}
            title={state.settings.ai.enabled ? "Rewrite the conclusion with your AI key" : "Add an AI key in Settings"}
          >
            {aiBusy ? <Loader2 className="spin" size={16} aria-hidden /> : <Wand2 size={16} aria-hidden />}
            {aiBusy ? "Writing…" : "Write it up with AI"}
          </button>
        </div>
        <p className="hint" style={{ marginTop: 8 }}>
          <Lock size={12} aria-hidden /> Your stored answers never leave this device. The AI write-up receives anonymised
          statements and scores only.
        </p>
      </section>

      {analysed && active ? (
        <section className={`verdict${verdict?.engine === "ai" ? " verdict-ai" : ""}`} aria-live="polite">
          <div className="verdict-top">
            <span className="verdict-icon">
              <Gavel aria-hidden />
            </span>
            <div className="grow">
              <span className="eyebrow">Evidence conclusion · not a legal decision</span>
              <h2>{active.headline}</h2>
            </div>
            <div className="verdict-score">
              <b>{active.confidence}%</b>
              <small>evidence fit</small>
            </div>
          </div>

          <div className="meter" style={{ marginTop: 14 }}>
            <i style={{ width: `${active.confidence}%` }} />
          </div>

          <ul className="verdict-reasons">
            {active.reasoning.map((line) => (
              <li key={line}>
                <CheckCircle2 size={14} aria-hidden /> {line}
              </li>
            ))}
          </ul>

          {active.openQuestions.length ? (
            <div className="verdict-questions">
              <b>Still unverified — ask this next</b>
              <ul>
                {active.openQuestions.map((question) => (
                  <li key={question}>{question}</li>
                ))}
              </ul>
            </div>
          ) : null}

          <div className="verdict-actions">
            <button
              type="button"
              className="btn btn-primary"
              disabled={post.status === "reunited" || !active.claimId}
              onClick={() => {
                const claim = post.claims.find((entry) => entry.id === active.claimId) ?? post.claims[0];
                if (claim) setConfirmFor({ claim, name: claim.author.name });
              }}
            >
              <UserCheck size={16} aria-hidden /> This is the one — arrange handover
            </button>
            {verdict?.engine === "ai" ? (
              <span className="engine-pill ai">
                <Wand2 size={12} aria-hidden /> AI write-up
              </span>
            ) : null}
          </div>

          <p className="verdict-disclaimer">
            <AlertTriangle size={13} aria-hidden /> Similar answers can be guessed. A score is a summary of the record, not
            proof of ownership. Ask one live follow-up and meet somewhere public.
          </p>
        </section>
      ) : null}

      <section className="proof-card">
        <div className="spread">
          <div>
            <h2 style={{ fontSize: "var(--text-base)", fontWeight: 650 }}>
              <Lock size={15} aria-hidden /> Your private checks
            </h2>
            <p className="hint">Only you and the claimants' answers are compared here. Never shown publicly.</p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setRevealAnswers((value) => !value)}>
            {revealAnswers ? <EyeOff size={14} aria-hidden /> : <Eye size={14} aria-hidden />}
            {revealAnswers ? "Hide" : "Reveal"}
          </button>
        </div>
        <ol className="private-list">
          {post.clues.length ? (
            post.clues.map((clue, index) => (
              <li key={clue.question}>
                <span>{clue.question}</span>
                <b>{revealAnswers ? clue.answer : "••••••"}</b>
                <small>question {index + 1}</small>
              </li>
            ))
          ) : (
            <li className="muted">No private questions were set for this item.</li>
          )}
        </ol>
      </section>

      <Sheet
        open={Boolean(followUpFor)}
        onClose={() => setFollowUpFor(null)}
        title="Record a follow-up"
        description="Ask the claimant, then type their reply here. It becomes part of the evidence."
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setFollowUpFor(null)}>
              Cancel
            </button>
            <button type="submit" form="followup-form" className="btn btn-primary">
              <Check size={16} aria-hidden /> Add to the record
            </button>
          </>
        }
      >
        {followUpFor ? <FollowUpForm claim={followUpFor} postId={post.id} onDone={() => setFollowUpFor(null)} onSubmit={addFollowUp} /> : null}
      </Sheet>

      <Sheet
        open={Boolean(confirmFor)}
        onClose={() => setConfirmFor(null)}
        title={`Return this to ${confirmFor?.name ?? "the claimant"}?`}
        description="This marks the item reunited and closes the other claims."
        footer={
          <>
            <button type="button" className="btn btn-ghost" onClick={() => setConfirmFor(null)}>
              Not yet
            </button>
            <button type="button" className="btn btn-primary" onClick={returnItem}>
              <Check size={16} aria-hidden /> Mark reunited
            </button>
          </>
        }
      >
        <label className="field">
          <span>
            Where was it handed over? <small>optional, shown on the post</small>
          </span>
          <input
            className="input"
            value={place}
            onChange={(event) => setPlace(event.target.value)}
            maxLength={70}
            placeholder="e.g. Central Market info desk"
          />
        </label>
        <div className="notice" style={{ marginTop: 14 }}>
          <ShieldCheck aria-hidden />
          <span>
            You are making this call, not an algorithm. If anything feels off, pause and ask one more question.
          </span>
        </div>
      </Sheet>
    </div>
  );
}

function FollowUpForm({
  claim,
  postId,
  onSubmit,
  onDone,
}: {
  claim: Claim;
  postId: string;
  onSubmit: (postId: string, claimId: string, question: string, answer: string) => void;
  onDone: () => void;
}) {
  const { state } = useApp();
  const post = state.posts.find((entry) => entry.id === postId);
  const [question, setQuestion] = useState(post ? suggestFollowUp(post, claim) : "What detail would only the owner know?");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const { push } = useToast();

  return (
    <form
      id="followup-form"
      className="stack"
      style={{ gap: 14 }}
      onSubmit={(event) => {
        event.preventDefault();
        if (question.trim().length < 5) return setError("Write the question you actually asked.");
        if (answer.trim().length < 3) return setError("Type the claimant's reply so it is on the record.");
        onSubmit(postId, claim.id, question.trim(), answer.trim());
        push("Reply added to the evidence record.");
        onDone();
      }}
    >
      <div className="row" style={{ gap: 10 }}>
        <Avatar author={claim.author} size="sm" />
        <div className="grow">
          <b style={{ fontSize: "var(--text-sm)" }}>{claim.author.name}</b>
          <small className="tiny muted" style={{ display: "block" }}>
            {claimSummary(claim)}
          </small>
        </div>
      </div>
      <label className="field">
        <span>Question you asked</span>
        <input className="input" value={question} onChange={(event) => setQuestion(event.target.value)} maxLength={160} />
      </label>
      <label className="field">
        <span>
          Their reply <small>recorded verbatim</small>
        </span>
        <textarea
          className="textarea"
          rows={3}
          value={answer}
          onChange={(event) => setAnswer(event.target.value)}
          maxLength={300}
          placeholder="Type their answer exactly as they gave it."
        />
      </label>
      {error ? <p className="error-text">{error}</p> : null}
      <p className="hint">
        <Sparkles size={12} aria-hidden /> The skeptic agent pays attention to replies that only repeat the public post.
      </p>
    </form>
  );
}
