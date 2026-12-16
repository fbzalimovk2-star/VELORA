import type { Listing, Shipment } from "./model";
import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { configured, currentUser, supabase } from "../auth-server";

export const requireSeller = cache(async () => {
  if (!configured) redirect("/account");
  const user = await currentUser();
  if (!user) redirect("/sign-in?seller=1");
  const db = await supabase();
  const { data: membership, error } = await db
    .from("sellers")
    .select("brand_id")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) throw Error("Unable to verify seller access");
  if (!membership) redirect("/account");
  const { data: brand } = await db
    .from("brands")
    .select("id,name,description")
    .eq("id", membership.brand_id)
    .single();
  if (!brand) throw Error("Brand unavailable");
  return {
    db,
    brand: brand as { id: number; name: string; description: string },
  };
});

export async function listings() {
  const { db, brand } = await requireSeller();
  const { data, error } = await db
    .from("products")
    .select(
      "id,revision,name,description,price,material,size,image,category_id,published,product_variants(position,label,stock,active)",
    )
    .eq("brand_id", brand.id)
    .eq("archived", false)
    .order("id", { ascending: false });
  if (error) throw Error("Inventory unavailable");
  return (data as Listing[]).map((p) => ({
    ...p,
    product_variants: p.product_variants
      .filter((v) => v.active)
      .sort((a, b) => a.position - b.position),
  }));
}

export async function shipments() {
  const { db, brand } = await requireSeller();
  const { data, error } = await db
    .from("seller_orders")
    .select("order_id,reference,placed_at,service,status,lines")
    .eq("brand_id", brand.id)
    .order("placed_at", { ascending: false });
  if (error) throw Error("Orders unavailable");
  return data as Shipment[];
}
