"use client";

import Link from "next/link";
import { BadgeCheck, Bookmark, Heart, MapPin, MessageCircle, ShieldCheck, Share2, Lock, ArrowRight, CheckCircle2 } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { TimeAgo } from "@/components/ui/TimeAgo";
import { useToast } from "@/components/ui/Toast";
import { illustrationForCategory } from "@/lib/emoji";
import { useApp } from "@/lib/store";
import { track } from "@/lib/analytics";
import type { MatchPair, Post } from "@/lib/types";

interface PostCardProps {
  post: Post;
  match?: MatchPair;
  onClaim?: (post: Post) => void;
  onComments?: (post: Post) => void;
  onProof?: (post: Post) => void;
  onFound?: (post: Post) => void;
  priority?: boolean;
}

export function PostCard({ post, match, onClaim, onComments, onProof, onFound }: PostCardProps) {
  const { state, like, toggleSave, isLiked, isSaved } = useApp();
  const { push } = useToast();
  const mine = post.author.handle === state.profile.handle;
  const liked = isLiked(post.id);
  const saved = isSaved(post.id);
  const pendingClaims = post.claims.filter((claim) => claim.status === "pending").length;

  async function share() {
    const url = `${window.location.origin}/item/${post.id}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: post.title, text: `${post.kind === "lost" ? "Missing" : "Found"}: ${post.title}`, url });
        track("post_shared", { method: "native" });
        return;
      }
      await navigator.clipboard.writeText(url);
      push("Link copied. Share it with your building group.");
      track("post_shared", { method: "clipboard" });
    } catch {
      push("Could not share just now.", "error");
    }
  }

  return (
    <article className="post" id={`post-${post.id}`} aria-labelledby={`title-${post.id}`}>
      <div className="post-head">
        <Avatar author={post.author} />
        <div className="post-author">
          <b>
            {post.author.name}
            {post.author.verified ? <BadgeCheck className="verified" aria-label="Verified neighbour" /> : null}
            {mine ? <span className="you-tag">you</span> : null}
          </b>
          <small>
            @{post.author.handle}
            <span className="sep" aria-hidden>
              ·
            </span>
            <TimeAgo iso={post.createdAt} />
            <span className="sep" aria-hidden>
              ·
            </span>
            {post.area}
          </small>
        </div>
        <span className={`badge badge-dot ${post.kind === "lost" ? "badge-lost" : "badge-found"}`}>
          {post.kind === "lost" ? "Missing" : "Found"}
        </span>
      </div>

      <div className={`post-art palette-${post.palette}${post.photo ? " has-photo" : ""}`}>
        {post.photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.photo} alt={`Photo attached to: ${post.title}`} loading="lazy" decoding="async" />
        ) : illustrationForCategory(post.category) ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            className="post-art-illustration"
            src={illustrationForCategory(post.category) ?? ""}
            alt=""
            aria-hidden
            loading="lazy"
            decoding="async"
          />
        ) : (
          <span className="post-art-emoji" role="img" aria-label={post.category}>
            {post.emoji}
          </span>
        )}

        <div className="art-top">
          <span className="art-category">{post.category}</span>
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
          <span className="art-place">
            <MapPin size={13} aria-hidden /> {post.location}
          </span>
          {match ? (
            <span className="match-flag">
              <ShieldCheck aria-hidden /> {match.score}% match
            </span>
          ) : null}
        </div>
      </div>

      <div className="post-body">
        <div className="post-title">
          <h2 id={`title-${post.id}`}>
            <Link href={`/item/${post.id}`}>{post.title}</Link>
          </h2>
        </div>

        <p className="post-desc clamp">{post.description}</p>

        {post.clues.length || post.status === "reunited" ? (
          <div className="post-meta">
            {post.clues.length ? (
              <span>
                <Lock aria-hidden /> {post.clues.length} private checks
              </span>
            ) : null}
            {post.status === "reunited" ? (
              <span style={{ color: "var(--brand)", fontWeight: 650 }}>
                <CheckCircle2 aria-hidden /> Reunited
              </span>
            ) : null}
          </div>
        ) : null}

        <div className="post-actions">
          <button
            type="button"
            className="action"
            aria-pressed={liked}
            aria-label={liked ? `Unlike this item, ${post.likes} likes` : `Like this item, ${post.likes} likes`}
            onClick={() => {
              like(post.id);
              if (!liked) track("post_liked");
            }}
          >
            <Heart aria-hidden />
            <span>{post.likes}</span>
          </button>
          <button
            type="button"
            className="action"
            onClick={() => onComments?.(post)}
            aria-label={`Open ${post.comments.length} comments`}
          >
            <MessageCircle aria-hidden />
            <span>{post.comments.length}</span>
          </button>
          <button type="button" className="action action-end" onClick={share} aria-label="Share this post">
            <Share2 aria-hidden />
          </button>
        </div>

        {post.status === "reunited" ? (
          <div className="post-reunited">
            <CheckCircle2 aria-hidden />
            Home again — {post.reunitedWith ?? "returned to its owner"}
          </div>
        ) : mine && post.kind === "found" && post.claims.length ? (
          <div className="post-cta">
            <button type="button" className="btn btn-primary btn-sm" onClick={() => onProof?.(post)}>
              <Lock size={15} aria-hidden /> Proof room
              {pendingClaims ? <span className="nav-count" style={{ marginLeft: 2 }}>{pendingClaims}</span> : null}
            </button>
            <span className="post-cta-note">
              <ShieldCheck size={13} aria-hidden /> You decide, always
            </span>
          </div>
        ) : post.kind === "found" ? (
          <div className="post-cta">
            <button type="button" className="btn btn-soft btn-sm" onClick={() => onClaim?.(post)}>
              That&apos;s mine <ArrowRight size={14} aria-hidden />
            </button>
            <span className="post-cta-note">
              <Lock size={13} aria-hidden /> Answers stay private
            </span>
          </div>
        ) : (
          <div className="post-cta">
            <button
              type="button"
              className="btn btn-soft btn-sm"
              onClick={() => onFound?.(post)}
            >
              I found this <ArrowRight size={14} aria-hidden />
            </button>
            <span className="post-cta-note">
              <ShieldCheck size={13} aria-hidden /> Verify before handover
            </span>
          </div>
        )}
      </div>
    </article>
  );
}
