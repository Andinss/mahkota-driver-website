import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

// Security headers applied to all responses.
// CSP is relaxed in development to allow Next.js HMR, inline scripts, and eval.
const securityHeaders = [
  {
    key: "X-Content-Type-Options",
    value: "nosniff",
  },
  {
    key: "X-Frame-Options",
    value: "DENY",
  },
  {
    key: "X-XSS-Protection",
    value: "1; mode=block",
  },
  ...(isDev
    ? []
    : [
        {
          key: "Content-Security-Policy",
               value:
            "default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; img-src 'self' data: blob:; font-src 'self' https://fonts.gstatic.com; connect-src 'self' https://cloudflareinsights.com;",
        },
      ]),
];

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [],
    unoptimized: process.env.NEXT_IMAGE_UNOPTIMIZED === 'true',
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
