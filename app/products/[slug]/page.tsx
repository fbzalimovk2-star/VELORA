import { configured } from "../../auth-server";
import { DemoDetail } from "../../storefront";
import { privatePage } from "../../site";
import { publicPage } from "../../site";
import { detail } from "../../products";
import { getMarketplace } from "../../marketplace";

import { notFound } from "next/navigation";
import { slug } from "../../products";
import { Item } from "../../storefront";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { products } = await getMarketplace();
  const route = await params;
  const product = products.find((p) => slug(p.name) === route.slug);
  if (!product) {
    if (!configured) return privatePage("Demo product");
    notFound();
  }
  return publicPage(
    product.name + " — " + product.brand,
    product.description,
    detail(product),
    product.src,
  );
}
export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const route = await params;
  if (!configured) return <DemoDetail route={route.slug} />;
  const { products } = await getMarketplace();
  const product = products.find((p) => slug(p.name) === route.slug);
  if (!product) notFound();
  return <Item key={product.id} p={product} />;
}
