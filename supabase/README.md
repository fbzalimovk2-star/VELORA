# VELORA development database

Use a dedicated development project with fictional data. The Vercel portfolio runs independently of Supabase. Do not apply these seed migrations to a production database.

## Configure a checkout

1. Create `.env.local` in the repository root if no local configuration exists.
2. Set `VELORA_MODE=supabase` locally. In the development project's Connect dialog, copy the project URL to `SUPABASE_URL` and the publishable key (prefix `sb_publishable_`) to `SUPABASE_PUBLISHABLE_KEY`. Keep the Data API enabled for the public schema. No database password or elevated key is needed by the app.
3. Run `npm ci` on a fresh checkout. Start Next.js with `npm run dev -- -H 127.0.0.1 -p 3211`. Restart after environment changes.
4. Open `/catalog`, `/products/mara-leather-bag` and `/brands/aveline`. The seed contains 9 products, 21 variants, 5 brands and 5 categories. Catalog requests read current inventory from the Data API. Refresh the page to reload the shared layout.

For offline demo mode use `VELORA_MODE=demo` and leave both values empty, restart and rebuild any static output. Partial configuration or failed API reads produce an error so a broken connection is visible.

## Provision another isolated development project

Create an empty Supabase project. In its SQL editor run all scripts in `supabase/migrations` once in filename order. Alternatively, apply them through the Supabase migration workflow. The second migration includes fictional sample orders for an unlinked profile. Do not run it again on an existing seed.

Run `supabase/verify.sql` in the development project's SQL editor to check the seed and access rules. The test uses a transaction and rolls back.

## Data boundaries

Next.js reads published products, variant labels, brand descriptions and categories through the REST Data API. Next.js passes public catalog data and the current user's RLS-filtered data to the storefront. Keep product IDs and zero-based variant positions stable because saved bags use those keys. Prices use whole USD and images reference existing WebP files in `public`.

## Accounts and checkout

Enable Email authentication in Supabase Auth. Set the Site URL to the trusted application origin (for this development server, http://127.0.0.1:3211). Enable Confirm Email. Set `SITE_URL` on the server and allow its exact `/auth/confirm` URL in Supabase Auth. Keep the default confirmation link template and follow the email link in the same browser. See the [deployment guide](../README.md) for the password and sender settings. Use HTTPS for deployment. Enable leaked-password protection when available on your plan and configure signup and guest checkout abuse controls before public deployment.

Next.js uses HTTP-only session cookies, the publishable key and user tokens. The proxy refreshes sessions. Account routes verify identity on the server. A database trigger creates a fictional profile on signup. Guest wishlists stay local. Signing in merges the current guest bag into the user's browser-local bag. Signed-in wishlists and orders use Supabase. The account page displays the signed-in email and a fictional default recipient.

The demo checkout function accepts only IDs, quantities (1–99) and fixed delivery option indexes. It derives the owner from the session and calculates the total from published products. Keep the private schema out of exposed API schemas. Guests may create demo orders without an owner. The returned guest receipt stays in browser storage and no guest can query order history. No payment or shipping services are connected.

In demo mode, all customer interactions use the local demo repository. No Supabase account is needed in that mode.

## Seller access

Seller access is scoped to a single brand per authenticated user. There is no public role picker. In the dedicated development project, create a test account, then run the following as an administrator in the SQL editor. Replace the UUID placeholder with the account ID from Authentication → Users and choose the intended fictional brand.

```sql
insert into public.sellers (user_id, brand_id)
select '<test-user-uuid>'::uuid, id from public.brands where name = 'Aveline';
```

Refresh the account page to see the seller link, or visit `/seller`. Remove the membership to revoke access. The portfolio demo uses a browser-local Aveline workspace without a Supabase session or database permissions.

Products use the existing nine image pairs. Product and brand names form their public URLs. Deleting a listing with order history archives it. Retired variant positions are never reassigned by the editor. Checkout reserves stock and creates separate fulfillment records for each brand in one database transaction. The customer sees the slowest shipment's progress. Sales include all demo orders, with no actual payments or shipping.

Run `supabase/verify_seller.sql` in the SQL editor on the original seeded development catalog. It uses temporary identities in a rolled-back transaction to test role isolation, cross-brand shipments, inventory and delivery updates.
