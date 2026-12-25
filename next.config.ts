import type { NextConfig } from "next";
import { TEAM_LINKS } from "./src/lib/team-links";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    // Old links: both forms used to live at /join. The mentor form is now on the mentors page.
    return [
      // Team share links: /naman, and /waitlist/naman for anyone who types it that way.
      ...["", "/waitlist"].map((start) => ({ source: `${start}/:name(${Object.keys(TEAM_LINKS).join("|")})`, destination: "/waitlist?from=:name", permanent: false })),
      // Pages that were taken down. Emails already sent may still link to them.
      { source: "/guide", destination: "/", permanent: false },
      { source: "/what-is-research", destination: "/", permanent: false },
      { source: "/join", has: [{ type: "query", key: "tab", value: "mentor" }], destination: "/mentors#apply", permanent: false },
      { source: "/join", missing: [{ type: "query", key: "tab", value: "mentor" }], destination: "/waitlist", permanent: false },
    ];
  },
  async headers() {
    const base = [
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "DENY" },
      { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
      { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    ];
    return [
      { source: "/:path*", headers: base },
      // These addresses are secrets, or belong to the team: keep them out of search engines and other sites' logs.
      { source: "/my/:path*", headers: [{ key: "Referrer-Policy", value: "no-referrer" }, { key: "X-Robots-Tag", value: "noindex" }] },
      { source: "/admin", headers: [{ key: "X-Robots-Tag", value: "noindex" }] },
    ];
  },
  cacheComponents: true,
  partialPrefetching: true,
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
