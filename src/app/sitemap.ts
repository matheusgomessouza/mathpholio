import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

// The site has one page; the sections are anchors on it. No lastModified: a build date would change on every deploy.
export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: `${SITE_URL}/` }];
}
