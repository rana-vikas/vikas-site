import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

// app/opengraph-image.png — the site-wide social preview. Pages set their own
// openGraph block, which would otherwise hide the file-based image, so it's
// applied here explicitly as the fallback.
const DEFAULT_IMAGE = "/opengraph-image.png";

export function pageMetadata({
  title,
  description,
  path,
  image = DEFAULT_IMAGE,
}: {
  title: string;
  description?: string;
  path: string;
  image?: string;
}): Metadata {
  const url = `${siteConfig.url}${path}`;
  const description_ = description ?? siteConfig.description;

  return {
    title,
    description: description_,
    alternates: { canonical: url },
    openGraph: {
      title,
      description: description_,
      url,
      siteName: siteConfig.name,
      type: "website",
      images: [{ url: image }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: description_,
      images: [image],
    },
  };
}
