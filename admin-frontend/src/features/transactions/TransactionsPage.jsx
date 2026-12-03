import { useState } from "react";
import PageHeader from "../../components/common/PageHeader.jsx";
import DataTable from "../../components/tables/DataTable.jsx";
import Pagination from "../../components/common/Pagination.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import { ErrorState, LoadingPanel } from "../../components/common/Feedback.jsx";
import { useAdminTransactions } from "./transactionHooks.js";

export default function TransactionsPage() {
  const [page, setPage] = useState(1); const query = useAdminTransactions({ page, limit: 15 }); const payments = query.data?.payments || [];
  const columns = [
    { key: "createdAt", label: "Date", value: (p) => new Date(p.createdAt).toLocaleString(), render: (p) => <span>{new Date(p.createdAt).toLocaleDateString()}<small>{new Date(p.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</small></span> },
    { key: "user", label: "Customer", value: (p) => p.user?.userName || p.user?.email || "", render: (p) => <span>{p.user?.userName || "Customer"}<small>{p.user?.email || ""}</small></span> },
    { key: "amount", label: "Amount", value: (p) => p.amount, render: (p) => <strong>{p.currency} {Number(p.amount || 0).toLocaleString()}</strong> },
    { key: "provider", label: "Provider", value: (p) => p.provider },
    { key: "status", label: "Status", value: (p) => p.status, render: (p) => <StatusBadge status={p.status}/> },
    { key: "booking", label: "Booking", value: (p) => p.booking?._id || "", render: (p) => <span>{p.booking?._id ? `…${p.booking._id.slice(-8)}` : "—"}<small>{p.booking?.status || ""}</small></span> },
  ];
  return <><PageHeader eyebrow="FINANCE OPERATIONS" title="Transactions" description="Review recorded payment attempts and their current status."/>{query.isError && <ErrorState error={query.error} onRetry={query.refetch}/ >}{query.isPending ? <LoadingPanel height={350}/> : <section className="panel"><div className="panel-heading"><div><h2>Payment records <span className="count-chip">{query.data?.pagination?.total ?? payments.length}</span></h2><p>Payment records are not payout records or platform revenue.</p></div></div><DataTable rows={payments} columns={columns} emptyTitle="No payment records" emptyDetail="Payment attempts will appear here once created."/><Pagination page={page} totalPages={query.data?.pagination?.totalPages || 1} onChange={setPage}/></section>}</>;
}
