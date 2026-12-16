"use server";
import { absolute } from "./site";
import { supabase, configured } from "./auth-server";
import {
  destinations,
  recipients,
  services,
  toOrder,
  type Bag,
  type DeliveryDetails,
} from "./customer-data";

export async function authenticate(form: FormData) {
  if (!configured) return "Accounts are in local demo mode.";
  const client = await supabase();
  const credentials = {
    email: String(form.get("email")).trim(),
    password: String(form.get("password")),
  };
  if (form.get("mode") === "register") {
    if (credentials.password.length < 12)
      return "Choose a password with at least 12 characters.";
    const { data, error } = await client.auth.signUp({
      ...credentials,
      options: { emailRedirectTo: absolute("/auth/confirm") },
    });
    if (error)
      return "Could not create an account. Check your details or try again later.";
    if (!data.session)
      return "Check your inbox to confirm your email, then sign in.";
  } else {
    const { error } = await client.auth.signInWithPassword(credentials);
    if (error)
      return "Sign-in failed. Check your email and password or confirm your email first.";
  }
  return "";
}
export async function signOut() {
  if (!configured) return false;
  const client = await supabase();
  const { error } = await client.auth.signOut({ scope: "local" });
  return !error;
}
export async function updateWishlist(
  expected: string,
  product: number,
  save: boolean,
) {
  if (!configured) return false;
  const client = await supabase();
  const {
    data: { user },
  } = await client.auth.getUser();
  if (!user || user.id !== expected) return false;
  const { data } = await client
    .from("profiles")
    .select("id")
    .eq("user_id", user.id)
    .single();
  if (!data) return false;
  const row = { profile_id: data.id, product_id: product };
  const table = client.from("wishlists");
  const { error } = save
    ? await table.insert(row)
    : await table.delete().match(row);
  return !error || (save && error.code === "23505");
}
export async function submitOrder(
  expected: string | null,
  bag: Bag,
  delivery: DeliveryDetails,
) {
  if (!configured) return null;
  const client = await supabase();
  const {
    data: { user },
  } = await client.auth.getUser();
  if ((user?.id ?? null) !== expected) return null;
  const lines = Object.entries(bag)
    .filter(([, qty]) => qty !== 0)
    .map(([key, quantity]) => {
      const [product_id, variant_position = 0] = key.split(":").map(Number);
      return { product_id, variant_position, quantity };
    });
  const { data, error } = await client.rpc("place_demo_order", {
    lines,
    recipient_choice: recipients.indexOf(delivery.recipient),
    address_choice: destinations.indexOf(delivery.destination),
    service_choice: services.indexOf(delivery.service),
  });
  if (error || !data) return null;
  return toOrder(data);
}
