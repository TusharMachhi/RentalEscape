"use client";
import { useState } from "react";
import Link from "next/link";
import { AuthShell } from "@/components/layout/host-shell.js";
import { Button } from "@/components/common/ui.js";
import apiClient from "@/lib/api-client.js";
export default function VerifyEmailPage(){const[message,setMessage]=useState("");const[error,setError]=useState("");const[busy,setBusy]=useState(false);async function verify(){const params=new URLSearchParams(window.location.search);setBusy(true);try{const response=await apiClient.post("/profile/verify-email",{email:params.get("email"),token:params.get("token")});setMessage(response.data?.message||"Email verified. Sign in again with your new email.")}catch(err){setError(err.response?.data?.message||"This verification link is invalid or expired.")}finally{setBusy(false)}}return <AuthShell><section className="auth-card"><div className="eyebrow">EMAIL VERIFICATION</div><h1>Verify your email</h1><p className="muted">Confirm ownership of the new email address for your host account.</p>{message&&<p className="notice" role="status">{message}</p>}{error&&<p className="form-error" role="alert">{error}</p>}<Button onClick={verify} disabled={busy||Boolean(message)}>{busy?"Verifying…":"Verify email"}</Button><div className="auth-links"><Link href="/login">Back to sign in</Link></div></section></AuthShell>}
