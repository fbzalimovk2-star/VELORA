import Loading from "../loading";
import { publicPage } from "../site";
export const metadata = publicPage(
  "Shop all",
  "Browse VELORA’s full collection by brand, category and price.",
  "/catalog",
);
import { Suspense } from "react";
import { Catalog } from "../storefront";
export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <Catalog />
    </Suspense>
  );
}
