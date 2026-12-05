const { PrismaPlugin } = require("@prisma/nextjs-monorepo-workaround-plugin");

/** @type {import('next').NextConfig} */
module.exports = {
  transpilePackages: ["@repo/ui"],
  // Stops `next dev` from writing AI agent instruction files into the repo
  agentRules: false,
  experimental: { agentUpgrade: false },
  // Copies the Prisma query engine next to the server bundle, which monorepo deployments need
  webpack: (config, { isServer }) => {
    if (isServer) config.plugins.push(new PrismaPlugin());
    return config;
  },
};
