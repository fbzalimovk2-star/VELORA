"use server";
import { revalidatePath } from "next/cache";
import { statuses } from "./model";
import { requireSeller } from "./data";

export async function updateSeller(form: FormData) {
  const { db, brand } = await requireSeller();
  const field = (k: string) => String(form.get(k) ?? "").trim();
  const action = field("action");
  if (action === "settings") {
    const { data, error } = await db
      .from("brands")
      .update({ name: field("name"), description: field("description") })
      .eq("id", brand.id)
      .select("id")
      .single();
    if (!data || error)
      return "Use a unique brand name and a short description.";
  } else if (action === "advance") {
    const from = field("status"),
      next = statuses[statuses.indexOf(from) + 1];
    if (!statuses.includes(from) || !next)
      return "This shipment cannot advance.";
    const { data, error } = await db
      .from("seller_orders")
      .update({ status: next })
      .eq("brand_id", brand.id)
      .eq("order_id", field("order"))
      .eq("status", from)
      .select("status")
      .single();
    if (!data || error) return "Shipment changed. Refresh and try again.";
  } else {
    if (!["save", "delete", "publish", "unpublish"].includes(action))
      return "Invalid action.";
    const positions = form.getAll("position"),
      counts = form.getAll("stock");
    const variants = form.getAll("label").map((label, i) => ({
      label: String(label).trim(),
      position: positions[i] === "" ? null : Number(positions[i]),
      stock: Number(counts[i]),
    }));
    const payload = {
      variants,
      name: field("name"),
      price: Number(field("price")),
      description: field("description"),
      category: Number(field("category")),
      photo: Number(field("photo")),
      material: field("material"),
      size: field("size"),
      published: form.has("published"),
    };
    const { error } = await db.rpc("seller_product", {
      action,
      product: field("id") ? Number(field("id")) : null,
      version: field("version") ? Number(field("version")) : null,
      payload,
    });
    if (error)
      return error.code === "23505"
        ? "Product names and variant labels must be unique."
        : error.message === "Stale listing"
          ? "Stock or product details changed. Refresh before saving."
          : "Unable to save. Check the product and variant details.";
  }
  revalidatePath("/", "layout");
  return "";
}
