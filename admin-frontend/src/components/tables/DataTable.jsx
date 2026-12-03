import { useEffect, useMemo, useState } from "react";
import { ArrowDown, ArrowUp, Download, Search } from "lucide-react";

export default function DataTable({
  rows = [],
  columns,
  getId = (row) => row._id,
  emptyTitle,
  emptyDetail,
  toolbar,
  onSelectionChange,
  canSelect = () => true,
}) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState({ key: "", direction: "asc" });
  const [selected, setSelected] = useState([]);
  useEffect(() => {
    setSelected([]);
    onSelectionChange?.([]);
  }, [rows, onSelectionChange]);
  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = q
      ? rows.filter((row) =>
          columns.some((col) =>
            String(col.value ? col.value(row) : (row[col.key] ?? ""))
              .toLowerCase()
              .includes(q),
          ),
        )
      : rows;
    if (!sort.key) return filtered;
    const column = columns.find((col) => col.key === sort.key);
    const value = column?.value || ((row) => row[sort.key]);
    return [...filtered].sort(
      (a, b) =>
        String(value(a) ?? "").localeCompare(
          String(value(b) ?? ""),
          undefined,
          { numeric: true },
        ) * (sort.direction === "asc" ? 1 : -1),
    );
  }, [rows, columns, search, sort]);
  const selectable = visible.filter(canSelect);
  const toggle = (id) => {
    const next = selected.includes(id)
      ? selected.filter((value) => value !== id)
      : [...selected, id];
    setSelected(next);
    onSelectionChange?.(next);
  };
  const toggleAll = () => {
    const allSelected =
      selectable.length > 0 &&
      selectable.every((row) => selected.includes(getId(row)));
    const next = allSelected
      ? selected.filter((id) => !selectable.some((row) => getId(row) === id))
      : [...new Set([...selected, ...selectable.map(getId)])];
    setSelected(next);
    onSelectionChange?.(next);
  };
  const exportCsv = () => {
    const quote = (value) => `"${String(value ?? "").replaceAll('"', '""')}"`;
    const data = [
      columns.map((col) => quote(col.label)).join(","),
      ...visible.map((row) =>
        columns
          .map((col) => quote(col.value ? col.value(row) : row[col.key]))
          .join(","),
      ),
    ].join("\n");
    const url = URL.createObjectURL(new Blob([data], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "escaperental-export.csv";
    link.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div className="data-table-shell">
      <div className="table-toolbar">
        <label className="search-field">
          <Search size={15} />
          <input
            aria-label="Search rows"
            placeholder="Search this page…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </label>
        {toolbar}
        <button className="button button-quiet" onClick={exportCsv}>
          <Download size={14} /> Export CSV
        </button>
      </div>
      {visible.length ? (
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    aria-label="Select all selectable rows"
                    checked={
                      selectable.length > 0 &&
                      selectable.every((row) => selected.includes(getId(row)))
                    }
                    onChange={toggleAll}
                  />
                </th>
                {columns.map((column) => (
                  <th key={column.key}>
                    <button
                      className="sort-button"
                      onClick={() =>
                        column.sortable === false
                          ? null
                          : setSort((old) => ({
                              key: column.key,
                              direction:
                                old.key === column.key &&
                                old.direction === "asc"
                                  ? "desc"
                                  : "asc",
                            }))
                      }
                    >
                      {column.label}
                      {sort.key === column.key &&
                        (sort.direction === "asc" ? (
                          <ArrowUp size={12} />
                        ) : (
                          <ArrowDown size={12} />
                        ))}
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((row) => (
                <tr key={getId(row)}>
                  <td>
                    <input
                      type="checkbox"
                      aria-label={`Select row ${getId(row)}`}
                      disabled={!canSelect(row)}
                      checked={selected.includes(getId(row))}
                      onChange={() => toggle(getId(row))}
                    />
                  </td>
                  {columns.map((column) => (
                    <td key={column.key}>
                      {column.render
                        ? column.render(row)
                        : column.value
                          ? column.value(row)
                          : row[column.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">
          <strong>{emptyTitle || "No matching records"}</strong>
          <p>{emptyDetail || "Try a different search or filter."}</p>
        </div>
      )}
    </div>
  );
}
