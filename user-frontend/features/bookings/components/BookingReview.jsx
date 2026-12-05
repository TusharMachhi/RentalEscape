"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { format } from "date-fns";
import { useBooking } from "@/features/bookings/hooks/useBookings";
import {
  createPaymentOrder,
  verifyPayment,
} from "@/features/bookings/services/booking.service";

const loadCheckout = () =>
  new Promise((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const existing = document.querySelector(
      'script[src="https://checkout.razorpay.com/v1/checkout.js"]',
    );
    if (existing) {
      existing.addEventListener("load", resolve, { once: true });
      existing.addEventListener("error", reject, { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = resolve;
    script.onerror = reject;
    document.body.appendChild(script);
  });

export default function BookingReview({ bookingId }) {
  const router = useRouter();
  const { data: booking, isLoading, error } = useBooking(bookingId);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (error?.response?.status === 401)
      router.replace(`/login?next=/booking/review/${bookingId}`);
  }, [error, router, bookingId]);

  const pay = async () => {
    setBusy(true);
    setMessage("");
    try {
      const { checkout } = await createPaymentOrder(bookingId);
      await loadCheckout();
      const razorpay = new window.Razorpay({
        key: checkout.keyId,
        order_id: checkout.orderId,
        amount: checkout.amount,
        currency: checkout.currency,
        name: "EscapeRental",
        description: `Booking ${bookingId}`,
        image: booking.property?.thumbnail?.secureUrl,
        handler: async (response) => {
          try {
            await verifyPayment({
              providerOrderId: response.razorpay_order_id,
              providerPaymentId: response.razorpay_payment_id,
              providerSignature: response.razorpay_signature,
            });
            router.replace(`/booking/confirmation/${bookingId}`);
          } catch (verifyError) {
            router.replace(
              `/booking/payment-failed?booking=${bookingId}&reason=${encodeURIComponent(verifyError.response?.data?.message || "Payment verification is pending")}`,
            );
          }
        },
        modal: {
          ondismiss: () => {
            setBusy(false);
            setMessage(
              "Checkout was closed. Your reservation hold remains active for 15 minutes.",
            );
          },
        },
        theme: { color: "#f43f5e" },
      });
      razorpay.on("payment.failed", (response) =>
        router.replace(
          `/booking/payment-failed?booking=${bookingId}&reason=${encodeURIComponent(response.error?.description || "Payment failed")}`,
        ),
      );
      razorpay.open();
    } catch (checkoutError) {
      setMessage(
        checkoutError.response?.data?.message ||
          "Could not start checkout. Please try again.",
      );
      setBusy(false);
    }
  };

  if (isLoading || !booking)
    return (
      <main className="mx-auto max-w-3xl px-5 py-12">
        {error ? (
          <p role="alert">
            {error.response?.data?.message || "Could not load booking."}
          </p>
        ) : (
          <p role="status">Loading booking…</p>
        )}
      </main>
    );

  const { pricing, property } = booking;
  const money = new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: pricing.currency || "INR",
    maximumFractionDigits: 2,
  });
  return (
    <main className="mx-auto max-w-3xl space-y-6 px-5 py-10">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[.2em] text-rose-500">
          BOOKING REVIEW
        </p>
        <h1 className="mt-2 text-3xl font-semibold">Review your stay</h1>
        <p className="mt-2 text-sm text-gray-600">
          Your dates are held for 15 minutes while you complete payment.
        </p>
      </header>
      {message && (
        <p
          role="status"
          className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900"
        >
          {message}
        </p>
      )}
      <section className="grid gap-5 rounded-2xl border p-5 sm:grid-cols-[180px_1fr]">
        {property?.thumbnail?.secureUrl && (
          <Image
            src={property.thumbnail.secureUrl}
            alt={property.title}
            width={176}
            height={144}
            className="h-36 w-full rounded-xl object-cover sm:w-44"
          />
        )}
        <div>
          <h2 className="text-xl font-semibold">
            {property?.title || "Your stay"}
          </h2>
          <p className="mt-1 text-sm text-gray-600">
            {property?.city}, {property?.country}
          </p>
          <p className="mt-4">
            {format(new Date(booking.checkIn), "EEE, d MMM yyyy")} –{" "}
            {format(new Date(booking.checkOut), "EEE, d MMM yyyy")}
          </p>
          <p className="mt-1 text-sm">
            {pricing.nights} nights ·{" "}
            {booking.guests.adults + booking.guests.children} guests
            {booking.guests.infants
              ? ` · ${booking.guests.infants} infants`
              : ""}
            {booking.guests.pets ? ` · ${booking.guests.pets} pets` : ""}
          </p>
        </div>
      </section>
      <section className="space-y-3 rounded-2xl border p-5">
        <h2 className="font-semibold">Price details</h2>
        <div className="flex justify-between text-sm">
          <span>
            {money.format(pricing.pricePerNight)} × {pricing.nights} nights
          </span>
          <span>{money.format(pricing.subtotal)}</span>
        </div>
        {pricing.cleaningFee > 0 && (
          <div className="flex justify-between text-sm">
            <span>Cleaning fee</span>
            <span>{money.format(pricing.cleaningFee)}</span>
          </div>
        )}
        {pricing.serviceFee > 0 && (
          <div className="flex justify-between text-sm">
            <span>Service fee</span>
            <span>{money.format(pricing.serviceFee)}</span>
          </div>
        )}
        {pricing.discount > 0 && (
          <div className="flex justify-between text-sm">
            <span>Discount</span>
            <span>−{money.format(pricing.discount)}</span>
          </div>
        )}
        <div className="flex justify-between border-t pt-3 font-semibold">
          <span>Total</span>
          <span>{money.format(pricing.totalAmount)}</span>
        </div>
      </section>
      <section className="rounded-2xl bg-slate-50 p-5 text-sm">
        <h2 className="font-semibold">Cancellation policy</h2>
        <p className="mt-1 capitalize">
          {property?.cancellationPolicy || "Moderate"}
        </p>
        <p className="mt-1 text-gray-600">
          Cancellation eligibility and any refund depend on the property policy.
          Contact support for refund questions.
        </p>
      </section>
      <button
        onClick={pay}
        disabled={busy || booking.status !== "pending"}
        className="w-full rounded-xl bg-rose-500 px-5 py-3 font-semibold text-white disabled:opacity-50"
      >
        {busy
          ? "Opening secure checkout…"
          : `Pay ${money.format(pricing.totalAmount)}`}
      </button>
      <p className="text-center text-sm text-gray-500">
        Secure payment powered by Razorpay ·{" "}
        <Link className="underline" href="/bookings">
          My bookings
        </Link>
      </p>
    </main>
  );
}
