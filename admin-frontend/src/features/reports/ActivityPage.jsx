import { useEffect, useState } from "react";
import { ClipboardList } from "lucide-react";
import PageHeader from "../../components/common/PageHeader.jsx";
import Pagination from "../../components/common/Pagination.jsx";
import { EmptyState, ErrorState, LoadingPanel } from "../../components/common/Feedback.jsx";
import api, { unwrap } from "../../services/apiClient.js";

export default function ActivityPage() {
  const [page, setPage] = useState(1), [data, setData] = useState(null), [loading, setLoading] = useState(true), [error, setError] = useState(null);
  const load = () => { setLoading(true); setError(null); api.get("/admin/dashboard/activity", { params: { page, limit: 20 } }).then(unwrap).then(setData).catch(setError).finally(() => setLoading(false)); };
  useEffect(() => { load(); }, [page]);
  return <><PageHeader eyebrow="ADMIN AUDIT" title="Activity" description="Successful account, category, property, and review moderation actions performed in the admin console."/><section className="panel"><div className="panel-heading"><div><h2>Recent actions <span className="count-chip">{data?.pagination?.total ?? 0}</span></h2><p>These records contain action metadata and target IDs, never request payloads or personal form data.</p></div></div>{error && <ErrorState error={error} onRetry={load}/ >}{loading ? <LoadingPanel height={300}/> : data?.items?.length ? <><div className="activity-list">{data.items.map((item) => <article key={item._id}><span className="activity-icon"><ClipboardList size={16}/></span><div><strong>{item.action}</strong><p>{item.admin?.userName || item.admin?.email || "Admin"} · {item.resourceId ? `Record ${item.resourceId}` : "Collection action"}</p></div><time>{new Date(item.createdAt).toLocaleString()}</time></article>)}</div><Pagination page={page} totalPages={data?.pagination?.totalPages || 1} onChange={setPage}/></> : <EmptyState title="No admin actions recorded" detail="Successful supported admin changes will be listed here."/>}</section></>;
}
