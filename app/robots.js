import { siteConfig, siteUrl } from "@/lib/seo";

export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: [
          "/login",
          "/dashboard",
          "/doctors",
          "/patients",
          "/patient",
          "/pending",
          "/admin",
          "/api",
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
    [siteConfig.legalName]: true,
  };
}
