import { products, categories, brandNotes, slug } from "./products";
import type { CustomerData, Order } from "./customer-data";
import { statuses, type Listing, type Shipment } from "./seller/model";

const other = products.filter((p) => p.brand !== "Aveline");
export type Shop = {
  brand: { name: string; description: string };
  items: (Listing & { nextPosition: number })[];
  orders: Shipment[];
  nextId: number;
};
export const seed: Shop = {
  brand: { name: "Aveline", description: brandNotes.Aveline },
  nextId: products.length,
  items: products
    .filter((p) => p.brand === "Aveline")
    .map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      price: p.price,
      material: p.material,
      size: p.size,
      image: p.src,
      revision: 1,
      category_id: categories.indexOf(p.category),
      published: true,
      nextPosition: p.options.length,
      product_variants: p.options.map((label, position) => ({
        label,
        position,
        stock: position ? 4 : 18,
        active: true,
      })),
    })),
  orders: [],
};

export function initialShop(history: Order[]): Shop {
  const orders = [
    "placed",
    "preparing",
    "in_transit",
    "delivered",
    "delivered",
  ].map((status, i) => {
    const p = products[i % 2 ? 0 : 4],
      reference = "VL-" + (1093 - i);
    return {
      order_id: reference,
      reference,
      placed_at: new Date(Date.now() - 86400000 * (i * 2 + 1)).toISOString(),
      service: "Standard delivery",
      status,
      lines: [
        {
          name: p.name,
          price: p.price,
          variant: p.options[i % 2],
          quantity: i === 3 ? 2 : 1,
          image: p.src,
        },
      ],
    };
  });
  for (const order of history) {
    const shipment = shipmentFor(seed, order);
    if (shipment) orders.push({ ...shipment, status: "in_transit" });
  }
  return { ...seed, orders };
}

export function catalogFor(shop: Shop) {
  const listings = shop.items
    .filter((p) => p.published)
    .map((p) => ({
      id: p.id,
      name: p.name,
      brand: shop.brand.name,
      category: categories[p.category_id],
      price: p.price,
      description: p.description,
      material: p.material,
      size: p.size,
      related: products[p.id]?.related ?? [],
      src: p.image,
      detailSrc: p.image.replace("/", "/detail"),
      positions: p.product_variants.map((v) => v.position),
      options: p.product_variants.map((v) => v.label),
      stock: p.product_variants.map((v) => v.stock),
    }));
  const catalog = [...other, ...listings].sort((a, b) => a.id - b.id);
  return {
    products: catalog,
    brands: [...new Set(catalog.map((p) => p.brand))],
    categories,
    brandNotes: { ...brandNotes, [shop.brand.name]: shop.brand.description },
  };
}
function shipmentFor(shop: Shop, order: Order) {
  const lines = order.lines
    .filter((l) => shop.items.some((p) => p.id === l.id))
    .map((l) => ({
      name: l.name,
      image: l.src,
      quantity: l.quantity,
      price: l.price,
      variant: l.variant,
    }));
  if (lines.length)
    return {
      order_id: order.id,
      reference: order.id,
      placed_at: new Date(order.placed).toISOString(),
      service: order.delivery.service,
      status: "placed",
      lines,
    };
}
export function reserve(shop: Shop, order: Order) {
  const shipment = shipmentFor(shop, order);
  if (!shipment) return shop;
  const next = structuredClone(shop);
  for (const l of order.lines) {
    const item = next.items.find((p) => p.id === l.id);
    if (!item) continue;
    const v = item.product_variants.find(
      (v) => v.position === Number(l.key.split(":")[1] ?? 0),
    );
    if (!v || l.quantity > v.stock) throw Error("Unavailable");
    v.stock -= l.quantity;
    item.revision++;
  }
  order.status = "placed";
  next.orders.unshift(shipment);
  return next;
}

export function changeShop(
  data: CustomerData,
  shop: Shop,
  form: FormData,
  save: (d: CustomerData) => void,
) {
  const next = structuredClone(shop);
  const field = (name: string) => String(form.get(name) ?? "").trim();
  const action = field("action"),
    name = field("name"),
    description = field("description");
  let orders = data.orders;
  if (action === "advance") {
    const o = next.orders.find((o) => o.order_id === field("order"));
    if (!o || o.status !== field("status") || o.status === "delivered")
      return "Refresh the shipment.";
    o.status = statuses[statuses.indexOf(o.status) + 1];
    orders = orders.map((order) =>
      order.id === o.reference ? { ...order, status: o.status } : order,
    );
  } else if (action === "settings") {
    if (
      !description ||
      name.length < 2 ||
      !/[a-z0-9]/.test(slug(name)) ||
      other.some((p) => slug(p.brand) === slug(name))
    )
      return "Enter a unique brand name and description.";
    next.brand = { name, description };
  } else {
    const item = form.has("id")
      ? next.items.find((p) => p.id === Number(field("id")))
      : undefined;
    if (form.has("id") && (!item || item.revision !== Number(field("version"))))
      return "Refresh the listing before editing.";
    if (action === "save") {
      if (
        name.length < 2 ||
        !/[a-z0-9]/.test(slug(name)) ||
        [...other, ...next.items].some(
          (p) => p.id !== item?.id && slug(p.name) === slug(name),
        )
      )
        return "Choose a unique product name.";
      let nextPosition = item?.nextPosition ?? 0;
      const positions = form.getAll("position"),
        counts = form.getAll("stock");
      const variants = form.getAll("label").map((label, i) => ({
        label: String(label).trim(),
        stock: Number(counts[i]),
        position: positions[i] === "" ? nextPosition++ : Number(positions[i]),
        active: true,
      }));
      if (
        !description ||
        !field("material") ||
        !field("size") ||
        variants.some((v) => !v.label) ||
        new Set(variants.map((v) => v.label.toLowerCase())).size !==
          variants.length
      )
        return "Complete all details and use unique variant names.";
      const listing = {
        id: item?.id ?? next.nextId++,
        revision: (item?.revision ?? 0) + 1,
        name,
        description,
        material: field("material"),
        size: field("size"),
        price: Number(field("price")),
        category_id: Number(field("category")),
        image: products[Number(field("photo"))].src,
        published: form.has("published"),
        product_variants: variants,
        nextPosition,
      };
      if (item) Object.assign(item, listing);
      else next.items.unshift(listing);
    } else if (item) {
      if (action === "delete")
        next.items = next.items.filter((p) => p !== item);
      else {
        item.published = action === "publish";
        item.revision++;
      }
    }
  }
  save({ ...data, shop: next, orders });
  return "";
}
