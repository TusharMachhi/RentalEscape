import { ChevronLeft, ChevronRight } from "lucide-react";
export default function Pagination({ page, totalPages = 1, onChange }) {
  return <div className="pagination"><span>Page {page} of {Math.max(totalPages, 1)}</span><div><button aria-label="Previous page" className="icon-button" disabled={page <= 1} onClick={() => onChange(page - 1)}><ChevronLeft size={16}/></button><button aria-label="Next page" className="icon-button" disabled={page >= totalPages} onClick={() => onChange(page + 1)}><ChevronRight size={16}/></button></div></div>;
}
