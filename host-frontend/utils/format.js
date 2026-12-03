export const money = (amount, currency = "USD") => { if (amount == null || Number.isNaN(Number(amount))) return "—"; try { return new Intl.NumberFormat(undefined, { style: "currency", currency, maximumFractionDigits: 0 }).format(amount); } catch { return `${currency} ${Number(amount).toLocaleString()}`; } };
export const dateLabel = (date) => date ? new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(date)) : "—";
export const unwrapList = (data, key) => data?.[key] || data?.data?.[key] || data?.items || data?.data?.items || [];
export const currencySummary = (value) => { const entries = Object.entries(value || {}); return entries.length ? entries.map(([currency, amount]) => money(amount, currency)).join(" · ") : "—"; };
