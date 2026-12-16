"use client";
import { useContext } from "react";
import { Context } from "../../customer-store";

import { SellerForm } from "../controls";
export default function Settings({
  server,
}: {
  server?: { name: string; description: string };
}) {
  const { shop } = useContext(Context);
  const brand = server ?? shop.brand;
  return (
    <>
      <h1>Brand profile</h1>
      <div className="seller-edit">
        <SellerForm action="settings" submit="Save changes">
          <label>
            Brand name
            <input
              name="name"
              defaultValue={brand.name}
              required
              minLength={2}
              maxLength={60}
            />
          </label>
          <p>Changing the name also changes the public brand URL.</p>
          <label>
            Brand description
            <textarea
              rows={5}
              name="description"
              defaultValue={brand.description}
              maxLength={600}
              required
            />
          </label>
        </SellerForm>
      </div>
    </>
  );
}
