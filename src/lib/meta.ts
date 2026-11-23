import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { SITE } from "@/site";

/** The landing page's link preview, which pages that set `openGraph` don't inherit. */
const IMAGE = {
  url: "/opengraph-image.png",
  width: 1200,
  height: 630,
  alt: readFileSync(join(process.cwd(), "src/app/opengraph-image.alt.txt"), "utf8").trim(),
};

/**
 * Metadata for a page under the landing page. Next replaces a parent's
 * `openGraph` and `twitter` objects rather than merging them, so each page
 * sets them whole. The title is the search phrase first; the root layout's
 * template adds the name.
 */
export function pageMeta({ title, description, path, keywords }: { title: string; description: string; path: string; keywords?: string[] }): Metadata {
  return {
    title,
    description,
    ...(keywords ? { keywords } : {}),
    alternates: { canonical: path },
    openGraph: { type: "website", url: path, siteName: SITE.name, locale: "en_US", title, description, images: [IMAGE] },
    twitter: { card: "summary_large_image", title, description, images: [IMAGE] },
  };
}

/** A meta description from longer text: whole words, at most about 155 characters. */
export function clip(text: string, max = 155): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.]$/, "")}…`;
}
