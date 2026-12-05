"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import authService from "@/features/auth/services/auth.service";
import { useQueryClient } from "@tanstack/react-query";
import { clearAuthenticatedCache } from "@/features/auth/utils/clearAuthenticatedCache";
export default function ChangePasswordPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <main className="mx-auto grid min-h-[75vh] max-w-md place-items-center px-5 py-12">
      <form
        className="w-full space-y-4 rounded-2xl border bg-white p-7 shadow-sm"
        onSubmit={async (e) => {
          e.preventDefault();
          setError("");
          if (next !== confirm) {
            setError("New passwords do not match.");
            return;
          }
          setBusy(true);
          try {
            await authService.changePassword({
              currentPassword: current,
              newPassword: next,
            });
            await authService.logout().catch(() => {});
            clearAuthenticatedCache(queryClient);
            router.replace("/login");
          } catch (err) {
            setError(
              err.response?.data?.message || "Could not change password.",
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        <p className="text-xs font-semibold uppercase tracking-[.2em] text-rose-500">
          ACCOUNT SECURITY
        </p>
        <h1 className="text-2xl font-semibold">Change password</h1>
        {[
          ["Current password", current, setCurrent, "current-password"],
          ["New password", next, setNext, "new-password"],
          ["Confirm new password", confirm, setConfirm, "new-password"],
        ].map(([label, value, set, auto]) => (
          <label key={label} className="block space-y-1 text-sm">
            {label}
            <input
              className="w-full rounded-lg border px-3 py-2"
              type={show ? "text" : "password"}
              required
              minLength={8}
              maxLength={72}
              autoComplete={auto}
              value={value}
              onChange={(e) => set(e.target.value)}
            />
          </label>
        ))}
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={show}
            onChange={(e) => setShow(e.target.checked)}
          />
          Show passwords
        </label>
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
          {busy ? "Updating…" : "Update password"}
        </button>
        <p className="text-center text-sm">
          <Link className="underline" href="/profile">
            Back to profile
          </Link>
        </p>
      </form>
    </main>
  );
}
