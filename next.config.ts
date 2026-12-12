import type { NextConfig } from "next";

// Set only for the Playwright suite's build and server (see
// playwright.config.ts), so instant() can pause request-time content. Never
// set it for a deployment.
const exposeTestingApi = process.env.EXPOSE_TESTING_API === "1";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
    exposeTestingApiInProductionBuild: exposeTestingApi,
  },
  cacheComponents: true,
  partialPrefetching: true,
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
