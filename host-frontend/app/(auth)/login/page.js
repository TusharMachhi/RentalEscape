"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useFormik } from "formik";
import { z } from "zod";
import { useHostLogin } from "@/hooks/use-auth.js";
import { AuthShell } from "@/components/layout/host-shell.js";
import { Button } from "@/components/common/ui.js";

const schema = z.object({ email: z.string().trim().email("Enter a valid email address."), password: z.string().min(1, "Enter your password.") });
export default function LoginPage() {
  const router = useRouter();
  const login = useHostLogin();
  const form = useFormik({ initialValues: { email: "", password: "" }, validate(values) { const result = schema.safeParse(values); return result.success ? {} : Object.fromEntries(result.error.issues.map((issue) => [issue.path[0], issue.message])); }, async onSubmit(values) { login.reset(); try { await login.mutateAsync(values); router.replace("/dashboard"); } catch {} } });
  return <AuthShell><div className="auth-card"><div className="eyebrow">WELCOME BACK</div><h1>Sign in to your<br />host workspace</h1><p className="muted">Manage your listings, reservations, and guest experience.</p>
    {login.isError && <div className="form-error" role="alert">{login.error?.message || login.error?.response?.data?.message || "Could not sign in. Check your details and retry."}</div>}
    <form onSubmit={form.handleSubmit} className="form-stack"><label>Email address<input type="email" autoComplete="username" placeholder="you@example.com" {...form.getFieldProps("email")} aria-invalid={Boolean(form.touched.email && form.errors.email)} />{form.touched.email && form.errors.email && <small className="field-error">{form.errors.email}</small>}</label><label>Password<input type="password" autoComplete="current-password" placeholder="Your password" {...form.getFieldProps("password")} aria-invalid={Boolean(form.touched.password && form.errors.password)} />{form.touched.password && form.errors.password && <small className="field-error">{form.errors.password}</small>}</label><Button type="submit" disabled={login.isPending} className="full-width">{login.isPending ? "Signing in…" : "Sign in"}</Button></form>
    <div className="auth-links"><Link href="/forgot-password">Forgot password?</Link><span>Need host access? <Link href="/register">Contact admin</Link></span></div><div className="auth-footnote">Access is limited to platform-provisioned host accounts.</div></div></AuthShell>;
}
