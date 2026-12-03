export default function StatusBadge({ status }) {
  const value = String(status || "unknown").toLowerCase().replaceAll("_", " ");
  return <span className={`status-badge status-${value.replaceAll(" ", "-")}`}><span/>{value}</span>;
}
