"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { BadgeCheck, Bookmark, CheckCircle2, Lock, Mail, Pencil, Plus, Trophy } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { TimeAgo } from "@/components/ui/TimeAgo";
import { useComposer } from "@/components/composer/ComposerProvider";
import { useApp } from "@/lib/store";
import { shortDate } from "@/lib/format";
import { EditProfileSheet } from "@/components/profile/EditProfileSheet";
import type { Post } from "@/lib/types";

type Tab = "posts" | "claims" | "reunited";

export default function ProfilePage() {
  const { state, myPosts } = useApp();
  const { openComposer } = useComposer();
  const [tab, setTab] = useState<Tab>("posts");
  const [editing, setEditing] = useState(false);

  const profile = state.profile;

  const claims = useMemo(
    () =>
      state.posts.flatMap((post) =>
        post.claims
          .filter((claim) => claim.author.handle === profile.handle)
          .map((claim) => ({ claim, post })),
      ),
    [state.posts, profile.handle],
  );

  const reunited = myPosts.filter((post) => post.status === "reunited");
  const savedCount = state.savedIds.length;

  const list: Post[] = tab === "posts" ? myPosts : tab === "reunited" ? reunited : [];

  return (
    <>
      <section className="profile-hero">
        <div className="profile-cover" aria-hidden />
        <div className="profile-body">
          <Avatar author={profile} size="xl" className="profile-avatar" />
          <div className="profile-main">
            <h1>
              {profile.name}
              {profile.verified ? <BadgeCheck className="verified" aria-label="Verified neighbour" /> : null}
            </h1>
            <p className="profile-handle">
              @{profile.handle} · {profile.neighborhood} · joined {shortDate(profile.joinedAt)}
            </p>
            <p className="profile-bio">{profile.bio}</p>
            <div className="profile-actions">
              <button type="button" className="btn btn-outline btn-sm" onClick={() => setEditing(true)}>
                <Pencil size={14} aria-hidden /> Edit profile
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={() => openComposer()}>
                <Plus size={15} aria-hidden /> New report
              </button>
            </div>
          </div>
        </div>

        <div className="profile-stats">
          <div>
            <b>{myPosts.length}</b>
            <span>reports</span>
          </div>
          <div>
            <b>{reunited.length}</b>
            <span>reunited</span>
          </div>
          <div>
            <b>{claims.length}</b>
            <span>claims</span>
          </div>
          <div>
            <b>{savedCount}</b>
            <span>saved</span>
          </div>
        </div>
      </section>

      <div className="profile-tabs" role="tablist" aria-label="Profile sections">
        <button type="button" role="tab" aria-selected={tab === "posts"} onClick={() => setTab("posts")}>
          My reports <span className="chip-count">{myPosts.length}</span>
        </button>
        <button type="button" role="tab" aria-selected={tab === "claims"} onClick={() => setTab("claims")}>
          My claims <span className="chip-count">{claims.length}</span>
        </button>
        <button type="button" role="tab" aria-selected={tab === "reunited"} onClick={() => setTab("reunited")}>
          Reunited <span className="chip-count">{reunited.length}</span>
        </button>
      </div>

      {tab === "claims" ? (
        claims.length ? (
          <ul className="claim-list">
            {claims.map(({ claim, post }) => (
              <li key={claim.id} className="claim-card">
                <span className={`trend-thumb palette-${post.palette}`} aria-hidden>
                  {post.emoji}
                </span>
                <div className="grow">
                  <b>{post.title}</b>
                  <small>
                    Sent <TimeAgo iso={claim.createdAt} /> · finder: {post.author.name}
                  </small>
                </div>
                <span className={`badge ${claim.status === "accepted" ? "badge-found" : claim.status === "declined" ? "badge-neutral" : "badge-lost"}`}>
                  {claim.status === "accepted" ? "Accepted" : claim.status === "declined" ? "Closed" : "Pending"}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty">
            <span className="empty-icon">
              <Lock aria-hidden />
            </span>
            <h3>No claims yet</h3>
            <p>When you recognise a found item, answer the finder's private questions and it will be tracked here.</p>
            <Link href="/feed?filter=found" className="btn btn-primary btn-sm">
              Browse found items
            </Link>
          </div>
        )
      ) : list.length ? (
        <ul className="profile-post-list">
          {list.map((post) => (
            <li key={post.id}>
              <Link href={`/item/${post.id}`} className="profile-post">
                <span className={`trend-thumb palette-${post.palette}`} aria-hidden>
                  {post.emoji}
                </span>
                <span className="grow">
                  <b>{post.title}</b>
                  <small>
                    {post.kind === "lost" ? "Missing" : "Found"} · {post.location} · {post.comments.length} comments ·{" "}
                    {post.claims.length} claims
                  </small>
                </span>
                {post.status === "reunited" ? (
                  <span className="badge badge-reunited">
                    <CheckCircle2 size={12} aria-hidden /> Reunited
                  </span>
                ) : (
                  <TimeAgo iso={post.createdAt} className="tiny muted" />
                )}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty">
          <span className="empty-icon">
            <Trophy aria-hidden />
          </span>
          <h3>No reports yet</h3>
          <p>Post a lost or found item and it will live here, along with everyone who helped.</p>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => openComposer()}>
            <Plus size={15} aria-hidden /> Create your first report
          </button>
        </div>
      )}

      {savedCount > 0 && tab === "posts" ? (
        <p className="hint" style={{ marginTop: 18 }}>
          <Bookmark size={13} aria-hidden /> {savedCount} saved item{savedCount === 1 ? "" : "s"} —{" "}
          <Link href="/saved" style={{ color: "var(--brand)", fontWeight: 600 }}>
            open your shortlist
          </Link>
          .
        </p>
      ) : null}

      <EditProfileSheet open={editing} onClose={() => setEditing(false)} />

      <p className="settings-note">
        <Mail size={14} aria-hidden />
        <span>
          This profile lives on your device — no sign-up, no password, nothing to leak. Export it before clearing your
          browser.
        </span>
      </p>
    </>
  );
}

