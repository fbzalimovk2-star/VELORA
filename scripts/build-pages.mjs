import {
  readdirSync,
  cpSync,
  writeFileSync,
  appendFileSync,
  rmSync,
  mkdirSync,
  existsSync,
} from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve, dirname } from "node:path";

// Build a separate route tree. Never copy environment files, proxy or auth endpoints.
const root = resolve(".pages-build");
if (existsSync(root) && !existsSync(root + "/.generated"))
  throw Error("Unexpected build directory");
rmSync(root, { recursive: true, force: true });
mkdirSync(root);
writeFileSync(root + "/.generated", "");
for (const file of [
  "app",
  "public",
  "next.config.ts",
  "postcss.config.mjs",
  "tsconfig.json",
  "package.json",
]) {
  cpSync(file, root + "/" + file, {
    recursive: true,
    filter: (path) =>
      !/(^|[\\/])(auth|sign-in|customer-actions.ts|actions.ts|auth-server.ts)$/.test(
        path,
      ),
  });
}
function entry(path, body) {
  const dest = root + "/app/" + path;
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, body);
}
entry(
  "auth-server.ts",
  `export const configured=false
export async function currentUser(){return null}
export async function customerSession(){return null}
export async function supabase():Promise<never>{throw Error("Offline demo")}`,
);
entry(
  "seller/data.ts",
  `export async function requireSeller():Promise<{brand:{name:string;description:string}}>{throw Error("Offline demo")}
export async function listings():Promise<never>{throw Error('Offline demo')};export const shipments=listings`,
);
const offline =
  'async function disabled(...args:unknown[]):Promise<never>{throw Error("Offline demo")}';
entry(
  "customer-actions.ts",
  offline +
    ";export const signOut=disabled,submitOrder=disabled,updateWishlist=disabled",
);
entry("seller/actions.ts", offline + ";export const updateSeller=disabled");
entry("sign-in/page.tsx", 'export {default} from "../account/page"');
for (const kind of ["products", "brands"]) {
  appendFileSync(
    root + "/app/" + kind + "/[slug]/page.tsx",
    `
 import {products,brands} from "../../products"
 export function generateStaticParams(){
 return [...${kind === "brands" ? "brands" : "products.map(p=>p.name)"}.map(name=>({slug:slug(name)})),{slug:'local'}]
 }`,
  );
}
function queryPage(path, imports, view, params = "") {
  entry(
    path,
    'import {Suspense} from "react";import View from "./query";' +
      params +
      ";export default function Page(){return <Suspense><View/></Suspense>}",
  );
  entry(
    dirname(path) + "/query.tsx",
    '"use client";import {useSearchParams,useParams} from "next/navigation";' +
      imports +
      ';export default function View(){const id=useSearchParams().get("id")||"";const params=useParams();return ' +
      view +
      "}",
  );
}
cpSync(
  root + "/app/account/orders/[id]/page.tsx",
  root + "/app/account/orders/[id]/details.tsx",
);
queryPage(
  "account/orders/[id]/page.tsx",
  'import Details from "./details"',
  "<Details orderId={id}/>",
  'export function generateStaticParams(){return [{id:"view"}]}',
);
queryPage(
  "seller/products/[id]/page.tsx",
  'import {DemoEditor} from "../editor"',
  '<DemoEditor id={params.id==="new"?"new":id}/>',
  'export function generateStaticParams(){return [{id:"new"},{id:"edit"}]}',
);

appendFileSync(
  root + "/app/robots.ts",
  '\nexport const dynamic="force-static"',
);
entry(
  "sitemap.ts",
  `import {products,brands,detail,brandLink} from "./products"
import {absolute} from "./site"
export const dynamic="force-static"
export default function sitemap(){return ["/","/catalog",...products.map(detail),...brands.map(brandLink)].map(path=>({url:absolute(path)}))}`,
);
execFileSync(
  process.execPath,
  [resolve("node_modules/next/dist/bin/next"), "build", "--webpack"],
  {
    cwd: root,
    stdio: "inherit",
    env: {
      ...process.env,
      VELORA_MODE: "demo",
      SUPABASE_URL: "",
      SUPABASE_PUBLISHABLE_KEY: "",
      SITE_URL: "https://fbzalimovk2-star.github.io",
      NEXT_PUBLIC_PAGES_PATH: "/VELORA",
    },
  },
);
writeFileSync(root + "/out/.nojekyll", "");

// Windows exports nested segment files while the browser requests dot-separated names.
const out = root + "/out";
for (const file of readdirSync(out, { recursive: true })) {
  const flat = file.replace(/__next\..*\.txt$/, (s) =>
    s.replaceAll("\\", ".").replaceAll("/", "."),
  );
  if (flat !== file) cpSync(out + "/" + file, out + "/" + flat);
}
