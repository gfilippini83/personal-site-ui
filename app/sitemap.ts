import type { MetadataRoute } from "next";
import { site } from "@/content/profile";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/experience/", "/projects/"].map((path) => ({ url: `${site.url}${path}` }));
}
