import "server-only";
import { cache } from "react";
import { configured } from "./auth-server";
import {
  products,
  brands,
  categories,
  brandNotes,
  type Marketplace,
  type Product,
} from "./products";

type Row = Pick<
  Product,
  "id" | "name" | "price" | "description" | "material" | "size" | "related"
> & {
  image: string;
  detail_image: string;
  brands: { name: string; description: string };
  categories: { name: string };
  product_variants: { position: number; stock: number; label: string }[];
};

export const getMarketplace = cache(async (): Promise<Marketplace> => {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_PUBLISHABLE_KEY;
  if (!configured) return { products, brands, categories, brandNotes };
  if (!url || !key?.startsWith("sb_publishable_"))
    throw new Error("Set SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY together.");
  const endpoint = new URL("/rest/v1/products", url);
  endpoint.searchParams.set(
    "select",
    "id,name,price,description,material,size,related,image,detail_image,brands(name,description),categories(name),product_variants(position,label,stock)",
  );
  endpoint.searchParams.set("order", "id.asc");
  const response = await fetch(endpoint, {
    headers: { apikey: key },
    cache: "no-store",
    signal: AbortSignal.timeout(10000),
  });
  if (!response.ok)
    throw new Error(
      "Supabase catalog request failed (" +
        response.status +
        "). Check the development project and migrations.",
    );
  const rows: Row[] = await response.json();
  const catalog = rows.map(
    ({
      image,
      detail_image,
      brands: brand,
      categories: category,
      product_variants,
      ...row
    }) => {
      const variants = product_variants.sort((a, b) => a.position - b.position);
      return {
        ...row,
        src: image,
        detailSrc: detail_image,
        brand: brand.name,
        category: category.name,
        positions: variants.map((v) => v.position),
        stock: variants.map((v) => v.stock),
        options: variants.map((v) => v.label),
      };
    },
  );
  return {
    products: catalog,
    brands: [...new Set(catalog.map((p) => p.brand))],
    categories: [...new Set(catalog.map((p) => p.category))],
    brandNotes: Object.fromEntries(
      rows.map(({ brands: b }) => [b.name, b.description]),
    ),
  };
});
