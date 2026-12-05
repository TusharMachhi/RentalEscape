"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import authService from "@/features/auth/services/auth.service.js";
import { currentUserQueryKey } from "@/features/auth/hooks/useCurrentUser.js";

export default function LoginPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const user = await authService.login({
        email,
        password,
      });
      if (user?.role === "host" && !(user?.roles || []).includes("user")) {
        await authService.logout().catch(() => {});
        setError("Host accounts must sign in through the Host workspace.");
      } else if (user?.role === "admin") {
        await authService.logout().catch(() => {});
        setError(
          "Administrator accounts must sign in through the Admin console.",
        );
      } else {
        queryClient.setQueryData(currentUserQueryKey, user);
        const next = new URLSearchParams(window.location.search).get("next");
        router.replace(
          next?.startsWith("/") && !next.startsWith("//") ? next : "/",
        );
      }
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Could not sign in. Check your credentials and try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto grid min-h-[70vh] max-w-md place-items-center px-5 py-12">
      <form
        className="w-full space-y-4 rounded-2xl border bg-white p-7 shadow-sm"
        onSubmit={submit}
      >
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-rose-500">
          EscapeRental
        </p>
        <h1 className="text-2xl font-semibold">Sign in</h1>
        <p className="text-sm text-gray-600">
          Sign in to manage your account or host dashboard.
        </p>
        {error && (
          <p
            className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
            role="alert"
          >
            {error}
          </p>
        )}
        <label
          className="block space-y-1 text-sm font-medium"
          htmlFor="login-email"
        >
          <span>Email</span>
          <input
            id="login-email"
            className="w-full rounded-lg border px-3 py-2"
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <label
          className="block space-y-1 text-sm font-medium"
          htmlFor="login-password"
        >
          <span>Password</span>
          <input
            id="login-password"
            className="w-full rounded-lg border px-3 py-2"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </label>
        <button
          className="w-full rounded-lg bg-rose-500 px-4 py-2.5 font-semibold text-white disabled:opacity-60"
          type="submit"
          disabled={loading}
        >
          {loading ? "Signing in…" : "Sign in"}
        </button>
        <p className="flex justify-between text-sm text-gray-600">
          <Link className="underline" href="/forgot-password">
            Forgot password?
          </Link>
          <Link className="underline" href="/register">
            Create account
          </Link>
        </p>
        <p className="text-center text-sm text-gray-600">
          <Link className="underline" href="/">
            Return to EscapeRental
          </Link>
        </p>
      </form>
    </main>
  );
}
