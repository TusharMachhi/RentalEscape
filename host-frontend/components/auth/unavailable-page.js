import Link from "next/link";
import { AuthShell } from "@/components/layout/host-shell.js";
export function UnavailableAuthPage({ title, detail }) { return <AuthShell><div className="auth-card"><div className="eyebrow">HOST ACCOUNT</div><h1>{title}</h1><p className="muted">{detail}</p><p className="notice">Host account creation and password recovery are not provided by the current backend. Ask the platform administrator to provision or help recover your host account.</p><Link className="button button-primary full-width" href="/login">Back to sign in</Link></div></AuthShell>; }
