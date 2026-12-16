"use client";
import { useContext } from "react";
import { Context } from "../customer-store";

import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { LayoutDashboard, Package, ShoppingBag, Store } from "lucide-react";
import { updateSeller } from "./actions";
const links = [
  ["Overview", "/seller", LayoutDashboard],
  ["Products", "/seller/products", Package],
  ["Orders", "/seller/orders", ShoppingBag],
  ["Brand", "/seller/settings", Store],
] as const;
export function Navigation() {
  const path = usePathname();
  return (
    <nav aria-label="Seller">
      {links.map(([title, url, Icon]) => (
        <Link
          key={url}
          aria-current={
            path === url || (path.startsWith(url + "/") && url != "/seller")
              ? "page"
              : undefined
          }
          href={url}
        >
          <Icon />
          {title}
        </Link>
      ))}
    </nav>
  );
}
export function SellerForm({
  action,
  children,
  submit,
  id,
  version,
}: {
  action: string;
  children?: React.ReactNode;
  submit: string;
  id?: number;
  version?: number;
}) {
  const [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [done, setDone] = useState(false);
  const router = useRouter();
  const { connected, editShop } = useContext(Context);
  return (
    <form
      method="post"
      onChange={() => setDone(false)}
      onSubmit={async (e) => {
        e.preventDefault();
        if (
          action === "delete" &&
          !confirm(
            "Remove this product from the catalog? Previous orders will be preserved.",
          )
        )
          return;
        const form = new FormData(e.currentTarget);
        form.set("action", action);
        if (id !== undefined) form.set("id", String(id));
        if (version !== undefined) form.set("version", String(version));
        setBusy(true);
        setError("");
        setDone(false);
        try {
          const problem = connected ? await updateSeller(form) : editShop(form);
          if (problem) setError(problem);
          else if (action === "save") router.push("/seller/products");
          else if (action === "settings") setDone(true);
        } catch {
          setError("Unable to save. Refresh and try again.");
        } finally {
          setBusy(false);
        }
      }}
    >
      {children}
      <button
        className={
          ["publish", "unpublish", "delete"].includes(action)
            ? "plain-action"
            : "btn"
        }
        disabled={busy}
      >
        {busy ? "Saving…" : submit}
      </button>
      {error && <p role="alert">{error}</p>}
      {done && <p role="status">Brand updated.</p>}
    </form>
  );
}

export function BrandTitle() {
  const { shop } = useContext(Context);
  return <h2>{shop.brand.name}</h2>;
}
