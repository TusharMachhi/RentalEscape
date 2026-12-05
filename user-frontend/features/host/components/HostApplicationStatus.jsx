"use client";

import { useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useHostApplication } from "@/features/host/hooks/useHostData";

export default function HostApplicationStatus() {
  const router = useRouter();
  const query = useHostApplication();

  useEffect(() => {
    if (query.error?.response?.status === 401)
      router.replace("/login?next=/host/application");
  }, [query.error, router]);

  if (query.isPending)
    return (
      <main className="mx-auto max-w-2xl px-5 py-16">
        Loading application status…
      </main>
    );
  if (query.isError)
    return (
      <main className="mx-auto max-w-2xl px-5 py-16" role="alert">
        {query.error?.response?.data?.message ||
          "Could not load application status."}
      </main>
    );

  const application = query.data || { status: "not_started" };
  const property = application.property;
  const title =
    {
      pending: "Your application is under review",
      submitting: "Your submission is being processed",
      approved: "Your host account is approved",
      rejected: "Changes are needed",
      not_started: "Start hosting on EscapeRental",
    }[application.status] || "Host application status";

  return (
    <main className="mx-auto max-w-2xl space-y-5 px-5 py-12">
      <p className="text-xs font-semibold uppercase tracking-[.18em] text-rose-500">
        HOST APPLICATION
      </p>
      <h1 className="text-3xl font-semibold">{title}</h1>
      {["pending", "submitting"].includes(application.status) && (
        <p className="text-gray-600">
          {application.status === "submitting"
            ? "Your property photos and details are being saved. Check back shortly for the review status."
            : "An administrator is reviewing your property submission. You can continue using your EscapeRental guest account while it’s under review."}
        </p>
      )}
      {application.status === "rejected" && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
          <h2 className="font-semibold">Review feedback</h2>
          <p className="mt-1 text-sm">
            {application.rejectionReason ||
              property?.rejectionReason ||
              "Please update your submission and send it for review again."}
          </p>
        </div>
      )}
      {property && (
        <section className="grid gap-4 rounded-2xl border p-4 sm:grid-cols-[140px_1fr]">
          {property.thumbnail?.secureUrl && (
            <Image
              src={property.thumbnail.secureUrl}
              alt={property.title}
              width={140}
              height={112}
              className="h-28 w-full rounded-xl object-cover"
            />
          )}
          <div>
            <h2 className="font-semibold">{property.title}</h2>
            <p>
              {property.city}, {property.country}
            </p>
            <p className="mt-1 text-sm capitalize text-gray-500">
              Property status: {property.status}
            </p>
          </div>
        </section>
      )}
      {application.status === "rejected" ||
      application.status === "not_started" ? (
        <Link
          href="/host/apply"
          className="inline-flex rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white"
        >
          {application.status === "rejected"
            ? "Resubmit application"
            : "Become a Host"}
        </Link>
      ) : application.status === "approved" ? (
        <Link
          className="inline-flex rounded-xl bg-slate-900 px-5 py-3 font-semibold text-white"
          href="/host/dashboard"
        >
          Open Host Dashboard
        </Link>
      ) : (
        <Link href="/" className="inline-flex rounded-xl border px-5 py-3">
          Back to EscapeRental
        </Link>
      )}
    </main>
  );
}
