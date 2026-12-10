"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Bookmark,
  CheckCircle2,
  Flag,
  Heart,
  Link2,
  Lock,
  MapPin,
  MessageCircle,
  Send,
  Share2,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { ClaimSheet } from "@/components/feed/ClaimSheet";
import { TimeAgo } from "@/components/ui/TimeAgo";
import { useToast } from "@/components/ui/Toast";
import { illustrationForCategory } from "@/lib/emoji";
import { rankMatches } from "@/lib/matching";
import { useApp } from "@/lib/store";
import { dateTime } from "@/lib/format";
import { scanText } from "@/lib/safety";
import { track } from "@/lib/analytics";
import type { Post } from "@/lib/types";

export function ItemView({ postId, seedPost }: { postId: string; seedPost: Post | null }) {
  const { state, ready, like, toggleSave, isLiked, isSaved, addComment } = useApp();
  const { push } = useToast();
  const [claimOpen, setClaimOpen] = useState(false);
  const [comment, setComment] = useState("");

  const post = state.posts.find((entry) => entry.id === postId) ?? (ready ? null : seedPost);

  const related = useMemo(() => {
    if (!post) return [];
    return rankMatches(state.posts)
      .filter((pair) => pair.lostId === post.id || pair.foundId === post.id)
      .map((pair) => state.posts.find((entry) => entry.id === (pair.lostId === post.id ? pair.foundId : pair.lostId)))
      .filter((entry): entry is Post => Boolean(entry))
      .slice(0, 3);
  }, [post, state.posts]);

  if (!post) {
    return (
      <div className="empty">
        <span className="empty-icon">
          <Flag aria-hidden />
        </span>
        <h3>This post is not on this device</h3>
        <p>Posts are stored locally in this browser. It may belong to a different browser or a cleared cache.</p>
        <Link href="/feed" className="btn btn-primary btn-sm">
          Back to the feed
        </Link>
      </div>
    );
  }

  const mine = state.profile.handle === post.author.handle;
  const liked = isLiked(post.id);
  const saved = isSaved(post.id);
  const findings = scanText(comment);

  async function share() {
    const url = typeof window === "undefined" ? `/item/${post!.id}` : `${window.location.origin}/item/${post!.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: post!.title, url });
        return;
      }
      await navigator.clipboard.writeText(url);
      push("Link copied.");
    } catch {
      push("Could not share this link.", "error");
    }
  }

  return (
    <div className="item">
      <Link href="/feed" className="back-link">
        <ArrowLeft size={15} aria-hidden /> Back to the feed
      </Link>

      <article className="item-card">
        <div className={`item-art palette-${post.palette}${post.photo ? " has-photo" : ""}`}>
          {post.photo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={post.photo} alt={post.title} />
          ) : illustrationForCategory(post.category) ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="post-art-illustration" src={illustrationForCategory(post.category) ?? ""} alt="" aria-hidden />
          ) : (
            <span className="post-art-emoji" role="img" aria-label={post.category}>
              {post.emoji}
            </span>
          )}
          <div className="art-top">
            <span className={`badge badge-dot ${post.kind === "lost" ? "badge-lost" : "badge-found"}`}>
              {post.kind === "lost" ? "Missing" : "Found"}
            </span>
            <button
              type="button"
              className="save-fab"
              aria-pressed={saved}
              aria-label={saved ? "Remove from saved" : "Save this item"}
              onClick={() => {
                toggleSave(post.id);
                push(saved ? "Removed from saved." : "Saved for later.", "info");
              }}
            >
              <Bookmark aria-hidden />
            </button>
          </div>
          <div className="art-bottom">
            <span className="art-category">{post.category}</span>
            <span className="art-place">
              <MapPin size={13} aria-hidden /> {post.area}
            </span>
          </div>
        </div>

        <div className="item-body">
          <div className="item-author">
            <Avatar author={post.author} />
            <div className="grow">
              <b>
                {post.author.name}
                {post.author.verified ? <BadgeCheck className="verified" aria-label="Verified neighbour" /> : null}
                {mine ? <span className="you-tag">you</span> : null}
              </b>
              <small>
                @{post.author.handle} · {post.area}
              </small>
            </div>
            <span className="tiny muted">{dateTime(post.createdAt)}</span>
          </div>

          <h1>{post.title}</h1>
          <p className="item-desc">{post.description}</p>

          <div className="item-facts">
            <div>
              <span>{post.kind === "lost" ? "Last seen" : "Found at"}</span>
              <b>{post.location}</b>
            </div>
            <div>
              <span>{post.kind === "lost" ? "Lost" : "Found"}</span>
              <b>{dateTime(post.occurredAt)}</b>
            </div>
            <div>
              <span>Private checks</span>
              <b>{post.clues.length ? `${post.clues.length} questions` : "None set"}</b>
            </div>
          </div>

          <div className="item-actions">
            <button type="button" className="btn btn-ghost" aria-pressed={liked} onClick={() => like(post.id)}>
              <Heart size={17} aria-hidden fill={liked ? "currentColor" : "none"} /> {post.likes}
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => push("Comments are just below.", "info")}>
              <MessageCircle size={17} aria-hidden /> {post.comments.length}
            </button>
            <button type="button" className="btn btn-ghost" onClick={share}>
              <Share2 size={17} aria-hidden /> Share
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(`${window.location.origin}/item/${post.id}`);
                  push("Link copied.");
                } catch {
                  push("Could not copy the link.", "error");
                }
              }}
            >
              <Link2 size={17} aria-hidden /> Copy link
            </button>
          </div>

          {post.status === "reunited" ? (
            <div className="post-reunited">
              <CheckCircle2 aria-hidden /> Home again — {post.reunitedWith ?? "returned to its owner"}
            </div>
          ) : mine && post.kind === "found" ? (
            <div className="item-cta">
              <Link href={`/proof/${post.id}`} className="btn btn-primary">
                <Lock size={16} aria-hidden /> Open the proof room
              </Link>
              <span className="post-cta-note">
                {post.claims.length
                  ? `${post.claims.filter((claim) => claim.status === "pending").length} pending claims`
                  : "No claims yet"}
              </span>
            </div>
          ) : post.kind === "found" ? (
            <div className="item-cta">
              <button type="button" className="btn btn-primary" onClick={() => setClaimOpen(true)}>
                That&apos;s mine <ArrowRight size={15} aria-hidden />
              </button>
              <span className="post-cta-note">
                <Lock size={13} aria-hidden /> Answers stay private
              </span>
            </div>
          ) : (
            <div className="item-cta">
              <button
                type="button"
                className="btn btn-soft"
                onClick={() => push("Saw it? Post a found report so the matcher can pair them.", "info")}
              >
                <Sparkles size={15} aria-hidden /> I think I saw this
              </button>
            </div>
          )}
        </div>
      </article>

      {related.length ? (
        <section className="proof-card" style={{ marginTop: 18 }}>
          <div className="section-head">
            <h2>
              <Sparkles size={16} aria-hidden /> Possible matches
            </h2>
            <Link href="/matches">All matches</Link>
          </div>
          <div className="match-grid">
            {related.map((match) => (
              <Link key={match.id} href={`/item/${match.id}`} className="match-row">
                <span className={`trend-thumb palette-${match.palette}`} aria-hidden>
                  {match.emoji}
                </span>
                <span className="match-info">
                  <b>{match.title}</b>
                  <small>
                    {match.kind === "lost" ? "Missing" : "Found"} · {match.location}
                  </small>
                </span>
                <ArrowRight size={15} aria-hidden className="muted" />
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="proof-card" style={{ marginTop: 18 }}>
        <div className="section-head">
          <h2>
            <MessageCircle size={16} aria-hidden /> Neighbourhood chat
          </h2>
          <span className="tiny muted">{post.comments.length} replies</span>
        </div>

        <div className="comment-list" style={{ maxHeight: "none" }}>
          {post.comments.length ? (
            post.comments.map((entry) => (
              <div key={entry.id} className="comment">
                <Avatar author={entry.author} size="sm" />
                <div className="comment-body">
                  <div className="comment-meta">
                    <b>{entry.author.name}</b>
                    <span>@{entry.author.handle}</span>
                    <TimeAgo iso={entry.createdAt} />
                  </div>
                  <p>{entry.body}</p>
                </div>
              </div>
            ))
          ) : (
            <p className="tiny muted">No replies yet. A small, kind note is enough.</p>
          )}
        </div>

        <div className="comment-compose" style={{ marginTop: 12 }}>
          <Avatar author={state.profile} size="sm" />
          <input
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                if (!comment.trim()) return;
                addComment(post.id, comment.trim());
                track("comment_added");
                setComment("");
              }
            }}
            placeholder="Add a helpful note…"
            aria-label="Write a comment"
            maxLength={500}
          />
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={!comment.trim()}
            onClick={() => {
              if (!comment.trim()) return;
              addComment(post.id, comment.trim());
              track("comment_added");
              setComment("");
            }}
          >
            <Send size={15} aria-hidden /> <span className="sr-only">Send</span>
          </button>
        </div>
        {findings.length ? (
          <p className="hint" style={{ marginTop: 8, color: "var(--amber)" }}>
            Careful: {findings[0].advice}
          </p>
        ) : null}
      </section>

      <div className="notice" style={{ marginTop: 18 }}>
        <ShieldCheck aria-hidden />
        <span>
          <b>Handover checklist. </b>
          Confirm one private detail in a live conversation, meet somewhere public and busy, and never send money to
          “release” an item.
        </span>
      </div>

      <ClaimSheet post={claimOpen ? post : null} onClose={() => setClaimOpen(false)} />
    </div>
  );
}
