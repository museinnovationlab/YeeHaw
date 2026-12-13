import type { Metadata } from "next";

// Central site identity. URLs come from SITE_URL (set in Vercel / .env.local) so
// sitemap, RSS, canonical tags and JSON-LD all agree and switch over to the real
// domain automatically once SITE_URL is updated post-transfer.
//
// Tolerate a scheme-less value (e.g. "yee-haw.vercel.app") — `new URL()` in the
// metadata config throws ERR_INVALID_URL without a protocol, which fails the build.
function normalizeSiteUrl(raw: string | undefined): string {
  const v = (raw || "https://yeehaw.io").trim().replace(/\/+$/, "");
  return /^https?:\/\//i.test(v) ? v : `https://${v}`;
}
export const SITE_URL = normalizeSiteUrl(process.env.SITE_URL);
export const SITE_NAME = "YeeHaw";
export const SITE_TAGLINE = "A Saturday Morning Mixtape";
export const SITE_DESCRIPTION =
  "Weird finds, useful ideas, and good little detours. A nostalgic internet mixtape of products, movies, music, articles, and other good stuff.";
export const SITE_AUTHOR = "Taylor";
export const SITE_TITLE = `${SITE_NAME} — ${SITE_TAGLINE}`;
export const SHARE_DESCRIPTION =
  "Weird finds, useful ideas, and good little detours, delivered to your inbox.";

/**
 * A page's own address for search engines, and its own share card. Next.js merges a page's metadata
 * over the layout's one top-level key at a time, so a page that sets no `alternates`, `openGraph` or
 * `twitter` keeps the layout's whole value. Until Dec 13, 2026 the layout said `canonical: "/"`, so
 * every post told Google it was a copy of the home page, and shared with the site's title. Every
 * page people find through search or shares spreads this into its metadata with its own path.
 */
export function pageMeta(
  path: string,
  { title, description, image, type = "website" }: {
    title: string;
    description?: string | null;
    image?: string | null;
    type?: "website" | "article";
  },
): Pick<Metadata, "alternates" | "openGraph" | "twitter"> {
  const about = description ? { description } : {};
  return {
    alternates: { canonical: path, types: { "application/rss+xml": `${SITE_URL}/rss.xml` } },
    openGraph: { type, url: path, title, siteName: SITE_NAME, ...about, ...(image ? { images: [{ url: image }] } : {}) },
    twitter: { card: image ? "summary_large_image" : "summary", title, ...about },
  };
}
