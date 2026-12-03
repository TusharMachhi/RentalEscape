import { useState } from "react";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { z } from "zod";
import { Check, Eye, X } from "lucide-react";
import PageHeader from "../../components/common/PageHeader.jsx";
import DataTable from "../../components/tables/DataTable.jsx";
import Pagination from "../../components/common/Pagination.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import { ErrorState, LoadingPanel } from "../../components/common/Feedback.jsx";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "../../components/ui/dialog.jsx";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../../components/ui/select.jsx";
import { getErrorMessage } from "../../services/apiClient.js";
import { useAdminProperties, useModerateProperty } from "./propertyHooks.js";

const rejectionSchema = z.object({ reason: z.string().trim().min(2, "Add a reason for the host").max(500, "Keep the reason under 500 characters") });
const validateRejection = (values) => { const result = rejectionSchema.safeParse(values); return result.success ? {} : Object.fromEntries(result.error.issues.map((issue) => [issue.path[0], issue.message])); };

export default function PropertiesPage() {
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("unapproved");
  const [rejecting, setRejecting] = useState(null);
  const [reviewing, setReviewing] = useState(null);
  const [selected, setSelected] = useState([]);
  const query = useAdminProperties({ page, limit: 10, ...(status === "all" ? {} : { status }) });
  const moderation = useModerateProperty();
  const rows = query.data?.properties || [];
  const act = async (id, nextStatus, rejectionReason) => { try { await moderation.mutateAsync({ id, status: nextStatus, rejectionReason }); setRejecting(null); } catch { /* The error is shown below and query state is restored. */ } };
  const columns = [
    { key: "title", label: "Property", value: (row) => row.title, render: (row) => <div className="table-entity"><span className="entity-thumb"><span>{row.title?.[0]?.toUpperCase() || "P"}</span></span><span><strong>{row.title}</strong><small>{row.category?.name || row.roomType || "Listing"}</small></span></div> },
    { key: "host", label: "Host", value: (row) => row.host?.userName || row.host?.email, render: (row) => <span>{row.host?.userName || row.host?.email || "Host"}</span> },
    { key: "city", label: "Location", value: (row) => `${row.city || ""} ${row.country || ""}`, render: (row) => <span>{row.city}, {row.country}</span> },
    { key: "createdAt", label: "Submitted", value: (row) => new Date(row.createdAt).toLocaleDateString(), render: (row) => new Date(row.createdAt).toLocaleDateString() },
    { key: "status", label: "Status", value: (row) => row.status, render: (row) => <StatusBadge status={row.status}/> },
    { key: "actions", label: "Actions", sortable: false, value: () => "", render: (row) => <div className="row-actions"><button className="icon-action" aria-label={`Review ${row.title}`} onClick={() => setReviewing(row)}><Eye size={15}/></button>{["draft", "pending"].includes(row.status) ? <><button className="icon-action approve-action" aria-label={`Approve ${row.title}`} disabled={moderation.isPending} onClick={() => act(row._id, "approved")}><Check size={15}/></button><button className="icon-action reject-action" aria-label={`Reject ${row.title}`} disabled={moderation.isPending} onClick={() => setRejecting(row)}><X size={15}/></button></> : <span className="muted-copy">Reviewed</span>}</div> },
  ];
  return <><PageHeader eyebrow="CATALOG MANAGEMENT" title="Properties" description="Review property submissions and keep the marketplace quality high." actions={<Select value={status} onValueChange={(value) => { setStatus(value); setPage(1); }}><SelectTrigger aria-label="Filter property status"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="unapproved">Awaiting review</SelectItem><SelectItem value="pending">Pending</SelectItem><SelectItem value="approved">Approved</SelectItem><SelectItem value="rejected">Rejected</SelectItem><SelectItem value="all">All statuses</SelectItem></SelectContent></Select>}/>
    {query.isError && <ErrorState error={query.error} onRetry={query.refetch}/>}{moderation.isError && <div className="inline-alert" role="alert">{getErrorMessage(moderation.error)}</div>}
    {query.isPending ? <LoadingPanel height={360}/> : <section className="panel"><div className="panel-heading"><div><h2>Property listings <span className="count-chip">{query.data?.pagination?.total ?? rows.length}</span></h2><p>Click a column title to sort. Changes are saved to the platform.</p></div></div><DataTable rows={rows} columns={columns} canSelect={(row) => ["draft", "pending"].includes(row.status)} onSelectionChange={setSelected} toolbar={selected.length > 0 && <button className="button button-primary" onClick={async () => { await Promise.all(selected.map((id) => act(id, "approved"))); setSelected([]); }}><Check size={14}/> Approve selected ({selected.length})</button>} emptyTitle="No properties in this view" emptyDetail="New property submissions will show up here."/><Pagination page={page} totalPages={query.data?.pagination?.totalPages || 1} onChange={setPage}/></section>}
    <Dialog open={Boolean(rejecting)} onOpenChange={(open) => { if (!open) setRejecting(null); }}><DialogContent aria-describedby="reject-description"><div className="modal-icon red"><X size={18}/></div><DialogTitle className="modal-title">Reject listing</DialogTitle><DialogDescription id="reject-description" className="modal-description">Tell the host why “{rejecting?.title}” needs changes.</DialogDescription><Formik initialValues={{ reason: "" }} validate={validateRejection} onSubmit={(values) => act(rejecting._id, "rejected", values.reason)}><Form className="form-stack"><label htmlFor="rejection-reason">Reason</label><Field as="textarea" id="rejection-reason" name="reason" rows="4" maxLength="500" placeholder="Share clear, actionable feedback"/><ErrorMessage name="reason" component="span" className="field-error"/><div className="modal-actions"><button type="button" className="button button-quiet" onClick={() => setRejecting(null)}>Cancel</button><button type="submit" className="button button-danger" disabled={moderation.isPending}>{moderation.isPending ? "Saving…" : "Confirm rejection"}</button></div></Form></Formik></DialogContent></Dialog>
    <Dialog open={Boolean(reviewing)} onOpenChange={(open) => { if (!open) setReviewing(null); }}><DialogContent className="max-h-[85vh] overflow-y-auto" aria-describedby="property-review-description"><DialogTitle className="modal-title">Review listing</DialogTitle><DialogDescription id="property-review-description">{reviewing?.title} · {reviewing?.host?.userName || reviewing?.host?.email}</DialogDescription>{reviewing && <div className="space-y-4"><div className="grid grid-cols-2 gap-2">{[reviewing.thumbnail, ...(reviewing.images || [])].filter(Boolean).map((image) => <img key={image.publicId || image.secureUrl} src={image.secureUrl} alt="Property" className="h-36 w-full rounded-lg object-cover" />)}</div><p className="text-sm">{reviewing.description}</p><dl className="grid grid-cols-2 gap-3 text-sm"><div><dt>Address</dt><dd>{reviewing.address}, {reviewing.city}, {reviewing.state}, {reviewing.country} {reviewing.postalCode}</dd></div><div><dt>Guest capacity</dt><dd>{reviewing.guests?.maxGuests} · {reviewing.guests?.bedrooms} bedrooms · {reviewing.guests?.beds} beds · {reviewing.guests?.bathrooms} baths</dd></div><div><dt>Price</dt><dd>{reviewing.pricing?.currency} {reviewing.pricing?.pricePerNight} per night · cleaning {reviewing.pricing?.cleaningFee}</dd></div><div><dt>Host application</dt><dd className="capitalize">{reviewing.host?.hostApplication?.status || reviewing.host?.role || "host listing"}</dd></div><div className="col-span-2"><dt>Amenities</dt><dd>{reviewing.amenities?.join(", ") || "None"}</dd></div><div className="col-span-2"><dt>House rules</dt><dd>{reviewing.houseRules?.join(" · ") || "None"}</dd></div>{reviewing.rejectionReason && <div className="col-span-2"><dt>Previous review feedback</dt><dd>{reviewing.rejectionReason}</dd></div>}</dl></div>}</DialogContent></Dialog>
  </>;
}
