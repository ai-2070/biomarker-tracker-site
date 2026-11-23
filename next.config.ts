import type { NextConfig } from "next";

/**
 * A fully static site: `next build` writes plain files to `out/`, with no
 * server, rewrites or analytics. The product promises no tracking; so does
 * its page.
 */
const nextConfig: NextConfig = {
  output: "export",
  reactCompiler: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
