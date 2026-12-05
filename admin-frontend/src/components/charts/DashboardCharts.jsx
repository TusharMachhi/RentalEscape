import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { EmptyState } from "../common/Feedback.jsx";

const palette = [
  "#167c75",
  "#75b6a3",
  "#e5b86a",
  "#e17c66",
  "#7e8dc8",
  "#b7c4c2",
];
const chartTooltip = {
  contentStyle: {
    border: "1px solid #e8ece9",
    borderRadius: 12,
    boxShadow: "0 10px 30px #182b250d",
    fontSize: 12,
  },
  cursor: { fill: "#eef5f2" },
};
function ChartPanel({ title, subtitle, action, children }) {
  return (
    <section className="panel chart-panel">
      <div className="panel-heading">
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

export function RevenueChart({
  rows = [],
  title = "Revenue trend",
  subtitle = "Recorded payment volume",
}) {
  const safeRows = Array.isArray(rows) ? rows.filter((row) => row && row.currency && Number.isFinite(Number(row.grossPaidBookingValue)) && Number.isFinite(Date.parse(row.period))) : [];
  const currencies = [...new Set(safeRows.map((row) => row.currency))];
  const chartRows = [
    ...safeRows
      .reduce((map, row) => {
        const key = new Date(row.period).toISOString();
        const point = map.get(key) || { period: key };
        point[row.currency] = row.grossPaidBookingValue;
        map.set(key, point);
        return map;
      }, new Map())
      .values(),
  ].sort((a, b) => new Date(a.period) - new Date(b.period));
  return (
    <ChartPanel title={title} subtitle={subtitle}>
      {chartRows.length ? (
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={chartRows}
              margin={{ top: 8, right: 15, bottom: 0, left: -14 }}
            >
              <CartesianGrid stroke="#edf1ee" vertical={false} />
              <XAxis
                dataKey="period"
                tickFormatter={(v) =>
                  new Date(v).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })
                }
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#87938e", fontSize: 11 }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#87938e", fontSize: 11 }}
                tickFormatter={(v) =>
                  Intl.NumberFormat(undefined, { notation: "compact" }).format(
                    v,
                  )
                }
              />
              <Tooltip
                {...chartTooltip}
                labelFormatter={(v) => new Date(v).toLocaleDateString()}
              />
              {currencies.map((currency, i) => (
                <Line
                  key={currency}
                  type="monotone"
                  dataKey={currency}
                  name={currency}
                  stroke={palette[i % palette.length]}
                  strokeWidth={2.5}
                  dot={false}
                  activeDot={{ r: 4 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <EmptyState
          title="No revenue trend for this period"
          detail="Recorded payment data will appear when available."
        />
      )}
    </ChartPanel>
  );
}

export function BookingChart({ statuses = {} }) {
  const data = Object.entries(statuses).map(([status, count]) => ({
    status: status.replaceAll("_", " "),
    count,
  }));
  return (
    <ChartPanel
      title="Bookings by status"
      subtitle="All recorded booking statuses"
    >
      {data.length ? (
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={data}
              margin={{ top: 8, right: 12, bottom: 0, left: -18 }}
            >
              <CartesianGrid stroke="#edf1ee" vertical={false} />
              <XAxis
                dataKey="status"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#87938e", fontSize: 10 }}
              />
              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#87938e", fontSize: 11 }}
              />
              <Tooltip {...chartTooltip} />
              <Bar
                dataKey="count"
                fill="#167c75"
                radius={[5, 5, 0, 0]}
                maxBarSize={42}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <EmptyState />
      )}
    </ChartPanel>
  );
}

export function UserGrowthChart({ users }) {
  const data = users
    ? [
        {
          period: "Selected period",
          users: users.newUsers || 0,
          hosts: users.newHosts || 0,
        },
      ]
    : [];
  return (
    <ChartPanel
      title="User growth"
      subtitle="New accounts during selected period"
    >
      {data.length ? (
        <div className="chart-wrap compact-chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} barGap={18}>
              <CartesianGrid stroke="#edf1ee" vertical={false} />
              <XAxis
                dataKey="period"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#87938e", fontSize: 11 }}
              />
              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#87938e", fontSize: 11 }}
              />
              <Tooltip {...chartTooltip} />
              <Bar
                dataKey="users"
                name="Users"
                fill="#167c75"
                radius={[5, 5, 0, 0]}
                maxBarSize={54}
              />
              <Bar
                dataKey="hosts"
                name="Hosts"
                fill="#e5b86a"
                radius={[5, 5, 0, 0]}
                maxBarSize={54}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      ) : (
        <EmptyState />
      )}
    </ChartPanel>
  );
}

export function PropertyStatusChart({ statuses = {} }) {
  const data = Object.entries(statuses)
    .map(([name, value]) => ({ name: name.replaceAll("_", " "), value }))
    .filter((item) => item.value > 0);
  return (
    <ChartPanel title="Property status" subtitle="Current listing lifecycle">
      {data.length ? (
        <div className="pie-layout">
          <div className="pie-wrap">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="64%"
                  outerRadius="88%"
                  paddingAngle={3}
                  stroke="none"
                >
                  {data.map((item, i) => (
                    <Cell key={item.name} fill={palette[i % palette.length]} />
                  ))}
                </Pie>
                <Tooltip {...chartTooltip} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="chart-legend">
            {data.map((item, i) => (
              <li key={item.name}>
                <span style={{ background: palette[i % palette.length] }} />
                <span>{item.name}</span>
                <strong>{item.value}</strong>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <EmptyState title="No properties to chart" />
      )}
    </ChartPanel>
  );
}
