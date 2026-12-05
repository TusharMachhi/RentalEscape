export const money = (amount, currency = "USD") => { if (amount == null || Number.isNaN(Number(amount))) return "—"; try { return new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 0 }).format(amount); } catch { return `${currency} ${Number(amount).toLocaleString()}`; } };
export const dateLabel = (date) => date ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(date)) : "—";
export const unwrapList = (data, key) => data?.[key] || data?.data?.[key] || data?.items || data?.data?.items || [];
export const currencySummary = (value) => { const entries = Object.entries(value || {}); return entries.length ? entries.map(([currency, amount]) => money(amount, currency)).join(" · ") : "—"; };
export const groupRevenueTrend = (rows = []) => {
  if (!Array.isArray(rows)) return { currencies: [], points: [] };
  const points = new Map();
  const currencies = new Set();
  for (const row of rows) {
    if (!row?.currency || !Number.isFinite(Date.parse(row.period)) || !Number.isFinite(Number(row.grossPaidBookingValue))) continue;
    const period = new Date(row.period).toISOString();
    const point = points.get(period) || { period };
    point[row.currency] = Number(row.grossPaidBookingValue);
    points.set(period, point);
    currencies.add(row.currency);
  }
  return { currencies: [...currencies], points: [...points.values()].sort((a, b) => Date.parse(a.period) - Date.parse(b.period)) };
};
