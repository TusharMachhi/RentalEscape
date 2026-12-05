import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Eye, UserRoundCheck, UserRoundX } from "lucide-react";
import PageHeader from "../../components/common/PageHeader.jsx";
import DataTable from "../../components/tables/DataTable.jsx";
import Pagination from "../../components/common/Pagination.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import { ErrorState, LoadingPanel } from "../../components/common/Feedback.jsx";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../../components/ui/dialog.jsx";
import api, { unwrap } from "../../services/apiClient.js";

export default function HostsPage() {
  const [page, setPage] = useState(1), [search, setSearch] = useState(""), [result, setResult] = useState(null), [error, setError] = useState(null), [loading, setLoading] = useState(true), [selected, setSelected] = useState(null), [actionError, setActionError] = useState("");
  const load = () => { setLoading(true); setError(null); api.get("/users/getall-users", { params: { page, limit: 15, role: "host", ...(search ? { search } : {}) } }).then(unwrap).then(setResult).catch(setError).finally(() => setLoading(false)); };
  useEffect(() => { const timer = setTimeout(load, 250); return () => clearTimeout(timer); }, [page, search]);
  const hosts = result?.users || [];
  const columns = [
    { key: "userName", label: "Host", value: (h) => `${h.userName} ${h.email}`, render: (h) => <div className="table-entity"><span className="profile-avatar">{h.userName?.[0]?.toUpperCase() || "H"}</span><span><strong>{h.userName}</strong><small>{h.email}</small></span></div> },
    { key: "hostApplication", label: "Verification", value: (h) => h.hostApplication?.status || "approved", render: (h) => <StatusBadge status={h.hostApplication?.status || "approved"}/> },
    { key: "property", label: "Application listing", value: (h) => h.hostApplication?.property?.title || "", render: (h) => h.hostApplication?.property?.title || "—" },
    { key: "active", label: "Account", value: (h) => h.active ? "Active" : "Inactive", render: (h) => <StatusBadge status={h.active ? "active" : "inactive"}/> },
    { key: "createdAt", label: "Joined", value: (h) => new Date(h.createdAt).toLocaleDateString(), render: (h) => new Date(h.createdAt).toLocaleDateString() },
    { key: "actions", label: "Actions", sortable: false, value: () => "", render: (h) => <div className="row-actions"><button className="icon-action" aria-label={`View ${h.userName}`} onClick={async () => { setSelected({ loading: true }); try { setSelected(await api.get(`/users/admin/${h._id}`).then(unwrap)); } catch { setSelected({ error: "Could not load host details." }); } }}><Eye size={15}/></button><button className={`icon-action ${h.active ? "reject-action" : "approve-action"}`} aria-label={`${h.active ? "Deactivate" : "Reactivate"} ${h.userName}`} onClick={async () => { const next = !h.active; if (!window.confirm(`${next ? "Reactivate" : "Deactivate"} ${h.userName}?`)) return; try { await api.patch(`/users/admin/${h._id}`, { active: next }); load(); } catch (e) { setActionError(e.response?.data?.message || "Host status could not be updated."); } }}>{h.active ? <UserRoundX size={15}/> : <UserRoundCheck size={15}/>}</button></div> },
  ];
  return <><PageHeader eyebrow="HOST MANAGEMENT" title="Hosts" description="Review host accounts and their existing verification application records." actions={<label className="search-field"><Search size={15}/><input aria-label="Search hosts" placeholder="Name, email, or phone" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}/></label>}/>
    {actionError && <div className="inline-alert" role="alert">{actionError}</div>}<section className="panel"><div className="panel-heading"><div><h2>Host accounts <span className="count-chip">{result?.pagination?.total ?? 0}</span></h2><p>Applications are reviewed from Properties; approvals follow the existing listing approval workflow.</p></div><Link className="button button-outline" to="/properties">Review listings</Link></div>{error && <ErrorState error={error} onRetry={load}/>}{loading ? <LoadingPanel height={320}/> : <><DataTable rows={hosts} columns={columns} emptyTitle="No host accounts found" emptyDetail="Approved hosts will appear here."/><Pagination page={page} totalPages={result?.pagination?.totalPages || 1} onChange={setPage}/></>}</section>
    <Dialog open={Boolean(selected)} onOpenChange={(open) => { if (!open) setSelected(null); }}><DialogContent className="max-h-[85vh] overflow-y-auto" aria-describedby="host-details-description"><DialogTitle className="modal-title">Host profile</DialogTitle><DialogDescription id="host-details-description">Host verification state, property records, and recent booking activity.</DialogDescription>{selected?.loading ? <LoadingPanel height={150}/> : selected?.error ? <p role="alert">{selected.error}</p> : selected && <div className="user-details"><div><h3>{selected.userName}</h3><p>{selected.email} · {selected.phone || "No phone"}</p><p>{selected.active ? "Active" : "Inactive"} · Verification: {selected.hostApplication?.status || "approved"}</p></div><section><h4>Properties ({selected.properties?.length || 0})</h4>{selected.properties?.length ? selected.properties.map((p) => <p key={p._id}><strong>{p.title}</strong> · {p.city}, {p.country} · {p.status}</p>) : <p>No properties on record.</p>}</section><section><h4>Recent bookings ({selected.bookings?.length || 0})</h4>{selected.bookings?.length ? selected.bookings.map((b) => <p key={b._id}><strong>{b.property?.title || "Property"}</strong> · {b.status}</p>) : <p>No booking activity.</p>}</section></div>}</DialogContent></Dialog>
  </>;
}
