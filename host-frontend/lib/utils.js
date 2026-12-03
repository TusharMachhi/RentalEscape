import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) { return twMerge(clsx(inputs)); }
export function formatMoney(amount, currency = "INR") {
  if (amount == null || !Number.isFinite(Number(amount))) return "Unavailable";
  try { return new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 0 }).format(Number(amount)); }
  catch { return `${currency} ${Number(amount).toLocaleString("en-IN")}`; }
}
export function formatDate(value, options = { dateStyle: "medium" }) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("en-IN", options).format(date);
}
