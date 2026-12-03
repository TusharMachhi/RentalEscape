"use client";
import { useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useHostRevenue } from "@/hooks/use-dashboard.js";
import { EmptyState, ErrorState, MetricCard, PageHeader, Panel } from "@/components/common/ui.js";
import { currencySummary, money } from "@/utils/format.js";
import { CircleDollarSign, ReceiptText, Wallet } from "lucide-react";

function period(days) { const end = new Date(); return { from: new Date(end.getTime() - days * 86400000).toISOString().slice(0, 10), to: end.toISOString().slice(0, 10), groupBy: "day" }; }
export default function EarningsPage() {
  const [days, setDays] = useState(30); const [params, setParams] = useState(() => period(30)); const q = useHostRevenue(params); const d = q.data;
  function changeDays(value) { const next = Number(value); setDays(next); setParams(period(next)); }
  return <><PageHeader eyebrow="FINANCIAL ACTIVITY" title="Earnings" description="Review payment activity associated with your bookings." action={<select className="select-control" value={days} onChange={(event) => changeDays(event.target.value)}><option value={7}>7 days</option><option value={30}>30 days</option><option value={90}>90 days</option></select>} />
    {q.isError && <ErrorState error={q.error} onRetry={() => q.refetch()} />}<div className="metric-grid three"><MetricCard label="Paid booking value" value={currencySummary(d?.grossPaidBookingValueByCurrency)} note="Gross paid amount in payment records" icon={CircleDollarSign} /><MetricCard label="Host net earnings" value="Unavailable" note="Commission/host fee records are not modeled" icon={ReceiptText} /><MetricCard label="Payouts" value="Unavailable" note="No payout endpoint or records exist" icon={Wallet} /></div>
    <Panel><div className="panel-heading"><div><h2>Payment trend</h2><p>Paid payment amounts by period and currency</p></div></div>{d?.trend?.length ? <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><AreaChart data={d.trend}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="period" tickFormatter={(v) => new Date(v).toLocaleDateString(undefined, { month: "short", day: "numeric" })} /><YAxis /><Tooltip formatter={(v, _, p) => money(v, p.payload.currency)} /><Area dataKey="grossPaidBookingValue" stroke="#146b55" fill="#d9ebe4" /></AreaChart></ResponsiveContainer></div> : <EmptyState title="No payment activity for this range" />}<div className="notice">{d?.unsupported || "This view shows gross paid booking value, not take-home host earnings. The API does not model commission, refund amounts, or payouts."}</div></Panel>
  </>;
}
