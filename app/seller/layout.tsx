import { configured } from "../auth-server";
import { privatePage } from "../site";
export const metadata = privatePage("Seller dashboard");
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireSeller } from "./data";
import { Navigation, BrandTitle } from "./controls";
import "./seller.css";
export default async function SellerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const brand = configured ? (await requireSeller()).brand : null;
  return (
    <div className="seller">
      <aside className="seller-side">
        <Link className="seller-logo" href="/">
          VELORA
        </Link>
        <small>Seller workspace</small>
        {brand ? <h2>{brand.name}</h2> : <BrandTitle />}
        <Navigation />
        <div className="seller-links">
          <Link href="/account">My account</Link>
          <Link href="/">
            <ArrowLeft /> Storefront
          </Link>
        </div>
      </aside>
      <div className="seller-body" id="seller-content" tabIndex={-1}>
        {children}
      </div>
    </div>
  );
}
