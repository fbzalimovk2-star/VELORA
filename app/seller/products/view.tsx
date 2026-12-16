"use client";
import { useContext } from "react";
import { Context } from "../../customer-store";
import type { Listing } from "../model";

import Link from "next/link";
import { editorLink } from "../../products";
import Image from "../../image";
import { Plus } from "lucide-react";
import { stock, money } from "../model";
import { SellerForm } from "../controls";
export default function Products({ server }: { server?: Listing[] }) {
  const { shop } = useContext(Context);
  const items = server ?? shop.items;
  return (
    <>
      <div className="seller-title">
        <h1>Products</h1>
        <Link href="/seller/products/new" className="btn">
          <Plus />
          Add product
        </Link>
      </div>
      {items.map((p) => (
        <div key={p.id} className="seller-row listing">
          <Image src={p.image} alt="" width={86} height={86} loading="eager" />
          <div className="expand">
            <Link href={editorLink(p.id)}>{p.name}</Link>
            <p>
              {money(p.price)} · {stock(p)} in stock
            </p>
            <p>{p.published ? "Published" : "Draft"}</p>
          </div>
          <div className="operations">
            <Link href={editorLink(p.id)}>Edit</Link>
            <SellerForm
              id={p.id}
              version={p.revision}
              action={p.published ? "unpublish" : "publish"}
              submit={p.published ? "Unpublish" : "Publish"}
            />
            <SellerForm
              id={p.id}
              version={p.revision}
              action="delete"
              submit="Delete"
            />
          </div>
        </div>
      ))}
      {!items.length && (
        <p>Add your first product to start managing inventory.</p>
      )}
    </>
  );
}
