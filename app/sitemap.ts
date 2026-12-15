import type { MetadataRoute } from "next";
import { profile } from "@/content/profile";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: siteUrl, lastModified: profile.lastUpdated }];
}
