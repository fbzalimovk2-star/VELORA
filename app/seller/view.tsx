"use client";
import { useContext } from "react";
import { Context } from "../customer-store";
import type { Listing } from "./model";
import type { Shipment } from "./model";
import Link from "next/link";
import { editorLink } from "../products";
import Image from "../image";
import { ArrowRight, Plus } from "lucide-react";
import { subtotal, money, date, stock, statuses, labels } from "./model";
export default function Dashboard({
  server,
}: {
  server?: [Listing[], Shipment[]];
}) {
  const { shop } = useContext(Context);
  const [products, orders] = server ?? [shop.items, shop.orders];
  const units = orders
    .flatMap((o) => o.lines)
    .reduce((n, l) => n + l.quantity, 0);
  const revenue = orders.reduce((n, o) => n + subtotal(o), 0);
  const low = products.flatMap((p) =>
    p.product_variants.filter((v) => v.stock <= 5).map((v) => ({ p, v })),
  );
  const breakdown = statuses.map(
    (status) => orders.filter((s) => s.status === status).length,
  );
  return (
    <>
      <div className="seller-title">
        <div>
          <small>All time · Demo sales</small>
          <h1>Overview</h1>
        </div>
        <Link href="/seller/products/new" className="btn">
          <Plus />
          Add product
        </Link>
      </div>
      <dl className="metrics">
        {[
          ["Gross sales", money(revenue)],
          ["Orders", orders.length],
          ["Units sold", units],
          ["Published", products.filter((p) => p.published).length],
        ].map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <div className="overview-grid">
        <section>
          <div className="section-title">
            <h2>Recent orders</h2>
            <Link href="/seller/orders">
              All orders <ArrowRight />
            </Link>
          </div>
          {orders.slice(0, 5).map((o) => (
            <Link
              className="seller-row"
              key={o.order_id}
              href={"/seller/orders#" + o.reference}
            >
              <Image
                src={o.lines[0].image}
                alt=""
                width={68}
                height={68}
                loading="eager"
              />
              <div className="expand">
                {o.reference}
                <p>
                  {date(o.placed_at)} · {labels[statuses.indexOf(o.status)]}
                </p>
              </div>
              {money(subtotal(o))}
            </Link>
          ))}
          {!orders.length && (
            <p>Sales will appear here after your first demo order.</p>
          )}
        </section>
        <section className="breakdown">
          <h2>Fulfillment</h2>
          {labels.map((label, i) => (
            <div key={label}>
              <div>
                {label}
                <span>{breakdown[i]}</span>
              </div>
              <meter
                aria-label={label}
                min={0}
                max={orders.length || 1}
                value={breakdown[i]}
              />
            </div>
          ))}
        </section>
      </div>
      <section>
        <div className="section-title">
          <h2>Low inventory</h2>
          <Link href="/seller/products">
            Manage <ArrowRight />
          </Link>
        </div>
        {low.map(({ p, v }) => (
          <Link
            className="seller-row"
            href={editorLink(p.id)}
            key={p.id + "-" + v.position}
          >
            <Image src={p.image} width={62} height={62} alt="" />
            <div className="expand">
              {p.name}
              <p>{v.label}</p>
            </div>
            <span>{v.stock} left</span>
          </Link>
        ))}
        {!low.length && <p>No variants with five units or fewer.</p>}
      </section>
    </>
  );
}
