"use client";
import { seed, initialShop, changeShop, reserve, catalogFor } from "./demo";
import { demoKey } from "./customer-data";

import { createContext, useEffect, useState, useRef } from "react";
import {
  initial,
  readBag,
  bagItems,
  customerRepository,
  createOrder,
  profile,
  type CustomerData,
  type DeliveryDetails,
  type Order,
  type CustomerSession,
} from "./customer-data";
import { submitOrder, updateWishlist } from "./customer-actions";
import type { Marketplace } from "./products";

export function useStore(
  source: Marketplace,
  connected: boolean,
  session: CustomerSession | null,
) {
  const [data, set] = useState<CustomerData>(() =>
    session
      ? {
          bag: {},
          orders: session.orders,
          saved: session.saved,
          lastOrder: session.orders[0]?.id,
        }
      : initial,
  );
  const shop = data.shop ?? seed;
  const marketplace = connected ? source : catalogFor(shop);
  const storageKey = connected ? "velora" : demoKey;
  useEffect(() => {
    if (connected) return;
    function sync(event: StorageEvent) {
      if (event.key !== demoKey) return;
      if (!event.newValue) {
        location.reload();
        return;
      }
      const next = customerRepository.load(demoKey);
      if (next.shop) set(next);
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, [connected]);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState(false);
  const [message, notify] = useState("");
  const placing = useRef(false);
  const pending = useRef(new Set<number>());
  const bagKey = "velora-bag-" + session?.id;
  useEffect(() => {
    const guest = customerRepository.load(storageKey);
    if (!connected && !guest.shop) {
      guest.shop = initialShop(guest.orders);
      if (!customerRepository.save(guest, storageKey))
        queueMicrotask(() => setStorageError(true));
    }
    if (!session) {
      queueMicrotask(() => {
        set(guest);
        setReady(true);
      });
      return;
    }
    let bag = guest.bag;
    try {
      const saved = readBag(JSON.parse(localStorage.getItem(bagKey) || "{}"));
      for (const [key, count] of Object.entries(guest.bag))
        saved[key] = Math.min(99, (saved[key] || 0) + count);
      bag = saved;
      localStorage.setItem(bagKey, JSON.stringify(bag));
      if (Object.keys(guest.bag).length)
        customerRepository.save({ ...guest, bag: {} });
    } catch {
      queueMicrotask(() => setStorageError(true));
    }
    queueMicrotask(() => {
      set((prev) => ({ ...prev, bag }));
      setReady(true);
    });
  }, [session, bagKey, storageKey, connected]);
  function save(next: CustomerData) {
    set(next);
    if (!session) setStorageError(!customerRepository.save(next, storageKey));
    else
      try {
        localStorage.setItem(bagKey, JSON.stringify(next.bag));
      } catch {
        setStorageError(true);
      }
  }
  function change(id: string | number, n: number) {
    save({ ...data, bag: { ...data.bag, [id]: Math.max(0, Math.min(99, n)) } });
  }
  async function toggle(id: number) {
    const adding = !data.saved.includes(id);
    if (!session) {
      save({
        ...data,
        saved: adding
          ? [...data.saved, id]
          : data.saved.filter((i) => i !== id),
      });
      return;
    }
    if (pending.current.has(id)) return;
    pending.current.add(id);
    notify("");
    try {
      if (!(await updateWishlist(session.id, id, adding))) throw Error();
      set((prev) => ({
        ...prev,
        saved: adding
          ? [...prev.saved, id]
          : prev.saved.filter((i) => i !== id),
      }));
    } catch {
      notify("Unable to update your wishlist. Refresh and try again.");
    } finally {
      pending.current.delete(id);
    }
  }
  const visible = bagItems(data.bag, marketplace.products);
  const bag = Object.fromEntries(visible.map((p) => [p.key, data.bag[p.key]]));
  const unavailable =
    Object.values(data.bag).filter((q) => q > 0).length > visible.length;
  async function placeOrder(delivery: DeliveryDetails) {
    if (placing.current || !visible.length) return false;
    placing.current = true;
    notify("");
    try {
      const order = connected
        ? await submitOrder(session?.id ?? null, bag, delivery)
        : createOrder(
            "VL-" + crypto.randomUUID().slice(0, 8).toUpperCase(),
            bag,
            delivery,
            Date.now(),
            marketplace.products,
          );
      if (!order) throw Error();
      save({
        ...data,
        bag: {},
        shop: connected ? undefined : reserve(shop, order),
        orders: [order, ...data.orders],
        lastOrder: order.id,
      });
      return true;
    } catch {
      notify(
        "Could not place the demo order. Refresh to check stock and quantities. Your bag is saved.",
      );
      return false;
    } finally {
      placing.current = false;
    }
  }
  function reorder(order: Order) {
    const bag = { ...data.bag };
    for (const line of order.lines)
      bag[line.key] = Math.min(99, (bag[line.key] || 0) + line.quantity);
    save({ ...data, bag });
  }
  return {
    editShop: (form: FormData) =>
      connected ? "Demo disabled" : changeShop(data, shop, form, save),
    ...marketplace,
    ...data,
    shop,
    bag,
    unavailable,
    saved: data.saved.filter((id) =>
      marketplace.products.some((p) => p.id === id),
    ),
    profile: session?.profile ?? profile,
    connected,
    seller: !connected || !!session?.seller,
    signedIn: !!session,
    ready,
    storageError,
    message,
    change,
    toggle,
    placeOrder,
    reorder,
  };
}
export const Context = createContext<ReturnType<typeof useStore>>(null!);
