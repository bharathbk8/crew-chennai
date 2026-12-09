import type { NextConfig } from "next";

// PAGES_BASE_PATH is set by the GitHub Pages workflow: it builds a fully static
// preview (sample data, demo mode) served from https://<user>.github.io/<repo>/.
const pagesBase = process.env.PAGES_BASE_PATH;

const nextConfig: NextConfig = pagesBase !== undefined
  ? { output: "export", basePath: pagesBase, trailingSlash: true, images: { unoptimized: true } }
  : {};

export default nextConfig;
