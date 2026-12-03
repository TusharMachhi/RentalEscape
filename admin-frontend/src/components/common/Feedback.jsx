import { motion } from "framer-motion";
import { AlertCircle, Inbox, RefreshCw } from "lucide-react";
import { getErrorMessage } from "../../services/apiClient.js";

export function ErrorState({ error, onRetry }) {
  return <div className="feedback feedback-error" role="alert"><AlertCircle size={20}/><div><strong>We couldn’t load this data</strong><p>{getErrorMessage(error)}</p><button className="button button-quiet" onClick={onRetry}><RefreshCw size={14}/> Try again</button></div></div>;
}
export function EmptyState({ title = "Nothing here yet", detail = "When data is available, it will appear here." }) {
  return <div className="empty-state"><span className="empty-icon"><Inbox size={20}/></span><strong>{title}</strong><p>{detail}</p></div>;
}
export function LoadingCards({ count = 4 }) {
  return <div className="stats-grid">{Array.from({ length: count }, (_, i) => <motion.div className="skeleton stat-skeleton" key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.05 }} />)}</div>;
}
export function LoadingPanel({ height = 260 }) { return <div className="skeleton panel-skeleton" style={{ minHeight: height }} role="status" aria-label="Loading"/>; }
