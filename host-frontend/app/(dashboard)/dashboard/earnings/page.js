"use client";
import { useState } from "react";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Download } from "lucide-react";
import { useHostRevenue } from "@/hooks/use-dashboard.js";
import { Button, EmptyState, ErrorState, MetricCard, PageHeader, Panel } from "@/components/common/ui.js";
import { currencySummary, groupRevenueTrend, money } from "@/utils/format.js";
import { CircleDollarSign, ReceiptText, Wallet } from "lucide-react";

function period(days, groupBy) { const end = new Date(); return { from: new Date(end.getTime() - days * 86400000).toISOString().slice(0, 10), to: end.toISOString().slice(0, 10), groupBy }; }
function exportTrend(rows = []) {
  const quote = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
  const content = ["Period,Currency,Verified paid amount,Payment count", ...rows.map((row) => [row.period, row.currency, row.grossPaidBookingValue, row.paymentCount].map(quote).join(","))].join("\n");
  const url = URL.createObjectURL(new Blob([content], { type: "text/csv;charset=utf-8" })); const link = document.createElement("a"); link.href = url; link.download = "host-paid-payments.csv"; link.click(); URL.revokeObjectURL(url);
}

export default function EarningsPage() {
  const [days, setDays] = useState(30); const [groupBy, setGroupBy] = useState("month"); const [params, setParams] = useState(() => period(30, "month")); const query = useHostRevenue(params); const data = query.data; const chart = groupRevenueTrend(data?.trend || []);
  const change = (nextDays, nextGroup) => { setDays(nextDays); setGroupBy(nextGroup); setParams(period(nextDays, nextGroup)); };
  return <><PageHeader eyebrow="FINANCIAL ACTIVITY" title="Earnings" description="Verified payment activity attributed to your bookings. Net earnings and payouts require platform fee and settlement records." action={<div className="earnings-controls"><label>Date range<select className="select-control" value={days} onChange={(e) => change(Number(e.target.value), groupBy)}><option value={7}>7 days</option><option value={30}>30 days</option><option value={90}>90 days</option></select></label><label>Breakdown<select className="select-control" value={groupBy} onChange={(e) => change(days, e.target.value)}><option value="day">Daily</option><option value="week">Weekly</option><option value="month">Monthly</option></select></label><Button variant="outline" disabled={!data?.trend?.length} onClick={() => exportTrend(data?.trend)}><Download size={15}/> Export CSV</Button></div>} />
    {query.isError && <ErrorState error={query.error} onRetry={() => query.refetch()} />}<div className="metric-grid three"><MetricCard label="Verified paid amount" value={currencySummary(data?.grossPaidBookingValueByCurrency)} note="Successful paid transactions in selected range" icon={CircleDollarSign} /><MetricCard label="Host net earnings" value="Unavailable" note="Commission and deductions are not modeled" icon={ReceiptText} /><MetricCard label="Payouts" value="Unavailable" note="No payout records or transfer workflow exist" icon={Wallet} /></div>
    <Panel><div className="panel-heading"><div><h2>Paid payment trend</h2><p>{groupBy[0].toUpperCase()+groupBy.slice(1)} verified payment amounts by currency</p></div></div>{chart.points.length ? <div className="chart-wrap"><ResponsiveContainer width="100%" height="100%"><LineChart data={chart.points}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="period" tickFormatter={(v) => new Date(v).toLocaleDateString(undefined, { month: "short", day: "numeric" })}/><YAxis/><Tooltip labelFormatter={(v) => new Date(v).toLocaleDateString()} formatter={(value, currency) => money(value, currency)}/>{chart.currencies.map((currency, index) => <Line key={currency} type="monotone" dataKey={currency} name={currency} stroke={["#146b55", "#d9a66b", "#b66d61", "#7b88b8"][index % 4]} strokeWidth={2} dot={false}/>)}</LineChart></ResponsiveContainer></div> : <EmptyState title="No payment activity for this range"/>}<div className="notice">Only payment records with status “paid” are counted. Refunded and partially refunded transactions are excluded because refund amounts are not recorded. This is gross paid booking volume, not host take-home earnings.</div></Panel>
  </>;
}
