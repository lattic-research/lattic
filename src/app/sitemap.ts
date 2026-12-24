import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/server/email";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/waitlist", "/survey", "/what-is-research", "/mentors", "/founder", "/contact", "/privacy", "/terms"].map((path) => ({ url: `${siteUrl()}${path}` }));
}
