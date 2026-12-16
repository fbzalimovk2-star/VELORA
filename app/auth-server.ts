import { demoMode } from "./mode";
import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import { toOrder, type CustomerSession } from "./customer-data";

const { SUPABASE_URL: url, SUPABASE_PUBLISHABLE_KEY: key } = process.env;
export const configured = !demoMode;
if (configured && (!url || !key?.startsWith("sb_publishable_")))
  throw Error("Set a Supabase project URL and publishable key together.");
export async function supabase() {
  if (!configured) throw Error("Database disabled in demo mode");
  const jar = await cookies();
  return createServerClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_PUBLISHABLE_KEY!,
    {
      cookieOptions: {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
      },
      cookies: {
        getAll: () => jar.getAll(),
        setAll(values) {
          // Server components are read-only. The proxy handles session refresh there.
          try {
            for (const { name, value, options } of values)
              jar.set(name, value, options);
          } catch {}
        },
      },
    },
  );
}
export const currentUser = cache(async () => {
  if (!configured) return null;
  if (
    !(await cookies()).getAll().some((cookie) => cookie.name.startsWith("sb-"))
  )
    return null;
  const client = await supabase();
  const {
    data: { user },
  } = await client.auth.getUser();
  return user;
});
export const customerSession = cache(
  async (): Promise<CustomerSession | null> => {
    const user = await currentUser();
    if (!user) return null;
    const client = await supabase();
    const [profile, wishlist, orders, seller] = await Promise.all([
      client
        .from("profiles")
        .select("id,display_name,address")
        .eq("user_id", user.id)
        .single(),
      client.from("wishlists").select("product_id"),
      client
        .from("orders")
        .select(
          "reference,status,placed_at,total,recipient,destination,delivery_service,order_items(product_id,variant_position,quantity,unit_price,product_name,variant_label,image)",
        )
        .order("placed_at", { ascending: false }),
      client.from("sellers").select("brand_id").maybeSingle(),
    ]);
    if (!profile.data || !wishlist.data || !orders.data)
      throw new Error("Unable to load account");
    return {
      id: user.id,
      seller: !!seller.data,
      profile: {
        name: profile.data.display_name,
        address: profile.data.address,
        email: user.email || "",
      },
      saved: wishlist.data.map((w) => w.product_id),
      orders: orders.data.map(toOrder),
    };
  },
);
