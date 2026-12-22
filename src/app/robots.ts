import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/server/email";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/my/"] }, sitemap: `${siteUrl()}/sitemap.xml` };
}
