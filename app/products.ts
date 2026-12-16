const specifications = [
  {
    options: ["Oxblood", "Espresso"],
    material: "Full-grain leather, cotton lining and gold-tone hardware.",
    size: "26 × 18 × 10 cm · Top handle",
    related: [4, 6, 2, 7],
  },
  {
    options: ["Oatmeal", "Stone"],
    material: "70% wool, 30% cashmere. Hand wash cold and dry flat.",
    size: "One size · 64 cm back length",
    related: [6, 0, 5, 2],
  },
  {
    options: ["Gold vermeil", "Sterling silver"],
    material:
      "Sterling silver base with a polished silver or gold vermeil finish.",
    size: "20 mm diameter · Sold as a pair",
    related: [7, 0, 4, 5],
  },
  {
    options: ["Ivory", "Sand"],
    material: "Glazed stoneware. Wipe with a damp cloth.",
    size: "22 cm high · 16 cm wide",
    related: [8, 5, 1, 7],
  },
  {
    options: ["Tortoiseshell", "Black"],
    material: "Polished acetate frame with tinted lenses.",
    size: "51 mm lens · 19 mm bridge · 145 mm temples",
    related: [0, 7, 6, 2],
  },
  {
    options: ["50 ml", "30 ml"],
    material: "Amber, cedar and musk fragrance blend in a glass flacon.",
    size: "Eau de parfum · Spray applicator",
    related: [3, 8, 2, 1],
  },
  {
    options: ["EU 39", "EU 37", "EU 38", "EU 40", "EU 41"],
    material: "Suede upper, leather lining and rubber outsole.",
    size: "Regular fit · 2 cm heel",
    related: [1, 0, 4, 7],
  },
  {
    options: ["Brown", "Black"],
    material: "Stainless steel case and leather strap.",
    size: "32 mm case · Quartz movement",
    related: [2, 4, 0, 6],
  },
  {
    options: ["Ivory", "Natural linen"],
    material: "Pleated fabric shade and powder-coated steel frame.",
    size: "34 cm high · E26 fitting · Bulb sold separately",
    related: [3, 5, 1, 2],
  },
];
export const products = [
  [
    "Mara Leather Bag",
    "Aveline",
    "Accessories",
    348,
    "Polished leather, a sculpted top handle and gold-tone hardware. A structured silhouette with room for daily essentials.",
  ],
  [
    "Cloud Knit",
    "Studio N°8",
    "Fashion",
    165,
    "A cashmere-blend knit with a relaxed fit. One size with a generous drape.",
  ],
  [
    "Forma Hoops",
    "Élan",
    "Jewelry",
    98,
    "A pair of rounded hoops with a hollow core for lightweight everyday wear.",
  ],
  [
    "Loop Vessel",
    "Maison Terre",
    "Living",
    84,
    "A sculptural ceramic vase finished in a warm glaze. Display alone or with a single stem.",
  ],
  [
    "Sol Sunglasses",
    "Aveline",
    "Accessories",
    129,
    "Slim oval frames in polished acetate with smoke tinted lenses.",
  ],
  [
    "Ambre 04",
    "Atelier Bois",
    "Beauty",
    115,
    "A warm eau de parfum of amber, cedar and soft musk.",
  ],
  [
    "Siena Loafers",
    "Studio N°8",
    "Fashion",
    220,
    "Chocolate suede penny loafers with a supple lining and low stacked heel.",
  ],
  [
    "Linea Watch",
    "Élan",
    "Jewelry",
    245,
    "A brushed steel case paired with a slender leather strap and a minimal dial.",
  ],
  [
    "Plissé Lamp",
    "Maison Terre",
    "Living",
    190,
    "A pleated table lamp that casts a soft pool of light. Compact enough for a bedside shelf.",
  ],
].map(([name, brand, category, price, description], id) => ({
  id,
  ...specifications[id],
  positions: specifications[id].options.map((_, i) => i),
  stock: specifications[id].options.map(() => 99),
  name: String(name),
  brand: String(brand),
  category: String(category),
  price: Number(price),
  description: String(description),
  detailSrc: "/detail" + id + ".webp",
  src: "/" + id + ".webp",
}));
export type Product = (typeof products)[number];
export const categories = [...new Set(products.map((p) => p.category))];
export const edits = ["The Autumn Edit", "Golden Details", "Quiet Living"];
export const selections = [
  [0, 1, 4, 6, 5],
  [2, 7, 0],
  [3, 8, 5],
];

export const brands = Array.from(new Set(products.map((p) => p.brand)));
export const slug = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-");
export const basePath = process.env.NEXT_PUBLIC_PAGES_PATH || "";
export const detail = (p: Product) =>
  basePath && !products.some((item) => slug(item.name) === slug(p.name))
    ? "/products/local/?slug=" + slug(p.name)
    : "/products/" + slug(p.name);
export const brandLink = (name: string) =>
  basePath && !brands.some((b) => slug(b) === slug(name))
    ? "/brands/local/?slug=" + slug(name)
    : "/brands/" + slug(name);
export const orderLink = (id: string) =>
  "/account/orders/" + (basePath ? "view/?id=" : "") + encodeURIComponent(id);
export const editorLink = (id: number) =>
  "/seller/products/" + (basePath ? "edit/?id=" : "") + id;

export const brandNotes: Record<string, string> = {
  Aveline:
    "Structured leather and tortoiseshell frames lend a quiet precision to Aveline’s everyday accessories.",
  "Studio N°8":
    "Soft knits meet brushed suede in a wardrobe built around texture, warm neutrals and easy layering.",
  Élan: "Élan pairs sculpted gold with clean watch dials, exploring the balance between curves and fine lines.",
  "Maison Terre":
    "Rounded ceramics and pleated shades bring soft light and a sense of calm to the home.",
  "Atelier Bois":
    "A fragrance studio drawn to the warmth of amber, the dry grain of cedar and the softness of musk.",
};

export type Marketplace = {
  products: Product[];
  brands: string[];
  categories: string[];
  brandNotes: Record<string, string>;
};
