"use client";
import { Button } from "@/components/common/ui.js";
export default function GlobalError({ error, reset }) { return <div className="auth-loading" role="alert"><span className="brand-icon">E</span><h1>We hit a snag</h1><p>{error?.message || "This page could not be loaded."}</p><Button onClick={() => reset()}>Try again</Button></div>; }
