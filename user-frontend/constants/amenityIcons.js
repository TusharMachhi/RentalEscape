import {
  Waves,
  Trees,
  Armchair,
  BedDouble,
  Utensils,
  Refrigerator,
  Microwave,
  Coffee,
  CookingPot,
  Snowflake,
  Wifi,
  CarFront,
  Sparkles,
} from "lucide-react";

export const amenityIcons = {
  private_pool: Waves,
  garden: Trees,
  patio: Armchair,
  hammock: BedDouble,
  poolside_dining: Utensils,
  kitchen: Utensils,
  refrigerator: Refrigerator,
  microwave: Microwave,
  toaster: CookingPot,
  coffee_maker: Coffee,
  induction_cooktop: CookingPot,
  air_conditioning: Snowflake,
  wifi: Wifi,
  parking: CarFront,
};

export const amenityLabels = {
  private_pool: "Private pool",
  garden: "Garden",
  patio: "Patio",
  hammock: "Hammock",
  poolside_dining: "Poolside dining",
  kitchen: "Kitchen",
  refrigerator: "Refrigerator",
  microwave: "Microwave",
  toaster: "Toaster",
  coffee_maker: "Coffee maker",
  induction_cooktop: "Induction cooktop",
  air_conditioning: "Air conditioning",
  wifi: "Wifi",
  parking: "Free parking",
};

export const getAmenityDetails = (amenity) => ({
  name: amenityLabels[amenity] || amenity.replaceAll("_", " "),
  icon: amenityIcons[amenity] || Sparkles,
});
