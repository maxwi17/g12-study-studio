import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Search, X } from "lucide-react";
import { ALL_ITEMS } from "../data/curriculum";

export function SearchModal({ open, onClose, onOpenItem, lang, t }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setQuery("");
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ALL_ITEMS.slice(0, 12);
    return ALL_ITEMS.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.subjectNameEn.toLowerCase().includes(q) ||
        item.subjectNameMm.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        (item.level && item.level.toLowerCase().includes(q))
    ).slice(0, 24);
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Search lessons"
    >
      <div className="search-modal">
        <div className="search-modal-header">
          <Search size={18} style={{ color: "var(--text-muted)" }} />
          <input
            ref={inputRef}
            id="global-search-input"
            type="search"
            className="search-modal-input"
            placeholder={t.searchPlaceholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="mini-icon-btn" onClick={onClose} aria-label="Close search">
            <X size={17} />
          </button>
        </div>

        <div className="search-results">
          {results.length === 0 ? (
            <div className="empty-state" style={{ padding: "32px 16px" }}>
              <p>No lessons matched &ldquo;{query}&rdquo;.</p>
            </div>
          ) : (
            results.map((item) => (
              <button
                key={item.id}
                className="search-result-row"
                onClick={() => {
                  onOpenItem(item);
                  onClose();
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "2px" }}>
                    <span className="item-code" style={{ color: item.subjectColor }}>
                      {lang === "my" ? item.subjectNameMm : item.subjectNameEn}
                    </span>
                    <span className="item-code">· {item.code}</span>
                  </div>
                  <div style={{ fontWeight: 600, fontSize: "14.5px", color: "var(--text-primary)" }}>
                    {item.title}
                  </div>
                </div>
                <ArrowUpRight size={15} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
