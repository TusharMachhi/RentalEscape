import { useEffect, useState } from "react";
import { CalendarCheck, CircleDollarSign, Percent, Search, XCircle } from "lucide-react";
import PageHeader from "../../components/common/PageHeader.jsx";
import StatCard from "../../components/cards/StatCard.jsx";
import DataTable from "../../components/tables/DataTable.jsx";
import Pagination from "../../components/common/Pagination.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import { ErrorState, LoadingCards, LoadingPanel } from "../../components/common/Feedback.jsx";
import { useAdminBookings } from "../dashboard/dashboardHooks.js";
import api, { unwrap } from "../../services/apiClient.js";

export default function BookingsPage() {
  const [page, setPage] = useState(1), [search, setSearch] = useState(""), [status, setStatus] = useState(""), [from, setFrom] = useState(""), [to, setTo] = useState(""), [list, setList] = useState(null), [loading, setLoading] = useState(true), [error, setError] = useState(null);
  const analytics = useAdminBookings({ page: 1, limit: 10 });
  const load = () => { setLoading(true); setError(null); api.get("/bookings/admin", { params: { page, limit: 15, ...(search ? { search } : {}), ...(status ? { status } : {}), ...(from ? { from } : {}), ...(to ? { to } : {}) } }).then(unwrap).then(setList).catch(setError).finally(() => setLoading(false)); };
  useEffect(() => { const timer = setTimeout(load, 250); return () => clearTimeout(timer); }, [page, search, status, from, to]);
  const rows = list?.bookings || [];
  const columns = [
    { key: "property", label: "Property", value: (b) => b.property?.title || "", render: (b) => <span><strong>{b.property?.title || "Property"}</strong><small>{b.property?.city || ""}</small></span> },
    { key: "guest", label: "Guest", value: (b) => b.guest?.userName || b.guest?.email || "", render: (b) => <span>{b.guest?.userName || "Guest"}<small>{b.guest?.email || ""}</small></span> },
    { key: "checkIn", label: "Stay dates", value: (b) => b.checkIn, render: (b) => <span>{new Date(b.checkIn).toLocaleDateString()} — {new Date(b.checkOut).toLocaleDateString()}</span> },
    { key: "totalAmount", label: "Amount / payment", value: (b) => b.pricing?.totalAmount, render: (b) => <span><strong>{b.pricing?.currency} {Number(b.pricing?.totalAmount || 0).toLocaleString()}</strong><small>{b.payment?.status || "No payment"} · {b.payment?.providerPaymentId || "—"}</small></span> },
    { key: "status", label: "Status", value: (b) => b.status, render: (b) => <StatusBadge status={b.status}/> },
  ];
  return <><PageHeader eyebrow="STAY ACTIVITY" title="Bookings" description="Search every booking, review stay and payment details, and filter the platform record." actions={<label className="search-field"><Search size={15}/><input aria-label="Search bookings" placeholder="Guest, listing, or payment ID" value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}/></label>}/>
    {analytics.isError && <ErrorState error={analytics.error} onRetry={analytics.refetch}/>}{analytics.isPending ? <LoadingCards count={4}/> : <div className="stats-grid stats-grid-4"><StatCard icon={CalendarCheck} label="Bookings in period" value={analytics.data?.bookingCount?.toLocaleString() ?? 0} detail="Selected 30 day window"/><StatCard icon={CircleDollarSign} label="Booking value" value={Object.entries(analytics.data?.grossBookingValueByCurrency || {}).map(([currency, amount]) => `${currency} ${amount.toLocaleString()}`).join(" · ") || "—"} detail="Grouped by currency" tone="gold"/><StatCard icon={Percent} label="Cancellation rate" value={`${analytics.data?.cancellationRate ?? 0}%`} detail="Cancelled / bookings in period" tone="coral"/><StatCard icon={XCircle} label="Upcoming" value={analytics.data?.upcoming ?? 0} detail="Pending or confirmed stays" tone="blue"/></div>}
    <section className="panel"><div className="panel-heading"><div><h2>All bookings <span className="count-chip">{list?.pagination?.total ?? 0}</span></h2><p>Payment state is read from the verified transaction record. Admin status changes are disabled because no administrative transition policy is defined.</p></div></div><div className="booking-filters"><select aria-label="Filter by booking status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }}><option value="">All statuses</option>{["pending", "confirmed", "cancelled", "completed", "rejected", "expired"].map((value) => <option key={value} value={value}>{value}</option>)}</select><label>Booked from<input type="date" value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }}/></label><label>Booked to<input type="date" value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }}/></label></div>
      {error && <ErrorState error={error} onRetry={load}/ >}{loading ? <LoadingPanel height={300}/> : <><DataTable rows={rows} columns={columns} emptyTitle="No bookings found" emptyDetail="Try changing the search, date range, or status."/><Pagination page={page} totalPages={list?.pagination?.totalPages || 1} onChange={setPage}/></>}</section>
  </>;
}
