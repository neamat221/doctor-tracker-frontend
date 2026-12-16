import { siteConfig, siteUrl } from "@/lib/seo";

export default function sitemap() {
  const lastModified = new Date();

  return [
    {
      url: siteUrl,
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
      title: siteConfig.title,
    },
  ];
}
