import type { MetadataRoute } from "next";
import { projects } from "@/content/projects";
import { contentUpdated, siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl, lastModified: contentUpdated, changeFrequency: "monthly", priority: 1 },
    ...projects.map((p) => ({
      url: `${siteUrl}/work/${p.id}`,
      lastModified: contentUpdated,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
