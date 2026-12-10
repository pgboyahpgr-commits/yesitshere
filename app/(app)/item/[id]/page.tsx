import type { Metadata } from "next";
import { ItemView } from "@/components/item/ItemView";
import { buildSeed } from "@/lib/seed";
import { SITE, absoluteUrl } from "@/lib/site";
import type { Post } from "@/lib/types";

export const revalidate = 3600;

const seed = buildSeed();
const seedById = new Map<string, Post>(seed.map((post) => [post.id, post]));

export function generateStaticParams() {
  return seed.map((post) => ({ id: post.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const post = seedById.get(id);
  if (!post) {
    return { title: "Item not found", robots: { index: false } };
  }
  const title = `${post.title} · ${post.kind === "lost" ? "Missing" : "Found"} in ${post.area}`;
  const description = `${post.description.slice(0, 150)}…`;
  const url = `/item/${post.id}`;

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url: absoluteUrl(url),
      siteName: SITE.name,
      type: "article",
      locale: SITE.locale,
    },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ItemPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = seedById.get(id) ?? null;

  const jsonLd = post
    ? {
        "@context": "https://schema.org",
        "@type": "DiscussionForumPosting",
        headline: post.title,
        text: post.description,
        url: absoluteUrl(`/item/${post.id}`),
        datePublished: post.createdAt,
        dateModified: post.createdAt,
        inLanguage: "en-GB",
        author: { "@type": "Person", name: post.author.name, alternateName: `@${post.author.handle}` },
        locationCreated: { "@type": "Place", name: post.location },
        interactionStatistic: [
          {
            "@type": "InteractionCounter",
            interactionType: "https://schema.org/LikeAction",
            userInteractionCount: post.likes,
          },
          {
            "@type": "InteractionCounter",
            interactionType: "https://schema.org/CommentAction",
            userInteractionCount: post.comments.length,
          },
        ],
      }
    : null;

  return (
    <>
      {jsonLd ? (
        <script type="application/ld+json" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      ) : null}
      <ItemView postId={id} seedPost={post} />
    </>
  );
}
