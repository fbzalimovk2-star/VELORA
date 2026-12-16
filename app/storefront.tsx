"use client";
import {
  Suspense,
  useState,
  useTransition,
  useEffect,
  useRef,
  useContext,
} from "react";
import Link from "next/link";
import { orderLink, basePath } from "./products";
import Image from "./image";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  UserRound,
  ZoomIn,
  ZoomOut,
  ArrowRight,
  ArrowLeft,
  Heart,
  Search,
  ShoppingBag,
  Menu,
  X,
  Minus,
  Plus,
  Trash2,
} from "lucide-react";
import Loading from "./loading";
import {
  type Marketplace,
  edits,
  selections,
  type Product,
  slug,
  brandLink,
  detail,
} from "./products";

import { Context, useStore } from "./customer-store";
import {
  demoKey,
  lineKey,
  bagItems,
  orderTotal,
  recipients,
  destinations,
  services,
  type DeliveryDetails,
  type CustomerSession,
} from "./customer-data";
const usd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});
export const money = (value: number) => usd.format(value);
export const catalog = "/catalog";
export const categoryLink = (name: string) =>
  catalog + "?category=" + encodeURIComponent(name);
export const editLink = (i: number) => catalog + "?edit=" + i;
const bagLink = "/bag";
const wishlist = "/wishlist";
export function Brand({ name }: { name: string }) {
  const { products, brandNotes } = useContext(Context);
  const items = products.filter((p) => p.brand === name);
  if (!items.length)
    return (
      <section className="wrap">
        <h1 className="page-title">Brand unavailable</h1>
        <Empty />
      </section>
    );
  return (
    <section className="wrap designer">
      <Link href="/#brands" className="back">
        <ArrowLeft /> All brands
      </Link>
      <div className="designer-intro">
        <div>
          <h1 className="page-title">{name}</h1>
          <p>{brandNotes[name]}</p>
        </div>
        <Image
          src={items[0].detailSrc}
          width={480}
          height={480}
          alt=""
          loading="eager"
        />
      </div>
      <div className="heading">
        <h2>The collection</h2>
        <Link href={catalog}>
          Shop all <ArrowRight />
        </Link>
      </div>
      <Grid items={items} quick eager />
    </section>
  );
}
const resultsLink = (q: string) => catalog + "?q=" + encodeURIComponent(q);
const matches = (p: Product, q: string) =>
  [p.name, p.category, p.brand, p.description]
    .join(" ")
    .toLowerCase()
    .includes(q.toLowerCase().trim());
function BrowsePanel({ search = false }: { search?: boolean }) {
  const { products, brands, categories } = useContext(Context);
  const panel = useRef<HTMLDialogElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const results = products.filter((p) => matches(p, query));
  const close = () => panel.current?.close();
  const router = useRouter();
  return (
    <>
      <button
        aria-label={search ? "Search" : "Categories"}
        aria-haspopup="dialog"
        onClick={() => {
          panel.current?.showModal();
          field.current?.focus();
        }}
      >
        {search ? <Search /> : "Categories"}
      </button>
      <dialog
        ref={panel}
        className={search ? "browse finder" : "browse"}
        aria-label={search ? "Search products" : "Shop by category"}
        onClose={() => setQuery("")}
        onClick={(e) => {
          if (e.target === panel.current || (e.target as Element).closest("a"))
            close();
        }}
      >
        <div
          className="panel-inner"
          onKeyDown={(e) => {
            if (!search || !["ArrowDown", "ArrowUp"].includes(e.key)) return;
            const nodes = [
              field.current,
              ...e.currentTarget.querySelectorAll<HTMLAnchorElement>(
                ".matches a",
              ),
            ];
            const i = nodes.findIndex((node) => node === e.target);
            if (i < 0) return;
            e.preventDefault();
            nodes[
              (i + (e.key === "ArrowDown" ? 1 : -1) + nodes.length) %
                nodes.length
            ]?.focus();
          }}
        >
          <button className="dismiss" aria-label="Close panel" onClick={close}>
            <X />
          </button>
          {search ? (
            <>
              <form
                className="live"
                onSubmit={(e) => {
                  e.preventDefault();
                  close();
                  router.push(resultsLink(query));
                }}
              >
                <Search />
                <input
                  ref={field}
                  aria-label="Find products"
                  maxLength={120}
                  placeholder="Search products or brands"
                  type="search"
                  aria-describedby="search-help"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <button aria-label="View results">
                  <ArrowRight />
                </button>
              </form>
              <p role="status">
                {query
                  ? results.length
                    ? results.length +
                      (results.length === 1 ? " match" : " matches")
                    : "No products found"
                  : "Popular now"}
              </p>
              <span className="sr-only" id="search-help">
                Use the up and down arrows to browse products. Enter opens a
                product or searches the catalog. Escape closes search.
              </span>
              <div className="matches">
                {results.slice(0, 4).map((p) => (
                  <Link key={p.id} href={detail(p)}>
                    <Image src={p.src} width={92} height={92} alt="" />
                    <span>
                      <small>{p.brand}</small>
                      {p.name}
                    </span>
                    {money(p.price)}
                  </Link>
                ))}
              </div>
              {results.length ? (
                <Link className="text-link" href={resultsLink(query)}>
                  View all results <ArrowRight />
                </Link>
              ) : (
                <div className="no-results">
                  <p>Try a brand, category or shorter product name.</p>
                  <button
                    onClick={() => {
                      setQuery("");
                      field.current?.focus();
                    }}
                  >
                    Clear search
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="mega">
              <div>
                <small>Categories</small>
                {categories.map((c) => (
                  <Link key={c} href={categoryLink(c)}>
                    {c}
                  </Link>
                ))}
              </div>
              <div>
                <small>Brands</small>
                {brands.map((b) => (
                  <Link key={b} href={brandLink(b)}>
                    {b}
                  </Link>
                ))}
              </div>
              <Link href={editLink(0)} className="tile">
                <div className="photo">
                  <Image src="/hero0.webp" width={420} height={240} alt="" />
                </div>
                The Autumn Edit ↗
              </Link>
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
function Header() {
  const { bag, saved, connected } = useContext(Context);
  const count = Object.values(bag).reduce((a, b) => a + b, 0);
  const dialog = useRef<HTMLDialogElement>(null);
  const links = (
    <>
      <Link href={catalog}>Shop all</Link>
      <Link href={catalog + "?sort=new"}>New arrivals</Link>
      <BrowsePanel />
      <Link href="/#collections">Collections</Link>
    </>
  );
  return (
    <>
      {connected ? (
        <div className="announcement">Complimentary shipping on all orders</div>
      ) : (
        <DemoBar />
      )}
      <header className="flex items-center justify-between">
        <button
          className="xl:hidden"
          aria-label="Open menu"
          aria-haspopup="dialog"
          onClick={() => dialog.current?.showModal()}
        >
          <Menu />
        </button>
        <nav className="hidden xl:flex items-center gap-7">{links}</nav>
        <Link className="logo" href="/">
          VELORA
        </Link>
        <div className="utilities flex items-center">
          <BrowsePanel search />
          <Link href="/account" aria-label="My account">
            <UserRound />
          </Link>
          <Link aria-label="Wishlist" href={wishlist}>
            <Heart fill={saved.length ? "currentColor" : "none"} />
          </Link>
          <Link
            aria-label="Shopping bag"
            aria-describedby="bag-count"
            className="flex items-center gap-1"
            href={bagLink}
          >
            <ShoppingBag />({count})
            <span id="bag-count" className="sr-only" aria-live="polite">
              {count} {count === 1 ? "item" : "items"}
            </span>
          </Link>
        </div>
      </header>
      <dialog ref={dialog} aria-label="Navigation">
        <button aria-label="Close menu" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        <nav
          className="flex flex-col gap-6 mt-8"
          onClick={(e) => {
            if ((e.target as Element).closest("a")) dialog.current?.close();
          }}
        >
          {links}
          <Link href="/#brands">Brands</Link>
        </nav>
      </dialog>
    </>
  );
}
function Favorite({ p }: { p: Product }) {
  const { saved, toggle } = useContext(Context);
  const active = saved.includes(p.id);
  return (
    <button
      aria-label={"Save " + p.name}
      aria-pressed={active}
      onClick={() => toggle(p.id)}
    >
      <Heart fill={active ? "currentColor" : "none"} />
    </button>
  );
}
function QuickActions({ p }: { p: Product }) {
  const { bag, change } = useContext(Context);
  const dialog = useRef<HTMLDialogElement>(null);
  const [preview, setPreview] = useState(false);
  const [added, setAdded] = useState(false);
  useEffect(() => {
    if (added) {
      const timer = setTimeout(() => setAdded(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [added]);
  const first = Math.max(
    0,
    p.stock.findIndex((n) => n > 0),
  );
  const [option, select] = useState(first);
  const available = Math.min(99, p.stock[option] || 0);
  function add() {
    const key = lineKey(p.id, p.positions[option]);
    change(key, (bag[key] || 0) + 1);
    select(first);
    setAdded(true);
    dialog.current?.close();
  }
  return (
    <>
      <div className="quick">
        <button
          onClick={() => {
            setPreview(true);
            dialog.current?.showModal();
          }}
          aria-haspopup="dialog"
          aria-label={"Quick view " + p.name}
        >
          Quick view
        </button>
        <button
          disabled={
            !available || bag[lineKey(p.id, p.positions[option])] >= available
          }
          aria-label={"Quick add " + p.name}
          onClick={add}
        >
          <Plus />
        </button>
      </div>
      <span role="status" className="added">
        {added ? "Added to bag" : ""}
      </span>
      <dialog
        ref={dialog}
        className="preview"
        onClose={() => {
          setPreview(false);
          select(first);
        }}
        aria-label={p.name}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current?.close();
        }}
      >
        <div className="preview-content">
          <button
            aria-label="Close preview"
            className="dismiss"
            onClick={() => dialog.current?.close()}
          >
            <X />
          </button>
          {preview && (
            <Image
              src={p.src}
              width={440}
              height={440}
              alt={p.name}
              loading="eager"
            />
          )}
          <div>
            <small>{p.brand}</small>
            <h3>{p.name}</h3>
            {money(p.price)}
            <p>{p.description}</p>
            <Options p={p} index={option} select={select} />
            <button
              className="btn"
              disabled={
                !available ||
                bag[lineKey(p.id, p.positions[option])] >= available
              }
              onClick={add}
            >
              {available ? "Add to bag" : "Sold out"} <ShoppingBag />
            </button>
            <Link className="text-link" href={detail(p)}>
              Product details <ArrowRight />
            </Link>
          </div>
        </div>
      </dialog>
    </>
  );
}
export function Grid({
  items,
  quick = false,
  eager = false,
}: {
  items: Product[];
  quick?: boolean;
  eager?: boolean;
}) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-3 md:gap-x-6 gap-y-10">
      {items.map((p, index) => (
        <article
          className={quick ? "relative featured" : "relative"}
          key={p.id}
        >
          <Link className="tile" href={detail(p)}>
            <div className="photo">
              <Image
                loading={eager && index < 4 ? "eager" : "lazy"}
                src={p.src}
                alt=""
                sizes="(max-width: 1023px) 45vw, (min-width: 1860px) 410px, 23vw"
                width={500}
                height={500}
              />
              {quick && (
                <Image
                  className="alternate"
                  src={p.detailSrc}
                  alt=""
                  sizes="(max-width: 1023px) 45vw, (min-width: 1860px) 410px, 23vw"
                  width={500}
                  height={500}
                />
              )}
            </div>
            <small>{p.brand}</small>
            <div className="product-line">
              <strong>{p.name}</strong> <span>{money(p.price)}</span>
            </div>
          </Link>
          {quick && <QuickActions p={p} />}
          <div className="absolute top-1 right-1">
            <Favorite p={p} />
          </div>
        </article>
      ))}
    </div>
  );
}
export function Catalog() {
  const { products, brands, categories } = useContext(Context);
  const params = useSearchParams();
  const edit = Number(params.get("edit") ?? -1);
  const q = (params.get("q") || "").slice(0, 120);
  const cat = categories.find((c) => c === params.get("category")) || "";
  const brand = brands.find((b) => b === params.get("brand")) || "";
  const limit = params.get("max") || "";
  const max = ["100", "150", "250", "350"].includes(limit) ? limit : "";
  const sort =
    ["new", "high", "low"].find((v) => v === params.get("sort")) || "";

  const items = products
    .filter(
      (p) =>
        (!selections[edit] || selections[edit].includes(p.id)) &&
        (!cat || p.category === cat) &&
        (!brand || p.brand === brand) &&
        (!max || p.price <= Number(max)) &&
        matches(p, q),
    )

    .sort((a, b) =>
      sort === "low"
        ? a.price - b.price
        : sort === "high"
          ? b.price - a.price
          : sort === "new"
            ? b.id - a.id
            : 0,
    );
  function update(key: string, value: string) {
    const next = new URLSearchParams(location.search);
    if (value) next.set(key, value);
    else next.delete(key);
    const path = location.pathname + (next.size ? "?" + next : "");
    if (key === "q") history.replaceState(null, "", path);
    else history.pushState(null, "", path);
  }

  const chips = Object.entries({
    q,
    category: cat,
    brand,
    max: max ? "Up to " + money(Number(max)) : "",
    edit: edits[edit],
  }).filter(([, value]) => value);
  return (
    <section className="wrap">
      <h1 className="page-title">
        {edits[edit] || (sort === "new" ? "New arrivals" : "Shop all")}
      </h1>
      <div className="filters" role="search" aria-label="Catalog">
        <label className="search-field">
          <Search aria-hidden="true" />
          <input
            type="search"
            aria-label="Search products"
            maxLength={120}
            placeholder="Search catalog"
            value={q}
            autoFocus={params.has("search")}
            onChange={(e) => update("q", e.target.value)}
          />
        </label>
        <select
          aria-label="Category"
          value={cat}
          onChange={(e) => update("category", e.target.value)}
        >
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <select
          aria-label="Brand"
          value={brand}
          onChange={(e) => update("brand", e.target.value)}
        >
          <option value="">All brands</option>
          {brands.map((b) => (
            <option key={b}>{b}</option>
          ))}
        </select>
        <select
          aria-label="Maximum price"
          value={max}
          onChange={(e) => update("max", e.target.value)}
        >
          <option value="">All prices</option>
          {[100, 150, 250, 350].map((n) => (
            <option key={n} value={n}>
              Up to {money(n)}
            </option>
          ))}
        </select>
        <select
          aria-label="Sort"
          value={sort}
          onChange={(e) => update("sort", e.target.value)}
        >
          <option value="">Featured</option>
          <option value="new">Newest</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
        </select>
      </div>
      <div className="results">
        <p role="status">
          {items.length} {items.length === 1 ? "product" : "products"}
        </p>
        {chips.map(([key, value]) => (
          <button
            className="chip"
            key={key}
            aria-label={"Remove " + value}
            onClick={() => update(key, "")}
          >
            {value}
            <X />
          </button>
        ))}
        {!!chips.length && (
          <button
            onClick={() =>
              history.pushState(
                null,
                "",
                location.pathname +
                  (sort ? "?sort=" + encodeURIComponent(sort) : ""),
              )
            }
          >
            Clear filters
          </button>
        )}
      </div>
      {items.length ? (
        <Grid items={items} quick eager />
      ) : (
        <div className="empty-results">
          <h2>
            {products.length ? "No matching products" : "No products available"}
          </h2>
          <p>
            {products.length
              ? "Try another search or remove a filter."
              : "Check back for new arrivals."}
          </p>
        </div>
      )}
    </section>
  );
}
function Gallery({ p }: { p: Product }) {
  const [index, select] = useState(0);
  const [zoom, setZoom] = useState(false);
  const images = [p.src, p.detailSrc];
  return (
    <div className="gallery">
      <button
        className="zoom"
        aria-label={zoom ? "Zoom out" : "Zoom in"}
        aria-pressed={zoom}
        onClick={(e) => {
          if (!e.detail)
            e.currentTarget.style.setProperty("--origin", "center");
          setZoom(!zoom);
        }}
        onPointerMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          e.currentTarget.style.setProperty(
            "--origin",
            e.clientX - rect.left + "px " + (e.clientY - rect.top) + "px",
          );
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") setZoom(false);
        }}
      >
        <Image
          src={images[index]}
          sizes="(max-width: 767px) 90vw, (min-width: 1480px) 650px, 44vw"
          width={600}
          height={600}
          loading="eager"
          alt={p.name + (index ? " detail" : "")}
        />
        {zoom ? <ZoomOut /> : <ZoomIn />}
      </button>
      <div className="thumbs">
        {images.map((src, i) => (
          <button
            key={src}
            aria-pressed={index === i}
            onClick={() => {
              select(i);
              setZoom(false);
            }}
          >
            <Image
              src={src}
              width={80}
              height={80}
              alt={i ? "Detail" : "Full view"}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
function Options({
  p,
  index,
  select,
}: {
  p: Product;
  index: number;
  select: (i: number) => void;
}) {
  return (
    <label className="options">
      {p.id === 6
        ? "Shoe size"
        : p.category === "Beauty"
          ? "Volume"
          : p.id === 2
            ? "Finish"
            : "Color"}
      <select value={index} onChange={(e) => select(Number(e.target.value))}>
        {p.options.map((v, i) => (
          <option key={v} disabled={!p.stock[i]} value={i}>
            {v}
            {!p.stock[i] ? " · Sold out" : ""}
          </option>
        ))}
      </select>
    </label>
  );
}
export function Item({ p }: { p: Product }) {
  const { products } = useContext(Context);
  const router = useRouter();
  const { bag, change } = useContext(Context);
  const first = Math.max(
    0,
    p.stock.findIndex((n) => n > 0),
  );
  const [option, select] = useState(first);
  const available = Math.min(99, p.stock[option] || 0);
  const key = lineKey(p.id, p.positions[option]);
  const related = products
    .filter((item) => item.id !== p.id)
    .sort((a, b) => {
      const score = (item: Product) => {
        const rank = p.related.indexOf(item.id);
        return rank >= 0
          ? 100 - rank
          : Number(item.category === p.category) * 2 +
              Number(item.brand === p.brand);
      };
      return score(b) - score(a);
    })
    .slice(0, 4);
  return (
    <section className="wrap">
      <div className="item-layout grid md:grid-cols-2 items-center gap-7 mb-16">
        <Gallery p={p} />
        <div className="item-copy">
          <nav aria-label="Breadcrumb">
            <Link href={catalog}>Shop all</Link> /{" "}
            <Link href={categoryLink(p.category)}>{p.category}</Link>
          </nav>
          <small>
            <Link href={brandLink(p.brand)}>{p.brand}</Link>
          </small>
          <h1 className="page-title">{p.name}</h1>
          <p className="text-xl my-5">{money(p.price)}</p>
          <p>{p.description}</p>
          <Options p={p} index={option} select={select} />
          <div className="flex gap-4 mt-5">
            <button
              className="btn grow"
              disabled={!available || bag[key] >= available}
              onClick={() => {
                change(key, (bag[key] || 0) + 1);
                router.push(bagLink);
              }}
            >
              {available ? "Add to bag" : "Sold out"} <ShoppingBag />
            </button>
            <Favorite p={p} />
          </div>
          <div className="information">
            {[
              ["Specifications", p.size],
              ["Materials", p.material],
              [
                "Delivery",
                "Complimentary standard delivery in 3–5 business days. Weekend delivery is available at checkout.",
              ],
            ].map(([label, value]) => (
              <details key={label}>
                <summary>
                  {label}
                  <Plus />
                </summary>
                <p>{value}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <>
          <div className="heading">
            <h2>You may also like</h2>
          </div>
          <Grid items={related} quick />
        </>
      )}
    </section>
  );
}
function Delivery({ place }: { place: (delivery: DeliveryDetails) => void }) {
  const [error, setError] = useState(false);
  return (
    <form
      id="delivery"
      className="delivery"
      onInvalid={() => setError(true)}

      onChange={(e) => setError(!!e.currentTarget.querySelector(":invalid"))}
      onSubmit={(e) => {
        e.preventDefault();
        const form = new FormData(e.currentTarget);
        place({
          recipient: String(form.get("recipient")),

          destination: String(form.get("destination")),
          service: String(form.get("service")),
        });
      }}
    >
      <h2>Delivery details</h2>
      <p>
        Choose from the sample details below. No personal information is needed.
      </p>
      <label>
        Recipient
        <select required defaultValue="" name="recipient">
          <option value="" disabled>
            Select a sample recipient
          </option>
          {recipients.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
      </label>
      <label>
        Delivery address
        <select required defaultValue="" name="destination">
          <option value="" disabled>
            Select a sample address
          </option>
          {destinations.map((value) => (
            <option key={value}>{value}</option>
          ))}
        </select>
      </label>
      <fieldset>
        <legend>Delivery option</legend>
        {services.map((service, i) => (
          <label key={service}>
            <input
              type="radio"
              name="service"
              value={service}
              defaultChecked={!i}
            />
            <span>
              {service}
              <small>{i ? "Next Saturday" : "3–5 business days"}</small>
            </span>
            Free
          </label>
        ))}
      </fieldset>
      {error && <p role="alert">Select a recipient and address to continue.</p>}
    </form>
  );
}
export function Basket({ checkout }: { checkout: boolean }) {
  const { products } = useContext(Context);
  const [pending, startTransition] = useTransition();
  const { ready, bag, change, placeOrder, unavailable } = useContext(Context);
  const router = useRouter();
  const items = bagItems(bag, products);
  const count = items.reduce((sum, p) => sum + bag[p.key], 0);
  const total = items.reduce((sum, p) => sum + p.price * bag[p.key], 0);
  if (!ready) return <Loading />;
  if (!count)
    return (
      <section className="wrap outcome">
        <ShoppingBag />
        <h1 className="page-title">Your bag is empty</h1>
        <p>
          {unavailable
            ? "Your previous selection is no longer available."
            : "Explore the latest arrivals or revisit your saved pieces."}
        </p>
        <Empty />
        <Link className="text-link" href={wishlist}>
          View wishlist <Heart />
        </Link>
      </section>
    );
  const lines = (
    <div className="lines">
      {items.map((p) => (
        <div
          key={p.key}
          className="bag-row flex gap-4 items-center border-t border-black/20 py-5"
        >
          <Link href={detail(p)}>
            <Image
              src={p.src}
              loading="eager"
              width={164}
              height={164}
              alt={p.name}
            />
          </Link>
          <div className="grow">
            <small>{p.brand}</small>
            <Link href={detail(p)}>{p.name}</Link>
            <p className="chosen">
              {p.variant}
              {bag[p.key] > p.available
                ? " · Only " + p.available + " available"
                : ""}
            </p>
            {checkout ? (
              <p>Qty {bag[p.key]}</p>
            ) : (
              <div className="quantity flex items-center">
                <div role="group" aria-label={p.name + " " + p.variant}>
                  <button
                    aria-label="Decrease quantity"
                    disabled={bag[p.key] === 1}
                    onClick={() => change(p.key, bag[p.key] - 1)}
                  >
                    <Minus />
                  </button>
                  {bag[p.key]}
                  <button
                    disabled={bag[p.key] >= Math.min(99, p.available)}
                    aria-label="Increase quantity"
                    onClick={() => change(p.key, bag[p.key] + 1)}
                  >
                    <Plus />
                  </button>
                </div>
                <button
                  aria-label={"Remove " + p.name}
                  onClick={() => change(p.key, 0)}
                >
                  <Trash2 /> Remove
                </button>
              </div>
            )}
          </div>
          {money(bag[p.key] * p.price)}
        </div>
      ))}
    </div>
  );

  return (
    <section className="wrap purchase">
      <Link className="back" href={checkout ? bagLink : catalog}>
        <ArrowLeft />
        {checkout ? "Return to bag" : "Continue shopping"}
      </Link>
      <h1 className="page-title">
        {checkout ? "Demo checkout" : "Shopping bag"}
      </h1>
      {unavailable && (
        <p role="status">
          Unavailable products have been left out of your bag.
        </p>
      )}
      <div className="purchase-layout">
        {checkout ? (
          <Delivery
            place={(delivery) => {
              startTransition(async () => {
                if (await placeOrder(delivery))
                  router.replace("/checkout/confirmation");
              });
            }}
          />
        ) : (
          lines
        )}
        <aside className="order">
          <h2>Order summary</h2>
          {checkout && lines}
          <dl aria-live="polite">
            <div>
              <dt>Subtotal ({count})</dt>

              <dd>{money(total)}</dd>
            </div>

            <div>
              <dt>Delivery</dt>
              <dd>Free</dd>
            </div>
            <div>
              <dt>Total</dt>
              <dd>{money(total)}</dd>
            </div>
          </dl>
          {checkout ? (
            <button
              disabled={pending || items.some((p) => bag[p.key] > p.available)}

              type="submit"
              form="delivery"
              className="btn"
            >
              Place demo order <ArrowRight />
            </button>
          ) : (
            <Link className="btn" href="/checkout">
              Checkout <ArrowRight />
            </Link>
          )}
          <p>Demo only · No payment required</p>
        </aside>
      </div>
    </section>
  );
}
function Empty() {
  return (
    <div className="my-9">
      <Link className="btn" href={catalog}>
        Explore products <ArrowRight />
      </Link>
    </div>
  );
}
export function Wishlist() {
  const state = useContext(Context);
  const { products } = state;
  if (!state.ready) return <Loading />;
  return (
    <section className="wrap">
      <div className="heading">
        <h1 className="page-title">Wishlist ({state.saved.length})</h1>
      </div>
      {state.saved.length ? (
        <Grid
          eager
          items={products.filter((p) => state.saved.includes(p.id))}
        />
      ) : (
        <>
          <p>Select the heart on a product to save it here.</p>
          <Empty />
        </>
      )}
    </section>
  );
}
export function Confirmation() {
  const state = useContext(Context);

  const order = state.orders.find((o) => o.id === state.lastOrder);
  if (!state.ready) return <Loading />;
  if (!order)
    return (
      <section className="wrap outcome">
        <h1 className="page-title">No recent order</h1>
        <p>A receipt will appear here after demo checkout.</p>
        <Empty />
      </section>
    );
  const count = order?.lines.reduce((sum, line) => sum + line.quantity, 0);
  return (
    <section className="wrap outcome">
      <ShoppingBag />
      <h1 className="page-title">Demo order complete</h1>
      {order && (
        <>
          <p>
            {count} {count === 1 ? "item" : "items"} ·{" "}
            {money(orderTotal(order))} · {order.delivery.service}
          </p>
          {state.connected && !state.signedIn ? (
            <p>Guest receipt · {order.id}</p>
          ) : (
            <Link className="text-link" href={orderLink(order.id)}>
              View order {order.id} <ArrowRight />
            </Link>
          )}
        </>
      )}
      <p>No payment was taken. Nothing will be shipped.</p>
      <Empty />
    </section>
  );
}
function DemoBar() {
  const path = usePathname();
  return (
    <nav aria-label="Portfolio demo" className="announcement demo-bar">
      <span>Demo</span>
      <Link
        aria-current={path.startsWith("/account") ? "page" : undefined}
        href="/account"
      >
        Customer
      </Link>
      <Link
        aria-current={path.startsWith("/seller") ? "page" : undefined}
        href="/seller"
      >
        Seller
      </Link>
      <button
        onClick={() => {
          if (
            confirm(
              "Reset your bag, wishlist, orders and all seller edits on this browser?",
            )
          ) {
            try {
              localStorage.removeItem(demoKey);
              location.replace(basePath + "/");
            } catch {
              alert("Browser storage is unavailable.");
            }
          }
        }}
      >
        Reset demo
      </button>
    </nav>
  );
}
function LocalRecord({ brand }: { brand: boolean }) {
  const route = useSearchParams().get("slug") || "";
  return <DemoDetail route={route} brand={brand} local />;
}
export function DemoDetail({
  route,
  brand = false,
  local = false,
}: {
  local?: boolean;
  route: string;
  brand?: boolean;
}) {
  const { products, brands, ready } = useContext(Context);
  if (basePath && !local && route === "local")
    return (
      <Suspense fallback={<Loading />}>
        <LocalRecord brand={brand} />
      </Suspense>
    );
  const p = products.find((p) => slug(p.name) === route);
  if (!ready && !p && !brand) return <Loading />;
  if (brand)
    return <Brand name={brands.find((b) => slug(b) === route) ?? ""} />;
  return p ? (
    <Item key={p.id} p={p} />
  ) : (
    <section className="wrap">
      <h1 className="page-title">Product unavailable</h1>
      <Empty />
    </section>
  );
}
export function Storefront({
  children,
  marketplace,
  session,
  connected,
}: {
  session: CustomerSession | null;
  connected: boolean;
  children: React.ReactNode;
  marketplace: Marketplace;
}) {
  const state = useStore(marketplace, connected, session);
  const path = usePathname();
  if (path === "/seller" || path.startsWith("/seller/"))
    return (
      <>
        <Context.Provider value={state}>
          <a className="skip" href="#seller-content">
            Skip to content
          </a>
          {!connected && <DemoBar />}
          {state.storageError && (
            <p role="alert" className="text-center">
              Storage unavailable. Changes will only last for this visit.
            </p>
          )}
          <main>{connected || state.ready ? children : <Loading />}</main>
        </Context.Provider>
      </>
    );
  return (
    <Context.Provider value={state}>
      <a href="#content" className="skip">
        Skip to content
      </a>
      <Header />
      <main id="content" tabIndex={-1}>
        {state.message && (
          <p role="alert" className="auth-alert">
            {state.message}
          </p>
        )}
        {state.storageError && (
          <p role="alert" className="text-center">
            Browser storage is unavailable. Changes will only last for this
            visit.
          </p>
        )}
        {children}
      </main>
      <footer>
        <div className="foot-grid">
          <Link className="wordmark" href="/">
            VELORA
          </Link>
          <div>
            <small>Shop</small>
            <Link href={catalog}>All products</Link>
            <Link href={catalog + "?sort=new"}>New arrivals</Link>
            <Link href="/#brands">Discover brands</Link>
          </div>
          <div>
            <small>Collections</small>
            {edits.map((e, i) => (
              <Link key={e} href={editLink(i)}>
                {e}
              </Link>
            ))}
          </div>
          <div>
            <small>Your selection</small>
            <Link href={wishlist}>Wishlist</Link>
            <Link href={bagLink}>Shopping bag</Link>
          </div>
        </div>
        <div className="fine">
          <span>© 2026 Velora</span>
          <span>United States &nbsp; / &nbsp; USD</span>
        </div>
      </footer>
    </Context.Provider>
  );
}
