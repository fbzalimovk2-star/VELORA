import { configured } from "../../auth-server";
import { DemoDetail } from "../../storefront";
import { privatePage } from "../../site";
import { publicPage } from "../../site";
import { brandLink } from "../../products";
import { getMarketplace } from "../../marketplace";

import { notFound } from "next/navigation";
import { slug } from "../../products";
import { Brand } from "../../storefront";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { brands, products, brandNotes } = await getMarketplace();
  const route = await params;
  const brand = brands.find((b) => slug(b) === route.slug);
  if (!brand) {
    if (!configured) return privatePage("Demo brand");
    notFound();
  }
  return publicPage(
    brand,
    brandNotes[brand],
    brandLink(brand),
    products.find((p) => p.brand === brand)?.detailSrc,
  );
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  if (!configured) return <DemoDetail route={(await params).slug} brand />;
  const { brands } = await getMarketplace();
  const route = await params;
  const name = brands.find((b) => slug(b) === route.slug);
  if (!name) notFound();
  return <Brand name={name} />;
}
