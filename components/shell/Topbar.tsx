"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Bell, Moon, Search, Sun, X } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { LogoMark, Wordmark } from "@/components/ui/Logo";
import { Sheet } from "@/components/ui/Sheet";
import { useComposer } from "@/components/composer/ComposerProvider";
import { TimeAgo } from "@/components/ui/TimeAgo";
import { buildActivity } from "@/lib/activity";
import { useApp } from "@/lib/store";
import { track } from "@/lib/analytics";

function useResolvedTheme() {
  const { state } = useApp();
  const [systemDark, setSystemDark] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    setSystemDark(media.matches);
    const listener = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, []);

  if (state.settings.theme === "system") return systemDark ? "dark" : "light";
  return state.settings.theme;
}

export function Topbar() {
  const { state, updateSettings } = useApp();
  const { openComposer } = useComposer();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const resolved = useResolvedTheme();
  const pathname = usePathname();
  const router = useRouter();

  const activity = useMemo(() => buildActivity(state.posts, state.profile.handle), [state.posts, state.profile.handle]);
  const unread = activity.filter((item) => !state.readNotificationIds.includes(item.id)).length;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
      if (event.key === "/" && !(event.target instanceof HTMLInputElement) && !(event.target instanceof HTMLTextAreaElement)) {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const results = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    return state.posts
      .filter((post) =>
        `${post.title} ${post.description} ${post.location} ${post.category} ${post.author.name}`
          .toLowerCase()
          .includes(needle),
      )
      .slice(0, 8);
  }, [query, state.posts]);

  const heading =
    pathname === "/feed"
      ? "Feed"
      : pathname === "/matches"
        ? "Matches"
        : pathname === "/saved"
          ? "Saved"
          : pathname === "/activity"
            ? "Activity"
            : pathname === "/profile"
              ? "Profile"
              : "yesitshere";

  return (
    <>
      <header className="topbar">
        <div className="topbar-brand">
          <LogoMark size={32} />
          <Wordmark compact />
        </div>

        <div className="search search-desktop">
          <button type="button" className="search-pill" onClick={() => setSearchOpen(true)}>
            <Search aria-hidden />
            <span className="search-text truncate">Search items, places or people…</span>
            <span className="search-key">
              <kbd className="kbd">⌘</kbd>
              <kbd className="kbd">K</kbd>
            </span>
          </button>
        </div>
        <span className="sr-only" aria-live="polite">
          {heading}
        </span>

        <div className="topbar-actions">
          <button type="button" className="icon-btn search-mobile-trigger" onClick={() => setSearchOpen(true)} aria-label="Search">
            <Search aria-hidden />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => {
              const next = resolved === "dark" ? "light" : "dark";
              updateSettings({ theme: next });
              track("theme_changed", { theme: next });
            }}
            aria-label={`Switch to ${resolved === "dark" ? "light" : "dark"} theme`}
            title={`Switch to ${resolved === "dark" ? "light" : "dark"} theme`}
          >
            {resolved === "dark" ? <Sun aria-hidden /> : <Moon aria-hidden />}
          </button>
          <Link href="/activity" className={`icon-btn${unread ? " dot-badge" : ""}`} aria-label={`Activity${unread ? `, ${unread} unread` : ""}`}>
            <Bell aria-hidden />
          </Link>
          <span className="topbar-sep" aria-hidden />
          <Link href="/profile" aria-label={`Your profile, ${state.profile.initials}`}>
            <Avatar author={state.profile} size="sm" />
          </Link>
        </div>
      </header>

      <Sheet
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Search the neighbourhood"
        description="Titles, descriptions, places and people. Everything stays on this device."
      >
        <div className="input-icon">
          <Search aria-hidden />
          {/* eslint-disable-next-line jsx-a11y/no-autofocus */}
          <input
            className="input"
            autoFocus
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Try “corgi”, “wallet”, “Cedar Lane”…"
            aria-label="Search posts"
          />
          {query ? (
            <button type="button" className="icon-btn search-clear" onClick={() => setQuery("")} aria-label="Clear search">
              <X size={15} aria-hidden />
            </button>
          ) : null}
        </div>

        <div className="search-results">
          {query && results.length === 0 ? (
            <div className="empty" style={{ padding: 24 }}>
              <p>
                Nothing for <b>“{query}”</b> yet. Maybe the sofa ate it.
              </p>
              <button type="button" className="btn btn-soft btn-sm" onClick={() => openComposer({ title: query })}>
                Post it instead
              </button>
            </div>
          ) : null}

          {results.map((post) => (
            <Link
              key={post.id}
              href={`/item/${post.id}`}
              className="search-result"
              onClick={() => setSearchOpen(false)}
            >
              <span className={`trend-thumb palette-${post.palette}`} aria-hidden>
                {post.emoji}
              </span>
              <span className="grow">
                <b>{post.title}</b>
                <small>
                  {post.kind === "lost" ? "Missing" : "Found"} · {post.location} ·{" "}
                  <TimeAgo iso={post.createdAt} />
                </small>
              </span>
              <span className={`badge ${post.kind === "lost" ? "badge-lost" : "badge-found"}`}>
                {post.kind === "lost" ? "Lost" : "Found"}
              </span>
            </Link>
          ))}

          {query && results.length > 0 ? (
            <button
              type="button"
              className="btn btn-soft btn-block"
              onClick={() => {
                setSearchOpen(false);
                router.push(`/feed?q=${encodeURIComponent(query)}`);
              }}
            >
              See all results in the feed
            </button>
          ) : null}

          {!query ? (
            <div className="search-suggest">
              <span className="eyebrow">Try</span>
              <div className="chips-wrap">
                {["Pets", "Wallets", "Keys near the park", "Camera"].map((term) => (
                  <button key={term} type="button" className="chip" onClick={() => setQuery(term)}>
                    {term}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </Sheet>
    </>
  );
}
