import { useState } from "react";
import { CalendarCheck, CircleDollarSign, Percent, XCircle } from "lucide-react";
import PageHeader from "../../components/common/PageHeader.jsx";
import StatCard from "../../components/cards/StatCard.jsx";
import DataTable from "../../components/tables/DataTable.jsx";
import Pagination from "../../components/common/Pagination.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import { ErrorState, LoadingCards, LoadingPanel } from "../../components/common/Feedback.jsx";
import { useAdminBookings } from "../dashboard/dashboardHooks.js";

export default function BookingsPage() {
  const [page, setPage] = useState(1); const query = useAdminBookings({ page, limit: 10 }); const data = query.data; const recent = data?.recent?.items || [];
  const columns = [
    { key: "property", label: "Property", value: (b) => b.property?.title || "", render: (b) => <span><strong>{b.property?.title || "Property"}</strong><small>{b.property?.city || ""}</small></span> },
    { key: "checkIn", label: "Stay dates", value: (b) => b.checkIn, render: (b) => <span>{new Date(b.checkIn).toLocaleDateString()} — {new Date(b.checkOut).toLocaleDateString()}</span> },
    { key: "createdAt", label: "Booked", value: (b) => b.createdAt, render: (b) => new Date(b.createdAt).toLocaleDateString() },
    { key: "totalAmount", label: "Booking value", value: (b) => b.pricing?.totalAmount, render: (b) => <strong>{b.pricing?.currency} {Number(b.pricing?.totalAmount || 0).toLocaleString()}</strong> },
    { key: "status", label: "Status", value: (b) => b.status, render: (b) => <StatusBadge status={b.status}/> },
  ];
  const nextPages = recent.length === (data?.recent?.limit || 10) ? page + 1 : page;
  return <><PageHeader eyebrow="STAY ACTIVITY" title="Bookings" description="Platform booking analytics and a page of recent stays."/>{query.isError && <ErrorState error={query.error} onRetry={query.refetch}/ >}{query.isPending ? <LoadingCards count={4}/> : <><div className="stats-grid stats-grid-4"><StatCard icon={CalendarCheck} label="Bookings in period" value={data?.bookingCount?.toLocaleString() ?? 0} detail="Selected 30 day window"/><StatCard icon={CircleDollarSign} label="Booking value" value={Object.entries(data?.grossBookingValueByCurrency || {}).map(([currency, amount]) => `${currency} ${amount.toLocaleString()}`).join(" · ") || "—"} detail="Grouped by currency" tone="gold"/><StatCard icon={Percent} label="Cancellation rate" value={`${data?.cancellationRate ?? 0}%`} detail="Cancelled / bookings in period" tone="coral"/><StatCard icon={XCircle} label="Upcoming" value={data?.upcoming ?? 0} detail="Pending or confirmed stays" tone="blue"/></div><section className="panel"><div className="panel-heading"><div><h2>Recent bookings</h2><p>Status counts below include all recorded bookings.</p></div></div><div className="status-summary">{Object.entries(data?.byStatus || {}).map(([status, count]) => <div key={status}><StatusBadge status={status}/><strong>{count}</strong></div>)}</div><DataTable rows={recent} columns={columns} emptyTitle="No bookings found" emptyDetail="Recent bookings will appear here."/><Pagination page={page} totalPages={nextPages} onChange={setPage}/></section></>}</>;
}
