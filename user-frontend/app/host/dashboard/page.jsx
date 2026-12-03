"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import clientApi from "@/lib/axiosCLietApi";

const metricItems = [
  ["Properties", "properties"],
  ["Pending bookings", "pendingBookings"],
  ["Confirmed stays", "confirmedBookings"],
  ["Completed stays", "completedBookings"],
  ["Visible reviews", "reviews"],
  ["Average rating", "averageRating"],
  ["Paid revenue", "paidRevenue"],
];

function Status({ value }) {
  return <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs capitalize text-slate-700">{value}</span>;
}

export default function HostDashboardPage() {
  const [user, setUser] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [properties, setProperties] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");
  const [responses, setResponses] = useState({});

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [me, overview, propertyList, bookingList, reviewList] = await Promise.all([
        clientApi.get("/users/me"),
        clientApi.get("/dashboard/host"),
        clientApi.get("/property/host/mine", { params: { limit: 8 } }),
        clientApi.get("/bookings/host", { params: { limit: 8 } }),
        clientApi.get("/reviews/host", { params: { limit: 8 } }),
      ]);
      if (!(me.data.data?.roles || [me.data.data?.role]).includes("host")) {
        setError("This account does not have host dashboard access.");
        return;
      }
      setUser(me.data.data);
      setDashboard(overview.data.data);
      setProperties(propertyList.data.data.properties || []);
      setBookings(bookingList.data.data.bookings || []);
      setReviews(reviewList.data.data.reviews || []);
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        setError("Sign in with your host account to open this dashboard.");
      } else {
        setError(requestError.response?.data?.message || "Could not load dashboard data.");
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(load);
  }, [load]);

  const updateBooking = async (bookingId, status) => {
    setBusyId(bookingId);
    setError("");
    try {
      await clientApi.patch(`/bookings/${bookingId}/host-status`, { status });
      await load();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not update booking.");
    } finally {
      setBusyId("");
    }
  };

  const respond = async (reviewId) => {
    const message = responses[reviewId]?.trim();
    if (!message) return;
    setBusyId(reviewId);
    setError("");
    try {
      await clientApi.patch(`/reviews/${reviewId}/response`, { message });
      setResponses((current) => ({ ...current, [reviewId]: "" }));
      await load();
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not save your response.");
    } finally {
      setBusyId("");
    }
  };

  const signOut = async () => {
    await clientApi.post("/users/logout-user").catch(() => {});
    setUser(null);
    setDashboard(null);
  };

  const metrics = dashboard?.metrics || {};

  return (
    <main className="mx-auto min-h-screen max-w-7xl space-y-8 px-4 py-8 sm:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div><p className="text-xs font-bold uppercase tracking-[0.2em] text-rose-500">Host workspace</p><h1 className="mt-1 text-3xl font-semibold">{user ? `Welcome, ${user.userName}` : "Host dashboard"}</h1><p className="mt-2 text-sm text-slate-600">Track your listings, stays, reviews, and earnings.</p></div>
        {user ? <button className="rounded-lg border px-4 py-2 text-sm" onClick={signOut}>Sign out</button> : <Link className="rounded-lg bg-rose-500 px-4 py-2 text-sm font-semibold text-white" href="/login">Sign in</Link>}
      </header>

      {error && <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800" role="alert"><span>{error}</span><button className="underline" onClick={user ? load : undefined}>{user ? "Retry" : ""}</button></div>}
      {loading ? <div className="rounded-xl border bg-white p-8 text-center text-sm text-slate-600" role="status">Loading your dashboard…</div> : user && (
        <>
          <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" aria-label="Host metrics">
            {metricItems.map(([label, key]) => <article key={key} className="rounded-xl border bg-white p-4 shadow-sm"><p className="text-xs text-slate-500">{label}</p><strong className="mt-2 block text-2xl">{key === "paidRevenue" ? `${metrics.currency || "INR"} ${Number(metrics[key] || 0).toLocaleString("en-IN")}` : (metrics[key] ?? "—")}</strong></article>)}
          </section>

          <section className="rounded-xl border bg-white p-5 shadow-sm"><div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-semibold">Your properties</h2><button className="text-sm underline" onClick={load}>Refresh</button></div>{properties.length ? <div className="overflow-x-auto"><table className="w-full min-w-[550px] text-left text-sm"><thead><tr className="border-b text-xs text-slate-500"><th className="p-3">Property</th><th className="p-3">Location</th><th className="p-3">Status</th><th className="p-3">Bookings</th></tr></thead><tbody>{properties.map((property) => <tr className="border-b last:border-0" key={property._id}><td className="p-3 font-medium">{property.title}</td><td className="p-3">{property.city}</td><td className="p-3"><Status value={property.status} /></td><td className="p-3">{property.bookingCount || 0}</td></tr>)}</tbody></table></div> : <p className="py-6 text-center text-sm text-slate-500">You have not created any properties yet.</p>}</section>

          <section className="rounded-xl border bg-white p-5 shadow-sm"><h2 className="mb-4 text-lg font-semibold">Recent bookings</h2>{bookings.length ? <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead><tr className="border-b text-xs text-slate-500"><th className="p-3">Guest</th><th className="p-3">Property</th><th className="p-3">Dates</th><th className="p-3">Amount</th><th className="p-3">Status / action</th></tr></thead><tbody>{bookings.map((booking) => <tr className="border-b last:border-0" key={booking._id}><td className="p-3">{booking.guest?.userName || "Guest"}</td><td className="p-3">{booking.property?.title || "Property"}</td><td className="p-3">{new Date(booking.checkIn).toLocaleDateString()} – {new Date(booking.checkOut).toLocaleDateString()}</td><td className="p-3">{booking.pricing?.currency} {booking.pricing?.totalAmount?.toLocaleString("en-IN")}</td><td className="p-3"><div className="flex flex-wrap items-center gap-2"><Status value={booking.status} />{booking.status === "pending" && <button className="text-xs text-red-700 underline" disabled={busyId === booking._id} onClick={() => updateBooking(booking._id, "rejected")}>Reject</button>}{booking.status === "confirmed" && new Date(booking.checkOut) < new Date(new Date().toDateString()) && <button className="text-xs underline" disabled={busyId === booking._id} onClick={() => updateBooking(booking._id, "completed")}>Mark complete</button>}</div></td></tr>)}</tbody></table></div> : <p className="py-6 text-center text-sm text-slate-500">No bookings yet.</p>}</section>

          <section className="rounded-xl border bg-white p-5 shadow-sm"><h2 className="mb-4 text-lg font-semibold">Guest reviews</h2>{reviews.length ? <div className="space-y-4">{reviews.map((review) => <article className="rounded-lg border p-4" key={review._id}><div className="flex flex-wrap items-center justify-between gap-2"><h3 className="font-medium">{review.property?.title || "Your property"} · {review.rating}/5</h3><span className="text-xs text-slate-500">{review.guest?.userName || "Guest"}</span></div><p className="mt-2 text-sm text-slate-700">{review.comment}</p>{review.hostResponse?.message && <p className="mt-3 rounded-md bg-slate-50 p-3 text-sm"><strong>Your reply: </strong>{review.hostResponse.message}</p>}{review.visibility === "visible" && <div className="mt-3 flex flex-wrap gap-2"><label className="sr-only" htmlFor={`response-${review._id}`}>Write a response</label><input id={`response-${review._id}`} className="min-w-0 flex-1 rounded-md border px-3 py-2 text-sm" maxLength={1000} value={responses[review._id] || ""} onChange={(event) => setResponses((current) => ({ ...current, [review._id]: event.target.value }))} placeholder="Reply to this guest" /><button className="rounded-md bg-slate-900 px-3 py-2 text-sm text-white disabled:opacity-50" disabled={busyId === review._id || !responses[review._id]?.trim()} onClick={() => respond(review._id)}>{busyId === review._id ? "Saving…" : "Reply"}</button></div>}</article>)}</div> : <p className="py-6 text-center text-sm text-slate-500">No guest reviews yet.</p>}</section>
        </>
      )}
    </main>
  );
}
