"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import {
  ArrowRight,
  Inbox,
  Plus,
  Search,
} from "lucide-react";
import { ClaimSheet } from "@/components/feed/ClaimSheet";
import { CommentsSheet } from "@/components/feed/CommentsSheet";
import { PostCard } from "@/components/feed/PostCard";
import { useComposer } from "@/components/composer/ComposerProvider";
import { useToast } from "@/components/ui/Toast";
import { rankMatches } from "@/lib/matching";
import { useApp } from "@/lib/store";
import { CATEGORIES, type Category, type Post } from "@/lib/types";
import { TimeAgo } from "@/components/ui/TimeAgo";
import { categorySlug, illustrationForCategory } from "@/lib/emoji";

type KindFilter = "all" | "lost" | "found" | "reunited";
type Sort = "newest" | "loved";

function FeedInner() {
  const params = useSearchParams();
  const { state, ready, pendingClaims, myPosts } = useApp();
  const { openComposer } = useComposer();
  const router = useRouter();

  const [category, setCategory] = useState<Category | "all">("all");
  const [kind, setKind] = useState<KindFilter>((params.get("filter") as KindFilter) ?? "all");
  const [sort, setSort] = useState<Sort>("newest");
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [claimPost, setClaimPost] = useState<Post | null>(null);
  const [commentPost, setCommentPost] = useState<Post | null>(null);
  const [seen, setSeen] = useState<string[]>([]);

  const matches = useMemo(() => rankMatches(state.posts), [state.posts]);
  const matchFor = (postId: string) => matches.find((pair) => pair.lostId === postId || pair.foundId === postId);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = state.posts.filter((post) => {
      if (kind === "reunited" && post.status !== "reunited") return false;
      if (kind === "lost" && !(post.kind === "lost" && post.status === "open")) return false;
      if (kind === "found" && !(post.kind === "found" && post.status === "open")) return false;
      if (kind === "all" && post.status !== "open") return false;
      if (category !== "all" && post.category !== category) return false;
      if (needle && !`${post.title} ${post.description} ${post.location} ${post.category} ${post.author.name}`.toLowerCase().includes(needle)) {
        return false;
      }
      return true;
    });
    return list.sort((a, b) =>
      sort === "loved" ? b.likes - a.likes : Date.parse(b.createdAt) - Date.parse(a.createdAt),
    );
  }, [state.posts, kind, category, query, sort]);

  const stories = useMemo(
    () => state.posts.filter((post) => post.status === "open").slice(0, 7),
    [state.posts],
  );

  const claimable = myPosts.find((post) => post.status === "open" && post.claims.some((claim) => claim.status === "pending"));

  const counts = useMemo(
    () => ({
      all: state.posts.filter((post) => post.status === "open").length,
      lost: state.posts.filter((post) => post.kind === "lost" && post.status === "open").length,
      found: state.posts.filter((post) => post.kind === "found" && post.status === "open").length,
      reunited: state.posts.filter((post) => post.status === "reunited").length,
    }),
    [state.posts],
  );

  return (
    <>
      <div className="page-head">
        <div>
          <span className="eyebrow">
            <span className="live-dot" style={{ display: "inline-block", marginRight: 6, verticalAlign: "middle" }} />
            {state.settings.neighborhood} · {counts.all} open reports
          </span>
          <h1 className="display">
            Good things <em>find their way.</em>
          </h1>
          <p>Every lost thing has a way home. Post it, spot it, or help someone else get it back.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => openComposer()}>
          <Plus size={17} aria-hidden /> Report an item
        </button>
      </div>

      <div className="stories" aria-label="Neighbourhood stories">
        <button type="button" className="story story-add" onClick={() => openComposer()}>
          <span className="story-ring">
            <Plus aria-hidden />
          </span>
          <small>Share yours</small>
          <span className="story-meta">new post</span>
        </button>
        {stories.map((post) => (
          <Link
            key={post.id}
            href={`/item/${post.id}`}
            className="story"
            onClick={() => setSeen((current) => [...current, post.id])}
          >
            <span className={`story-ring${seen.includes(post.id) ? " seen" : ""}`}>
              <span className="story-inner">
                <span className={`story-avatar palette-${post.palette}`}>
                  {illustrationForCategory(post.category) ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={illustrationForCategory(post.category) ?? ""} alt="" loading="lazy" />
                  ) : (
                    post.emoji
                  )}
                </span>
              </span>
            </span>
            <small>{post.author.name.split(" ")[0]}</small>
            <span className="story-meta">
              {post.kind === "lost" ? "Missing" : "Found"} · <TimeAgo iso={post.createdAt} />
            </span>
          </Link>
        ))}
      </div>

      {claimable ? (
        <div className="banner">
          <span className="banner-icon">
            <Inbox aria-hidden />
          </span>
          <div className="grow">
            <b>
              {pendingClaims} claim{pendingClaims === 1 ? "" : "s"} waiting for you
            </b>
            <small>Run the proof room: two agents compare answers and show you what is still unverified.</small>
          </div>
          <Link href={`/proof/${claimable.id}`} className="btn btn-primary btn-sm">
            Open proof room <ArrowRight size={14} aria-hidden />
          </Link>
        </div>
      ) : null}

      <div className="filter-bar">
        <div className="filter-scroll" role="group" aria-label="Filter posts">
          <button type="button" className="chip" aria-pressed={kind === "all"} onClick={() => setKind("all")}>
            All reports <span className="chip-count">{counts.all}</span>
          </button>
          <button type="button" className="chip" aria-pressed={kind === "lost"} onClick={() => setKind("lost")}>
            Missing <span className="chip-count">{counts.lost}</span>
          </button>
          <button type="button" className="chip" aria-pressed={kind === "found"} onClick={() => setKind("found")}>
            Found <span className="chip-count">{counts.found}</span>
          </button>
          <button type="button" className="chip" aria-pressed={kind === "reunited"} onClick={() => setKind("reunited")}>
            Reunited <span className="chip-count">{counts.reunited}</span>
          </button>
          <span className="filter-divider" aria-hidden />
        </div>
        <div className="filter-actions">
          <select
            className="sort-select"
            value={sort}
            onChange={(event) => setSort(event.target.value as Sort)}
            aria-label="Sort posts"
          >
            <option value="newest">Newest</option>
            <option value="loved">Most loved</option>
          </select>
        </div>
      </div>

      <div className="category-scroll" role="group" aria-label="Categories">
        <button
          type="button"
          className="chip chip-ghost cat-everyday"
          aria-pressed={category === "all"}
          onClick={() => setCategory("all")}
        >
          <span className="chip-dot" aria-hidden /> Everything
        </button>
        {CATEGORIES.map((value) => (
          <button
            key={value}
            type="button"
            className={`chip chip-ghost cat-${categorySlug(value)}`}
            aria-pressed={category === value}
            onClick={() => setCategory(value)}
          >
            <span className="chip-dot" aria-hidden /> {value}
          </button>
        ))}
      </div>

      {query ? (
        <div className="search-note">
          <Search size={14} aria-hidden /> Showing results for <b>“{query}”</b>
          <button type="button" onClick={() => setQuery("")}>
            Clear
          </button>
        </div>
      ) : null}

      {!ready ? (
        <FeedSkeleton />
      ) : visible.length ? (
        <div className="post-list">
          {visible.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              match={matchFor(post.id)}
              onClaim={(value) => setClaimPost(value)}
              onComments={(value) => setCommentPost(value)}
              onProof={(value) => router.push(`/proof/${value.id}`)}
              onFound={(value) =>
                openComposer({
                  kind: "found",
                  category: value.category,
                  emoji: value.emoji,
                  location: value.location,
                })
              }
            />
          ))}
        </div>
      ) : (
        <div className="empty">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="empty-art" src="/illustrations/empty-search.svg" alt="" aria-hidden />
          <h3>Nothing here just yet</h3>
          <p>Try another category, clear the search, or be the first to post in {state.settings.neighborhood}.</p>
          <div className="row">
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setQuery("");
                setCategory("all");
                setKind("all");
              }}
            >
              Reset filters
            </button>
            <button type="button" className="btn btn-primary btn-sm" onClick={() => openComposer()}>
              <Plus size={15} aria-hidden /> Post something
            </button>
          </div>
        </div>
      )}

      {!ready || visible.length ? (
        <div className="feed-end">
          <span>✳</span>
          <b>Little acts of kindness add up.</b>
          <small>Thanks for helping {state.settings.neighborhood} reconnect.</small>
        </div>
      ) : null}

      <ClaimSheet post={claimPost} onClose={() => setClaimPost(null)} />
      <CommentsSheet post={commentPost} onClose={() => setCommentPost(null)} />
    </>
  );
}

function FeedSkeleton() {
  return (
    <div className="post-list" aria-hidden>
      {[0, 1].map((index) => (
        <div key={index} className="post" style={{ padding: 16 }}>
          <div className="row" style={{ marginBottom: 14 }}>
            <div className="skeleton" style={{ width: 38, height: 38, borderRadius: "50%" }} />
            <div className="grow stack" style={{ gap: 6 }}>
              <div className="skeleton sk-line" style={{ width: "38%" }} />
              <div className="skeleton sk-line" style={{ width: "24%", height: 9 }} />
            </div>
          </div>
          <div className="skeleton" style={{ height: 210, borderRadius: 14 }} />
          <div className="stack" style={{ gap: 8, marginTop: 14 }}>
            <div className="skeleton sk-line" style={{ width: "70%", height: 16 }} />
            <div className="skeleton sk-line" style={{ width: "92%" }} />
            <div className="skeleton sk-line" style={{ width: "83%" }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function FeedPage() {
  return (
    <Suspense fallback={<FeedSkeleton />}>
      <FeedInner />
    </Suspense>
  );
}
