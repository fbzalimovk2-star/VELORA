import type { MetadataRoute } from "next";
import { absolute } from "./site";
import { getMarketplace } from "./marketplace";
import { brandLink, detail } from "./products";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { products, brands } = await getMarketplace();
  return [
    "/",
    "/catalog",
    ...products.map(detail),
    ...brands.map(brandLink),
  ].map((path) => ({ url: absolute(path) }));
}
