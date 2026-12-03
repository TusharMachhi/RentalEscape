import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";

export default function StatCard({
  icon: Icon,
  label,
  value,
  detail,
  tone = "teal",
  trend,
}) {
  return (
    <motion.article
      className="stat-card"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      transition={{ duration: 0.22 }}
    >
      <div className="stat-top">
        <span className={`stat-icon tone-${tone}`}>
          <Icon size={18} />
        </span>
        {trend != null && (
          <span
            className={`stat-trend ${trend >= 0 ? "positive" : "negative"}`}
          >
            {trend >= 0 ? (
              <ArrowUpRight size={13} />
            ) : (
              <ArrowDownRight size={13} />
            )}{" "}
            {Math.abs(trend)}%
          </span>
        )}
      </div>
      <p className="stat-label">{label}</p>
      <strong className="stat-value">{value ?? "—"}</strong>
      {detail && <small className="stat-detail">{detail}</small>}
    </motion.article>
  );
}
