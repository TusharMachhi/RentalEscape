"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import authService from "@/features/auth/services/auth.service";
export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ userName: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const change = (e) =>
    setForm((v) => ({ ...v, [e.target.name]: e.target.value }));
  return (
    <main className="mx-auto grid min-h-[75vh] max-w-md place-items-center px-5 py-12">
      <form
        className="w-full space-y-4 rounded-2xl border bg-white p-7 shadow-sm"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          try {
            await authService.register(form);
            router.replace("/login?registered=1");
          } catch (err) {
            setError(
              err.response?.data?.message || "Could not create your account.",
            );
          } finally {
            setBusy(false);
          }
        }}
      >
        <p className="text-xs font-semibold uppercase tracking-[.2em] text-rose-500">
          EscapeRental
        </p>
        <h1 className="text-2xl font-semibold">Create an account</h1>
        <p className="text-sm text-gray-600">
          Join EscapeRental to book your next stay.
        </p>
        {error && (
          <p
            className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            role="alert"
          >
            {error}
          </p>
        )}
        <label className="block space-y-1 text-sm">
          Name
          <input
            className="w-full rounded-lg border px-3 py-2"
            name="userName"
            required
            minLength={2}
            maxLength={50}
            value={form.userName}
            onChange={change}
          />
        </label>
        <label className="block space-y-1 text-sm">
          Email
          <input
            className="w-full rounded-lg border px-3 py-2"
            name="email"
            type="email"
            required
            value={form.email}
            onChange={change}
          />
        </label>
        <label className="block space-y-1 text-sm">
          Password
          <input
            className="w-full rounded-lg border px-3 py-2"
            name="password"
            type="password"
            required
            minLength={8}
            maxLength={72}
            autoComplete="new-password"
            value={form.password}
            onChange={change}
          />
        </label>
        <button
          className="w-full rounded-lg bg-rose-500 px-4 py-2.5 font-semibold text-white disabled:opacity-60"
          disabled={busy}
        >
          {busy ? "Creating…" : "Create account"}
        </button>
        <p className="text-center text-sm text-gray-600">
          Already registered?{" "}
          <Link className="underline" href="/login">
            Sign in
          </Link>
        </p>
      </form>
    </main>
  );
}
