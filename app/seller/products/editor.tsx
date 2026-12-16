"use client";
import Image from "../../image";
import { useRef, useState } from "react";
import { Plus, X } from "lucide-react";
import type { Listing } from "../model";
import { SellerForm } from "../controls";
import { useContext } from "react";
import { Context } from "../../customer-store";
import Link from "next/link";
import { products, categories } from "../../products";
export function Editor({
  item,
  categories,
}: {
  item?: Listing;
  categories: { id: number; name: string }[];
}) {
  const sequence = useRef(-1);
  const [rows, setRows] = useState(
    item?.product_variants.map((v) => ({ ...v, key: v.position })) ?? [
      { key: -1, position: null, label: "", stock: 0 },
    ],
  );
  return (
    <div className="seller-edit">
      <SellerForm
        action="save"
        id={item?.id}
        version={item?.revision}
        submit="Save product"
      >
        <div className="field-pair">
          <label>
            Product name
            <input
              name="name"
              required
              minLength={2}
              maxLength={80}
              defaultValue={item?.name}
            />
          </label>
          <label>
            Category
            <select name="category" defaultValue={item?.category_id}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label>
          Description
          <textarea
            name="description"
            required
            maxLength={1200}
            rows={3}
            defaultValue={item?.description}
          />
        </label>
        <div className="field-pair">
          <label>
            Materials
            <input
              name="material"
              required
              maxLength={400}
              defaultValue={item?.material}
            />
          </label>
          <label>
            Specifications
            <input
              name="size"
              required
              maxLength={240}
              defaultValue={item?.size}
            />
          </label>
        </div>
        <label>
          Price in USD
          <input
            name="price"
            type="number"
            min={1}
            max={100000}
            required
            defaultValue={item?.price}
          />
        </label>
        <fieldset>
          <legend>Product photography</legend>
          <div className="seller-photos">
            {products.map((p) => (
              <label key={p.id}>
                <input
                  type="radio"
                  name="photo"
                  value={p.id}
                  defaultChecked={item ? item.image === p.src : p.id === 0}
                />
                <Image width={104} height={104} src={p.src} alt={p.name} />
              </label>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Variants and inventory</legend>
          {rows.map((row, i) => (
            <div key={row.key} className="variant">
              <input type="hidden" name="position" value={row.position ?? ""} />
              <label>
                Variant {i + 1}
                <input
                  name="label"
                  defaultValue={row.label}
                  maxLength={48}
                  required
                />
              </label>
              <label>
                Units
                <input
                  name="stock"
                  type="number"
                  min="0"
                  max="100000"
                  defaultValue={row.stock}
                  required
                />
              </label>
              <button
                type="button"
                aria-label={"Remove variant " + (i + 1)}
                disabled={rows.length === 1}
                onClick={() => setRows(rows.filter((v) => v.key !== row.key))}
              >
                <X />
              </button>
            </div>
          ))}
          <button
            type="button"
            className="back"
            disabled={rows.length >= 24}
            onClick={() =>
              setRows([
                ...rows,
                {
                  key: --sequence.current,
                  position: null,
                  label: "",
                  stock: 0,
                },
              ])
            }
          >
            <Plus />
            Add variant
          </button>
        </fieldset>
        <label className="publish-check">
          <input
            name="published"
            type="checkbox"
            defaultChecked={item?.published}
          />
          Published in storefront
        </label>
      </SellerForm>
    </div>
  );
}

export function DemoEditor({ id }: { id: string }) {
  const { shop } = useContext(Context);
  const item = shop.items.find((p) => String(p.id) === id);
  return (
    <>
      <Link className="back" href="/seller/products">
        ← Products
      </Link>
      {id !== "new" && !item ? (
        <h1>Product unavailable</h1>
      ) : (
        <>
          <h1>{item ? "Edit product" : "New product"}</h1>
          <Editor
            key={id}
            item={item}
            categories={categories.map((name, id) => ({ name, id }))}
          />
        </>
      )}
    </>
  );
}
