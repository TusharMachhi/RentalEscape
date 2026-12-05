"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { currentUserQueryKey, useCurrentUser } from "@/features/auth/hooks/useCurrentUser.js";
import { usePropertyCategories } from "@/features/categories/hooks/usePropertyCategories";
import hostService from "@/features/host/services/host.service";

import {
  allowedTypes,
  amenitiesList,
  initial,
  maxImageBytes,
  steps,
  validateHostApplicationStep,
} from "@/features/host/utils/hostApplication";

export default function HostApplicationPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(0);
  const [values, setValues] = useState(initial);
  const [amenities, setAmenities] = useState([]);
  const [cover, setCover] = useState(null);
  const [photos, setPhotos] = useState([]);
  const [error, setError] = useState("");
  const userQuery = useCurrentUser();
  const categoriesQuery = usePropertyCategories();
  const submitMutation = useMutation({
    mutationFn: hostService.submitApplication,
  });
  const coverUrl = useMemo(
    () => (cover ? URL.createObjectURL(cover) : ""),
    [cover],
  );
  const photoUrls = useMemo(
    () => photos.map((file) => URL.createObjectURL(file)),
    [photos],
  );

  useEffect(() => {
    if (userQuery.error?.response?.status === 401)
      router.replace(`/login?next=${encodeURIComponent("/host/apply")}`);
  }, [userQuery.error, router]);
  useEffect(
    () => () => {
      if (coverUrl) URL.revokeObjectURL(coverUrl);
      photoUrls.forEach(URL.revokeObjectURL);
    },
    [coverUrl, photoUrls],
  );

  const user = userQuery.data;
  const categories = Array.isArray(categoriesQuery.data)
    ? categoriesQuery.data
    : [];
  const set = (key, value) =>
    setValues((current) => ({ ...current, [key]: value }));
  const addPhotos = (fileList) => {
    const incoming = Array.from(fileList || []);
    const invalid = incoming.some(
      (file) => !allowedTypes.includes(file.type) || file.size > maxImageBytes,
    );
    const room = Math.max(0, 10 - photos.length);
    if (invalid)
      setError("Use JPEG, PNG, WebP, or AVIF images under 8 MB each.");
    else if (incoming.length > room)
      setError(
        "You can add up to 10 gallery photos, in addition to the cover photo.",
      );
    else setError("");
    setPhotos((current) => [
      ...current,
      ...incoming
        .filter(
          (file) =>
            allowedTypes.includes(file.type) && file.size <= maxImageBytes,
        )
        .slice(0, room),
    ]);
  };

  const validate = (forStep = step) =>
    validateHostApplicationStep(forStep, { values, cover, photos });

  const next = () => {
    const issue = validate();
    if (issue) {
      setError(issue);
      return;
    }
    setError("");
    setStep((current) => Math.min(steps.length - 1, current + 1));
  };

  const submit = async () => {
    const issue = [1, 3, 4, 5, 8, 9, 10, 11, 12].map(validate).find(Boolean);
    if (issue || !cover || photos.length < 4) {
      setError(issue || "Add a cover photo and at least four gallery photos.");
      if (!cover || photos.length < 4) setStep(8);
      return;
    }
    const payload = {
      category: values.category,
      title: values.title.trim(),
      description: values.description.trim(),
      roomType: values.roomType,
      address: [values.address.trim(), values.addressLine2.trim()]
        .filter(Boolean)
        .join(", "),
      city: values.city.trim(),
      state: values.state.trim(),
      country: values.country.trim(),
      postalCode: values.postalCode.trim(),
      location: {
        type: "Point",
        coordinates: [Number(values.longitude), Number(values.latitude)],
      },
      guests: {
        maxGuests: Number(values.maxGuests),
        bedrooms: Number(values.bedrooms),
        beds: Number(values.beds),
        bathrooms: Number(values.bathrooms),
        allowsPets: values.allowsPets,
      },
      amenities,
      pricing: {
        pricePerNight: Number(values.pricePerNight),
        cleaningFee: Number(values.cleaningFee) || 0,
        currency: values.currency,
      },
      bookingRules: {
        instantBooking: values.instantBooking,
        minimumNights: Number(values.minimumNights),
        maximumNights: Number(values.maximumNights),
      },
      houseRules: values.houseRulesText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      checkIn: values.checkIn,
      checkOut: values.checkOut,
      cancellationPolicy: values.cancellationPolicy,
    };
    const form = new FormData();
    Object.entries(payload).forEach(([key, value]) =>
      form.append(
        key,
        typeof value === "object" ? JSON.stringify(value) : String(value),
      ),
    );
    form.append("thumbnail", cover);
    photos.forEach((photo) => form.append("images", photo));
    setError("");
    try {
      const response = await submitMutation.mutateAsync(form);
      queryClient.setQueryData(currentUserQueryKey, (current) =>
        current
          ? { ...current, hostApplication: response?.application }
          : current,
      );
      router.replace("/host/application?submitted=1");
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Could not submit your application. Your form is still available to retry.",
      );
    }
  };

  if (userQuery.isPending)
    return (
      <main className="mx-auto max-w-3xl px-5 py-16">
        Loading your account…
      </main>
    );
  if (!user)
    return (
      <main className="mx-auto max-w-3xl px-5 py-16">
        Redirecting to sign in…
      </main>
    );
  if ((user.roles || [user.role]).includes("host"))
    return (
      <main className="mx-auto max-w-2xl space-y-4 px-5 py-16">
        <h1 className="text-3xl font-semibold">You’re already a host</h1>
        <Link
          className="underline"
          href="/host/dashboard"
        >
          Open Host Dashboard
        </Link>
      </main>
    );
  if (user.hostApplication?.status === "pending")
    return (
      <main className="mx-auto max-w-2xl space-y-4 px-5 py-16">
        <h1 className="text-3xl font-semibold">
          Your application is under review
        </h1>
        <p>
          We’ll update this page when an administrator reviews your property.
        </p>
        <Link className="underline" href="/host/application">
          View application status
        </Link>
      </main>
    );

  const input = (key, label, type = "text", attrs = {}) => (
    <label key={key} className="grid gap-1 text-sm font-medium">
      {label}
      <input
        className="rounded-xl border px-3 py-2.5 font-normal"
        type={type}
        value={values[key]}
        min={attrs.min}
        max={attrs.max}
        maxLength={attrs.maxLength}
        onChange={(event) => set(key, event.target.value)}
      />
    </label>
  );
  const counter = (key, label, min) => (
    <div key={key} className="flex items-center justify-between border-b py-4">
      <span>{label}</span>
      <div className="flex items-center gap-4">
        <button
          type="button"
          className="h-9 w-9 rounded-full border disabled:opacity-40"
          disabled={Number(values[key]) <= min}
          onClick={() => set(key, Math.max(min, Number(values[key]) - 1))}
          aria-label={`Decrease ${label}`}
        >
          −
        </button>
        <output>{values[key]}</output>
        <button
          type="button"
          className="h-9 w-9 rounded-full border"
          onClick={() => set(key, Number(values[key]) + 1)}
          aria-label={`Increase ${label}`}
        >
          +
        </button>
      </div>
    </div>
  );

  return (
    <main className="mx-auto min-h-[75vh] max-w-4xl space-y-6 px-5 py-8">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[.18em] text-rose-500">
          BECOME A HOST · STEP {step + 1} OF {steps.length}
        </p>
        <h1 className="mt-2 text-3xl font-semibold">{steps[step]}</h1>
        <div className="mt-4 h-1.5 rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-rose-500 transition-all"
            style={{ width: `${((step + 1) / steps.length) * 100}%` }}
          />
        </div>
      </header>
      {error && (
        <p
          role="alert"
          className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </p>
      )}
      {categoriesQuery.isError && step === 1 && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          Property categories could not be loaded.{" "}
          <button
            className="underline"
            onClick={() => categoriesQuery.refetch()}
          >
            Try again
          </button>
        </p>
      )}
      <section className="space-y-5 rounded-2xl border bg-white p-5 sm:p-8">
        {step === 0 && (
          <div className="grid items-center gap-8 py-8 sm:grid-cols-2">
            <div>
              <p className="text-sm font-medium">Step 1</p>
              <h2 className="mt-3 text-4xl font-semibold">
                Tell us about your place
              </h2>
              <p className="mt-4 text-gray-600">
                First we’ll learn about your property and where guests will
                stay. Then you’ll add amenities, photos, and booking details.
              </p>
            </div>
            <div className="grid h-56 place-items-center rounded-3xl bg-rose-50 text-8xl">
              ⌂
            </div>
          </div>
        )}
        {step === 1 && (
          <>
            <p className="text-gray-600">
              Which of these best describes your place?
            </p>
            {categoriesQuery.isPending ? (
              <p>Loading property categories…</p>
            ) : (
              <div className="grid gap-3 sm:grid-cols-3">
                {categories.map((category) => (
                  <button
                    type="button"
                    key={category._id}
                    onClick={() => set("category", category._id)}
                    className={`rounded-xl border p-4 text-left ${values.category === category._id ? "border-black bg-slate-50 ring-1 ring-black" : ""}`}
                  >
                    {category.name || category.title || category.category}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
        {step === 2 && (
          <div className="mx-auto grid max-w-2xl gap-3">
            {[
              [
                "entire_place",
                "An entire place",
                "Guests have the whole place to themselves.",
              ],
              [
                "private_room",
                "A room",
                "Guests have their own room, plus access to shared spaces.",
              ],
              [
                "shared_room",
                "A shared room",
                "Guests share a room with others.",
              ],
            ].map(([key, title, detail]) => (
              <button
                type="button"
                key={key}
                onClick={() => set("roomType", key)}
                className={`flex items-center justify-between rounded-xl border p-5 text-left ${values.roomType === key ? "border-black bg-slate-50 ring-1 ring-black" : ""}`}
              >
                <span>
                  <strong>{title}</strong>
                  <small className="mt-1 block text-gray-500">{detail}</small>
                </span>
                <span aria-hidden="true">⌂</span>
              </button>
            ))}
          </div>
        )}
        {step === 3 && (
          <>
            <p className="text-gray-600">
              Your exact address is shared with guests after they book.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {input("address", "Street address")}
              {input("addressLine2", "Apartment, suite, etc. (optional)")}
              {input("city", "City")}
              {input("state", "State / region")}
              {input("country", "Country / region")}
              {input("postalCode", "PIN / postal code")}
            </div>
          </>
        )}
        {step === 4 && (
          <>
            <h2 className="text-xl font-semibold">
              Is the pin in the right spot?
            </h2>
            <p className="text-gray-600">
              Enter the map coordinates. Latitude and longitude are required for
              nearby search.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {input("latitude", "Latitude", "number", { min: -90, max: 90 })}
              {input("longitude", "Longitude", "number", {
                min: -180,
                max: 180,
              })}
            </div>
          </>
        )}
        {step === 5 && (
          <>
            <p className="text-gray-600">
              Share the overnight guest capacity and basics about your place.
            </p>
            {counter("maxGuests", "Overnight guests", 1)}
            {counter("bedrooms", "Bedrooms", 0)}
            {counter("beds", "Beds", 1)}
            {counter("bathrooms", "Bathrooms", 1)}
            <label className="flex items-center gap-3 pt-2">
              <input
                type="checkbox"
                checked={values.allowsPets}
                onChange={(event) => set("allowsPets", event.target.checked)}
              />{" "}
              Pets allowed
            </label>
          </>
        )}
        {step === 6 && (
          <div className="grid items-center gap-8 py-8 sm:grid-cols-2">
            <div>
              <p className="text-sm font-medium">Step 2</p>
              <h2 className="mt-3 text-4xl font-semibold">
                Make your place stand out
              </h2>
              <p className="mt-4 text-gray-600">
                Add the amenities your place offers, at least five photos, a
                title, and a helpful description.
              </p>
            </div>
            <div className="grid h-56 place-items-center rounded-3xl bg-amber-50 text-7xl">
              ✦
            </div>
          </div>
        )}
        {step === 7 && (
          <>
            <p className="text-gray-600">
              Tell guests which amenities they’ll find at your place.
            </p>
            {amenitiesList.map(([group, ...items]) => (
              <div key={group}>
                <h2 className="mb-2 font-medium">{group}</h2>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {items.map((item) => (
                    <label
                      key={item}
                      className="flex items-center gap-2 rounded-lg border p-3 text-sm"
                    >
                      <input
                        type="checkbox"
                        checked={amenities.includes(item)}
                        onChange={() =>
                          setAmenities((current) =>
                            current.includes(item)
                              ? current.filter((entry) => entry !== item)
                              : [...current, item],
                          )
                        }
                      />
                      {item}
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </>
        )}
        {step === 8 && (
          <>
            <p className="text-gray-600">
              Add a cover and at least four gallery photos. JPEG, PNG, WebP, or
              AVIF under 8 MB each. Up to 10 gallery photos.
            </p>
            <label className="grid gap-2 rounded-xl border border-dashed p-4">
              Cover photo
              {coverUrl && (
                <Image
                  src={coverUrl}
                  alt="Cover preview"
                  width={800}
                  height={400}
                  unoptimized
                  className="h-48 w-full rounded-xl object-cover"
                />
              )}
              <input
                type="file"
                accept={allowedTypes.join(",")}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  if (
                    !allowedTypes.includes(file.type) ||
                    file.size > maxImageBytes
                  ) {
                    setError("Use a supported image under 8 MB.");
                    return;
                  }
                  setCover(file);
                  setError("");
                  event.target.value = "";
                }}
              />
            </label>
            {cover && (
              <button
                type="button"
                className="text-sm underline"
                onClick={() => setCover(null)}
              >
                Remove cover
              </button>
            )}
            <label className="grid gap-2">
              Gallery photos
              <input
                type="file"
                multiple
                accept={allowedTypes.join(",")}
                onChange={(event) => {
                  addPhotos(event.target.files);
                  event.target.value = "";
                }}
              />
            </label>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {photoUrls.map((url, index) => (
                <div key={`${url}-${index}`} className="relative">
                  <Image
                    src={url}
                    alt={`Property gallery photo ${index + 1}`}
                    width={240}
                    height={160}
                    unoptimized
                    className="h-28 w-full rounded-lg object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setPhotos((current) =>
                        current.filter((_, photoIndex) => photoIndex !== index),
                      )
                    }
                    className="absolute right-1 top-1 rounded-full bg-white px-2 py-1 text-xs"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
            <p className="text-sm text-gray-500">
              {photos.length + (cover ? 1 : 0)} of 5 minimum photos selected
            </p>
          </>
        )}
        {step === 9 && (
          <>
            <p className="text-gray-600">
              Short titles work best. You can change it later.
            </p>
            {input("title", "Listing title", "text", { maxLength: 150 })}
            <p className="text-right text-xs text-gray-500">
              {values.title.length}/150
            </p>
          </>
        )}
        {step === 10 && (
          <>
            <p className="text-gray-600">
              What makes your place special? Share what guests can expect.
            </p>
            <label className="grid gap-2 text-sm font-medium">
              Description
              <textarea
                className="rounded-xl border px-3 py-2.5 font-normal"
                rows={8}
                maxLength={5000}
                value={values.description}
                onChange={(event) => set("description", event.target.value)}
              />
              <span className="text-right text-xs text-gray-500">
                {values.description.length}/5000
              </span>
            </label>
          </>
        )}
        {step === 11 && (
          <>
            <p className="text-gray-600">
              Choose whether guests can book automatically and the allowed stay
              length.
            </p>
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={values.instantBooking}
                onChange={(event) =>
                  set("instantBooking", event.target.checked)
                }
              />{" "}
              Use Instant Book
            </label>
            <div className="grid gap-4 sm:grid-cols-2">
              {input("minimumNights", "Minimum nights", "number", { min: 1 })}
              {input("maximumNights", "Maximum nights", "number", { min: 1 })}
            </div>
          </>
        )}
        {step === 12 && (
          <>
            <p className="text-gray-600">
              Set your base nightly price and cleaning fee.
            </p>
            <div className="grid gap-4 sm:grid-cols-3">
              {input("pricePerNight", "Price per night", "number", { min: 1 })}
              {input("cleaningFee", "Cleaning fee", "number", { min: 0 })}
              <label className="grid gap-1 text-sm font-medium">
                Currency
                <select
                  className="rounded-xl border px-3 py-2.5"
                  value={values.currency}
                  onChange={(event) => set("currency", event.target.value)}
                >
                  {["INR", "USD", "EUR", "GBP"].map((currency) => (
                    <option key={currency}>{currency}</option>
                  ))}
                </select>
              </label>
            </div>
          </>
        )}
        {step === 13 && (
          <>
            <p className="text-gray-600">
              Set expectations for guests before they book.
            </p>
            <div className="grid gap-4 sm:grid-cols-2">
              {input("checkIn", "Check-in time", "time")}
              {input("checkOut", "Check-out time", "time")}
            </div>
            <label className="grid gap-1 text-sm font-medium">
              Cancellation policy
              <select
                className="rounded-xl border px-3 py-2.5"
                value={values.cancellationPolicy}
                onChange={(event) =>
                  set("cancellationPolicy", event.target.value)
                }
              >
                <option value="flexible">Flexible</option>
                <option value="moderate">Moderate</option>
                <option value="strict">Strict</option>
              </select>
            </label>
            <label className="grid gap-1 text-sm font-medium">
              House rules, one per line
              <textarea
                className="rounded-xl border px-3 py-2.5 font-normal"
                rows={4}
                value={values.houseRulesText}
                onChange={(event) => set("houseRulesText", event.target.value)}
              />
            </label>
          </>
        )}
        {step === 14 && (
          <>
            <p className="text-gray-600">
              Review the complete property submission. An administrator must
              approve it before it appears in public search.
            </p>
            {coverUrl && (
              <Image
                src={coverUrl}
                alt="Cover preview"
                width={900}
                height={450}
                unoptimized
                className="h-56 w-full rounded-xl object-cover"
              />
            )}
            <dl className="grid gap-3 sm:grid-cols-2">
              {[
                [
                  "Category",
                  categories.find(
                    (category) => category._id === values.category,
                  )?.name,
                ],
                ["Property type", values.roomType.replaceAll("_", " ")],
                [
                  "Location",
                  `${values.address} ${values.addressLine2}, ${values.city}, ${values.state}, ${values.country} ${values.postalCode}`,
                ],
                ["Coordinates", `${values.latitude}, ${values.longitude}`],
                [
                  "Capacity",
                  `${values.maxGuests} guests · ${values.bedrooms} bedrooms · ${values.beds} beds · ${values.bathrooms} baths`,
                ],
                ["Pets", values.allowsPets ? "Allowed" : "Not allowed"],
                ["Title", values.title],
                ["Description", values.description],
                ["Amenities", amenities.join(", ") || "None selected"],
                ["Photos", `${photos.length + (cover ? 1 : 0)} total`],
                [
                  "Booking",
                  `${values.instantBooking ? "Instant Book" : "Request to book"} · ${values.minimumNights}–${values.maximumNights} nights`,
                ],
                [
                  "Price",
                  `${values.currency} ${values.pricePerNight} per night · cleaning ${values.cleaningFee}`,
                ],
                ["Check-in/out", `${values.checkIn} / ${values.checkOut}`],
                ["Cancellation", values.cancellationPolicy],
                ["House rules", values.houseRulesText || "None"],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-slate-50 p-3">
                  <dt className="text-xs text-gray-500">{label}</dt>
                  <dd className="mt-1 break-words font-medium capitalize">
                    {value || "—"}
                  </dd>
                </div>
              ))}
            </dl>
          </>
        )}
      </section>
      <footer className="flex items-center justify-between">
        <button
          type="button"
          className="rounded-xl border px-5 py-3"
          disabled={step === 0 || submitMutation.isPending}
          onClick={() => {
            setError("");
            setStep((current) => current - 1);
          }}
        >
          Back
        </button>
        <span className="text-sm text-gray-500">
          Step {step + 1} of {steps.length}
        </span>
        {step < steps.length - 1 ? (
          <button
            type="button"
            className="rounded-xl bg-slate-900 px-6 py-3 font-semibold text-white"
            onClick={next}
          >
            Next
          </button>
        ) : (
          <button
            type="button"
            className="rounded-xl bg-rose-500 px-6 py-3 font-semibold text-white disabled:opacity-50"
            disabled={submitMutation.isPending}
            onClick={submit}
          >
            {submitMutation.isPending ? "Submitting…" : "Submit for review"}
          </button>
        )}
      </footer>
    </main>
  );
}
