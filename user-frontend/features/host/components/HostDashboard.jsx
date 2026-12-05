"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { Activity, BarChart3, Building2, CalendarDays, CircleDollarSign, Clock3, Home, LogOut, MessageSquareText, Star, UserRound, Wallet } from "lucide-react";
import authService from "@/features/auth/services/auth.service";
import { clearAuthenticatedCache } from "@/features/auth/utils/clearAuthenticatedCache";
import { useHostDashboard, useHostDashboardActions } from "@/features/host/hooks/useHostData";
import styles from "./HostDashboard.module.css";

const bookingStatuses = ["pending", "confirmed", "completed", "cancelled", "expired", "rejected"];
const propertyStatuses = ["approved", "pending", "rejected", "draft", "suspended", "inactive"];
const chartColors = ["#55c9a4", "#83a8ff", "#f1bd68", "#ef8274", "#b8a0ed", "#8d9b97"];
const hostUrl = process.env.NEXT_PUBLIC_HOST_FRONTEND_URL || "http://localhost:5174";
const navigation = [
  ["Overview", "/host/dashboard", Home, true],
  ["Properties", `${hostUrl}/dashboard/properties`, Building2],
  ["Bookings", `${hostUrl}/dashboard/bookings`, CalendarDays],
  ["Calendar", `${hostUrl}/dashboard/calendar`, CalendarDays],
  ["Reviews", `${hostUrl}/dashboard/reviews`, MessageSquareText],
  ["Earnings", `${hostUrl}/dashboard/earnings`, CircleDollarSign],
  ["Payouts", `${hostUrl}/dashboard/payouts`, Wallet],
  ["Analytics", `${hostUrl}/dashboard/analytics`, BarChart3],
  ["Profile", `${hostUrl}/dashboard/profile`, UserRound],
];

function periodFor(days) {
  const now = new Date();
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return {
    from: new Date(today - (days - 1) * 86400000).toISOString().slice(0, 10),
    to: new Date(today).toISOString().slice(0, 10),
    groupBy: days > 45 ? "week" : "day",
  };
}

function formatDate(value, options = { dateStyle: "medium" }) {
  if (!value) return "—";
  return new Intl.DateTimeFormat(undefined, { ...options, timeZone: "UTC" }).format(new Date(value));
}

function formatMoney(amount, currency) {
  if (amount == null || !currency) return "—";
  try {
    return new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 0 }).format(Number(amount));
  } catch {
    return `${currency} ${Number(amount).toLocaleString()}`;
  }
}

function currencySummary(values) {
  const entries = Object.entries(values || {});
  return entries.length ? entries.map(([currency, amount]) => formatMoney(amount, currency)).join(" · ") : "No paid activity";
}

function statusClass(status) {
  return `${styles.badge} ${styles[`badge_${status}`] || ""}`;
}

function MetricCard({ label, value, note, Icon, loading }) {
  return <article className={styles.metric}>
    <span className={styles.metricIcon}><Icon size={18} /></span>
    <span className={styles.metricLabel}>{label}</span>
    {loading ? <span className={styles.skeleton} aria-label={`Loading ${label}`} /> : <strong className={styles.metricValue}>{value}</strong>}
    <span className={styles.metricNote}>{note}</span>
  </article>;
}

function PaidChart({ items = [], loading, error }) {
  const series = useMemo(() => {
    const map = new Map();
    const currencies = new Set();
    for (const item of items) {
      if (!item?.period || !item?.currency) continue;
      const key = new Date(item.period).toISOString();
      const point = map.get(key) || { period: key };
      point[item.currency] = Number(item.amount || 0);
      map.set(key, point);
      currencies.add(item.currency);
    }
    return { points: [...map.values()].sort((a, b) => a.period.localeCompare(b.period)), currencies: [...currencies] };
  }, [items]);

  if (error) return <div className={styles.chartEmpty}><b>Could not load payment activity</b></div>;
  if (loading) return <div className={styles.chartLoading}>Loading verified payment activity…</div>;
  if (!series.points.length) return <div className={styles.chartEmpty}><CircleDollarSign size={22} /><b>No verified payments for this period</b><span>Successful payment activity will appear here.</span></div>;
  const pointX = (index) => series.points.length === 1 ? 50 : 8 + index * 84 / (series.points.length - 1);
  const labels = series.points.filter((_, index) => index === 0 || index === series.points.length - 1 || index % Math.ceil(series.points.length / 5) === 0);
  return <div className={styles.chartBody}>{series.currencies.map((currency, seriesIndex) => {
    const values = series.points.map((point) => point[currency] || 0);
    const max = Math.max(1, ...values);
    const path = values.map((value, index) => `${index ? "L" : "M"} ${pointX(index)} ${92 - (value / max) * 82}`).join(" ");
    return <div className={styles.currencyLine} key={currency}>
      <b>{currency}</b>
      <div className={styles.lineChart}>
        <div className={styles.yLabels}><span>{formatMoney(max, currency)}</span><span>{formatMoney(max / 2, currency)}</span><span>0</span></div>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label={`Verified paid payment value in ${currency} over time`}>
          {[25, 50, 75].map((y) => <line key={y} x1="7" x2="94" y1={y} y2={y} className={styles.gridLine} />)}
          <path d={path} className={styles.chartPath} style={{ stroke: chartColors[seriesIndex % chartColors.length] }} />
          {values.map((value, index) => <circle key={series.points[index].period} cx={pointX(index)} cy={92 - (value / max) * 82} r="1.2" className={styles.chartPoint} style={{ stroke: chartColors[seriesIndex % chartColors.length] }}><title>{`${formatDate(series.points[index].period)} · ${formatMoney(value, currency)}`}</title></circle>)}
        </svg>
      </div>
      <div className={styles.chartAxis}>{labels.map((point) => <span key={point.period}>{formatDate(point.period, { month: "short", day: "numeric" })}</span>)}</div>
    </div>;
  })}</div>;
}

function BookingStatusChart({ statuses, total, loading, error }) {
  if (error) return <div className={styles.chartEmpty}><b>Could not load booking activity</b></div>;
  if (loading) return <div className={styles.chartLoading}>Loading booking activity…</div>;
  if (!total) return <div className={styles.chartEmpty}><CalendarDays size={22} /><b>No bookings for this period</b><span>Try a longer date range.</span></div>;
  return <div className={styles.statusChart}>
    {bookingStatuses.map((status, index) => {
      const count = statuses?.[status] || 0;
      return <div className={styles.statusBarItem} key={status}>
        <div className={styles.statusBarValue}>{count}</div>
        <div className={styles.statusBarTrack}><span style={{ height: `${Math.max(count ? 5 : 0, count / total * 100)}%`, background: chartColors[index] }} /></div>
        <span className={styles.statusBarLabel}>{status}</span>
        <small>{Math.round(count / total * 100)}%</small>
      </div>;
    })}
  </div>;
}

function PropertyStatus({ overview, loading, error }) {
  const statuses = overview?.properties?.byStatus || {};
  const total = overview?.properties?.total || 0;
  const segments = propertyStatuses.map((status, index) => ({ status, count: statuses[status] || 0, color: chartColors[index] })).filter((segment) => segment.count);
  const conic = segments.reduce((state, { count, color }) => {
    const end = state.end + count / Math.max(1, total) * 100;
    return { end, stops: [...state.stops, `${color} ${state.end}% ${end}%`] };
  }, { end: 0, stops: [] }).stops.join(", ");
  const items = overview?.properties?.items || [];
  return <section className={styles.panel}>
    <div className={styles.panelHeading}><div><h2>Property status</h2><p>Current listing status · {loading ? "Loading…" : `${total} total`}</p></div><div className={styles.panelActions}><a href={`${hostUrl}/dashboard/properties`}>Manage all ↗</a><a href={`${hostUrl}/dashboard/properties/new`}>Add listing +</a></div></div>
    {error ? <div className={styles.chartEmpty}><b>Could not load your listings</b></div> : loading ? <div className={styles.chartLoading}>Loading your listings…</div> : !total ? <div className={styles.chartEmpty}><Building2 size={22} /><b>No properties yet</b><a href={`${hostUrl}/dashboard/properties/new`}>Create your first listing</a></div> : <>
      <div className={styles.propertyBreakdown}><div className={styles.donut} style={{ background: `conic-gradient(${conic})` }}><span>{total}<small>properties</small></span></div><div className={styles.propertyLegend}>{propertyStatuses.map((status, index) => <span key={status}><i style={{ background: chartColors[index] }} />{status}<b>{statuses[status] || 0}</b></span>)}</div></div>
      <div className={styles.recentProperties}><h3>Recent listings</h3>{items.map((property) => <article key={property._id} className={styles.propertyRow}>
        {property.thumbnail?.secureUrl ? <Image src={property.thumbnail.secureUrl} alt="" width={56} height={48} className={styles.propertyImage} /> : <div className={styles.propertyImageFallback}><Building2 size={18} /></div>}
        <div className={styles.propertyCopy}><b>{property.title}</b><small>{[property.category?.name, property.city, property.country].filter(Boolean).join(" · ")}</small>{property.rejectionReason && <small className={styles.rejection}>{property.rejectionReason}</small>}</div>
        <span className={statusClass(property.status)}>{property.status}</span><a className={styles.rowAction} href={`${hostUrl}/dashboard/properties/${property._id}/edit`}>Edit</a>
      </article>)}</div>
    </>}
  </section>;
}

export default function HostDashboardPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [range, setRange] = useState(30);
  const [params, setParams] = useState(() => periodFor(30));
  const dashboardQuery = useHostDashboard(params);
  const dashboardActions = useHostDashboardActions();
  const [actionError, setActionError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [responses, setResponses] = useState({});
  const user = dashboardQuery.data?.user;
  const overview = dashboardQuery.data?.overview;
  const bookings = overview?.bookings?.latest || [];
  const properties = overview?.properties?.byStatus || {};
  const bookingCounts = overview?.bookings?.byStatus || {};
  const reviews = dashboardQuery.data?.reviews || [];
  const loading = dashboardQuery.isPending;
  const periodBookingCount = bookingStatuses.reduce((sum, status) => sum + (bookingCounts[status] || 0), 0);
  const requestError = dashboardQuery.error;
  const error = actionError || (requestError
    ? requestError.response?.status === 401
      ? "Sign in with your host account to open this dashboard."
      : requestError.response?.data?.message || "Could not load dashboard data."
    : user && !(user.roles || [user.role]).includes("host")
      ? "This account does not have host dashboard access."
      : "");

  useEffect(() => {
    if (requestError?.response?.status === 401) router.replace(`/login?next=${encodeURIComponent("/host/dashboard")}`);
  }, [requestError, router]);

  const updateBooking = async (bookingId, status) => {
    setBusyId(bookingId); setActionError("");
    try { await dashboardActions.updateBooking.mutateAsync({ bookingId, status }); }
    catch (requestError) { setActionError(requestError.response?.data?.message || "Could not update booking."); }
    finally { setBusyId(""); }
  };

  const respond = async (reviewId) => {
    const message = responses[reviewId]?.trim();
    if (!message) return;
    setBusyId(reviewId); setActionError("");
    try { await dashboardActions.respondToReview.mutateAsync({ reviewId, message }); setResponses((current) => ({ ...current, [reviewId]: "" })); }
    catch (requestError) { setActionError(requestError.response?.data?.message || "Could not save your response."); }
    finally { setBusyId(""); }
  };

  const signOut = async () => {
    await authService.logout().catch(() => {});
    clearAuthenticatedCache(queryClient);
    router.replace("/login");
  };

  const paidDisplay = currencySummary(overview?.finance?.paidPaymentAmountsByCurrency);
  const nextSteps = overview?.nextSteps || [];

  return <div className={styles.hostLayout}>
    <aside className={styles.sidebar}>
      <a href="/host/dashboard" className={styles.brand}><span className={styles.brandMark}>E</span><span>escape<span>rental</span><small>HOST STUDIO</small></span></a>
      <p className={styles.sideCaption}>WORKSPACE</p>
      <nav className={styles.sideNav} aria-label="Host dashboard navigation">{navigation.map(([label, href, Icon, internal]) => internal ? <Link key={label} href={href} className={`${styles.navItem} ${styles.navActive}`}><Icon size={17} />{label}</Link> : <a key={label} href={href} className={styles.navItem}><Icon size={17} />{label}<span className={styles.externalMark}>↗</span></a>)}</nav>
      <div className={styles.sideHelp}><Activity size={16} /><b>Host support</b><span>Need help with a listing?</span><a href="mailto:support@escaperental.com">Contact support ↗</a></div>
    </aside>

    <div className={styles.mainColumn}>
      <header className={styles.topbar}><div className={styles.crumb}>Host workspace <span>/</span> <b>Overview</b></div><div className={styles.account}><span className={styles.avatar}>{user?.userName?.[0]?.toUpperCase() || "H"}</span><span><b>{user?.userName || "Host account"}</b><small>Host</small></span><button onClick={signOut} aria-label="Sign out"><LogOut size={17} /></button></div></header>
      <section className={styles.content}>
        <header className={styles.pageHeading}><div><span className={styles.eyebrow}>HOST OVERVIEW</span><h1>Good day, {user?.firstName || user?.userName || "host"}</h1><p>Here’s what’s happening across your spaces.</p></div><label className={styles.rangeControl}>Date range<select value={range} onChange={(event) => { const days = Number(event.target.value); setRange(days); setParams(periodFor(days)); }}><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option></select></label></header>
        {error && <div className={styles.errorBox} role="alert"><span>{error}</span>{requestError && <button onClick={() => dashboardQuery.refetch()}>Retry</button>}</div>}
        <section className={styles.metricGrid} aria-label="Host overview metrics">
          <MetricCard label="Properties" value={overview?.properties?.total ?? "—"} note="All host listings" Icon={Building2} loading={loading} />
          <MetricCard label="Active properties" value={overview ? properties.approved ?? 0 : "—"} note="Published and bookable" Icon={Building2} loading={loading} />
          <MetricCard label="Awaiting approval" value={overview ? properties.pending ?? 0 : "—"} note={overview ? `${properties.rejected ?? 0} rejected listings` : "Property status unavailable"} Icon={Clock3} loading={loading} />
          <MetricCard label="Total bookings" value={overview?.bookings?.total ?? "—"} note="Received in this period" Icon={CalendarDays} loading={loading} />
          <MetricCard label="Upcoming stays" value={overview?.bookings?.upcoming ?? "—"} note="Eligible future reservations" Icon={CalendarDays} loading={loading} />
          <MetricCard label="Current stays" value={overview?.bookings?.activeStays ?? "—"} note="Confirmed stays in progress" Icon={CalendarDays} loading={loading} />
          <MetricCard label="Completed bookings" value={overview ? bookingCounts.completed ?? 0 : "—"} note="Completed in this period" Icon={CalendarDays} loading={loading} />
          <MetricCard label="Cancelled bookings" value={overview ? bookingCounts.cancelled ?? 0 : "—"} note="Cancelled in this period" Icon={CalendarDays} loading={loading} />
          <MetricCard label="Guest reviews" value={overview?.reviews?.total ?? "—"} note="Visible reviews in this period" Icon={Star} loading={loading} />
          <MetricCard label="Average rating" value={loading ? "" : overview ? overview.reviews?.total ? Number(overview.reviews.averageRating).toFixed(1) : "No ratings" : "—"} note={`${overview?.reviews?.total ?? 0} visible reviews`} Icon={Star} loading={loading} />
          <MetricCard label="Gross paid amount" value={overview ? paidDisplay : "—"} note="Verified payments by payment date" Icon={CircleDollarSign} loading={loading} />
          <MetricCard label="Host net earnings" value="Unavailable" note="Commission and refund accounting are not modeled" Icon={Wallet} loading={false} />
          <MetricCard label="Payouts" value="Unavailable" note="No payout ledger or provider workflow" Icon={Wallet} loading={false} />
        </section>

        <section className={styles.chartPanels}>
          <article className={styles.panel}><div className={styles.panelHeading}><div><h2>Paid booking value</h2><p>Verified paid payments · grouped by {overview?.paidTrend?.groupBy || params.groupBy}</p></div></div><PaidChart items={overview?.paidTrend?.items} loading={loading} error={Boolean(requestError)} /></article>
          <article className={styles.panel}><div className={styles.panelHeading}><div><h2>Bookings by status</h2><p>Received in this period</p></div></div><BookingStatusChart statuses={bookingCounts} total={periodBookingCount} loading={loading} error={Boolean(requestError)} /></article>
        </section>

        <section className={styles.dataGrid}>
          <article className={styles.panel}><div className={styles.panelHeading}><div><h2>Latest bookings</h2><p>Newest reservations in this period</p></div><a href={`${hostUrl}/dashboard/bookings`}>View all ↗</a></div>
            {requestError ? <div className={styles.chartEmpty}><b>Could not load bookings</b></div> : loading ? <div className={styles.chartLoading}>Loading reservations…</div> : bookings.length ? <div className={styles.tableScroll}><table className={styles.dataTable}><thead><tr><th>Guest</th><th>Property</th><th>Stay</th><th>Status</th><th>Total</th><th>Action</th></tr></thead><tbody>{bookings.map((booking) => <tr key={booking._id}><td>{booking.guest?.userName || "Guest"}</td><td>{booking.property?.title || "Property"}</td><td>{formatDate(booking.checkIn, { month: "short", day: "numeric" })} – {formatDate(booking.checkOut, { month: "short", day: "numeric" })}</td><td><span className={statusClass(booking.status)}>{booking.status}</span></td><td>{formatMoney(booking.pricing?.totalAmount, booking.pricing?.currency)}</td><td>{booking.status === "pending" ? <button className={styles.textButton} disabled={busyId === booking._id} onClick={() => updateBooking(booking._id, "rejected")}>{busyId === booking._id ? "Saving…" : "Reject"}</button> : booking.status === "confirmed" && new Date(booking.checkOut) <= new Date(new Date().toISOString().slice(0, 10)) ? <button className={styles.textButton} disabled={busyId === booking._id} onClick={() => updateBooking(booking._id, "completed")}>Complete</button> : <a href={`${hostUrl}/dashboard/bookings/${booking._id}`} className={styles.textButton}>Details</a>}</td></tr>)}</tbody></table></div> : <div className={styles.chartEmpty}><CalendarDays size={22} /><b>No bookings in this period</b><span>Try a longer date range.</span></div>}
          </article>

          <PropertyStatus overview={overview} loading={loading} error={Boolean(requestError)} />
        </section>

        <section className={styles.nextSteps}><div><h2>Next steps</h2><p>Recommended actions based on your host account.</p></div>{loading ? <span className={styles.muted}>Loading recommendations…</span> : requestError ? <span className={styles.muted}>Recommendations could not be loaded.</span> : nextSteps.length ? <div className={styles.actionList}>{nextSteps.map((step) => <a key={step.id} href={step.href.startsWith("/") ? `${hostUrl}${step.href}` : step.href}><Activity size={15} /><span><b>{step.title}</b><small>{step.description}</small></span></a>)}</div> : <p className={styles.muted}>You’re all caught up. Check back for new booking and review activity.</p>}</section>

        {actionError && <div className={styles.errorBox} role="alert">{actionError}</div>}
        <section className={styles.panel}><div className={styles.panelHeading}><div><h2>Guest reviews</h2><p>Recent feedback for your properties</p></div><a href={`${hostUrl}/dashboard/reviews`}>View all ↗</a></div>
          {requestError ? <div className={styles.chartEmpty}><b>Could not load reviews</b></div> : loading ? <div className={styles.chartLoading}>Loading reviews…</div> : reviews.length ? <div className={styles.reviewList}>{reviews.slice(0, 4).map((review) => <article className={styles.reviewRow} key={review._id}><div><b>{review.guest?.userName || "Guest"}</b><span>{review.property?.title || "Your property"} · {formatDate(review.createdAt)}</span></div><span className={styles.rating}><Star size={14} fill="currentColor" /> {review.rating}/5</span><p>{review.comment}</p>{review.hostResponse?.message && <small className={styles.existingResponse}>Your response: {review.hostResponse.message}</small>}{review.visibility === "visible" && <form onSubmit={(event) => { event.preventDefault(); respond(review._id); }} className={styles.responseForm}><input aria-label={`Response to ${review.guest?.userName || "guest"}`} maxLength={1000} value={responses[review._id] || ""} onChange={(event) => setResponses((current) => ({ ...current, [review._id]: event.target.value }))} placeholder={review.hostResponse?.message ? "Update your response" : "Reply to this guest"} /><button disabled={busyId === review._id || !responses[review._id]?.trim()}>{busyId === review._id ? "Saving…" : review.hostResponse?.message ? "Update reply" : "Reply"}</button></form>}</article>)}</div> : <div className={styles.chartEmpty}><Star size={22} /><b>No guest reviews yet</b><span>Reviews for your properties will appear here.</span></div>}
        </section>
      </section>
    </div>
  </div>;
}
