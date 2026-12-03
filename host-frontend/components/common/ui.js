"use client";

import { motion } from "framer-motion";
import { LoaderCircle, RefreshCw } from "lucide-react";

export function Button({ children, className = "", variant = "primary", ...props }) {
  return <button className={`button button-${variant} ${className}`} {...props}>{children}</button>;
}
export function Panel({ children, className = "", ...props }) {
  return <motion.section initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.22 }} className={`panel ${className}`} {...props}>{children}</motion.section>;
}
export function PageHeader({ eyebrow, title, description, action }) {
  return <div className="page-header"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1>{description && <p>{description}</p>}</div>{action}</div>;
}
export function Loading({ label = "Loading" }) { return <div className="state-box" role="status"><LoaderCircle className="spin" size={20} />{label}…</div>; }
export function ErrorState({ error, onRetry }) { return <div className="state-box error-state" role="alert"><span>{error?.response?.data?.message || error?.message || "Could not load this data."}</span>{onRetry && <Button variant="outline" onClick={onRetry}><RefreshCw size={15} /> Retry</Button>}</div>; }
export function EmptyState({ title = "Nothing here yet", text = "New activity will appear here when it is available." }) { return <div className="empty-state"><div className="empty-mark">✳</div><strong>{title}</strong><p>{text}</p></div>; }
export function MetricCard({ label, value, note, icon: Icon }) { return <Panel className="metric-card"><div className="metric-icon">{Icon && <Icon size={18} />}</div><div className="metric-label">{label}</div><div className="metric-value">{value ?? "—"}</div>{note && <div className="metric-note">{note}</div>}</Panel>; }
