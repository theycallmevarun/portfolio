import type { NextConfig } from "next";

const config: NextConfig = {
  turbopack: { root: __dirname },
  // Plain files in `out/`, which GitHub Pages can host.
  output: "export",
  // GitHub sets this when the site lives under a folder, such as /portfolio.
  basePath: process.env.PAGES_BASE_PATH || "",
};

export default config;
