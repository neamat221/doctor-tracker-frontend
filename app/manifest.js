import { siteConfig } from "@/lib/seo";

export default function manifest() {
  return {
    name: siteConfig.title,
    short_name: siteConfig.name,
    description: siteConfig.description,
    start_url: "/",
    display: "standalone",
    background_color: "#eef3f2",
    theme_color: "#0c2421",
    lang: "en",
    icons: [
      {
        src: "/icon",
        sizes: "any",
        type: "image/png",
      },
    ],
  };
}
