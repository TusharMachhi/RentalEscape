const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function buildAmenityPatterns(value) {
  const names = String(value || "")
    .split(",")
    .map((name) =>
      name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim(),
    )
    .filter(Boolean);

  return names.map((name) => {
    if (name === "wifi" || name === "wi fi") return /^wi[\s_-]*fi$/i;
    if (
      name === "pool" ||
      name === "swimming pool" ||
      name === "private pool"
    ) {
      return /^(?:(?:swimming|private)[\s_-]*)?pool$/i;
    }
    if (name === "free parking" || name === "parking")
      return /^(?:free[\s_-]*)?parking$/i;

    const pattern = name.split(" ").map(escapeRegex).join("[\\s_-]*");
    return new RegExp(`^${pattern}$`, "i");
  });
}
