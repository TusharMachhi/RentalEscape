"use client";
import { useState } from "react";
import Link from "next/link";
import { Activity, Building2, CalendarCheck2, CircleDollarSign, Clock3, Star, Wallet } from "lucide-react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useHostOverview, useHostRevenue, useHostBookingAnalytics } from "@/hooks/use-dashboard.js";
import { useHostBookings } from "@/hooks/use-bookings.js";
import { Button, EmptyState, ErrorState, MetricCard, PageHeader, Panel } from "@/components/common/ui.js";
import { currencySummary, dateLabel, money, unwrapList } from "@/utils/format.js";

const COLORS = ["#146b55", "#8cb3a5", "#d9a66b", "#b66d61", "#bbb7a8"];
function defaultPeriod(days) { const end = new Date(); return { from: new Date(end.getTime() - days * 86400000).toISOString().slice(0, 10), to: end.toISOString().slice(0, 10) }; }
export default function DashboardPage() {
  const [range, setRange] = useState("30");
  const [params, setParams] = useState(() => defaultPeriod(30));
  const overview = useHostOverview(params); const revenue = useHostRevenue({ ...params, groupBy: "day" }); const bookingStats = useHostBookingAnalytics({ ...params, page: 1, limit: 6 }); const bookings = useHostBookings({ page: 1, limit: 6 });
  const o = overview.data; const metrics = o?.bookings || {}; const finance = o?.finance || {};
  const trend = revenue.data?.trend || []; const stats = bookingStats.data?.byStatus || metrics.byStatus || {};
  const latest = unwrapList(bookings.data, "bookings");
  const pieData = Object.entries(o?.properties?.byStatus || {}).map(([name, value]) => ({ name, value }));
  const loading = [overview, revenue, bookingStats].some((query) => query.isPending);
  return <>
    <PageHeader eyebrow="HOST OVERVIEW" title="Good day, host" description="Here’s what’s happening across your spaces." action={<select aria-label="Dashboard time range" value={range} onChange={(event) => { setRange(event.target.value); setParams(defaultPeriod(Number(event.target.value))); }} className="select-control"><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option></select>} />
    {overview.isError && <ErrorState error={overview.error} onRetry={() => overview.refetch()} />}
    <div className="metric-grid">
      <MetricCard label="Properties" value={loading ? "…" : o?.properties?.total ?? "—"} note={`${o?.properties?.byStatus?.approved || 0} published`} icon={Building2} />
      <MetricCard label="Bookings" value={loading ? "…" : Object.values(metrics.byStatus || {}).reduce((a, b) => a + b, 0) || "0"} note={`${metrics.upcoming || 0} upcoming`} icon={CalendarCheck2} />
      <MetricCard label="Gross booking value" value={loading ? "…" : currencySummary(finance.grossBookingValueByCurrency)} note="Booked value, before fees" icon={CircleDollarSign} />
      <MetricCard label="Paid payment amount" value={loading ? "…" : currencySummary(finance.paidPaymentAmountsByCurrency)} note="Payment records, not host payout" icon={Wallet} />
      <MetricCard label="Guest rating" value={o?.averageGuestRating?.toFixed?.(1) ?? "—"} note="Across rated properties" icon={Star} />
      <MetricCard label="Occupancy" value="Unavailable" note="Calendar availability is not modeled" icon={Activity} />
    </div>
    <div className="dashboard-grid chart-row"><Panel><div className="panel-heading"><div><h2>Paid booking value</h2><p>Recorded payments over time</p></div><span className="chart-legend"><i /> Paid value</span></div>{trend.length ? <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={trend}><defs><linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#146b55" stopOpacity={0.22} /><stop offset="100%" stopColor="#146b55" stopOpacity={0} /></linearGradient></defs><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="period" tickFormatter={(v) => new Date(v).toLocaleDateString(undefined, { month: "short", day: "numeric" })} /><YAxis width={48} /><Tooltip formatter={(v, _, p) => money(v, p.payload.currency)} /><Area dataKey="grossPaidBookingValue" stroke="#146b55" fill="url(#revenueFill)" strokeWidth={2} /></AreaChart></ResponsiveContainer></div> : <EmptyState title="No payment trend yet" text="Payment activity for this period will show here." />}</Panel>
      <Panel><div className="panel-heading"><div><h2>Bookings by status</h2><p>All host reservations</p></div></div>{Object.keys(stats).length ? <><div className="chart-wrap compact"><ResponsiveContainer width="100%" height="100%"><BarChart data={Object.entries(stats).map(([name, value]) => ({ name, value }))}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="value" fill="#146b55" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div><div className="status-pills">{Object.entries(stats).slice(0, 4).map(([key, value], i) => <span key={key}><i style={{ background: COLORS[i] }} />{key} <b>{value}</b></span>)}</div></> : <EmptyState title="No booking data yet" />}</Panel></div>
    <div className="dashboard-grid lower-row"><Panel><div className="panel-heading"><div><h2>Latest bookings</h2><p>Recently received reservations</p></div><Link href="/dashboard/bookings" className="text-link">All bookings ↗</Link></div>{latest.length ? <div className="table-scroll"><table><thead><tr><th>Guest</th><th>Property</th><th>Dates</th><th>Status</th><th>Total</th></tr></thead><tbody>{latest.map((booking) => <tr key={booking._id}><td>{booking.guest?.fullName || booking.guest?.name || "Guest"}</td><td>{booking.property?.title || "Property"}</td><td>{dateLabel(booking.checkIn)} – {dateLabel(booking.checkOut)}</td><td><span className={`status status-${booking.status}`}>{booking.status}</span></td><td>{money(booking.pricing?.totalAmount, booking.pricing?.currency)}</td></tr>)}</tbody></table></div> : bookings.isPending ? <div className="state-box"><Clock3 size={18} /> Loading reservations…</div> : <EmptyState title="No bookings yet" text="New reservations will appear here." />}</Panel>
      <Panel><div className="panel-heading"><div><h2>Property status</h2><p>Your listing portfolio</p></div></div>{pieData.length ? <div className="pie-content"><div className="pie-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={pieData} dataKey="value" nameKey="name" innerRadius={48} outerRadius={75} paddingAngle={3}>{pieData.map((row, i) => <Cell key={row.name} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div><div className="pie-labels">{pieData.map((row, i) => <span key={row.name}><i style={{ background: COLORS[i % COLORS.length] }} />{row.name}<b>{row.value}</b></span>)}</div></div> : <EmptyState title="No properties yet" text="Create a listing to see its review status." />}</Panel></div>
    <Panel className="quick-actions"><div><h2>Next steps</h2><p>Keep your host workspace moving.</p></div><div className="action-links"><Link href="/dashboard/properties/new" className="button button-primary">Add a property</Link><Link href="/dashboard/bookings" className="button button-outline">View bookings</Link><Link href="/dashboard/reviews" className="button button-outline">Respond to reviews</Link></div></Panel>
  </>;
}
