const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
const vercelUrl = process.env.VERCEL_URL
  ? `https://${process.env.VERCEL_URL}`
  : null;

export const siteUrl = (
  configuredSiteUrl ||
  vercelUrl ||
  "https://doctor-forend.vercel.app"
).replace(/\/+$/, "");

export const siteConfig = {
  name: "MedTrack",
  legalName: "Doctor Tracker",
  title: "MedTrack — Modern Hospital Management",
  description:
    "A secure, beautifully simple workspace for hospitals to manage doctors, patients, appointments, and clinical records in one place.",
  shortDescription:
    "Modern hospital management for doctors, patients, and care teams.",
  locale: "en_US",
  type: "website",
  keywords: [
    "doctor tracker",
    "hospital management",
    "patient management",
    "appointment tracking",
    "healthcare workspace",
    "doctor portal",
    "clinic software",
    "MedTrack",
  ],
};

const absoluteUrl = (path = "/") => `${siteUrl}${path.startsWith("/") ? path : `/${path}`}`;

const socialImages = (path = "/") => [
  {
    url: "/opengraph-image",
    width: 1200,
    height: 630,
    alt: `${siteConfig.name} — ${siteConfig.shortDescription}`,
  },
];

export function pageMetadata({
  title,
  description,
  path = "/",
  noIndex = false,
  type = "website",
} = {}) {
  const resolvedTitle = title
    ? `${title} | ${siteConfig.name}`
    : siteConfig.title;
  const resolvedDescription = description || siteConfig.description;
  const url = absoluteUrl(path);

  return {
    metadataBase: new URL(siteUrl),
    title: resolvedTitle,
    description: resolvedDescription,
    applicationName: siteConfig.name,
    keywords: siteConfig.keywords,
    authors: [{ name: siteConfig.legalName }],
    creator: siteConfig.legalName,
    publisher: siteConfig.legalName,
    alternates: { canonical: url },
    robots: noIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
    openGraph: {
      type,
      locale: siteConfig.locale,
      url,
      siteName: siteConfig.name,
      title: resolvedTitle,
      description: resolvedDescription,
      images: socialImages(path),
    },
    twitter: {
      card: "summary_large_image",
      title: resolvedTitle,
      description: resolvedDescription,
      images: ["/twitter-image"],
    },
    category: "Healthcare",
    classification: "Hospital management software",
  };
}

export const rootMetadata = pageMetadata({ path: "/" });

export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: siteConfig.legalName,
  alternateName: siteConfig.name,
  url: siteUrl,
  description: siteConfig.description,
};

export const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: siteConfig.name,
  alternateName: siteConfig.legalName,
  url: siteUrl,
  description: siteConfig.description,
  inLanguage: "en",
};
