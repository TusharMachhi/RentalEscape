"use client";
import Link from "next/link";
import { useState } from "react";
import authService from "@/features/auth/services/auth.service";
export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <main className="mx-auto grid min-h-[75vh] max-w-md place-items-center px-5 py-12">
      <form
        className="w-full space-y-4 rounded-2xl border bg-white p-7 shadow-sm"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          try {
            const r = await authService.requestPasswordReset(email);
            setMessage(
              r.data?.message ||
                "If an account matches, a reset link will be sent shortly.",
            );
          } catch (err) {
            setError(
              err.response?.data?.message || "Could not request a reset link.",
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        <p className="text-xs font-semibold uppercase tracking-[.2em] text-rose-500">
          ACCOUNT RECOVERY
        </p>
        <h1 className="text-2xl font-semibold">Forgot password?</h1>
        <p className="text-sm text-gray-600">
          Enter your account email to request a secure reset link.
        </p>
        <label className="block space-y-1 text-sm">
          Email
          <input
            type="email"
            required
            autoComplete="email"
            className="w-full rounded-lg border px-3 py-2"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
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
          disabled={busy}
          className="w-full rounded-lg bg-rose-500 px-4 py-2.5 font-semibold text-white"
        >
          {busy ? "Sending…" : "Send reset link"}
        </button>
        <p className="text-center text-sm">
          <Link className="underline" href="/login">
            Back to sign in
          </Link>
        </p>
      </form>
    </main>
  );
}
