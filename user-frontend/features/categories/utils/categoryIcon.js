import {
  Building2,
  Hotel,
  House,
  Landmark,
  LayoutGrid,
  MapPin,
  Mountain,
  Tent,
  Trees,
  Waves,
} from "lucide-react";

const iconRules = [
  [/apartment|flat|condo/, Building2],
  [/beach|coast|island|lake|water/, Waves],
  [/cabin|cottage|tree|forest|garden/, Trees],
  [/mountain|hill|ski/, Mountain],
  [/hotel|resort|guest-house/, Hotel],
  [/camp|tent/, Tent],
  [/castle|heritage|palace/, Landmark],
  [/villa|house|home/, House],
];

export function getCategoryIcon(category) {
  const value = `${category?.slug || ""} ${category?.name || ""}`.toLowerCase();
  return iconRules.find(([pattern]) => pattern.test(value))?.[1] || MapPin;
}

export { LayoutGrid };
