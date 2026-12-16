"use client";
import { useContext } from "react";
import { Context } from "../../customer-store";

import type { Shipment } from "../model";
import Image from "../../image";
import { statuses, labels, subtotal, money, date } from "../model";
import { SellerForm } from "../controls";
export default function Orders({ server }: { server?: Shipment[] }) {
  const { shop } = useContext(Context);
  const orders = server ?? shop.orders;
  return (
    <>
      <div className="seller-title">
        <h1>Orders</h1>
        <span>{orders.length} total</span>
      </div>
      {orders.map((o) => {
        const step = statuses.indexOf(o.status);
        return (
          <section className="shipment" key={o.order_id} id={o.reference}>
            <div className="section-title">
              <h2>{o.reference}</h2>
              <span>{labels[step]}</span>
            </div>
            <p>
              {date(o.placed_at)} · {o.service}
            </p>
            {o.lines.map((l, i) => (
              <div key={i} className="seller-row">
                <Image
                  alt=""
                  src={l.image}
                  width={72}
                  height={72}
                  loading="eager"
                />
                <div className="expand">
                  {l.name}
                  <p>
                    {l.variant} · Qty {l.quantity}
                  </p>
                </div>
                {money(l.price * l.quantity)}
              </div>
            ))}
            <div className="fulfill">
              <span>Subtotal &nbsp; {money(subtotal(o))}</span>
              {step < 3 && (
                <SellerForm
                  action="advance"
                  submit={
                    ["Start preparing", "Mark in transit", "Mark delivered"][
                      step
                    ]
                  }
                >
                  <input type="hidden" name="order" value={o.order_id} />
                  <input type="hidden" name="status" value={o.status} />
                </SellerForm>
              )}
            </div>
          </section>
        );
      })}
      {!orders.length && (
        <p>No orders yet. Orders containing your products will appear here.</p>
      )}
    </>
  );
}
