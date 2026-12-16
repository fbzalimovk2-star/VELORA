import Link from "next/link";
export default function NotFound() {
  return (
    <section className="wrap outcome">
      <small>404</small>
      <h1 className="page-title">Page unavailable</h1>
      <p>This link may be out of date.</p>
      <Link href="/catalog" className="btn mt-6">
        Explore the catalog
      </Link>
    </section>
  );
}
