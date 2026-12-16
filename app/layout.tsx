import { site } from "./site";
import { configured, customerSession } from "./auth-server";
import { getMarketplace } from "./marketplace";
import { Storefront } from "./storefront";
import "./style.css";
export const metadata = {
  metadataBase: site,
  title: "VELORA — Selected Goods",
  description: "Discover fashion, objects and fragrance at Velora.",
};
export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [session, marketplace] = await Promise.all([
    customerSession(),
    getMarketplace(),
  ]);
  return (
    <html lang="en">
      <body>
        <Storefront
          key={session?.id || "guest"}
          session={session}
          connected={configured}
          marketplace={marketplace}
        >
          {children}
        </Storefront>
      </body>
    </html>
  );
}
