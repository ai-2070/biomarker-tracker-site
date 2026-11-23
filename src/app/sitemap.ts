import type { MetadataRoute } from "next";
import { MARKERS } from "@/lib/marker-data";
import { markerHref } from "@/lib/markers";
import { TOOLS } from "@/lib/tools";
import { SITE_URL } from "@/site-url";

export const dynamic = "force-static";

/** Every page: the landing page, the calculators and every marker guide. */
export default function sitemap(): MetadataRoute.Sitemap {
  const at = (path: string) => new URL(path, SITE_URL).href;
  const lastModified = new Date();
  return [
    { url: SITE_URL.href, lastModified, priority: 1 },
    { url: at("/calculators"), lastModified, priority: 0.9 },
    ...TOOLS.map((t) => ({ url: at(t.href), lastModified, priority: 0.9 })),
    { url: at("/markers"), lastModified, priority: 0.8 },
    ...MARKERS.map((m) => ({ url: at(markerHref(m)), lastModified, priority: 0.6 })),
  ];
}
