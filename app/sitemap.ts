import type { MetadataRoute } from "next";
import { buildSeed } from "@/lib/seed";
import { SITE } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const seed = buildSeed();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE.url}/`, lastModified: now, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE.url}/feed`, lastModified: now, changeFrequency: "hourly", priority: 0.9 },
    { url: `${SITE.url}/matches`, lastModified: now, changeFrequency: "hourly", priority: 0.8 },
    { url: `${SITE.url}/how-it-works`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE.url}/safety`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE.url}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.5 },
  ];

  const items: MetadataRoute.Sitemap = seed.map((post) => ({
    url: `${SITE.url}/item/${post.id}`,
    lastModified: new Date(post.createdAt),
    changeFrequency: "daily",
    priority: 0.6,
  }));

  return [...staticRoutes, ...items];
}
