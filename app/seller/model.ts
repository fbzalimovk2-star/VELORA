export type Listing = {
  id: number;
  revision: number;
  name: string;
  description: string;
  material: string;
  size: string;
  price: number;
  image: string;
  category_id: number;
  published: boolean;
  product_variants: {
    position: number;
    label: string;
    stock: number;
    active: boolean;
  }[];
};
export type Shipment = {
  order_id: string;
  reference: string;
  placed_at: string;
  service: string;
  status: string;
  lines: {
    name: string;
    quantity: number;
    variant: string;
    price: number;
    image: string;
  }[];
};
export const subtotal = (s: Shipment) =>
  s.lines.reduce((a, l) => a + l.quantity * l.price, 0);
export const stock = (p: Listing) =>
  p.product_variants.reduce((n, v) => n + v.stock, 0);
export const money = (n: number) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(n);
export const date = (s: string) =>
  new Date(s).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
export const statuses = ["placed", "preparing", "in_transit", "delivered"];
export const labels = ["Order placed", "Preparing", "In transit", "Delivered"];
