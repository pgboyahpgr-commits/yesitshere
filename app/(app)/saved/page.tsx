"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Bookmark, Compass } from "lucide-react";
import { PostCard } from "@/components/feed/PostCard";
import { rankMatches } from "@/lib/matching";
import { useApp } from "@/lib/store";

export default function SavedPage() {
  const { state, ready } = useApp();
  const saved = useMemo(
    () => state.posts.filter((post) => state.savedIds.includes(post.id)),
    [state.posts, state.savedIds],
  );
  const matches = useMemo(() => rankMatches(state.posts), [state.posts]);

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">Your shortlist</span>
          <h1 className="display">
            Saved for <em>later.</em>
          </h1>
          <p>Keep an eye on items you might recognise. Saved posts live on this device.</p>
        </div>
        <Link href="/feed" className="btn btn-outline">
          <Compass size={16} aria-hidden /> Browse the feed
        </Link>
      </div>

      {!ready ? null : saved.length ? (
        <div className="post-list">
          {saved.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              match={matches.find((pair) => pair.lostId === post.id || pair.foundId === post.id)}
            />
          ))}
        </div>
      ) : (
        <div className="empty">
          <span className="empty-icon">
            <Bookmark aria-hidden />
          </span>
          <h3>Nothing saved yet</h3>
          <p>
            Tap the bookmark on any post and it lands here. Handy for “I think I saw that” moments on the bus.
          </p>
          <Link href="/feed" className="btn btn-primary btn-sm">
            Find something to save
          </Link>
        </div>
      )}
    </>
  );
}
