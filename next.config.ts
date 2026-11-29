import type { NextConfig } from "next";

const config: NextConfig = {
  ...(process.env.CONTAINER_BUILD === "1" && { output: "standalone" }),
  serverExternalPackages: ["@mastra/core", "bcrypt"]
};
export default config;
