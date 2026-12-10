"use client";

import { useState } from "react";
import { AlertTriangle, CheckCircle2, Loader2, Lock, Send, ShieldCheck } from "lucide-react";
import { Sheet } from "@/components/ui/Sheet";
import { useToast } from "@/components/ui/Toast";
import { useApp } from "@/lib/store";
import { track } from "@/lib/analytics";
import type { Post } from "@/lib/types";

export function ClaimSheet({ post, onClose }: { post: Post | null; onClose: () => void }) {
  const { state, addClaim } = useApp();
  const { push } = useToast();
  const [answers, setAnswers] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!post) return null;
  const item = post;

  const mine = item.claims.find((claim) => claim.author.handle === state.profile.handle);
  const questions = item.clues.length
    ? post.clues.map((clue) => clue.question)
    : ["What is one detail only the owner would know?", "Where and when did you last have it?"];

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const filled = questions.map((_, index) => (answers[index] ?? "").trim());
    if (filled.some((answer) => answer.length < 2)) {
      setError("Answer each question with at least a couple of characters.");
      return;
    }
    setBusy(true);
    addClaim(item.id, filled, note);
    track("claim_submitted", { clues: questions.length });
    push("Sent privately to the finder. Nothing here is public.");
    setBusy(false);
    onClose();
  }

  if (mine) {
    return (
      <Sheet open onClose={onClose} title="Claim already sent" description="Your answers went straight to the finder.">
        <div className="claim-sent">
          <CheckCircle2 size={26} aria-hidden />
          <div>
            <b>Waiting on {post.author.name}</b>
            <p>
              Sent {new Date(mine.createdAt).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })}.
              The finder will compare answers and may ask a follow-up before arranging a handover.
            </p>
          </div>
        </div>
        <div className="notice" style={{ marginTop: 14 }}>
          <ShieldCheck aria-hidden />
          <span>You can still add detail in a comment — but keep private proofs out of public comments.</span>
        </div>
      </Sheet>
    );
  }

  if (post.author.handle === state.profile.handle) {
    return (
      <Sheet open onClose={onClose} title="This one is yours" description="You posted it, so there is nothing to claim.">
        <p className="muted">
          Open the proof room to review anyone who claims it. Two agents will compare the evidence and lay out what is
          still unverified.
        </p>
      </Sheet>
    );
  }

  return (
    <Sheet
      open
      onClose={onClose}
      title="Is this yours?"
      description={`Answer ${post.author.name}'s private questions. Only they will see your answers.`}
      footer={
        <>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            Not now
          </button>
          <button type="submit" form="claim-form" className="btn btn-primary" disabled={busy}>
            {busy ? <Loader2 className="spin" size={16} aria-hidden /> : <Send size={16} aria-hidden />} Send privately
          </button>
        </>
      }
    >
      <div className="claim-item">
        <span className={`trend-thumb palette-${post.palette}`} aria-hidden>
          {post.emoji}
        </span>
        <span className="grow">
          <b>{post.title}</b>
          <small>
            {post.location} · {post.category}
          </small>
        </span>
        <Lock size={16} aria-hidden className="muted" />
      </div>

      <form id="claim-form" onSubmit={submit} className="stack" style={{ gap: 14, marginTop: 14 }}>
        {questions.map((question, index) => (
          <label key={question} className="field">
            <span>
              {question} <small>private</small>
            </span>
            <input
              className="input"
              value={answers[index] ?? ""}
              onChange={(event) => {
                const next = [...answers];
                next[index] = event.target.value;
                setAnswers(next);
              }}
              placeholder="Your answer"
              maxLength={220}
              required
            />
          </label>
        ))}

        <label className="field">
          <span>
            Anything the finder should know? <small>optional</small>
          </span>
          <textarea
            className="textarea"
            rows={3}
            maxLength={400}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder="Where you think you lost it, any detail that will help them be sure."
          />
        </label>

        {error ? (
          <p className="error-text">
            <AlertTriangle size={13} aria-hidden /> {error}
          </p>
        ) : null}

        <div className="notice">
          <ShieldCheck aria-hidden />
          <span>
            <b>Keep it yours.</b> Never share passwords, card PINs or full ID numbers. Arrange handovers somewhere public
            and well lit.
          </span>
        </div>
      </form>
    </Sheet>
  );
}
