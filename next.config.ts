import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Both write to AGENTS.md on `next dev`; Dependabot covers upgrades.
  agentRules: false,
  experimental: { agentUpgrade: false },
  allowedDevOrigins: ["162.49.165.13"],
}

export default nextConfig
