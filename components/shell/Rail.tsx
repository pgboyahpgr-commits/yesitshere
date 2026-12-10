"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Bookmark, Home, Plus, Search, Settings, Sparkles, User, Check } from "lucide-react";
import { LogoMark, Wordmark } from "@/components/ui/Logo";
import { Avatar } from "@/components/ui/Avatar";
import { Sheet } from "@/components/ui/Sheet";
import { useToast } from "@/components/ui/Toast";
import { useComposer } from "@/components/composer/ComposerProvider";
import { buildActivity } from "@/lib/activity";
import { rankMatches } from "@/lib/matching";
import { NEIGHBORHOODS } from "@/lib/seed";
import { useApp } from "@/lib/store";
import { track } from "@/lib/analytics";

export function Rail() {
  const pathname = usePathname();
  const { state: appState, updateSettings, pendingClaims } = useApp();
  const { openComposer } = useComposer();
  const { push } = useToast();
  const [areaOpen, setAreaOpen] = useState(false);

  const activity = useMemo(
    () => buildActivity(appState.posts, appState.profile.handle),
    [appState.posts, appState.profile.handle],
  );
  const unread = activity.filter((item) => !appState.readNotificationIds.includes(item.id)).length;

  const matchCount = useMemo(() => {
    const pairs = rankMatches(appState.posts);
    return pairs.filter((pair) => {
      const post = appState.posts.find((entry) => entry.id === pair.lostId || entry.id === pair.foundId);
      return post?.author.handle === appState.profile.handle;
    }).length;
  }, [appState.posts, appState.profile.handle]);

  const items = [
    { href: "/feed", label: "Home", icon: Home, count: 0 },
    { href: "/matches", label: "Matches", icon: Sparkles, count: matchCount },
    { href: "/saved", label: "Saved", icon: Bookmark, count: 0 },
    { href: "/activity", label: "Activity", icon: Bell, count: unread },
    { href: "/profile", label: "Profile", icon: User, count: pendingClaims },
  ];

  const neighborhood =
    NEIGHBORHOODS.find((area) => area.name === appState.settings.neighborhood) ?? NEIGHBORHOODS[0];

  return (
    <>
      <aside className="rail" aria-label="Main navigation">
        <Link href="/" className="brand" aria-label="yesitshere home">
          <LogoMark />
          <span className="brand-text">
            <Wordmark />
          </span>
        </Link>

        <button type="button" className="rail-community" onClick={() => setAreaOpen(true)}>
          <span className="live-dot" aria-hidden />
          <span className="grow">
            {neighborhood.name}
            <small>{neighborhood.members.toLocaleString()} neighbours online</small>
          </span>
        </button>

        <nav className="nav" aria-label="Sections">
          {items.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className="nav-item" aria-current={active ? "page" : undefined}>
                <Icon aria-hidden />
                <span>{item.label}</span>
                {item.count > 0 ? (
                  <b className="nav-count" aria-label={`${item.count} new`}>
                    {item.count > 9 ? "9+" : item.count}
                  </b>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <button type="button" className="btn btn-primary rail-cta" onClick={() => openComposer()}>
          <Plus size={18} aria-hidden />
          <span>Report an item</span>
        </button>

        <div className="rail-foot">
          <div className="safety-mini">
            <Check aria-hidden />
            <span>
              <b>Safe handovers</b>
              Verify privately, meet in public. Never pay a finder's fee.
            </span>
          </div>
          <Link href="/settings" className="me-card">
            <Avatar author={appState.profile} />
            <span className="me-text grow">
              <b>{appState.profile.name}</b>
              <small>@{appState.profile.handle}</small>
            </span>
            <Settings aria-hidden />
          </Link>
        </div>
      </aside>

      <Sheet
        open={areaOpen}
        onClose={() => setAreaOpen(false)}
        title="Your neighbourhood"
        description="Pick the area you want to help. Matches and the feed follow this choice."
        footer={
          <button type="button" className="btn btn-primary" onClick={() => setAreaOpen(false)}>
            Done
          </button>
        }
      >
        <div className="stack" role="list">
          {NEIGHBORHOODS.map((area) => (
            <button
              key={area.id}
              type="button"
              role="listitem"
              className={`area-option${area.name === appState.settings.neighborhood ? " is-active" : ""}`}
              onClick={() => {
                updateSettings({ neighborhood: area.name });
                track("neighborhood_changed", { area: area.name });
                push(`Now helping ${area.name}.`);
                setAreaOpen(false);
              }}
            >
              <span className="area-option-dot" aria-hidden />
              <span className="grow">
                <b>{area.name}</b>
                <small>
                  {area.city} · {area.members.toLocaleString()} neighbours · {area.reunited} reunions
                </small>
              </span>
              {area.name === appState.settings.neighborhood ? <Check size={17} aria-hidden /> : null}
            </button>
          ))}
        </div>
        <p className="hint" style={{ marginTop: 12 }}>
          <Search size={12} aria-hidden /> Demo neighbourhoods. Your posts stay on this device either way.
        </p>
      </Sheet>
    </>
  );
}
