"use client";
import { useContext } from "react";
import Link from "next/link";
import Image from "../../../image";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, ShoppingBag, Check } from "lucide-react";
import { Context } from "../../../customer-store";
import { orderTotal, stageIndex, stages } from "../../../customer-data";
import { detail } from "../../../products";
import { money } from "../../../storefront";

export default function OrderDetails({ orderId }: { orderId?: string }) {
  const params = useParams<{ id: string }>();
  const id = orderId ?? params.id;
  const { ready, orders, reorder, products } = useContext(Context);
  const router = useRouter();
  const order = orders.find((o) => o.id === id);
  const back = (
    <Link className="back" href="/account#orders">
      <ArrowLeft />
      Order history
    </Link>
  );
  if (!ready)
    return (
      <p className="wrap" role="status">
        Loading order…
      </p>
    );
  if (!order)
    return (
      <section className="wrap outcome">
        <h1 className="page-title">Order unavailable</h1>
        <p>This order isn’t in your demo history.</p>
        {back}
      </section>
    );
  const current = stageIndex(order);
  return (
    <section className="wrap purchase order-detail">
      {back}
      <h1 className="page-title">Order {order.id}</h1>
      <div className="purchase-layout">
        <div>
          <h2>{stages[current]}</h2>
          <ol className="timeline" aria-label="Delivery progress">
            {stages.map((step, i) => (
              <li
                key={step}
                aria-current={current === i ? "step" : undefined}
                className={i <= current ? "reached" : ""}
              >
                <span>{i <= current && <Check />}</span>
                {step}
                {(!order.status || i === 0 || i > current) && (
                  <time>
                    {i > current ? "Est. " : ""}
                    {new Date(order.events[i]).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })}
                  </time>
                )}
              </li>
            ))}
          </ol>
          {order.lines.map((l) => {
            const currentProduct = products.find((p) => p.id === l.id);
            return (
              <Link
                className="ordered"
                href={currentProduct ? detail(currentProduct) : "/catalog"}
                key={l.key}
              >
                <Image
                  src={l.src}
                  alt=""
                  loading="eager"
                  width={100}
                  height={100}
                />
                <div>
                  <strong>{l.name}</strong>
                  {!currentProduct && <p>Unavailable · Browse catalog</p>}
                  <p>
                    {l.variant} · Qty {l.quantity}
                  </p>
                </div>
                {money(l.price * l.quantity)}
              </Link>
            );
          })}
        </div>
        <aside className="order">
          <h2>Delivery details</h2>
          <div>
            {order.delivery.recipient}
            <br />
            {order.delivery.destination}
          </div>
          <dl>
            <div>
              <dt>{order.delivery.service}</dt>
              <dd>Free</dd>
            </div>
            <div>
              <dt>Order total</dt>
              <dd>{money(orderTotal(order))}</dd>
            </div>
          </dl>
          <button
            className="btn"
            onClick={() => {
              reorder(order);
              router.push("/bag");
            }}
          >
            Reorder <ShoppingBag />
          </button>
          <p>Items will be added to your bag for review.</p>
          <p>Demo only · Delivery updates are simulated.</p>
        </aside>
      </div>
    </section>
  );
}
