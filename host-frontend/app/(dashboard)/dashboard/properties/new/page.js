"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  BedDouble,
  Building,
  Building2,
  CalendarCheck,
  Camera,
  Car,
  Castle,
  Check,
  CircleHelp,
  Coffee,
  Dumbbell,
  Flame,
  Heart,
  House,
  ImagePlus,
  Info,
  MapPin,
  Minus,
  Mountain,
  PawPrint,
  Plus,
  Refrigerator,
  Search,
  Shield,
  ShieldAlert,
  Ship,
  Snowflake,
  Sparkles,
  Sun,
  Tent,
  Thermometer,
  Trees,
  Tv,
  Utensils,
  WashingMachine,
  Waves,
  Wifi,
  Wind,
  X,
  Zap,
} from "lucide-react";
import { usePropertyCategories, useCreateProperty } from "@/hooks/use-properties.js";
import { normalizePropertyPayload, propertyPayloadSchema } from "@/schemas/property.schema.js";
import "./property-wizard.css";

const initialValues = {
  title: "",
  description: "",
  category: "",
  roomType: "entire_place",
  address: "",
  city: "",
  state: "",
  country: "India",
  postalCode: "",
  latitude: "",
  longitude: "",
  maxGuests: 2,
  bedrooms: 1,
  beds: 1,
  bathrooms: 1,
  allowsPets: false,
  pricePerNight: "",
  cleaningFee: 0,
  currency: "INR",
  minimumNights: 1,
  maximumNights: 30,
  instantBooking: false,
  checkIn: "15:00",
  checkOut: "11:00",
  cancellationPolicy: "moderate",
  houseRulesText: "",
};

const steps = [
  { key: "welcome", title: "Tell us about your place", group: 0 },
  { key: "category", title: "Which of these best describes your place?", group: 0 },
  { key: "room", title: "What type of place will guests have?", group: 0 },
  { key: "address", title: "Where is your place located?", group: 0 },
  { key: "map", title: "Is the pin in the right spot?", group: 0 },
  { key: "capacity", title: "Share some basics about your place", group: 0 },
  { key: "standout", title: "Make your place stand out", group: 1 },
  { key: "amenities", title: "Tell guests which amenities they’ll find at your place", group: 1 },
  { key: "photos", title: "Add some photos of your property", group: 1 },
  { key: "title", title: "Give your place a title", group: 1 },
  { key: "description", title: "Describe your place", group: 1 },
  { key: "booking", title: "Pick your booking settings", group: 2 },
  { key: "pricing", title: "Set your price", group: 2 },
  { key: "rules", title: "Set expectations for guests", group: 2 },
  { key: "review", title: "Review your listing", group: 2 },
];

const amenityGroups = [
  {
    title: "Basics",
    items: [
      ["Air conditioning", Snowflake],
      ["Essentials", Sparkles],
      ["Refrigerator", Refrigerator],
      ["Heating", Thermometer],
      ["Hot water", Flame],
      ["Kitchen", Utensils],
      ["Wi-Fi", Wifi],
      ["Television", Tv],
    ],
  },
  {
    title: "Outdoor",
    items: [
      ["Swimming pool", Waves],
      ["Private patio", House],
      ["Balcony", Building],
      ["Garden", Trees],
      ["BBQ grill", Flame],
      ["Outdoor furniture", Sun],
    ],
  },
  {
    title: "Views",
    items: [
      ["Lake view", Waves],
      ["Mountain view", Mountain],
      ["Garden view", Trees],
      ["Sunset view", Sun],
      ["Beach view", Waves],
    ],
  },
  {
    title: "Parking and facilities",
    items: [
      ["Free parking", Car],
      ["Gym", Dumbbell],
      ["Elevator", ArrowUp],
      ["Washing machine", WashingMachine],
      ["Dryer", Wind],
    ],
  },
  {
    title: "Safety",
    items: [
      ["Smoke alarm", ShieldAlert],
      ["Fire extinguisher", Shield],
      ["First aid kit", Heart],
      ["CCTV", Camera],
    ],
  },
];

const propertyTypes = [
  ["House", House],
  ["Flat/apartment", Building2],
  ["Barn", Building],
  ["Bed & breakfast", Coffee],
  ["Boat", Ship],
  ["Cabin", Tent],
  ["Campervan/motorhome", Car],
  ["Casa particular", Building],
  ["Castle", Castle],
];

const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const photoAccept = ".jpg,.jpeg,.png,.webp,.avif,image/jpeg,image/png,image/webp,image/avif";
const requiredPhotoCount = 5;

function usePreviewUrls(files) {
  const urls = useMemo(() => files.map((file) => URL.createObjectURL(file)), [files]);
  useEffect(() => {
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [urls]);
  return urls;
}

function usePreviewUrl(file) {
  const url = useMemo(() => file ? URL.createObjectURL(file) : "", [file]);
  useEffect(() => {
    return () => { if (url) URL.revokeObjectURL(url); };
  }, [url]);
  return url;
}

function FormField({ label, value, onChange, type = "text", placeholder = "", error, min, max }) {
  return (
    <label className="wizard-field">
      <span>{label}</span>
      <input type={type} value={value} onChange={onChange} placeholder={placeholder} min={min} max={max} />
      {error && <small className="wizard-error">{error}</small>}
    </label>
  );
}

function Counter({ label, value, min = 0, max = 50, onChange }) {
  return (
    <div className="capacity-row">
      <span>{label}</span>
      <div className="capacity-control">
        <button type="button" aria-label={`Decrease ${label}`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}>
          <Minus size={17} />
        </button>
        <output aria-live="polite">{value}</output>
        <button type="button" aria-label={`Increase ${label}`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}>
          <Plus size={17} />
        </button>
      </div>
    </div>
  );
}

export default function NewPropertyPage() {
  const router = useRouter();
  const categories = usePropertyCategories();
  const create = useCreateProperty();
  const [stepIndex, setStepIndex] = useState(0);
  const [values, setValues] = useState(initialValues);
  const [amenities, setAmenities] = useState([]);
  const [amenitySearch, setAmenitySearch] = useState("");
  const [highlights, setHighlights] = useState([]);
  const [coverFile, setCoverFile] = useState(null);
  const [photoFiles, setPhotoFiles] = useState([]);
  const [modalFiles, setModalFiles] = useState([]);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const photoInputRef = useRef(null);
  const coverInputRef = useRef(null);
  const coverPreview = usePreviewUrl(coverFile);
  const photoPreviews = usePreviewUrls(photoFiles);
  const modalPreviews = usePreviewUrls(modalFiles);

  const categoryList = useMemo(() => {
    const data = categories.data?.categories || categories.data?.items || categories.data || [];
    return Array.isArray(data) ? data : [];
  }, [categories.data]);

  const currentStep = steps[stepIndex];
  const selectedTotalPhotos = photoFiles.length + (coverFile ? 1 : 0);
  const setField = (name, value) => setValues((current) => ({ ...current, [name]: value }));
  const setInput = (name) => (event) => setField(name, event.target.value);
  const goToProperties = () => {
    if (window.confirm("Your listing is not saved until you create it. Exit setup?")) router.push("/dashboard/properties");
  };

  function validateStep() {
    if (currentStep.key === "category" && !values.category) return "Choose the type of property you’re listing.";
    if (currentStep.key === "address") {
      if (["address", "city", "state", "country", "postalCode"].some((key) => !String(values[key]).trim())) return "Complete the address fields to continue.";
    }
    if (currentStep.key === "map") {
      const latitude = Number(values.latitude);
      const longitude = Number(values.longitude);
      if (!values.latitude || !values.longitude || !Number.isFinite(latitude) || latitude < -90 || latitude > 90 || !Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
        return "Enter a valid latitude and longitude to mark your property on the map.";
      }
    }
    if (currentStep.key === "photos") {
      if (!coverFile) return "Choose a cover photo for your listing.";
      if (selectedTotalPhotos < requiredPhotoCount) return `Add at least ${requiredPhotoCount} photos, including your cover photo.`;
    }
    if (currentStep.key === "title" && values.title.trim().length < 5) return "Your title must be at least 5 characters.";
    if (currentStep.key === "title" && values.title.trim().length > 150) return "Your title can’t exceed 150 characters.";
    if (currentStep.key === "description" && values.description.trim().length < 20) return "Add at least 20 characters to describe your place.";
    if (currentStep.key === "description" && values.description.trim().length > 5000) return "Your description can’t exceed 5,000 characters.";
    if (currentStep.key === "booking" && Number(values.maximumNights) < Number(values.minimumNights)) return "Maximum nights must be at least the minimum nights.";
    if (currentStep.key === "pricing" && (!Number.isFinite(Number(values.pricePerNight)) || Number(values.pricePerNight) <= 0)) return "Enter a nightly price greater than zero.";
    return "";
  }

  function nextStep() {
    const message = validateStep();
    if (message) {
      setError(message);
      return;
    }
    setError("");
    setStepIndex((index) => Math.min(steps.length - 1, index + 1));
  }

  function previousStep() {
    setError("");
    if (stepIndex === 0) {
      goToProperties();
      return;
    }
    setStepIndex((index) => Math.max(0, index - 1));
  }

  function addModalFiles(fileList) {
    const candidates = Array.from(fileList || []);
    const invalid = candidates.some((file) => !allowedImageTypes.has(file.type));
    const available = Math.max(0, 10 - photoFiles.length - modalFiles.length);
    const accepted = candidates.filter((file) => allowedImageTypes.has(file.type)).slice(0, available);
    if (invalid) setError("Use JPG, PNG, or WebP images.");
    else if (candidates.length > available) setError("You can add up to 10 property photos, in addition to the cover photo.");
    else setError("");
    if (accepted.length) setModalFiles((current) => [...current, ...accepted]);
  }

  function openUploadDialog() {
    setModalFiles([]);
    setError("");
    setUploadOpen(true);
  }

  function closeUploadDialog() {
    setUploadOpen(false);
    setModalFiles([]);
    setError("");
  }

  function confirmPhotoSelection() {
    setPhotoFiles((current) => [...current, ...modalFiles].slice(0, 10));
    setModalFiles([]);
    setUploadOpen(false);
    setError("");
  }

  function removePhoto(index) {
    setPhotoFiles((current) => current.filter((_, itemIndex) => itemIndex !== index));
  }

  function toggleAmenity(name) {
    setAmenities((current) => current.includes(name) ? current.filter((item) => item !== name) : [...current, name]);
  }

  function toggleHighlight(name) {
    setHighlights((current) => current.includes(name) ? current.filter((item) => item !== name) : current.length < 2 ? [...current, name] : current);
  }

  async function submitListing() {
    setError("");
    if (!coverFile) {
      setError("A cover photo is required.");
      setStepIndex(8);
      return;
    }
    if (selectedTotalPhotos < requiredPhotoCount) {
      setError(`Add at least ${requiredPhotoCount} photos, including your cover photo.`);
      setStepIndex(8);
      return;
    }

    const payloadValues = {
      ...values,
      address: [values.address, values.addressLine2].filter(Boolean).join(", "),
      amenitiesText: amenities.join(", "),
    };
    const parsed = propertyPayloadSchema.safeParse(payloadValues);
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      const key = issue.path[0];
      const stepForField = {
        category: 1,
        address: 3,
        city: 3,
        state: 3,
        country: 3,
        postalCode: 3,
        latitude: 4,
        longitude: 4,
        maxGuests: 5,
        bedrooms: 5,
        beds: 5,
        bathrooms: 5,
        title: 9,
        description: 10,
        minimumNights: 11,
        maximumNights: 11,
        pricePerNight: 12,
      };
      setStepIndex(stepForField[key] ?? stepIndex);
      setError(issue.message);
      return;
    }

    try {
      const payload = normalizePropertyPayload(payloadValues);
      const data = new FormData();
      Object.entries(payload).forEach(([key, value]) => data.append(key, typeof value === "object" ? JSON.stringify(value) : String(value)));
      data.append("thumbnail", coverFile);
      photoFiles.forEach((file) => data.append("images", file));
      await create.mutateAsync(data);
      router.push("/dashboard/properties?created=1");
    } catch {
      // Mutation errors are displayed below and the form data stays available for correction.
    }
  }

  const filteredAmenityGroups = amenityGroups.map((group) => ({
    ...group,
    items: group.items.filter(([name]) => name.toLowerCase().includes(amenitySearch.toLowerCase())),
  })).filter((group) => group.items.length);

  function renderWelcome() {
    return (
      <div className="wizard-welcome">
        <div className="wizard-welcome-copy">
          <span className="wizard-step-label">Step 1</span>
          <h1>Tell us about your place</h1>
          <p>In this step, we’ll ask what type of property you have and whether guests book the whole place or just a room. Then we’ll add the location and how many guests can stay.</p>
        </div>
        <div className="welcome-illustration" aria-hidden="true">
          <div className="illustration-sun" />
          <div className="illustration-window"><i /><i /><i /><i /></div>
          <div className="illustration-house"><div className="illustration-roof" /><div className="illustration-door" /><div className="illustration-window-small" /></div>
          <div className="illustration-plant">♧</div>
        </div>
      </div>
    );
  }

  function renderCategory() {
    return (
      <section className="wizard-narrow">
        <h1>{currentStep.title}</h1>
        <p className="wizard-subtitle">Choose the category that fits your place best.</p>
        {categories.isError && <div className="wizard-inline-error">{categories.error?.message || "Could not load property types."} <button type="button" onClick={() => categories.refetch()}>Try again</button></div>}
        {categories.isPending ? <div className="wizard-loading">Loading property types…</div> : categoryList.length ? (
          <div className="property-type-grid">
            {categoryList.map((item, index) => {
              const label = item.name || item.title || item.category || "Property";
              const Icon = propertyTypes[index % propertyTypes.length][1];
              return <button type="button" key={item._id || label} className={`property-type-card ${values.category === item._id ? "selected" : ""}`} onClick={() => setField("category", item._id)}><Icon size={26} strokeWidth={1.7} /><span>{label}</span>{values.category === item._id && <Check className="card-check" size={17} />}</button>;
            })}
          </div>
        ) : <div className="wizard-empty">No property types are available right now. Please try again later.</div>}
      </section>
    );
  }

  function renderRoomType() {
    const options = [
      ["entire_place", "An entire place", "Guests have the whole place to themselves.", House],
      ["private_room", "A room", "Guests have their own room in a home, plus access to shared spaces.", Building2],
      ["shared_room", "A shared room", "Guests sleep in a room that may be shared with others.", BedDouble],
    ];
    return <section className="wizard-narrow"><h1>{currentStep.title}</h1><div className="choice-list">{options.map(([value, title, detail, Icon]) => <button type="button" key={value} className={`choice-card ${values.roomType === value ? "selected" : ""}`} onClick={() => setField("roomType", value)}><span><strong>{title}</strong><small>{detail}</small></span><Icon size={27} strokeWidth={1.7} /></button>)}</div></section>;
  }

  function renderAddress() {
    return <section className="wizard-narrow"><h1>{currentStep.title}</h1><p className="wizard-subtitle">Your address is only shared with guests after they’ve made a reservation.</p><div className="wizard-fields">
      <FormField label="Street address" value={values.address} onChange={setInput("address")} placeholder="House number and street" />
      <FormField label="Apartment, suite, etc. (optional)" value={values.addressLine2 || ""} onChange={setInput("addressLine2")} placeholder="Apartment or unit" />
      <FormField label="City / town" value={values.city} onChange={setInput("city")} />
      <FormField label="State / region" value={values.state} onChange={setInput("state")} />
      <FormField label="Country / region" value={values.country} onChange={setInput("country")} />
      <FormField label="PIN / postal code" value={values.postalCode} onChange={setInput("postalCode")} />
    </div><p className="wizard-note"><Info size={16} /> Guests won’t see your full address until their reservation is confirmed.</p></section>;
  }

  function renderMap() {
    return <section className="wizard-narrow"><h1>{currentStep.title}</h1><p className="wizard-subtitle">Add the map coordinates for your property. The exact address is shared only after booking.</p><div className="map-preview"><div className="map-road map-road-one" /><div className="map-road map-road-two" /><div className="map-park">GREEN SPACE</div><div className="map-home-pin"><MapPin size={24} fill="currentColor" /></div><span className="map-label">Approximate property location</span></div><div className="wizard-fields two-columns"><FormField label="Latitude" type="number" value={values.latitude} onChange={setInput("latitude")} placeholder="e.g. 19.0760" min="-90" max="90" /><FormField label="Longitude" type="number" value={values.longitude} onChange={setInput("longitude")} placeholder="e.g. 72.8777" min="-180" max="180" /></div></section>;
  }

  function renderCapacity() {
    return <section className="wizard-narrow"><h1>{currentStep.title}</h1><p className="wizard-subtitle">You’ll add more details later, such as bed types.</p><div className="capacity-list">
      <Counter label="Overnight guests" value={Number(values.maxGuests)} min={1} onChange={(value) => setField("maxGuests", value)} />
      <Counter label="Bedrooms" value={Number(values.bedrooms)} min={0} onChange={(value) => setField("bedrooms", value)} />
      <Counter label="Beds" value={Number(values.beds)} min={1} onChange={(value) => setField("beds", value)} />
      <Counter label="Bathrooms" value={Number(values.bathrooms)} min={1} onChange={(value) => setField("bathrooms", value)} />
    </div><div className="pets-card"><span><PawPrint size={22} /><b>Pets allowed?</b><small>Let guests know if they can bring their pets.</small></span><div className="segmented-choice"><button type="button" className={values.allowsPets ? "selected" : ""} onClick={() => setField("allowsPets", true)}>Yes</button><button type="button" className={!values.allowsPets ? "selected" : ""} onClick={() => setField("allowsPets", false)}>No</button></div></div></section>;
  }

  function renderStandout() {
    return <div className="wizard-welcome standout-welcome"><div className="wizard-welcome-copy"><span className="wizard-step-label">Step 2</span><h1>Make your place stand out</h1><p>In this step, you’ll add some of the amenities your place offers, plus 5 or more photos. Then you’ll create a title and description.</p></div><div className="standout-art" aria-hidden="true"><div className="standout-card"><Sparkles size={36} /><span>Make it yours</span></div><div className="standout-orbit orbit-a" /><div className="standout-orbit orbit-b" /></div></div>;
  }

  function renderAmenities() {
    return <section className="wizard-narrow wizard-wide"><h1>{currentStep.title}</h1><p className="wizard-subtitle">You can add more amenities after you publish your listing.</p><div className="amenity-toolbar"><label className="amenity-search"><Search size={18} /><input value={amenitySearch} onChange={(event) => setAmenitySearch(event.target.value)} placeholder="Search amenities" /></label><span>{amenities.length} selected</span></div>{filteredAmenityGroups.length ? filteredAmenityGroups.map((group) => <section className="amenity-group" key={group.title}><h2>{group.title}</h2><div className="amenity-grid">{group.items.map(([name, Icon]) => <button type="button" key={name} aria-pressed={amenities.includes(name)} className={`amenity-card ${amenities.includes(name) ? "selected" : ""}`} onClick={() => toggleAmenity(name)}><Icon size={25} strokeWidth={1.7} /><span>{name}</span></button>)}</div></section>) : <div className="wizard-empty">No amenities match “{amenitySearch}”.</div>}</section>;
  }

  function renderPhotos() {
    return <section className="wizard-narrow wizard-wide"><h1>{currentStep.title}</h1><p className="wizard-subtitle">You’ll need at least 5 photos to get started. Add clear photos of your property.</p>
      <div className="photo-section"><div className="photo-section-heading"><span><Camera size={20} /><b>Cover photo <em>Required</em></b><small>Choose the main photo guests will see first.</small></span></div>
        {coverPreview ? <div className="cover-preview"><Image src={coverPreview} alt="Selected cover" fill unoptimized sizes="(max-width: 760px) 100vw, 790px" /><span className="cover-tag">Cover photo</span><div className="cover-actions"><button type="button" onClick={() => coverInputRef.current?.click()}>Replace</button><button type="button" onClick={() => setCoverFile(null)}>Remove</button></div></div> : <button type="button" className="cover-upload" onClick={() => coverInputRef.current?.click()}><ImagePlus size={34} /><b>Choose a cover photo</b><span>JPG, PNG, or WebP</span></button>}
        <input ref={coverInputRef} className="visually-hidden" type="file" accept={photoAccept} onChange={(event) => { const file = event.currentTarget.files?.[0]; if (file && allowedImageTypes.has(file.type)) { setCoverFile(file); setError(""); } else if (file) setError("Use a JPG, PNG, WebP, or AVIF cover photo."); event.currentTarget.value = ""; }} />
      </div>
      <div className="photo-section"><div className="photo-section-heading"><span><ImagePlus size={20} /><b>Add photos of your property</b><small>Choose at least 4 additional photos. You can add up to 10.</small></span><strong>{selectedTotalPhotos} / {requiredPhotoCount} minimum</strong></div>
        <div className="photo-main-grid">{photoFiles.map((file, index) => <div className="photo-preview-card" key={`${file.name}-${file.lastModified}-${index}`}><Image src={photoPreviews[index]} alt={file.name} fill unoptimized sizes="(max-width: 760px) 50vw, 390px" /><button type="button" aria-label={`Remove ${file.name}`} onClick={() => removePhoto(index)}><X size={17} /></button>{index === 0 && <span>Guest photo</span>}</div>)}
          <button type="button" className={`photo-dropzone ${dragging ? "dragging" : ""}`} onClick={openUploadDialog} onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); setModalFiles([]); addModalFiles(event.dataTransfer.files); setUploadOpen(true); }}><ImagePlus size={34} /><b>Drag and drop</b><span>or browse for photos</span><span className="browse-button">Browse photos</span></button>
        </div>
      </div>
    </section>;
  }

  function renderTitle() {
    return <section className="wizard-narrow"><h1>Now, let’s give your place a title</h1><p className="wizard-subtitle">Short titles work best. You can always change it later.</p><div className="wizard-fields"><label className="wizard-field"><textarea rows={5} maxLength={150} value={values.title} onChange={setInput("title")} placeholder="Example: Peaceful cabin near the lake" /><span className="field-counter">{values.title.length}/150</span></label></div></section>;
  }

  function renderDescription() {
    const options = [["Peaceful", Heart], ["Unique", Sparkles], ["Family-friendly", House], ["Stylish", Building], ["Central", MapPin], ["Spacious", Building2]];
    return <section className="wizard-narrow"><h1>Next, let’s describe your place</h1><p className="wizard-subtitle">Choose up to 2 highlights. We’ll use these to get your description started.</p><div className="highlight-grid">{options.map(([name, Icon]) => <button type="button" key={name} aria-pressed={highlights.includes(name)} className={`highlight-chip ${highlights.includes(name) ? "selected" : ""}`} onClick={() => toggleHighlight(name)}><Icon size={19} />{name}</button>)}</div><label className="wizard-field description-field"><span>Your description</span><textarea rows={8} maxLength={5000} value={values.description} onChange={setInput("description")} placeholder="What makes your place special? Share what guests can expect." /><span className="field-counter">{values.description.length}/5000</span></label></section>;
  }

  function renderBooking() {
    const bookingOptions = [
      [false, "Approve your first bookings", "Review reservation requests before guests are confirmed.", CalendarCheck],
      [true, "Use Instant Book", "Let guests book automatically when your place is available.", Zap],
    ];
    return <section className="wizard-narrow"><h1>{currentStep.title}</h1><p className="wizard-subtitle">You can change this at any time.</p><div className="choice-list">{bookingOptions.map(([instant, title, detail, Icon]) => <button key={title} type="button" className={`choice-card ${values.instantBooking === instant ? "selected" : ""}`} onClick={() => setField("instantBooking", instant)}><span><strong>{title}</strong>{!instant && <small className="recommended">Recommended</small>}<small>{detail}</small></span><Icon size={27} strokeWidth={1.7} /></button>)}</div><p className="booking-details">Minimum and maximum stay lengths can be set with your listing details.</p></section>;
  }

  function renderPricing() {
    const price = Number(values.pricePerNight) || 0;
    const weekendPrice = Math.round(price * 1.05);
    return <section className="wizard-narrow"><h1>{currentStep.title}</h1><p className="wizard-subtitle">You can change your price at any time.</p><div className="pricing-card"><label className="wizard-field"><span>Base price per night</span><div className="price-input"><span>{values.currency === "INR" ? "₹" : values.currency}</span><input type="number" min="1" value={values.pricePerNight} onChange={setInput("pricePerNight")} placeholder="0" /></div></label><label className="wizard-field"><span>Cleaning fee</span><div className="price-input"><span>{values.currency === "INR" ? "₹" : values.currency}</span><input type="number" min="0" value={values.cleaningFee} onChange={setInput("cleaningFee")} /></div></label><label className="wizard-field"><span>Currency</span><select value={values.currency} onChange={setInput("currency")}><option value="INR">INR — Indian rupee</option><option value="USD">USD — US dollar</option><option value="EUR">EUR — Euro</option><option value="GBP">GBP — British pound</option></select></label></div>{price > 0 && <div className="weekend-card"><span>Weekend adjustment</span><b>+5%</b><small>{values.currency} {weekendPrice.toLocaleString()} for Friday and Saturday</small></div>}<p className="wizard-note"><Info size={16} /> Your listing starts as a draft. You can review it before making it available to guests.</p></section>;
  }

  function renderRules() {
    return <section className="wizard-narrow"><h1>{currentStep.title}</h1><p className="wizard-subtitle">Add a few details guests should know before they book.</p><div className="wizard-fields two-columns"><FormField label="Check-in time" type="time" value={values.checkIn} onChange={setInput("checkIn")} /><FormField label="Check-out time" type="time" value={values.checkOut} onChange={setInput("checkOut")} /><FormField label="Minimum nights" type="number" min="1" value={values.minimumNights} onChange={setInput("minimumNights")} /><FormField label="Maximum nights" type="number" min="1" value={values.maximumNights} onChange={setInput("maximumNights")} /></div><label className="wizard-field rules-field"><span>House rules (optional)</span><textarea rows={4} value={values.houseRulesText} onChange={setInput("houseRulesText")} placeholder="No smoking, quiet hours, and other expectations" /></label><label className="wizard-field"><span>Cancellation policy</span><select value={values.cancellationPolicy} onChange={setInput("cancellationPolicy")}><option value="flexible">Flexible</option><option value="moderate">Moderate</option><option value="strict">Strict</option></select></label></section>;
  }

  function renderReview() {
    const type = categoryList.find((item) => item._id === values.category);
    return <section className="wizard-narrow"><h1>Review your listing</h1><p className="wizard-subtitle">Make sure everything looks right before creating your draft.</p><div className="review-photo">{coverPreview && <Image src={coverPreview} alt="Cover preview" fill unoptimized sizes="(max-width: 760px) 100vw, 650px" />}<span>{photoFiles.length + (coverFile ? 1 : 0)} photos</span></div><div className="review-sections">
      <div><span>Property</span><strong>{type?.name || type?.title || "Selected property type"} · {values.roomType.replaceAll("_", " ")}</strong><button type="button" onClick={() => setStepIndex(1)}>Edit</button></div>
      <div><span>Location</span><strong>{[values.city, values.state, values.country].filter(Boolean).join(", ")}</strong><button type="button" onClick={() => setStepIndex(3)}>Edit</button></div>
      <div><span>Capacity</span><strong>{values.maxGuests} guests · {values.bedrooms} bedrooms · {values.beds} beds · {values.bathrooms} baths</strong><button type="button" onClick={() => setStepIndex(5)}>Edit</button></div>
      <div><span>About your place</span><strong>{values.title || "Untitled listing"}</strong><small>{values.description || "No description added"}</small><button type="button" onClick={() => setStepIndex(9)}>Edit</button></div>
      <div><span>Amenities</span><strong>{amenities.length ? amenities.join(", ") : "No amenities selected"}</strong><button type="button" onClick={() => setStepIndex(7)}>Edit</button></div>
      <div><span>Price</span><strong>{values.currency} {Number(values.pricePerNight || 0).toLocaleString()} per night</strong><button type="button" onClick={() => setStepIndex(12)}>Edit</button></div>
    </div><p className="wizard-note"><CircleHelp size={16} /> Your listing will be saved as a draft. The current host API doesn’t publish listings automatically.</p></section>;
  }

  function renderStep() {
    switch (currentStep.key) {
      case "welcome": return renderWelcome();
      case "category": return renderCategory();
      case "room": return renderRoomType();
      case "address": return renderAddress();
      case "map": return renderMap();
      case "capacity": return renderCapacity();
      case "standout": return renderStandout();
      case "amenities": return renderAmenities();
      case "photos": return renderPhotos();
      case "title": return renderTitle();
      case "description": return renderDescription();
      case "booking": return renderBooking();
      case "pricing": return renderPricing();
      case "rules": return renderRules();
      case "review": return renderReview();
      default: return null;
    }
  }

  const groupProgress = steps.reduce((groups, step) => {
    groups[step.group] = (groups[step.group] || 0) + 1;
    return groups;
  }, []);

  return (
    <div className="listing-wizard">
      <header className="wizard-header"><button type="button" className="wizard-brand" onClick={goToProperties} aria-label="EscapeRental home"><span className="wizard-brand-mark">E</span><span>Escape<span>Rental</span></span></button><div className="wizard-header-actions"><a className="wizard-help" href="mailto:support@escaperental.com"><CircleHelp size={17} /> Questions?</a><button type="button" className="wizard-exit" onClick={goToProperties}>Save &amp; exit</button></div></header>
      <main className="wizard-content" key={currentStep.key}><div className="wizard-stage">{renderStep()}{error && <div className="wizard-alert" role="alert">{error}</div>}{create.isError && <div className="wizard-alert" role="alert">{create.error?.response?.data?.message || create.error?.message || "We couldn’t create your listing. Please try again."}</div>}</div></main>
      <footer className="wizard-footer"><div className="wizard-progress" aria-label={`Step ${stepIndex + 1} of ${steps.length}`}>
        {groupProgress.map((count, groupIndex) => {
          const groupStart = groupProgress.slice(0, groupIndex).reduce((sum, value) => sum + value, 0);
          const done = stepIndex >= groupStart + count;
          const active = stepIndex >= groupStart && stepIndex < groupStart + count;
          const fraction = active ? (stepIndex - groupStart + 1) / count : done ? 1 : 0;
          return <div className="progress-track" key={groupIndex}><i style={{ width: `${fraction * 100}%` }} /></div>;
        })}
      </div><div className="wizard-footer-actions"><button type="button" className="wizard-back" onClick={previousStep}><ArrowLeft size={17} /> Back</button><span className="wizard-step-count">{stepIndex + 1} of {steps.length}</span>{currentStep.key === "review" ? <button type="button" className="wizard-next" disabled={create.isPending || categories.isPending} onClick={submitListing}>{create.isPending ? "Creating listing…" : "Create listing"}</button> : <button type="button" className="wizard-next" disabled={create.isPending} onClick={nextStep}>Next <ArrowRight size={17} /></button>}</div></footer>

      {uploadOpen && <div className="upload-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeUploadDialog(); }}><section className="upload-dialog" role="dialog" aria-modal="true" aria-labelledby="upload-title"><header className="upload-header"><button type="button" aria-label="Close upload dialog" onClick={closeUploadDialog}><X size={20} /></button><div><h2 id="upload-title">Upload photos</h2><small>{modalFiles.length} {modalFiles.length === 1 ? "item" : "items"} selected</small></div><button type="button" aria-label="Add more photos" onClick={() => photoInputRef.current?.click()}><Plus size={21} /></button></header><div className="upload-body" onDragOver={(event) => { event.preventDefault(); setDragging(true); }} onDragLeave={() => setDragging(false)} onDrop={(event) => { event.preventDefault(); setDragging(false); addModalFiles(event.dataTransfer.files); }}>
        {modalFiles.length ? <div className="upload-preview-grid">{modalFiles.map((file, index) => <div className="upload-preview" key={`${file.name}-${file.lastModified}-${index}`}><Image src={modalPreviews[index]} alt={file.name} fill unoptimized sizes="(max-width: 760px) 50vw, 250px" /><button type="button" aria-label={`Remove ${file.name}`} onClick={() => setModalFiles((current) => current.filter((_, itemIndex) => itemIndex !== index))}><X size={16} /></button></div>)}<button type="button" className="add-photo-tile" onClick={() => photoInputRef.current?.click()}><Plus size={22} /><span>Add more</span></button></div> : <div className={`upload-dropzone ${dragging ? "dragging" : ""}`}><ImagePlus size={45} strokeWidth={1.4} /><h3>Drag and drop</h3><p>or browse for photos</p><button type="button" className="browse-button" onClick={() => photoInputRef.current?.click()}>Browse</button></div>}
        {error && <div className="wizard-alert upload-alert" role="alert">{error}</div>}
        <input ref={photoInputRef} className="visually-hidden" type="file" accept={photoAccept} multiple onChange={(event) => { addModalFiles(event.currentTarget.files); event.currentTarget.value = ""; }} />
      </div><footer className="upload-footer"><button type="button" onClick={closeUploadDialog}>Cancel</button><button type="button" className="wizard-next" disabled={!modalFiles.length} onClick={confirmPhotoSelection}>Upload</button></footer></section></div>}
    </div>
  );
}
