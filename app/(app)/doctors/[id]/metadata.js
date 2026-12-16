import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Doctor Details",
  description: "View detailed profile information and clinical assignments for a specific doctor.",
  path: "/doctors/[id]",
  noIndex: true,
});
