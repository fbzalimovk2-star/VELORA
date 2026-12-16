"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { authenticate } from "../customer-actions";
export default function SignIn({
  confirmationFailed,
}: {
  confirmationFailed: boolean;
}) {
  const [register, set] = useState(false);
  const [message, notify] = useState(
    confirmationFailed
      ? "We couldn’t verify that link. Open the latest email in the browser you used to register, or try signing in if already confirmed."
      : "",
  );
  const [busy, pending] = useState(false);
  return (
    <section className="wrap auth">
      <small>Velora account</small>
      <h1 className="page-title">{register ? "Create account" : "Sign in"}</h1>
      <p>Save your wishlist and revisit your demo orders.</p>
      <form
        method="post"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = new FormData(e.currentTarget);
          pending(true);
          notify("");
          try {
            const result = await authenticate(form);
            if (!result) {
              window.location.replace(
                new URLSearchParams(window.location.search).get("seller") ===
                  "1"
                  ? "/seller"
                  : "/account",
              );
              return;
            }
            notify(result);
          } catch {
            notify("Unable to connect. Please try again.");
          }
          pending(false);
        }}
      >
        <input
          type="hidden"
          name="mode"
          value={register ? "register" : "login"}
        />
        <label>
          Email address
          <input type="email" name="email" autoComplete="email" required />
        </label>
        <label>
          Password
          <input
            type="password"
            name="password"
            autoComplete={register ? "new-password" : "current-password"}
            minLength={register ? 12 : 1}
            required
          />
        </label>
        {register && (
          <p>
            Use at least 12 characters. Open the confirmation email in this
            browser to finish signing up.
          </p>
        )}
        {message && <p role="status">{message}</p>}
        <button className="btn" disabled={busy}>
          {register ? "Create account" : "Sign in"} <ArrowRight />
        </button>
      </form>
      <button
        className="text-link"
        disabled={busy}
        onClick={() => {
          set(!register);
          notify("");
        }}
      >
        {register ? "Already registered? Sign in" : "Create an account"}
      </button>
      <Link href="/catalog">
        Continue as guest <ArrowRight />
      </Link>
    </section>
  );
}
