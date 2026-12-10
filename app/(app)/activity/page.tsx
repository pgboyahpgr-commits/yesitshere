"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { ArrowRight, Bell, BellRing, CheckCheck, MessageCircle, Sparkles, Inbox, PartyPopper } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { TimeAgo } from "@/components/ui/TimeAgo";
import { buildActivity, type ActivityKind } from "@/lib/activity";
import { useApp } from "@/lib/store";

const ICONS: Record<ActivityKind, typeof Bell> = {
  claim: Inbox,
  comment: MessageCircle,
  match: Sparkles,
  reunited: PartyPopper,
};

export default function ActivityPage() {
  const { state, ready, markNotificationsRead } = useApp();
  const items = useMemo(() => buildActivity(state.posts, state.profile.handle), [state.posts, state.profile.handle]);
  const unread = items.filter((item) => !state.readNotificationIds.includes(item.id));

  useEffect(() => {
    if (!ready || unread.length === 0) return;
    const timer = window.setTimeout(() => markNotificationsRead(unread.map((item) => item.id)), 900);
    return () => window.clearTimeout(timer);
  }, [ready, unread, markNotificationsRead]);

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">Only things that involve you</span>
          <h1 className="display">
            Your <em>activity.</em>
          </h1>
          <p>Claims on your posts, replies, matches and reunions. No invented notifications, ever.</p>
        </div>
        <span className={`badge ${unread.length ? "badge-found" : "badge-neutral"}`}>
          {unread.length ? <BellRing size={13} aria-hidden /> : <CheckCheck size={13} aria-hidden />}
          {unread.length ? `${unread.length} new` : "All caught up"}
        </span>
      </div>

      {!ready ? null : items.length ? (
        <ul className="activity-list">
          {items.map((item) => {
            const Icon = ICONS[item.kind];
            const post = state.posts.find((entry) => entry.id === item.postId);
            const newItem = !state.readNotificationIds.includes(item.id);
            const href =
              item.kind === "claim" && post?.author.handle === state.profile.handle ? `/proof/${item.postId}` : `/item/${item.postId}`;
            return (
              <li key={item.id}>
                <Link href={href} className={`activity-item${newItem ? " is-new" : ""}`}>
                  <span className={`activity-icon kind-${item.kind}`}>
                    <Icon size={16} aria-hidden />
                  </span>
                  <span className="grow">
                    <b>{item.title}</b>
                    <small>{item.body}</small>
                  </span>
                  <span className="activity-meta">
                    <TimeAgo iso={item.createdAt} />
                    <ArrowRight size={14} aria-hidden />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="empty">
          <span className="empty-icon">
            <Bell aria-hidden />
          </span>
          <h3>Quiet in a good way</h3>
          <p>
            When someone claims your found item, replies to your post or when a match appears, it shows up here.
          </p>
          <div className="row">
            <Link href="/feed" className="btn btn-primary btn-sm">
              Back to the feed
            </Link>
            <Link href="/profile" className="btn btn-ghost btn-sm">
              Your posts
            </Link>
          </div>
        </div>
      )}

      <div className="settings-note">
        <Avatar author={state.profile} size="sm" />
        <span>
          Signed in as <b>{state.profile.name}</b> on this device. Notifications are in-app only — no email, no push.
        </span>
      </div>
    </>
  );
}
