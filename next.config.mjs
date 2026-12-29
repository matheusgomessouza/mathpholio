import { securityHeaders } from "./security-headers.mjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Agent instructions for this repository live in CLAUDE.md. Without these 2 options, next dev writes and
  // restores an AGENTS.md that tells agents to follow the upgrade reminders of the Next.js CLI.
  agentRules: false,
  experimental: {
    agentUpgrade: false,
    // next dev listens on 0.0.0.0, and the dev MCP endpoint (/_next/mcp) has no authentication.
    mcpServer: false,
  },
  // The fixed dev badge lands in the visual-diff shots. Build and runtime errors still show.
  devIndicators: false,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders(process.env.NODE_ENV === "development"),
      },
    ];
  },
  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },
  images: {
    formats: ["image/webp", "image/avif"],
  },
  // Enable compression
  compress: true,
};

export default nextConfig;
