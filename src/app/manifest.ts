import type { MetadataRoute } from "next";
import { SITE } from "@/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE.name,
    short_name: "Biomarkers",
    description: SITE.description,
    start_url: "/",
    display: "browser",
    background_color: "#f4f6f7",
    theme_color: "#f4f6f7",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
