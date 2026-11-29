import type { NextConfig } from "next";

const config: NextConfig = {
  ...(process.env.CONTAINER_BUILD === "1" && { output: "standalone" }),
  async headers() {
    return [{
      source: "/auth/:path*",
      headers: [{ key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" }]
    }];
  },
  serverExternalPackages: ["@mastra/core", "bcrypt"]
};
export default config;
