import type { MetadataRoute } from "next";
import { TEAM_READY } from "@/lib/content";
import { siteUrl } from "@/lib/server/email";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/waitlist", "/survey", "/mentors", "/founder", ...(TEAM_READY ? ["/team"] : []), "/contact", "/privacy", "/terms"].map((path) => ({ url: `${siteUrl()}${path}` }));
}
