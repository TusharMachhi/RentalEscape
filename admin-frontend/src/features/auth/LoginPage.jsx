import { useMemo } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { z } from "zod";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { motion } from "framer-motion";
import { ShieldCheck } from "lucide-react";
import { useAdminLogin } from "./authHooks.js";
import { Link } from "react-router-dom";

const loginSchema = z.object({ email: z.string().email("Enter a valid email address"), password: z.string().min(1, "Password is required") });
const validate = (values) => { const result = loginSchema.safeParse(values); return result.success ? {} : Object.fromEntries(result.error.issues.map((issue) => [issue.path[0], issue.message])); };

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((state) => state.auth.user);
  const mutation = useAdminLogin();
  const initialValues = useMemo(() => ({ email: "", password: "" }), []);
  if (user?.role === "admin") return <Navigate to="/dashboard" replace/>;
  return <main className="login-page"><motion.section className="login-card" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .3 }}>
    <div className="login-mark"><ShieldCheck size={22}/></div><span className="eyebrow">ESCAPERENTAL · ADMIN</span><h1>Welcome back</h1><p>Sign in to manage your marketplace.</p>
    {mutation.isError && <div className="inline-alert" role="alert">{mutation.error.message}</div>}
    <Formik initialValues={initialValues} validate={validate} onSubmit={async (values) => { try { await mutation.mutateAsync(values); navigate(location.state?.from || "/dashboard", { replace: true }); } catch { /* Form state displays the mutation error. */ } }}>
      {({ isSubmitting }) => <Form className="form-stack"><label htmlFor="email">Email address</label><Field id="email" name="email" type="email" autoComplete="username" placeholder="you@company.com"/><ErrorMessage name="email" component="span" className="field-error"/><label htmlFor="password">Password</label><Field id="password" name="password" type="password" autoComplete="current-password" placeholder="Enter your password"/><ErrorMessage name="password" component="span" className="field-error"/><button className="button button-primary button-block" type="submit" disabled={isSubmitting || mutation.isPending}>{mutation.isPending ? "Signing in…" : "Sign in"}</button></Form>}
    </Formik><div className="auth-links"><Link to="/forgot-password">Forgot password?</Link></div><div className="login-foot">Secure administrator access</div>
  </motion.section></main>;
}
