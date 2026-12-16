# VELORA

A multi-brand marketplace portfolio built with Next.js App Router, TypeScript, Tailwind CSS, Motion and Lucide. Explore both sides of a fictional transaction in one browser. No registration, payment, delivery information or cloud account is required for the portfolio.

![VELORA storefront with the Autumn Edit collection](docs/screenshots/storefront.jpg)

## Try the demo

1. Open **Customer** to see Alex Taylor’s sample orders. Reorder the Mara Leather Bag and Forma Hoops, or search the catalog and choose a variant.
2. Select one of the fictional delivery options and place a demo order. Prices are in whole USD. No money changes hands and nothing ships.
3. Open **Seller** → **Orders**. The Aveline workspace shows its part of the order. Advance its status and revisit the customer order timeline.
4. Edit a product, change stock or publish a new listing. Check the storefront, then choose **Reset demo** to restore the original products, profile, orders, bag and wishlist. Reset affects only the demo on this browser and origin.

| Customer account | Seller dashboard |
| --- | --- |
| ![Sample profile and order history](docs/screenshots/customer.jpg) | ![Aveline sales, shipments and inventory](docs/screenshots/seller.jpg) |

### Features

- Editorial collections and brand pages, live search, URL-based filters and sorting, Quick View, image zoom and variants.
- Persistent wishlist and bag, simulated checkout, receipts, order history and reorder.
- Sales metrics, stock warnings, product and variant editing, publishing, fulfillment and brand settings.
- Responsive navigation, keyboard controls, reduced motion and public catalog metadata.

## Local setup

Use a current Node.js LTS release and npm. From the project root run

```sh
npm ci
npm run dev -- -H 127.0.0.1 -p 3211
```

Open [the storefront](http://127.0.0.1:3211), [customer account](http://127.0.0.1:3211/account) or [seller dashboard](http://127.0.0.1:3211/seller). A fresh checkout needs no environment file. On a machine with existing Supabase credentials, set `VELORA_MODE=demo` in `.env.local` before starting development to force isolation.

## Architecture

| Layer | Responsibility |
| --- | --- |
| `app/mode.ts`, `app/auth-server.ts`, `proxy.ts` | Resolve the mode on the server. Demo skips session refresh, authentication and database access. Vercel deployments always run the portfolio. |
| `app/layout.tsx`, `app/marketplace.ts` | Load the seed or development catalog and session. The storefront and seller views share a React context. |
| `app/customer-store.tsx`, `app/customer-data.ts` | Coordinate bag, wishlist, checkout and order history. The demo stores a browser-local snapshot under `velora-portfolio-v1`, separate from connected shopping data. |
| `app/demo.ts`, `app/seller/model.ts` | Map fictional Aveline listings to the storefront, reserve stock, update shipments and calculate seller metrics. |
| `app/seller/`, `app/customer-actions.ts` | Reuse the same forms and views across modes. Connected operations verify identity and seller membership on the server. |
| `public/`, `app/site.ts` | Serve bundled WebP photography through Next Image and generate canonical URLs and social metadata. |

The demo is local to a browser profile and origin. Tabs share storage. Private browsing or blocked storage can limit persistence. Only Aveline has an editable seller workspace. Other brands have sample inventory. A local listing URL cannot share its edits with another visitor. Search engines and social previews see the seed catalog. The newsletter validates locally and saves nothing.

## Optional Supabase development

Use an isolated development project. Create `.env.local` without overwriting existing credentials. Set `VELORA_MODE=supabase`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY` and `SITE_URL`. Keep these settings on the server. Never use a service-role key. For compatibility, local development with Supabase variables and no explicit mode also selects Supabase. Production builds default to demo. Restart and rebuild when changing modes.

Follow the [database guide](supabase/README.md) to apply the four migrations in order, configure email confirmation at `/auth/confirm` and assign a test seller. The connected app uses HTTP-only cookies, user-scoped RLS and database-priced demo orders. Run [customer checks](supabase/verify.sql) and [seller checks](supabase/verify_seller.sql) against the original development seed. Both roll back. No database setup is needed on Vercel.

## Verify locally

```sh
npm run lint
npm run typecheck
npm run build
npm start -- -H 127.0.0.1 -p 3228
```

Open [the production preview](http://127.0.0.1:3228) and follow the demo steps above. Reload after checkout and after editing a listing. Check a separate browser profile for isolation. Test Tab, Escape and search arrow keys, then verify the mobile layout and reset.

## GitHub Pages

Run `npm ci` and `npm run build:pages`. The isolated build in `.pages-build/` excludes the proxy, authentication endpoints, environment files and live server actions. Serve only `.pages-build/out/` mounted at `/VELORA/`. The normal `npm run dev` and `npm run build` commands keep the server-capable app.

In repository Settings → Pages, choose **GitHub Actions**. The [Pages workflow](.github/workflows/pages.yml) builds on pushes to main and manual runs. It uploads only the static export to [the project URL](https://fbzalimovk2-star.github.io/VELORA/). No repository secrets are required.

Seeded product and brand pages have static URLs. Browser-created listings, brand edits, order details and inventory editors use prebuilt pages with query parameters. Refreshing works in the same browser profile. Other visitors cannot retrieve those edits. If the repository moves, update the origin and project path in `scripts/build-pages.mjs`.

## Vercel release checklist

1. Review the Git staging list and diff. Keep local environment files, credentials, database dumps, generated output and Vercel metadata out of the repository.
2. After publication approval, import the repository with its root as the project directory. [vercel.json](vercel.json) selects Next.js, runs `npm ci` and `npm run build`, and sets demo mode for build and runtime. Use the default Next.js output.
3. Set `SITE_URL` to the canonical HTTPS origin for production. Without an override the app uses the Vercel production hostname when available. Leave all Supabase variables unset and skip database integrations.
4. Verify a preview before promoting it. Check both roles, local persistence, reset, the absence of registration and external database traffic, and `/robots.txt` and `/sitemap.xml`. Confirm that screenshots and social previews contain only fictional data.
