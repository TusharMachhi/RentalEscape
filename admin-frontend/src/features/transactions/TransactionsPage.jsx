import { useState } from "react";
import { Search } from "lucide-react";
import PageHeader from "../../components/common/PageHeader.jsx";
import DataTable from "../../components/tables/DataTable.jsx";
import Pagination from "../../components/common/Pagination.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import { ErrorState, LoadingPanel } from "../../components/common/Feedback.jsx";
import { useAdminTransactions } from "./transactionHooks.js";

export default function TransactionsPage() {
  const [page, setPage] = useState(1); const [search, setSearch] = useState(""); const [status, setStatus] = useState(""); const [from, setFrom] = useState(""); const [to, setTo] = useState(""); const query = useAdminTransactions({ page, limit: 15, ...(search ? { search } : {}), ...(status ? { status } : {}), ...(from ? { from } : {}), ...(to ? { to } : {}) }); const payments = query.data?.payments || [];
  const columns = [
    { key: "createdAt", label: "Date", value: (p) => new Date(p.createdAt).toLocaleString(), render: (p) => <span>{new Date(p.createdAt).toLocaleDateString()}<small>{new Date(p.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</small></span> },
    { key: "user", label: "Customer", value: (p) => p.user?.userName || p.user?.email || "", render: (p) => <span>{p.user?.userName || "Customer"}<small>{p.user?.email || ""}</small></span> },
    { key: "amount", label: "Amount", value: (p) => p.amount, render: (p) => <strong>{p.currency} {Number(p.amount || 0).toLocaleString()}</strong> },
    { key: "provider", label: "Provider / IDs", value: (p) => `${p.provider} ${p.providerOrderId || ""} ${p.providerPaymentId || ""}`, render: (p) => <span>{p.provider}<small>Order {p.providerOrderId || "—"}</small><small>Payment {p.providerPaymentId || "—"}</small></span> },
    { key: "status", label: "Status", value: (p) => p.status, render: (p) => <StatusBadge status={p.status}/> },
    { key: "booking", label: "Booking / refund", value: (p) => p.booking?._id || "", render: (p) => <span>{p.booking?._id ? `…${p.booking._id.slice(-8)}` : "—"}<small>{p.booking?.status || ""}</small><small>{p.refundStatus ? `Refund ${p.refundStatus}` : p.refundedAt ? `Refunded ${new Date(p.refundedAt).toLocaleDateString()}` : "No refund recorded"}</small></span> },
  ];
  return <><PageHeader eyebrow="FINANCE OPERATIONS" title="Transactions" description="Review recorded payment attempts and their current status." actions={<label className="search-field"><Search size={15}/><input aria-label="Search payments" placeholder="Customer, order, or payment ID" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}/></label>}/>{query.isError && <ErrorState error={query.error} onRetry={query.refetch}/ >}{query.isPending ? <LoadingPanel height={350}/> : <section className="panel"><div className="panel-heading"><div><h2>Payment records <span className="count-chip">{query.data?.pagination?.total ?? payments.length}</span></h2><p>Payment records are not payout records or platform revenue. Refund actions are unavailable because no refund provider workflow is configured.</p></div></div><div className="booking-filters"><select aria-label="Filter payment status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">All payment states</option>{["created", "pending", "paid", "failed", "refunded", "partially_refunded"].map((value) => <option key={value} value={value}>{value}</option>)}</select><label>From<input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }}/></label><label>To<input type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }}/></label></div><DataTable rows={payments} columns={columns} emptyTitle="No payment records" emptyDetail="Payment attempts will appear here once created."/><Pagination page={page} totalPages={query.data?.pagination?.totalPages || 1} onChange={setPage}/></section>}</>;
}
