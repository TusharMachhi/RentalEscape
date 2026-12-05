"use client";
import Link from "next/link";
import { useState } from "react";
import authService from "@/features/auth/services/auth.service";
export default function VerifyEmailPage() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <main className="mx-auto grid min-h-[75vh] max-w-md place-items-center px-5 py-12">
      <section className="w-full space-y-4 rounded-2xl border bg-white p-7 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[.2em] text-rose-500">
          EMAIL VERIFICATION
        </p>
        <h1 className="text-2xl font-semibold">Verify your email</h1>
        <p className="text-sm text-gray-600">
          Confirm the new email address on your EscapeRental account.
        </p>
        {message && (
          <p
            className="rounded-lg bg-green-50 p-3 text-sm text-green-800"
            role="status"
          >
            {message}
          </p>
        )}
        {error && (
          <p
            className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            role="alert"
          >
            {error}
          </p>
        )}
        <button
          disabled={busy || Boolean(message)}
          className="w-full rounded-lg bg-rose-500 px-4 py-2.5 font-semibold text-white"
          onClick={async () => {
            const params = new URLSearchParams(window.location.search);
            setBusy(true);
            try {
              const r = await authService.verifyEmail({
                email: params.get("email"),
                token: params.get("token"),
              });
              setMessage(r.data?.message || "Email verified. Sign in again.");
            } catch (err) {
              setError(
                err.response?.data?.message ||
                  "This verification link is invalid or expired.",
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          {busy ? "Verifying…" : "Verify email"}
        </button>
        <p className="text-center text-sm">
          <Link className="underline" href="/login">
            Back to sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
