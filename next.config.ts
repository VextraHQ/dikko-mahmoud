import type { NextConfig } from "next";

// What the site is allowed to load. Sent as "Report-Only" for now: the
// browser logs anything outside this list in its console but blocks nothing.
// Once a full click-through of the site logs no reports, rename the header to
// "Content-Security-Policy" to enforce it. See docs/environment.md.
const contentPolicy = [
  "default-src 'self'",
  // Next.js needs inline scripts; development also needs eval for reloads.
  `script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com https://challenges.cloudflare.com${
    process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""
  }`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "media-src 'self'",
  "connect-src 'self'",
  // Office maps and the spam check on Contact. Add the video host here when a film is embedded.
  "frame-src 'self' https://www.google.com https://challenges.cloudflare.com",
  "frame-ancestors 'self'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  // Browsers that have visited once only ever use HTTPS afterwards.
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains",
  },
  // Files are treated as the type the server says, never guessed.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Other sites cannot show this site inside a frame.
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  // Other sites learn the domain a visitor came from, not the page.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // The site uses none of these device features.
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
  },
  { key: "Content-Security-Policy-Report-Only", value: contentPolicy },
];

const nextConfig: NextConfig = {
  // Browsers can't see VERCEL_ENV otherwise, and menus and the preview banner
  // must follow the same launch rule there as on the server.
  env: { VERCEL_ENV: process.env.VERCEL_ENV ?? "" },
  images: {
    qualities: [75, 85],
    remotePatterns: ["review", "production"].map((dataset) => ({
      protocol: "https",
      hostname: "cdn.sanity.io",
      pathname: `/images/*/${dataset}/**`,
    })),
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  async redirects() {
    return [
      {
        source: "/studio/:path*",
        destination: "/admin/:path*",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
