import type { Shop } from "./demo";
import { products, type Product } from "./products";

export const profile = {
  name: "Alex Taylor",
  email: "alex.taylor@example.com",
  address: "12 Sample Lane, Portland, OR 97205",
};
export const recipients = [profile.name, "Jordan Lee"];
export const destinations = [profile.address, "8 Demo Court, Boston, MA 02108"];
export const services = ["Standard delivery", "Weekend delivery"];
export type DeliveryDetails = {
  recipient: string;
  destination: string;
  service: string;
};
export type Bag = Record<string, number>;
export const lineKey = (id: number, option: number) =>
  option ? id + ":" + option : String(id);
export function bagItems(bag: Bag, catalog: Product[] = products) {
  return catalog
    .flatMap((p) =>
      p.options.map((variant, i) => ({
        ...p,
        variant,
        key: lineKey(p.id, p.positions[i]),
        available: p.stock[i],
      })),
    )
    .filter((p) => bag[p.key] > 0);
}

const day = 86400000;
export const stages = ["Order placed", "Preparing", "In transit", "Delivered"];
export function createOrder(
  id: string,
  bag: Bag,
  delivery: DeliveryDetails,
  placed = Date.now(),
  catalog: Product[] = products,
) {
  const lines = bagItems(bag, catalog).map(
    ({ id, key, price, variant, name, src }) => ({
      id,
      key,
      price,
      variant,
      name,
      src,
      quantity: bag[key],
    }),
  );
  return { id, placed, delivery, lines, events: timeline(placed, delivery) };
}
function timeline(placed: number, delivery: DeliveryDetails) {
  const arrival =
    delivery.service === services[1]
      ? (6 - new Date(placed).getDay() + 7) % 7 || 7
      : 5;
  return [0, Math.min(0.5, arrival / 4), Math.min(2, arrival / 2), arrival].map(
    (n) => placed + n * day,
  );
}
export type Order = ReturnType<typeof createOrder> & {
  total?: number;
  status?: string;
};
export const orderTotal = (order: Order) =>
  order.total ??
  order.lines.reduce((n, line) => n + line.quantity * line.price, 0);
export function stageIndex(order: Order) {
  if (order.status)
    return ["placed", "preparing", "in_transit", "delivered"].indexOf(
      order.status,
    );
  return Math.max(
    0,
    order.events.filter((time) => time <= Date.now()).length - 1,
  );
}
function sampleOrders() {
  const delivery = {
    recipient: profile.name,
    destination: profile.address,
    service: services[0],
  };
  return [
    createOrder("VL-1048", { "0": 1, "2": 1 }, delivery, Date.now() - 3 * day),
    createOrder("VL-1031", { "3": 1, "8": 1 }, delivery, Date.now() - 24 * day),
  ];
}
export type CustomerData = {
  shop?: Shop;
  bag: Bag;
  saved: number[];
  orders: Order[];
  lastOrder?: string;
};
export const initial: CustomerData = { bag: {}, saved: [], orders: [] };
export const demoKey = "velora-portfolio-v1";
export function readBag(value: unknown): Bag {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return Object.fromEntries(
    Object.entries(value).filter(
      ([k, n]) =>
        /^\d+(:\d+)?$/.test(k) && Number.isInteger(n) && n > 0 && n <= 99,
    ),
  );
}
export const customerRepository = {
  load(storageKey = "velora"): CustomerData {
    let stored: Partial<CustomerData> = {};
    try {
      stored = JSON.parse(localStorage.getItem(storageKey) || "null") || {};
    } catch {}
    const data = {
      shop:
        storageKey === demoKey &&
        stored.shop?.brand?.name &&
        Array.isArray(stored.shop.items) &&
        Array.isArray(stored.shop.orders)
          ? stored.shop
          : undefined,
      bag: readBag(stored.bag),
      saved: Array.isArray(stored.saved) ? stored.saved : [],
      orders: Array.isArray(stored.orders)
        ? stored.orders.filter(
            (o) =>
              o &&
              typeof o.id === "string" &&
              Array.isArray(o.lines) &&
              o.lines.length &&
              Array.isArray(o.events) &&
              o.delivery &&
              o.lines.every(
                (line) =>
                  line &&
                  typeof line.name === "string" &&
                  typeof line.src === "string" &&
                  /^\/[\w-]+\.webp$/.test(line.src),
              ),
          )
        : sampleOrders(),
      lastOrder: stored.lastOrder,
    };
    if (!Array.isArray(stored.orders)) this.save(data, storageKey);
    return data;
  },
  save(data: CustomerData, storageKey = "velora") {
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
      return true;
    } catch {
      return false;
    }
  },
};

export type CustomerSession = {
  seller: boolean;
  id: string;
  profile: typeof profile;
  orders: Order[];
  saved: number[];
};
type OrderRow = {
  status?: string;
  reference: string;
  placed_at: string;
  recipient: string;
  destination: string;
  delivery_service: string;
  total: number;
  order_items: {
    product_id: number;
    variant_position: number;
    product_name: string;
    variant_label: string;
    image: string;
    quantity: number;
    unit_price: number;
  }[];
};
export function toOrder(row: OrderRow): Order {
  const placed = Date.parse(row.placed_at);
  const delivery = {
    recipient: row.recipient,
    destination: row.destination,
    service: row.delivery_service,
  };
  return {
    id: row.reference,
    placed,
    delivery,
    total: row.total,
    status: row.status,
    events: timeline(placed, delivery),
    lines: row.order_items.map((l) => ({
      id: l.product_id,
      key: lineKey(l.product_id, l.variant_position),
      name: l.product_name,
      variant: l.variant_label,
      src: l.image,
      quantity: l.quantity,
      price: l.unit_price,
    })),
  };
}
