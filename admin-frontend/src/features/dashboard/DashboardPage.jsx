import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowDownToLine, ArrowUpRight, Building2, CalendarDays, CircleDollarSign, Clock3, Download, Shield, Users } from "lucide-react";
import PageHeader from "../../components/common/PageHeader.jsx";
import StatCard from "../../components/cards/StatCard.jsx";
import { BookingChart, PropertyStatusChart, RevenueChart, UserGrowthChart } from "../../components/charts/DashboardCharts.jsx";
import { ErrorState, LoadingCards, LoadingPanel, EmptyState } from "../../components/common/Feedback.jsx";
import StatusBadge from "../../components/common/StatusBadge.jsx";
import { useDashboardSections } from "./dashboardHooks.js";

function dateRange(days) {
  const to = new Date(); to.setUTCHours(0, 0, 0, 0);
  const from = new Date(to); from.setUTCDate(from.getUTCDate() - days + 1);
  return { from: from.toISOString().slice(0, 10), to: to.toISOString().slice(0, 10) };
}
function moneyLabel(amounts) {
  const rows = Object.entries(amounts || {});
  if (!rows.length) return "—";
  if (rows.length > 1) return "Multiple currencies";
  const [currency, amount] = rows[0];
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 0 }).format(Number(amount) || 0);
  } catch {
    return `${currency} ${Number(amount || 0).toLocaleString()}`;
  }
}
function csvDownload(rows) {
  const content = ["Period,Currency,Gross paid booking value,Payment count", ...rows.map((row) => [row.period && Number.isFinite(Date.parse(row.period)) ? new Date(row.period).toISOString() : "", row.currency, row.grossPaidBookingValue, row.paymentCount].join(","))].join("\n");
  const url = URL.createObjectURL(new Blob([content], { type: "text/csv" }));
  const link = document.createElement("a"); link.href = url; link.download = "escaperental-revenue.csv"; link.click(); URL.revokeObjectURL(url);
}

export default function DashboardPage() {
  const [days, setDays] = useState(30);
  const range = useMemo(() => dateRange(days), [days]);
  const queries = useDashboardSections(range);
  const [overviewQuery, revenueQuery, bookingQuery, usersQuery, propertyQuery, operationsQuery] = queries;
  const overview = overviewQuery.data;
  const revenue = revenueQuery.data;
  const bookings = bookingQuery.data;
  const users = usersQuery.data;
  const properties = propertyQuery.data;
  const isPending = queries.some((query) => query.isPending);
  const failed = queries.find((query) => query.isError);
  const chartsReady = !isPending;
  const pending = overview?.properties?.pendingApproval ?? 0;
  const recentBookings = bookings?.recent?.items || [];
  const occupancyUnsupported = "Occupancy is unavailable because the backend has no property availability calendar.";

  return <>
    <PageHeader eyebrow="MARKETPLACE CONTROL" title="Good morning, admin" description="Your marketplace at a glance. Here’s what’s happening across EscapeRental." actions={<><label className="sr-only" htmlFor="period">Dashboard date range</label><select id="period" className="select-control" value={days} onChange={(e) => setDays(Number(e.target.value))}><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option></select><button className="button button-quiet" onClick={() => csvDownload(revenue?.trend || [])}><Download size={15}/> Export</button></>}/>
    {failed && <ErrorState error={failed.error} onRetry={() => queries.forEach((query) => query.refetch())}/>}
    {isPending ? <LoadingCards count={6}/> : <section className="stats-grid" aria-label="Key performance indicators">
      <StatCard icon={Users} label="Total users" value={overview?.users?.total?.toLocaleString() ?? "—"} detail={`${overview?.users?.newUsers ?? 0} new in selected period`} tone="teal"/>
      <StatCard icon={Shield} label="Hosts" value={overview?.users?.hosts?.toLocaleString() ?? "—"} detail={`${overview?.users?.newHosts ?? 0} joined in selected period`} tone="blue"/>
      <StatCard icon={Building2} label="Properties" value={overview?.properties?.total?.toLocaleString() ?? "—"} detail={`${overview?.properties?.published ?? 0} published`} tone="purple"/>
      <StatCard icon={CircleDollarSign} label="Recorded payments" value={moneyLabel(overview?.finance?.paidPaymentAmountsByCurrency)} detail="Gross payment volume by currency" tone="gold"/>
      <StatCard icon={CalendarDays} label="Bookings" value={overview?.bookings?.total?.toLocaleString() ?? "—"} detail={`${overview?.bookings?.completed ?? 0} completed in selected period`} tone="coral"/>
      <StatCard icon={Clock3} label="Refunded payments" value={overview?.finance?.refundPaymentCount?.toLocaleString() ?? "0"} detail="Refund amount is not in the payment schema" tone="rose"/>
    </section>}

    <div className="dashboard-grid dashboard-grid-main">
      {chartsReady ? <RevenueChart rows={revenue?.trend || []} title="Revenue trend" subtitle="Gross recorded payment volume by currency"/> : <LoadingPanel height={340}/>}
      {chartsReady ? <BookingChart statuses={bookings?.byStatus || {}}/> : <LoadingPanel height={340}/>}
    </div>
    <div className="dashboard-grid dashboard-grid-lower">
      {chartsReady ? <UserGrowthChart users={users}/> : <LoadingPanel height={280}/>}
      {chartsReady ? <PropertyStatusChart statuses={overview?.properties?.byStatus || {}}/> : <LoadingPanel height={280}/>}
      <section className="panel occupancy-card"><div className="panel-heading"><div><h2>Occupancy</h2><p>Property calendar utilization</p></div><span className="metric-icon"><ArrowUpRight size={16}/></span></div><div className="occupancy-placeholder">—<span>unavailable</span></div><p className="metric-explainer">{occupancyUnsupported}</p></section>
    </div>

    <div className="dashboard-grid dashboard-grid-lower"><section className="panel recent-panel"><div className="panel-heading"><div><h2>Latest bookings</h2><p>Recent activity across the platform</p></div><Link className="text-link" to="/bookings">View analytics <ArrowUpRight size={14}/></Link></div>{bookingQuery.isPending ? <LoadingPanel height={170}/> : recentBookings.length ? <div className="table-scroll"><table className="data-table"><thead><tr><th>Property</th><th>Stay dates</th><th>Status</th><th>Value</th></tr></thead><tbody>{recentBookings.map((booking) => <tr key={booking._id}><td><strong>{booking.property?.title || "Property"}</strong><small>{booking.property?.city || ""}</small></td><td>{new Date(booking.checkIn).toLocaleDateString()} — {new Date(booking.checkOut).toLocaleDateString()}</td><td><StatusBadge status={booking.status}/></td><td>{booking.pricing?.currency} {booking.pricing?.totalAmount?.toLocaleString()}</td></tr>)}</tbody></table></div> : <EmptyState title="No recent bookings" detail="Bookings will appear here as guests reserve stays."/>}</section>
      <section className="panel actions-panel"><div className="panel-heading"><div><h2>Needs attention</h2><p>Operational items that may need a review</p></div></div><Link className="attention-row" to="/properties"><span className="attention-icon attention-gold"><Building2 size={16}/></span><span><strong>Property approvals</strong><small>{pending} awaiting review</small></span><ArrowUpRight size={15}/></Link><Link className="attention-row" to="/reports"><span className="attention-icon attention-red"><CircleDollarSign size={16}/></span><span><strong>Failed payments</strong><small>{overview?.alerts?.failedPayments ?? 0} in selected period</small></span><ArrowUpRight size={15}/></Link><Link className="attention-row" to="/reports"><span className="attention-icon attention-blue"><ActivityIcon/></span><span><strong>Operational metrics</strong><small>Background jobs and support are not connected</small></span><ArrowUpRight size={15}/></Link><div className="quick-links"><Link to="/properties">Review listings</Link><Link to="/reports">Open reports</Link></div><span className="sr-only">{operationsQuery.data?.unsupported}</span></section></div>
  </>;
}
function ActivityIcon() { return <ArrowDownToLine size={16}/>; }
