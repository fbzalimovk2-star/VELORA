"use client";
import Link from "next/link";
export default function PageError({ reset }: { reset: () => void }) {
  return (
    <section className="wrap outcome">
      <h1 className="page-title">We couldn’t load this page</h1>
      <p role="alert">Please check your connection and try again.</p>
      <button className="btn mt-6" onClick={reset}>
        Try again
      </button>
      <Link className="text-link" href="/">
        Return home
      </Link>
    </section>
  );
}
