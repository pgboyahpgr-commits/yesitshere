"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Info, Loader2, RefreshCw, ShieldCheck, Sparkles, Wand2 } from "lucide-react";
import { useApp } from "@/lib/store";
import { useToast } from "@/components/ui/Toast";
import { requestMatches } from "@/lib/client-api";
import { rankMatches } from "@/lib/matching";
import { track } from "@/lib/analytics";
import type { MatchPair } from "@/lib/types";

export default function MatchesPage() {
  const { state, ready } = useApp();
  const { push } = useToast();
  const [pairs, setPairs] = useState<MatchPair[]>(() => rankMatches(state.posts));
  const [engine, setEngine] = useState<"local" | "ai">("local");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);

  const byId = useMemo(() => new Map(state.posts.map((post) => [post.id, post])), [state.posts]);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const data = await requestMatches(
        state.posts.map(({ id, kind, title, description, category, location, occurredAt, createdAt, status, imageHash }) => ({
          id,
          kind,
          title,
          description,
          category,
          location,
          occurredAt,
          createdAt,
          status,
          imageHash,
        })),
        state.settings.ai,
      );
      setPairs(data.matches);
      setEngine(data.engine);
      setNotice(data.notice ?? "");
      track("matches_refreshed", { engine: data.engine, pairs: data.matches.length });
    } catch (error) {
      setPairs(rankMatches(state.posts));
      push(error instanceof Error ? error.message : "Match assist is unavailable. Showing local pairs.", "error");
    } finally {
      setLoading(false);
    }
  }, [state.posts, state.settings.ai, push]);

  useEffect(() => {
    if (!ready) return;
    void refresh();
    // Intentionally run once per neighbourhood change, not on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, state.settings.neighborhood]);

  const mine = pairs.filter((pair) => {
    const post = byId.get(pair.lostId);
    return post?.author.handle === state.profile.handle && post.status === "open";
  });

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">Possibilities, not verdicts</span>
          <h1 className="display">
            Your <em>smart matches.</em>
          </h1>
          <p>
            We compare categories, wording, place and timing. A score is a nudge to look closer — never proof that two
            posts are the same item.
          </p>
        </div>
        <button type="button" className="btn btn-outline" onClick={refresh} disabled={loading}>
          {loading ? <Loader2 className="spin" size={16} aria-hidden /> : <RefreshCw size={16} aria-hidden />}
          {loading ? "Comparing…" : "Refresh matches"}
        </button>
      </div>

      <section className="match-hero">
        <div className="spread">
          <div>
            <b>
              <Sparkles size={15} aria-hidden /> {pairs.length} possible {pairs.length === 1 ? "connection" : "connections"}
            </b>
            <small>
              {notice ||
                "Scores blend shared details, distance and timing. Confirm privately with the finder before anything changes hands."}
            </small>
          </div>
          <span className={`engine-pill${engine === "ai" ? " ai" : ""}`}>
            {engine === "ai" ? <Wand2 size={12} aria-hidden /> : <ShieldCheck size={12} aria-hidden />}
            {engine === "ai" ? "AI re-ranked" : "Local matcher"}
          </span>
        </div>
      </section>

      {mine.length ? (
        <section style={{ marginBottom: 22 }}>
          <div className="section-head">
            <h2>About your posts</h2>
            <Link href="/profile">Manage</Link>
          </div>
          <div className="match-grid">
            {mine.map((pair) => {
              const lost = byId.get(pair.lostId);
              const found = byId.get(pair.foundId);
              if (!lost || !found) return null;
              const other = lost.author.handle === state.profile.handle ? found : lost;
              return (
                <Link key={`${pair.lostId}-${pair.foundId}`} href={`/item/${other.id}`} className="match-row">
                  <span className="match-pair-art" aria-hidden>
                    <span className={`palette-${lost.palette}`}>{lost.emoji}</span>
                    <span className={`palette-${found.palette}`}>{found.emoji}</span>
                  </span>
                  <span className="match-info">
                    <b>{other.title}</b>
                    <small>
                      {other.kind === "lost" ? "Someone is missing this" : "Someone found this"} · {other.location}
                    </small>
                    <span className="match-reasons">
                      {pair.reasons.slice(0, 2).map((reason) => (
                        <span key={reason} className="reason-pill">
                          {reason}
                        </span>
                      ))}
                    </span>
                  </span>
                  <span className="match-score">
                    <b>{pair.score}%</b>
                    <small>similar</small>
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

      <div className="section-head">
        <h2>All possible pairs</h2>
        <span className="tiny muted">{pairs.length ? "Sorted by confidence" : "Nothing to compare yet"}</span>
      </div>

      {pairs.length ? (
        <div className="match-grid">
          {pairs.map((pair) => {
            const lost = byId.get(pair.lostId);
            const found = byId.get(pair.foundId);
            if (!lost || !found) return null;
            return (
              <div key={`${pair.lostId}-${pair.foundId}`} className="match-row" style={{ cursor: "default" }}>
                <span className="match-pair-art" aria-hidden>
                  <span className={`palette-${lost.palette}`}>{lost.emoji}</span>
                  <span className={`palette-${found.palette}`}>{found.emoji}</span>
                </span>
                <span className="match-info">
                  <b>{lost.title}</b>
                  <small>↔ {found.title}</small>
                  <span className="match-reasons">
                    {pair.reasons.map((reason) => (
                      <span key={reason} className="reason-pill">
                        {reason}
                      </span>
                    ))}
                  </span>
                </span>
                <span className="match-score">
                  <b>{pair.score}%</b>
                  <small>similar</small>
                </span>
                <span className="match-links">
                  <Link href={`/item/${lost.id}`} className="btn btn-ghost btn-sm">
                    Missing <ArrowRight size={13} aria-hidden />
                  </Link>
                  <Link href={`/item/${found.id}`} className="btn btn-soft btn-sm">
                    Found <ArrowRight size={13} aria-hidden />
                  </Link>
                </span>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="empty">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="empty-art" src="/illustrations/smart-match.svg" alt="" aria-hidden />
          <h3>No likely pairs yet</h3>
          <p>
            Matches appear when a missing report and a found report share a category and enough detail. Post both sides
            and this page fills itself in.
          </p>
          <Link href="/feed" className="btn btn-primary btn-sm">
            Back to the feed
          </Link>
        </div>
      )}

      <div className="notice" style={{ marginTop: 20 }}>
        <Info aria-hidden />
        <span>
          <b>How scoring works. </b>
          Same category is required. Shared words in the title and description, a matching or nearby place, and reports
          filed close together raise the score. Your AI key only re-ranks pairs that already exist — it cannot add one.
        </span>
      </div>
    </>
  );
}
