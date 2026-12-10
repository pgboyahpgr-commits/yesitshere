import { rankMatches } from "./matching";
import type { Post } from "./types";

export type ActivityKind = "claim" | "comment" | "match" | "reunited";

export interface ActivityItem {
  id: string;
  kind: ActivityKind;
  postId: string;
  title: string;
  body: string;
  createdAt: string;
  actor?: string;
}

/**
 * Builds the activity inbox from real state — no fake notifications.
 * Anything that concerns one of *your* posts becomes an inbox item.
 */
export function buildActivity(posts: Post[], handle: string): ActivityItem[] {
  const items: ActivityItem[] = [];
  const mine = posts.filter((post) => post.author.handle === handle);
  const localMatches = rankMatches(posts);

  for (const post of mine) {
    for (const claim of post.claims) {
      items.push({
        id: `claim-${claim.id}`,
        kind: "claim",
        postId: post.id,
        title: post.title,
        body:
          claim.status === "pending"
            ? `${claim.author.name} answered your private questions`
            : claim.status === "accepted"
              ? `You returned this to ${claim.author.name}`
              : `${claim.author.name}'s claim was closed`,
        createdAt: claim.createdAt,
        actor: claim.author.name,
      });
    }

    for (const comment of post.comments) {
      if (comment.author.handle === handle) continue;
      items.push({
        id: `comment-${comment.id}`,
        kind: "comment",
        postId: post.id,
        title: post.title,
        body: `${comment.author.name}: ${comment.body}`,
        createdAt: comment.createdAt,
        actor: comment.author.name,
      });
    }

    const match = localMatches.find((pair) => pair.lostId === post.id || pair.foundId === post.id);
    if (match && post.status === "open") {
      items.push({
        id: `match-${post.id}-${match.lostId === post.id ? match.foundId : match.lostId}`,
        kind: "match",
        postId: post.id,
        title: post.title,
        body: `A ${match.score}% possible match in ${post.category.toLowerCase()}`,
        createdAt: post.createdAt,
      });
    }

    if (post.status === "reunited" && post.reunitedAt) {
      items.push({
        id: `reunited-${post.id}`,
        kind: "reunited",
        postId: post.id,
        title: post.title,
        body: post.reunitedWith ? `Reunited · ${post.reunitedWith}` : "Reunited with its owner",
        createdAt: post.reunitedAt,
      });
    }
  }

  return items.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, 40);
}
