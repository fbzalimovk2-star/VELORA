"use client";
import { useContext } from "react";
import Link from "next/link";
import { orderLink } from "../products";
import Image from "../image";
import { ArrowRight } from "lucide-react";
import { Context } from "../customer-store";
import { orderTotal, stages, stageIndex } from "../customer-data";

import { signOut } from "../customer-actions";
import { Grid, money } from "../storefront";

export default function Account() {
  const { products, orders, saved, ready, profile, signedIn, seller } =
    useContext(Context);
  return (
    <section className="wrap account">
      <small>Demo account</small>
      <h1 className="page-title">Welcome, {profile.name.split(" ")[0]}</h1>
      <div className="account-grid">
        <aside className="profile">
          <h2>Profile</h2>
          <p>{profile.name}</p>
          <p>{profile.email}</p>
          <small>Default delivery</small>
          <p>{profile.address}</p>
          {seller && (
            <Link className="text-link" href="/seller">
              Seller dashboard <ArrowRight />
            </Link>
          )}
          <nav aria-label="Account sections">
            <a href="#orders">Orders ({orders.length})</a>
            <a href="#saved">Wishlist ({saved.length})</a>
          </nav>
          {signedIn && (
            <form
              action={async () => {
                if (await signOut()) window.location.replace("/");
                else window.location.reload();
              }}
            >
              <button className="text-link">Sign out</button>
            </form>
          )}
        </aside>
        <div id="orders">
          <h2>Order history</h2>
          {!ready ? (
            <p role="status">Loading orders…</p>
          ) : orders.length ? (
            orders.map((order) => (
              <Link
                key={order.id}
                href={orderLink(order.id)}
                className="history-row"
              >
                <div className="order-images">
                  {order.lines.slice(0, 2).map((l) => (
                    <Image
                      key={l.key}
                      src={l.src}
                      width={78}
                      height={78}
                      loading="eager"
                      alt={l.name}
                    />
                  ))}
                </div>
                <div>
                  <strong>{order.id}</strong>
                  <time>
                    {new Date(order.placed).toLocaleDateString("en-US", {
                      dateStyle: "medium",
                    })}
                  </time>
                </div>
                <span>{stages[stageIndex(order)]}</span>
                <span>{money(orderTotal(order))}</span>
                <ArrowRight />
              </Link>
            ))
          ) : (
            <>
              <p>Your demo orders will appear here after checkout.</p>
              <Link className="text-link" href="/catalog">
                Browse the catalog <ArrowRight />
              </Link>
            </>
          )}
        </div>
      </div>
      <div id="saved">
        <div className="heading">
          <h2>Wishlist</h2>
          <Link href="/wishlist">
            View wishlist <ArrowRight />
          </Link>
        </div>
        {ready &&
          (saved.length ? (
            <Grid items={products.filter((p) => saved.includes(p.id))} quick />
          ) : (
            <>
              <p>Use the heart on a product to save it here.</p>
              <Link className="text-link" href="/catalog">
                Explore products <ArrowRight />
              </Link>
            </>
          ))}
      </div>
    </section>
  );
}
