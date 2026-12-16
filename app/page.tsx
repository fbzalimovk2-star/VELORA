import { publicPage } from "./site";
export const metadata = publicPage(
  "Selected Goods",
  "Explore seasonal collections of clothing, accessories, jewelry, fragrance and home objects from independent brands.",
  "/",
);
import { getMarketplace } from "./marketplace";
import { redirect } from "next/navigation";
import { Home } from "./home";
import { detail, brandLink } from "./products";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (process.env.NEXT_PUBLIC_PAGES_PATH) return <Home />;
  const { page, id, name, ...filters } = await searchParams;
  if (page === "shop") {
    const query = new URLSearchParams();
    for (const [k, v] of Object.entries(filters))
      if (typeof v === "string") query.set(k, v);
    redirect("/catalog" + (query.size ? "?" + query : ""));
  }
  if (page === "item") {
    const product = (await getMarketplace()).products.find(
      (p) => p.id === Number(id),
    );
    if (product) redirect(detail(product));
  }
  if (page === "brand" && typeof name === "string") redirect(brandLink(name));
  if (page === "confirmed") redirect("/checkout/confirmation");
  if (page === "bag" || page === "wishlist" || page === "checkout")
    redirect("/" + page);
  return <Home />;
}
