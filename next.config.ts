import type { NextConfig } from "next";

// What the site is allowed to load. Sent as "Report-Only" for now: the
// browser logs anything outside this list in its console but blocks nothing.
// docs/environment.md says what to check before enforcing it.
const contentPolicy = (studioHosts = "") =>
  [
    "default-src 'self'",
    // Next.js needs inline scripts; development also needs eval for reloads.
    `script-src 'self' 'unsafe-inline' https://va.vercel-scripts.com https://challenges.cloudflare.com ${studioHosts} ${
      process.env.NODE_ENV === "development" ? "'unsafe-eval'" : ""
    }`,
    `style-src 'self' 'unsafe-inline' ${studioHosts}`,
    `img-src 'self' data: blob: ${studioHosts}`,
    `font-src 'self' ${studioHosts}`,
    `media-src 'self' ${studioHosts}`,
    `connect-src 'self' ${studioHosts}`,
    // Office maps and the spam check on Contact. Add the video host here when a film is embedded.
    `frame-src 'self' https://www.google.com https://challenges.cloudflare.com ${studioHosts}`,
    `worker-src 'self' blob:`,
    "frame-ancestors 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ]
    .map((rule) => rule.replace(/ +/g, " ").trim())
    .join("; ");

const policyHeader = "Content-Security-Policy-Report-Only";

// The addresses Sanity lists for its Studio, which runs only under /admin.
const studioHosts =
  "https://*.sanity.io wss://*.sanity.io https://*.sanity-cdn.com https://sanity-cdn.com";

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
  { key: policyHeader, value: contentPolicy() },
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
    return [
      { source: "/:path*", headers: securityHeaders },
      {
        source: "/admin/:path*",
        headers: [{ key: policyHeader, value: contentPolicy(studioHosts) }],
      },
    ];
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
