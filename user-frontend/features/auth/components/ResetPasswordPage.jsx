"use client";
import Link from "next/link";
import { useState } from "react";
import authService from "@/features/auth/services/auth.service";
export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <main className="mx-auto grid min-h-[75vh] max-w-md place-items-center px-5 py-12">
      <form
        className="w-full space-y-4 rounded-2xl border bg-white p-7 shadow-sm"
        onSubmit={async (e) => {
          e.preventDefault();
          setError("");
          if (password !== confirm) {
            setError("Passwords do not match.");
            return;
          }
          const params = new URLSearchParams(window.location.search);
          setBusy(true);
          try {
            await authService.resetPassword({
              email: params.get("email"),
              token: params.get("token"),
              newPassword: password,
            });
            setMessage("Password changed. Sign in using your new password.");
          } catch (err) {
            setError(
              err.response?.data?.message ||
                "This reset link is invalid or expired.",
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        <p className="text-xs font-semibold uppercase tracking-[.2em] text-rose-500">
          ACCOUNT SECURITY
        </p>
        <h1 className="text-2xl font-semibold">Set a new password</h1>
        <label className="block space-y-1 text-sm">
          New password
          <input
            className="w-full rounded-lg border px-3 py-2"
            type={show ? "text" : "password"}
            required
            minLength={8}
            maxLength={72}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <label className="block space-y-1 text-sm">
          Confirm password
          <input
            className="w-full rounded-lg border px-3 py-2"
            type={show ? "text" : "password"}
            required
            minLength={8}
            maxLength={72}
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
          />
        </label>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={show}
            onChange={(e) => setShow(e.target.checked)}
          />
          Show passwords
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
          {busy ? "Updating…" : "Reset password"}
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
