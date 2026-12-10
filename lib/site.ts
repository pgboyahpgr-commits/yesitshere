export const SITE = {
  name: "yesitshere",
  tagline: "Lost things. Found people.",
  description:
    "yesitshere is a neighbourhood lost & found with a human feed, smart matches, private ownership checks and a two-agent proof room. Post it, spot it, get it back.",
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://yesitshere.vercel.app").replace(/\/$/, ""),
  locale: "en_GB",
  twitter: "@yesitshere",
  keywords: [
    "lost and found",
    "lost and found app",
    "neighbourhood app",
    "found a dog",
    "lost wallet",
    "return lost items",
    "community lost and found",
    "smart matching",
    "proof room",
  ],
} as const;

export function absoluteUrl(path = "/"): string {
  return `${SITE.url}${path.startsWith("/") ? path : `/${path}`}`;
}
