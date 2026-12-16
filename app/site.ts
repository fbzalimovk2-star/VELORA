import { basePath } from "./products";
import "server-only";
import type { Metadata } from "next";

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const site = new URL(
  process.env.SITE_URL || (host ? "https://" + host : "http://127.0.0.1:3211"),
);
export const absolute = (path: string) =>
  new URL(
    basePath +
      path +
      (basePath && path !== "/" && !path.includes(".") ? "/" : ""),
    site,
  ).href;
export function publicPage(
  title: string,
  description: string,
  path: string,
  image = "/hero0.webp",
): Metadata {
  const headline = title + " | VELORA";
  return {
    title: headline,
    description,
    alternates: { canonical: absolute(path) },
    openGraph: {
      type: "website",
      title: headline,
      description,
      siteName: "VELORA",
      url: absolute(path),
      images: [{ url: absolute(image), alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title: headline,
      description,
      images: [absolute(image)],
    },
  };
}
export const privatePage = (title: string): Metadata => ({
  title: title + " | VELORA",
  robots: { index: false, follow: false },
});
