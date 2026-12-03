"use client";

import { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { propertyApi } from "@/services/properties.api.js";
import { usePropertyAction, usePropertyCategories } from "@/hooks/use-properties.js";
import PropertyImageManager from "@/components/properties/PropertyImageManager.jsx";
import { Button, ErrorState, PageHeader, Panel } from "@/components/common/ui.js";
import { unwrapList } from "@/utils/format.js";

export default function EditPropertyPage() {
  const { id } = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["host-property", id],
    queryFn: ({ signal }) => propertyApi.get(id, signal),
    enabled: Boolean(id),
  });
  const categoriesQuery = usePropertyCategories();
  const update = usePropertyAction(propertyApi.update);
  const [form, setForm] = useState(null);
  const [newImages, setNewImages] = useState([]);
  const [removedImageIds, setRemovedImageIds] = useState([]);
  const [replacements, setReplacements] = useState({});
  const [pendingThumbnail, setPendingThumbnail] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(null);
  const [success, setSuccess] = useState("");

  const base = query.data ? {
    ...query.data,
    guests: { ...query.data.guests },
    pricing: { ...query.data.pricing },
    bookingRules: { ...query.data.bookingRules },
    amenities: query.data.amenities || [],
    houseRules: query.data.houseRules || [],
  } : null;
  const property = form || base;

  function setField(key, value) {
    setSuccess("");
    setForm((current) => ({ ...base, ...current, [key]: value }));
  }

  function setNestedField(key, field, value) {
    setSuccess("");
    setForm((current) => ({ ...base, ...current, [key]: { ...base?.[key], ...current?.[key], [field]: value } }));
  }

  function resetImageChanges() {
    setNewImages([]);
    setRemovedImageIds([]);
    setReplacements({});
    setPendingThumbnail(null);
  }

  async function save(event) {
    event.preventDefault();
    if (!property) return;

    const data = new FormData();
    for (const key of ["category", "title", "description", "roomType", "address", "city", "state", "country", "postalCode", "checkIn", "checkOut", "cancellationPolicy"]) {
      if (property[key] === undefined) continue;
      const value = key === "category" ? (property.category?._id || property.category) : property[key];
      data.append(key, value);
    }
    data.append("location", JSON.stringify(property.location));
    data.append("guests", JSON.stringify({
      ...property.guests,
      maxGuests: Number(property.guests.maxGuests),
      bedrooms: Number(property.guests.bedrooms),
      beds: Number(property.guests.beds),
      bathrooms: Number(property.guests.bathrooms),
    }));
    data.append("amenities", JSON.stringify(property.amenities));
    data.append("pricing", JSON.stringify({
      ...property.pricing,
      pricePerNight: Number(property.pricing.pricePerNight),
      cleaningFee: Number(property.pricing.cleaningFee),
    }));
    data.append("bookingRules", JSON.stringify({
      ...property.bookingRules,
      minimumNights: Number(property.bookingRules.minimumNights),
      maximumNights: Number(property.bookingRules.maximumNights),
    }));
    data.append("houseRules", JSON.stringify(property.houseRules));
    data.append("removeImages", JSON.stringify(removedImageIds));

    const replacementIds = Object.keys(replacements).filter((publicId) => !removedImageIds.includes(publicId));
    data.append("replaceImageIds", JSON.stringify(replacementIds));
    replacementIds.forEach((publicId) => data.append("replacementImages", replacements[publicId]));
    newImages.forEach((file) => data.append("images", file));
    if (pendingThumbnail) data.append("thumbnail", pendingThumbnail);

    setSuccess("");
    setUploadProgress(0);
    try {
      const updated = await update.mutateAsync({
        id,
        formData: data,
        onUploadProgress: (event) => {
          if (event.total) setUploadProgress(Math.round((event.loaded / event.total) * 100));
        },
      });
      queryClient.setQueryData(["host-property", id], updated);
      setForm(null);
      resetImageChanges();
      setSuccess("Your changes are saved. The listing is now a draft and can be submitted for review when ready.");
    } catch {
      // The mutation error is shown below; pending files remain available for retry.
    } finally {
      setUploadProgress(null);
    }
  }

  return <>
    <PageHeader eyebrow="LISTING DETAILS" title="Edit property" description="Review your photos and listing details. Save your changes when they are ready." />
    {query.isError ? <ErrorState error={query.error} onRetry={() => query.refetch()} />
      : query.isPending || !property ? <Panel><div className="state-box">Loading property…</div></Panel>
        : <Panel><form className="listing-form" onSubmit={save}>
          <fieldset>
            <legend>About your place</legend>
            <label>Property title<input required minLength={5} maxLength={150} value={property.title || ""} onChange={(event) => setField("title", event.target.value)} /></label>
            <label>Description<textarea required minLength={20} maxLength={5000} rows={5} value={property.description || ""} onChange={(event) => setField("description", event.target.value)} /></label>
            <label>Property category<select value={property.category?._id || property.category || ""} onChange={(event) => setField("category", event.target.value)}>{unwrapList(categoriesQuery.data, "categories").map((category) => <option key={category._id} value={category._id}>{category.name || category.title}</option>)}</select></label>
            <label>Room type<select value={property.roomType} onChange={(event) => setField("roomType", event.target.value)}><option value="entire_place">Entire place</option><option value="private_room">Private room</option><option value="shared_room">Shared room</option></select></label>
          </fieldset>

          <fieldset>
            <legend>Location</legend>
            <div className="field-grid">
              {[["address", "Street address"], ["city", "City"], ["state", "State"], ["country", "Country"], ["postalCode", "Postal code"]].map(([key, label]) => <label key={key}>{label}<input required value={property[key] || ""} onChange={(event) => setField(key, event.target.value)} /></label>)}
              <label>Latitude<input type="number" step="any" value={property.location?.coordinates?.[1] ?? ""} onChange={(event) => setNestedField("location", "coordinates", [Number(property.location?.coordinates?.[0] || 0), Number(event.target.value)])} /></label>
              <label>Longitude<input type="number" step="any" value={property.location?.coordinates?.[0] ?? ""} onChange={(event) => setNestedField("location", "coordinates", [Number(event.target.value), Number(property.location?.coordinates?.[1] || 0)])} /></label>
            </div>
          </fieldset>

          <fieldset>
            <legend>Space and capacity</legend>
            <div className="field-grid">{[["maxGuests", "Guests", 1], ["bedrooms", "Bedrooms", 0], ["beds", "Beds", 1], ["bathrooms", "Bathrooms", 1]].map(([field, label, min]) => <label key={field}>{label}<input type="number" min={min} step={field === "bathrooms" ? "0.5" : "1"} value={property.guests?.[field] ?? min} onChange={(event) => setNestedField("guests", field, Number(event.target.value))} /></label>)}</div>
            <label className="check-label"><input type="checkbox" checked={Boolean(property.guests?.allowsPets)} onChange={(event) => setNestedField("guests", "allowsPets", event.target.checked)} /> Pets allowed</label>
          </fieldset>

          <fieldset>
            <legend>Amenities and house rules</legend>
            <label>Amenities (comma separated)<textarea rows={3} value={(property.amenities || []).join(", ")} onChange={(event) => setField("amenities", event.target.value.split(",").map((item) => item.trim()).filter(Boolean))} /></label>
            <label>House rules (one per line)<textarea rows={3} value={(property.houseRules || []).join("\n")} onChange={(event) => setField("houseRules", event.target.value.split("\n").map((item) => item.trim()).filter(Boolean))} /></label>
          </fieldset>

          <fieldset>
            <legend>Pricing and booking rules</legend>
            <div className="field-grid">
              <label>Price per night<input type="number" min="0" required value={property.pricing?.pricePerNight ?? 0} onChange={(event) => setNestedField("pricing", "pricePerNight", event.target.value)} /></label>
              <label>Cleaning fee<input type="number" min="0" value={property.pricing?.cleaningFee ?? 0} onChange={(event) => setNestedField("pricing", "cleaningFee", event.target.value)} /></label>
              <label>Currency<input maxLength={3} value={property.pricing?.currency || "INR"} onChange={(event) => setNestedField("pricing", "currency", event.target.value.toUpperCase())} /></label>
              <label>Minimum nights<input type="number" min="1" value={property.bookingRules?.minimumNights || 1} onChange={(event) => setNestedField("bookingRules", "minimumNights", event.target.value)} /></label>
              <label>Maximum nights<input type="number" min="1" value={property.bookingRules?.maximumNights || 30} onChange={(event) => setNestedField("bookingRules", "maximumNights", event.target.value)} /></label>
              <label>Check-in<input type="time" value={property.checkIn || "14:00"} onChange={(event) => setField("checkIn", event.target.value)} /></label>
              <label>Check-out<input type="time" value={property.checkOut || "11:00"} onChange={(event) => setField("checkOut", event.target.value)} /></label>
              <label>Cancellation policy<select value={property.cancellationPolicy || "moderate"} onChange={(event) => setField("cancellationPolicy", event.target.value)}>{["flexible", "moderate", "strict"].map((value) => <option key={value}>{value}</option>)}</select></label>
            </div>
            <label className="check-label"><input type="checkbox" checked={Boolean(property.bookingRules?.instantBooking)} onChange={(event) => setNestedField("bookingRules", "instantBooking", event.target.checked)} /> Instant booking</label>
          </fieldset>

          <PropertyImageManager
            thumbnail={property.thumbnail}
            images={property.images || []}
            newImages={newImages}
            removedImageIds={removedImageIds}
            replacements={replacements}
            pendingThumbnail={pendingThumbnail}
            saving={update.isPending}
            onThumbnailSelect={setPendingThumbnail}
            onThumbnailCancel={() => setPendingThumbnail(null)}
            onAddImages={(files) => setNewImages((current) => [...current, ...files])}
            onRemoveNewImage={(index) => setNewImages((current) => current.filter((_, currentIndex) => currentIndex !== index))}
            onReplaceImage={(publicId, file) => setReplacements((current) => {
              const next = { ...current };
              if (file) next[publicId] = file;
              else delete next[publicId];
              return next;
            })}
            onRemoveExistingImage={(publicId) => {
              setRemovedImageIds((current) => [...current, publicId]);
              setReplacements((current) => { const next = { ...current }; delete next[publicId]; return next; });
            }}
            onRestoreExistingImage={(publicId) => setRemovedImageIds((current) => current.filter((value) => value !== publicId))}
          />

          {uploadProgress !== null && <div className="image-upload-progress" role="status"><div><span>Sending your changes</span><b>{uploadProgress}%</b></div><progress max="100" value={uploadProgress} /></div>}
          {success && <p className="notice success-notice" role="status">{success}</p>}
          {update.isError && <p className="field-error" role="alert">{update.error?.response?.data?.message || update.error?.message || "Could not save the property. Your selected photos are still here; try again."}</p>}
          <div className="form-actions"><Button type="button" variant="outline" disabled={update.isPending} onClick={() => router.back()}>Cancel</Button><Button type="submit" disabled={update.isPending}>{update.isPending ? "Saving changes…" : "Save changes"}</Button></div>
        </form></Panel>}
  </>;
}
