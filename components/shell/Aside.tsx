"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ArrowRight, Compass, Lock, MapPin, ShieldCheck, Sparkles } from "lucide-react";
import { rankMatches } from "@/lib/matching";
import { illustrationForCategory } from "@/lib/emoji";
import { NEIGHBORHOODS } from "@/lib/seed";
import { useApp } from "@/lib/store";
import { TimeAgo } from "@/components/ui/TimeAgo";

export function Aside() {
  const { state } = useApp();
  const area = NEIGHBORHOODS.find((entry) => entry.name === state.settings.neighborhood) ?? NEIGHBORHOODS[0];

  const posts = state.posts;
  const matches = useMemo(() => rankMatches(posts).slice(0, 3), [posts]);
  const open = posts.filter((post) => post.status === "open").length;
  const reunited = posts.filter((post) => post.status === "reunited").length;

  return (
    <aside className="aside" aria-label="Neighbourhood highlights">
      <section className="area-card">
        <Compass className="area-illustration" size={96} aria-hidden strokeWidth={1} />
        <span className="eyebrow">{area.city}</span>
        <h3>{area.name}</h3>
        <p>Neighbours looking out for each other, one misplaced thing at a time.</p>
        <div className="area-stats">
          <div>
            <b>{(area.members / 1000).toFixed(1)}k</b>
            <span>members</span>
          </div>
          <div>
            <b>{reunited + area.reunited}</b>
            <span>reunited</span>
          </div>
          <div>
            <b>{open}</b>
            <span>open</span>
          </div>
        </div>
        <Link href="/matches" className="btn btn-primary btn-sm btn-block">
          <Sparkles size={15} aria-hidden /> See live matches
        </Link>
      </section>

      <section className="aside-card">
        <div className="aside-pad">
          <div className="section-head">
            <h3>Close to home</h3>
            <Link href="/matches">See all</Link>
          </div>
          {matches.length ? (
            <div className="trend-list">
              {matches.map((match) => {
                const lost = posts.find((post) => post.id === match.lostId);
                const found = posts.find((post) => post.id === match.foundId);
                if (!lost || !found) return null;
                return (
                  <Link key={`${match.lostId}-${match.foundId}`} href={`/item/${lost.id}`} className="trend-item">
                    <span className={`trend-thumb palette-${lost.palette}`} aria-hidden>
                      {illustrationForCategory(lost.category) ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={illustrationForCategory(lost.category) ?? ""} alt="" loading="lazy" />
                      ) : (
                        lost.emoji
                      )}
                    </span>
                    <span className="grow">
                      <b>{lost.title}</b>
                      <small>
                        ↔ {found.title.slice(0, 34)}
                        {found.title.length > 34 ? "…" : ""}
                      </small>
                    </span>
                    <b style={{ color: "var(--brand)", fontSize: "var(--text-sm)" }}>{match.score}%</b>
                  </Link>
                );
              })}
            </div>
          ) : (
            <p className="tiny muted">
              No pairs yet. Post something and the matcher will keep looking across categories and nearby places.
            </p>
          )}
        </div>
      </section>

      <section className="aside-card aside-pad">
        <div className="section-head">
          <h3>Why it feels safe</h3>
        </div>
        <ul className="safety-list">
          <li>
            <Lock size={15} aria-hidden />
            <span>
              <b>Proof stays private</b>
              Claim answers never appear on the public post.
            </span>
          </li>
          <li>
            <ShieldCheck size={15} aria-hidden />
            <span>
              <b>Two agents, one human call</b>
              Agents compare evidence and flag gaps. You decide.
            </span>
          </li>
          <li>
            <MapPin size={15} aria-hidden />
            <span>
              <b>Public handovers</b>
              Meet somewhere busy and well lit.
            </span>
          </li>
        </ul>
        <Link href="/safety" className="aside-link">
          Read the safety guide <ArrowRight size={13} aria-hidden />
        </Link>
      </section>

      <section className="aside-card aside-pad">
        <div className="section-head">
          <h3>Just reunited</h3>
          <Link href="/feed?filter=reunited">All</Link>
        </div>
        {posts.filter((post) => post.status === "reunited").slice(0, 2).length ? (
          posts
            .filter((post) => post.status === "reunited")
            .slice(0, 2)
            .map((post) => (
              <Link key={post.id} href={`/item/${post.id}`} className="trend-item">
                <span className={`trend-thumb palette-${post.palette}`} aria-hidden>
                  {illustrationForCategory(post.category) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={illustrationForCategory(post.category) ?? ""} alt="" loading="lazy" />
                  ) : (
                    post.emoji
                  )}
                </span>
                <span className="grow">
                  <b>{post.title}</b>
                  <small>
                    {post.reunitedWith ?? "Back with its owner"} ·{" "}
                    <TimeAgo iso={post.reunitedAt ?? post.createdAt} />
                  </small>
                </span>
              </Link>
            ))
        ) : (
          <p className="tiny muted">Your first reunion will show up here.</p>
        )}
      </section>

      <footer className="aside-foot">
        <nav aria-label="Site">
          <Link href="/how-it-works">How it works</Link>
          <Link href="/safety">Safety</Link>
          <Link href="/about">About</Link>
          <Link href="/settings">Settings</Link>
        </nav>
        <p>yesitshere · a neighbourhood lost &amp; found. Demo neighbourhood data, stored on your device.</p>
      </footer>
    </aside>
  );
}
