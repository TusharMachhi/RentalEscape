"use client";
import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Activity, ArrowUpRight, Building2, CalendarCheck2, CircleDollarSign, Clock3, Plus, Star, Wallet } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useHostOverview } from "@/hooks/use-dashboard.js";
import { EmptyState, ErrorState, MetricCard, PageHeader, Panel } from "@/components/common/ui.js";
import { currencySummary, groupRevenueTrend, money } from "@/utils/format.js";

const COLORS = ["#146b55", "#8cb3a5", "#d9a66b", "#b66d61", "#8d86a8", "#bbb7a8"];
const BOOKING_STATUSES = ["pending", "confirmed", "completed", "cancelled", "expired", "rejected"];
const PROPERTY_STATUSES = ["approved", "pending", "rejected", "draft", "suspended", "inactive"];
const dashboardDate = (value, options = { dateStyle: "medium" }) => value ? new Intl.DateTimeFormat(undefined, { ...options, timeZone: "UTC" }).format(new Date(value)) : "—";
const chartDate = (value) => dashboardDate(value, { month: "short", day: "numeric" });
function periodFor(days) {
  const now = new Date();
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return {
    from: new Date(today - (days - 1) * 86400000).toISOString().slice(0, 10),
    to: new Date(today).toISOString().slice(0, 10),
    groupBy: days > 45 ? "week" : "day",
  };
}

export default function DashboardPage() {
  const [range, setRange] = useState(30);
  const [params, setParams] = useState(() => periodFor(30));
  const overview = useHostOverview(params);
  const data = overview.data;
  const bookingStats = data?.bookings?.byStatus || {};
  const propertyStats = data?.properties?.byStatus || {};
  const finance = data?.finance || {};
  const grossPaidDisplay = currencySummary(finance.paidPaymentAmountsByCurrency);
  const bookingCount = BOOKING_STATUSES.reduce((sum, status) => sum + (bookingStats[status] || 0), 0);
  const pieData = PROPERTY_STATUSES.map((name) => ({ name, value: propertyStats[name] || 0 })).filter((row) => row.value > 0);
  const chartData = useMemo(() => groupRevenueTrend((data?.paidTrend?.items || []).map((row) => ({
    period: row.period,
    currency: row.currency,
    grossPaidBookingValue: row.amount,
    paymentCount: row.paymentCount,
  }))), [data?.paidTrend?.items]);
  const latest = data?.bookings?.latest || [];
  const properties = data?.properties?.items || [];
  const busy = overview.isPending;
  const hasBookings = bookingCount > 0;

  return <>
    <PageHeader eyebrow="HOST OVERVIEW" title="Good day, host" description="Here’s what’s happening across your spaces." action={<select aria-label="Dashboard time range" value={range} onChange={(event) => { const days = Number(event.target.value); setRange(days); setParams(periodFor(days)); }} className="select-control"><option value="7">Last 7 days</option><option value="30">Last 30 days</option><option value="90">Last 90 days</option></select>} />
    {overview.isError && <ErrorState error={overview.error} onRetry={() => overview.refetch()} />}
    <div className="metric-grid">
      <MetricCard label="Properties" value={busy ? "…" : data?.properties?.total ?? 0} note="All host listings" icon={Building2} />
      <MetricCard label="Active properties" value={busy ? "…" : propertyStats.approved ?? 0} note="Published and bookable" icon={Building2} />
      <MetricCard label="Awaiting approval" value={busy ? "…" : propertyStats.pending ?? 0} note={`${propertyStats.rejected ?? 0} rejected listings`} icon={Clock3} />
      <MetricCard label="Total bookings" value={busy ? "…" : data?.bookings?.total ?? 0} note="Received in this period" icon={CalendarCheck2} />
      <MetricCard label="Upcoming stays" value={busy ? "…" : data?.bookings?.upcoming ?? 0} note="Eligible reservations received in this period" icon={CalendarCheck2} />
      <MetricCard label="Current stays" value={busy ? "…" : data?.bookings?.activeStays ?? 0} note="Confirmed stays in progress" icon={CalendarCheck2} />
      <MetricCard label="Completed bookings" value={busy ? "…" : bookingStats.completed ?? 0} note="Completed in this period" icon={CalendarCheck2} />
      <MetricCard label="Cancelled bookings" value={busy ? "…" : bookingStats.cancelled ?? 0} note="Cancelled in this period" icon={CalendarCheck2} />
      <MetricCard label="Guest reviews" value={busy ? "…" : data?.reviews?.total ?? 0} note="Visible reviews created in this period" icon={Star} />
      <MetricCard label="Average rating" value={busy ? "…" : data?.reviews?.total ? Number(data.reviews.averageRating).toFixed(1) : "No ratings"} note={`${data?.reviews?.total ?? 0} visible reviews in this period`} icon={Star} />
      <MetricCard label="Gross paid amount" value={busy ? "…" : grossPaidDisplay === "—" ? "No paid activity" : grossPaidDisplay} note="Verified payments by payment date" icon={CircleDollarSign} />
      <MetricCard label="Host net earnings" value="Unavailable" note="Commission, deductions, and refund accounting are not modeled" icon={Wallet} />
      <MetricCard label="Payouts" value="Unavailable" note="No payout records or provider transfer workflow" icon={Wallet} />
    </div>

    <div className="dashboard-grid chart-row">
      <Panel><div className="panel-heading"><div><h2>Paid booking value</h2><p>Verified paid payments · grouped by {data?.paidTrend?.groupBy || params.groupBy}</p></div></div>{chartData.points.length ? <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><LineChart data={chartData.points}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="period" tickFormatter={chartDate} minTickGap={25} /><YAxis width={58} /><Tooltip labelFormatter={(v) => dashboardDate(v)} formatter={(v, name) => [money(v, name), name]} />{chartData.currencies.map((currency, index) => <Line key={currency} type="monotone" dataKey={currency} name={currency} stroke={COLORS[index % COLORS.length]} strokeWidth={2} dot={false} />)}</LineChart></ResponsiveContainer></div> : busy ? <div className="state-box">Loading payment activity…</div> : <EmptyState title="No verified payments in this period" text="Successful payment activity will appear here." />}</Panel>
      <Panel><div className="panel-heading"><div><h2>Bookings by status</h2><p>Bookings received in this period</p></div></div>{hasBookings ? <><div className="chart-wrap compact"><ResponsiveContainer width="100%" height="100%"><BarChart data={BOOKING_STATUSES.map((name) => ({ name, value: bookingStats[name] || 0 }))}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="name" /><YAxis allowDecimals={false} /><Tooltip formatter={(value, _name, item) => [`${value} (${bookingCount ? Math.round(value / bookingCount * 100) : 0}%)`, item.payload.name]} /><Bar dataKey="value" fill="#146b55" radius={[5, 5, 0, 0]}>{BOOKING_STATUSES.map((status, index) => <Cell key={status} fill={COLORS[index % COLORS.length]} />)}</Bar></BarChart></ResponsiveContainer></div><div className="status-pills">{BOOKING_STATUSES.map((key, i) => <span key={key}><i style={{ background: COLORS[i] }} />{key} <b>{bookingStats[key] || 0}</b></span>)}</div></> : busy ? <div className="state-box">Loading bookings…</div> : <EmptyState title="No booking data in this period" text="Try a longer date range or check back when you receive bookings." />}</Panel>
    </div>

    <div className="dashboard-grid lower-row">
      <Panel><div className="panel-heading"><div><h2>Latest bookings</h2><p>Newest reservations received in this period</p></div><Link href="/dashboard/bookings" className="text-link">View all bookings ↗</Link></div>{latest.length ? <div className="table-scroll"><table><thead><tr><th>Guest</th><th>Property</th><th>Check-in / check-out</th><th>Status</th><th>Total</th></tr></thead><tbody>{latest.map((booking) => <tr key={booking._id}><td><Link href={`/dashboard/bookings/${booking._id}`} className="text-link">{booking.guest?.userName || "Guest"}</Link></td><td>{booking.property?.title || "Property"}</td><td>{dashboardDate(booking.checkIn)} – {dashboardDate(booking.checkOut)}</td><td><span className={`status status-${booking.status}`}>{booking.status}</span></td><td>{money(booking.pricing?.totalAmount, booking.pricing?.currency)}</td></tr>)}</tbody></table></div> : busy ? <div className="state-box"><Clock3 size={18} /> Loading reservations…</div> : <EmptyState title="No bookings in this period" text="Change the date range to review earlier reservations." />}</Panel>
      <Panel><div className="panel-heading"><div><h2>Property status</h2><p>All listings · {data?.properties?.total ?? 0} total</p></div><div className="overview-property-actions"><Link href="/dashboard/properties" className="text-link">Manage all ↗</Link><Link href="/dashboard/properties/new" className="text-link">Add listing +</Link></div></div>{pieData.length ? <><div className="pie-content"><div className="pie-wrap"><ResponsiveContainer width="100%" height="100%"><PieChart><Pie data={pieData} dataKey="value" nameKey="name" innerRadius={44} outerRadius={72} paddingAngle={3}>{pieData.map((row, i) => <Cell key={row.name} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div><div className="pie-labels">{PROPERTY_STATUSES.map((name, i) => <span key={name}><i style={{ background: COLORS[i] }} />{name}<b>{propertyStats[name] || 0}</b></span>)}</div></div><div className="overview-property-list"><p className="muted">Recent listings</p>{properties.map((property) => <article className="overview-property" key={property._id}><div className="overview-property-image">{property.thumbnail?.secureUrl ? <Image src={property.thumbnail.secureUrl} alt="" width={96} height={72} /> : <Building2 size={20} />}</div><div className="overview-property-copy"><b>{property.title}</b><small>{[property.category?.name, property.city, property.country].filter(Boolean).join(" · ")}</small><span className={`status status-${property.status}`}>{property.status}</span>{property.rejectionReason && <small className="field-help">{property.rejectionReason}</small>}</div><Link href={`/dashboard/properties/${property._id}/edit`} aria-label={`Edit ${property.title}`} className="icon-button"><ArrowUpRight size={17} /></Link></article>)}</div></> : busy ? <div className="state-box">Loading listings…</div> : <><EmptyState title="No properties yet" text="Create your first listing to start hosting." /><Link href="/dashboard/properties/new" className="button button-primary"><Plus size={16} /> Add a property</Link></>}</Panel>
    </div>

    <Panel className="quick-actions"><div><h2>Next steps</h2><p>Actions based on your host account and listing status.</p></div><div className="action-links">{busy ? <span className="muted">Loading recommendations…</span> : data?.nextSteps?.length ? data.nextSteps.map((step) => <Link key={step.id} href={step.href} className="button button-outline"><Activity size={15} /><span>{step.title}</span></Link>) : <span className="muted">You’re all caught up. Check back for new booking and review activity.</span>}</div></Panel>
  </>;
}
