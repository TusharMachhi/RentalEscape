import { useState } from "react";
import { Eye, EyeOff, Search, Star } from "lucide-react";
import PageHeader from "../../components/common/PageHeader.jsx";
import DataTable from "../../components/tables/DataTable.jsx";
import Pagination from "../../components/common/Pagination.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import { ErrorState, LoadingPanel } from "../../components/common/Feedback.jsx";
import { getErrorMessage } from "../../services/apiClient.js";
import { useAdminReviews, useModerateReview } from "./reviewHooks.js";

export default function ReviewsPage() {
  const [page, setPage] = useState(1); const [selected, setSelected] = useState([]); const [search, setSearch] = useState(""); const [visibility, setVisibility] = useState(""); const [rating, setRating] = useState("");
  const query = useAdminReviews({ page, limit: 10, ...(search ? { search } : {}), ...(visibility ? { visibility } : {}), ...(rating ? { rating } : {}) }); const mutation = useModerateReview();
  const reviews = query.data?.reviews || [];
  const changeVisibility = async (id, current) => mutation.mutateAsync({ id, visibility: current === "visible" ? "hidden" : "visible" }).catch(() => {});
  const columns = [
    { key: "property", label: "Property", value: (r) => r.property?.title || "", render: (r) => <strong>{r.property?.title || "Property"}</strong> },
    { key: "guest", label: "Guest", value: (r) => r.guest?.userName || "", render: (r) => <span>{r.guest?.userName || "Guest"}</span> },
    { key: "rating", label: "Rating", value: (r) => r.rating, render: (r) => <span className="rating-value"><Star size={13} fill="currentColor"/> {r.rating}/5</span> },
    { key: "comment", label: "Review", value: (r) => r.comment, render: (r) => <span className="review-comment">{r.comment}</span> },
    { key: "createdAt", label: "Date", value: (r) => new Date(r.createdAt).toLocaleDateString(), render: (r) => new Date(r.createdAt).toLocaleDateString() },
    { key: "visibility", label: "Visibility", value: (r) => r.visibility, render: (r) => <StatusBadge status={r.visibility}/> },
    { key: "actions", label: "Action", sortable: false, value: () => "", render: (r) => <button className="button button-quiet button-small" disabled={mutation.isPending} onClick={() => changeVisibility(r._id, r.visibility)}>{r.visibility === "visible" ? <><EyeOff size={13}/> Hide</> : <><Eye size={13}/> Restore</>}</button> },
  ];
  return <><PageHeader eyebrow="TRUST & SAFETY" title="Reviews" description="Review public feedback and moderate content that needs attention." actions={<label className="search-field"><Search size={15}/><input aria-label="Search reviews" placeholder="Review, property, or guest" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}/></label>}/>
    {query.isError && <ErrorState error={query.error} onRetry={query.refetch}/>}{mutation.isError && <div className="inline-alert" role="alert">{getErrorMessage(mutation.error)}</div>}
    {query.isPending ? <LoadingPanel height={350}/> : <section className="panel"><div className="panel-heading"><div><h2>All reviews <span className="count-chip">{query.data?.pagination?.total ?? reviews.length}</span></h2><p>Moderation changes update visibility across the marketplace.</p></div><div className="user-filters"><select aria-label="Filter review visibility" value={visibility} onChange={(e) => { setVisibility(e.target.value); setPage(1); }}><option value="">All visibility</option><option value="visible">Visible</option><option value="hidden">Hidden</option></select><select aria-label="Filter review rating" value={rating} onChange={(e) => { setRating(e.target.value); setPage(1); }}><option value="">All ratings</option>{[5,4,3,2,1].map((value) => <option key={value} value={value}>{value} stars</option>)}</select></div></div><DataTable rows={reviews} columns={columns} onSelectionChange={setSelected} toolbar={selected.length > 0 && <button className="button button-quiet" onClick={() => Promise.all(selected.map((id) => mutation.mutateAsync({ id, visibility: "hidden" }).catch(() => {})))}><EyeOff size={14}/> Hide selected ({selected.length})</button>} emptyTitle="No reviews yet" emptyDetail="Guest feedback will appear here."/><Pagination page={page} totalPages={query.data?.pagination?.totalPages || 1} onChange={setPage}/></section>}
  </>;
}
