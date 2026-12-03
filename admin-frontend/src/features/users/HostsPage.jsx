import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../../components/common/PageHeader.jsx";
import Pagination from "../../components/common/Pagination.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import { ErrorState, LoadingPanel } from "../../components/common/Feedback.jsx";
import api, { unwrap } from "../../services/apiClient.js";

export default function HostsPage() {
  const [page, setPage] = useState(1);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const load = () => { setLoading(true); setError(null); api.get("/property/admin/host-applications", { params: { page, limit: 10 } }).then(unwrap).then(setResult).catch(setError).finally(() => setLoading(false)); };
  useEffect(load, [page]);
  const applications = result?.applications || [];
  return <><PageHeader eyebrow="HOST MANAGEMENT" title="Host applications" description="Review applicants and their first property. Property approval grants host access while retaining the guest account." actions={<Link className="button button-primary" to="/properties">Open property review</Link>} />
    {error && <ErrorState error={error} onRetry={load} />}
    {loading ? <LoadingPanel height={360} /> : applications.length === 0 ? <section className="panel"><div className="empty-state"><h2>No host applications yet</h2><p>New submissions will appear here with their property details and current review status.</p></div></section> : <section className="panel"><div className="panel-heading"><div><h2>Applications <span className="count-chip">{result?.pagination?.total || applications.length}</span></h2><p>Approve or reject the first property from the Properties review page.</p></div></div><div className="application-list">{applications.map((application) => { const property = application.hostApplication?.property; return <article className="application-card" key={application._id}><div className="application-photo">{property?.thumbnail?.secureUrl ? <img src={property.thumbnail.secureUrl} alt="" /> : <span>{property?.title?.[0] || "P"}</span>}</div><div className="application-copy"><div className="application-title"><div><h3>{application.userName}</h3><p>{application.email}</p></div><StatusBadge status={application.hostApplication?.status} /></div><p><strong>{property?.title || "Property submission unavailable"}</strong>{property?.city ? ` · ${property.city}, ${property.country}` : ""}</p><p className="application-meta">Submitted {application.hostApplication?.submittedAt ? new Date(application.hostApplication.submittedAt).toLocaleDateString() : "—"} · Listing {property?.status || "—"}</p>{application.hostApplication?.rejectionReason && <p className="application-reason">{application.hostApplication.rejectionReason}</p>}</div><Link className="button button-outline" to="/properties">Review listing</Link></article>; })}</div><Pagination page={page} totalPages={result?.pagination?.totalPages || 1} onChange={setPage} /></section>}
  </>;
}
