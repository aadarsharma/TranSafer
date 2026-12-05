/** @type {import('next').NextConfig} */
module.exports = {
  transpilePackages: ["@repo/ui"],
  // Stops `next dev` from writing AI agent instruction files into the repo
  agentRules: false,
  experimental: { agentUpgrade: false },
};
