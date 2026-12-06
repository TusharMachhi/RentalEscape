import { DEFAULT_CURRENCY } from "@/features/properties/utils/currencyConfig.mjs";

export const steps = [
  "Tell us about your place",
  "Property category",
  "Address",
  "Map location",
  "Guest capacity",
  "Make your place stand out",
  "Amenities",
  "Photos",
  "Title",
  "Description",
  "Booking settings",
  "Pricing",
  "House rules",
  "Review",
];
export const initial = {
  category: "",
  address: "",
  addressLine2: "",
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
  title: "",
  description: "",
  pricePerNight: "",
  cleaningFee: 0,
  currency: DEFAULT_CURRENCY,
  minimumNights: 1,
  maximumNights: 30,
  instantBooking: false,
  checkIn: "15:00",
  checkOut: "11:00",
  cancellationPolicy: "moderate",
  houseRulesText: "",
};
export const amenitiesList = [
  [
    "Basics",
    "Air conditioning",
    "Essentials",
    "Refrigerator",
    "Heating",
    "Hot water",
    "Kitchen",
    "Wi-Fi",
    "Television",
  ],
  [
    "Outdoor",
    "Swimming pool",
    "Private patio",
    "Balcony",
    "Garden",
    "BBQ grill",
    "Outdoor furniture",
  ],
  [
    "Views",
    "Lake view",
    "Mountain view",
    "Garden view",
    "Sunset view",
    "Beach view",
  ],
  [
    "Parking and facilities",
    "Free parking",
    "Gym",
    "Elevator",
    "Washing machine",
    "Dryer",
  ],
  ["Safety", "Smoke alarm", "Fire extinguisher", "First aid kit", "CCTV"],
];
export const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];
export const maxImageBytes = 8 * 1024 * 1024;


export function validateHostApplicationStep(forStep, { values, cover, photos }) {
  const num = (key) => Number(values[key]);
  if (forStep === 1 && !values.category)
    return "Choose the category that best describes your place.";
  if (
    forStep === 2 &&
    (values.address.trim().length < 5 ||
      ["city", "state", "country"].some(
        (key) => values[key].trim().length < 2,
      ) ||
      values.postalCode.trim().length < 3 ||
      [values.address, values.addressLine2].filter(Boolean).join(", ")
        .length > 300)
  )
    return "Complete the address fields. The combined street address must be 300 characters or fewer.";
  if (
    forStep === 3 &&
    (!values.latitude ||
      !values.longitude ||
      !Number.isFinite(num("latitude")) ||
      !Number.isFinite(num("longitude")) ||
      num("latitude") < -90 ||
      num("latitude") > 90 ||
      num("longitude") < -180 ||
      num("longitude") > 180)
  )
    return "Enter valid map coordinates (latitude −90 to 90, longitude −180 to 180).";
  if (
    forStep === 4 &&
    (!Number.isInteger(num("maxGuests")) ||
      !Number.isInteger(num("bedrooms")) ||
      !Number.isInteger(num("beds")) ||
      num("maxGuests") < 1 ||
      num("bedrooms") < 0 ||
      num("beds") < 1 ||
      num("bathrooms") < 1 ||
      !Number.isFinite(num("bathrooms")))
  )
    return "Check guest capacity, bedrooms, beds, and bathrooms.";
  if (forStep === 7 && (!cover || photos.length < 4))
    return "Add a cover photo and at least four gallery photos.";
  if (
    forStep === 8 &&
    (values.title.trim().length < 5 || values.title.trim().length > 150)
  )
    return "The title must be 5 to 150 characters.";
  if (
    forStep === 9 &&
    (values.description.trim().length < 20 ||
      values.description.trim().length > 5000)
  )
    return "The description must be 20 to 5,000 characters.";
  if (
    forStep === 10 &&
    (!Number.isInteger(num("minimumNights")) ||
      !Number.isInteger(num("maximumNights")) ||
      num("minimumNights") < 1 ||
      num("maximumNights") < num("minimumNights"))
  )
    return "Maximum nights must be at least the minimum nights.";
  if (
    forStep === 11 &&
    (!Number.isFinite(num("pricePerNight")) ||
      !Number.isFinite(num("cleaningFee")) ||
      num("pricePerNight") <= 0 ||
      num("cleaningFee") < 0 ||
      values.currency.length !== 3)
  )
    return "Enter a nightly price greater than zero and a valid cleaning fee.";
  if (
    forStep === 12 &&
    values.houseRulesText.split("\n").filter((line) => line.trim()).length >
      50
  )
    return "You can add up to 50 house rules.";
  return "";
}
