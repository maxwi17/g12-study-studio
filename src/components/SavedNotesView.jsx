import { useState } from "react";
import { ArrowUpRight, Bookmark, StickyNote, Trash2 } from "lucide-react";
import { ITEMS_BY_ID } from "../data/curriculum";

export function SavedNotesView({
  state,
  onOpenItem,
  onToggleBookmark,
  onSaveNote,
  lang,
  t,
}) {
  const [subTab, setSubTab] = useState("bookmarks");

  const bookmarkedItems = state.bookmarkedIds
    .map((id) => ITEMS_BY_ID[id])
    .filter(Boolean);

  const noteEntries = Object.entries(state.notes)
    .filter(([, entry]) => entry?.text?.trim())
    .map(([id, entry]) => ({ item: ITEMS_BY_ID[id], entry }))
    .filter((x) => Boolean(x.item))
    .sort((a, b) => (b.entry.updatedAt || 0) - (a.entry.updatedAt || 0));

  return (
    <div className="page-container">
      <div className="section-header">
        <div>
          <h1 className="display-heading" style={{ fontSize: "34px" }}>
            {t.savedTitle}
          </h1>
          <p className="section-sub">{t.savedSub}</p>
        </div>
      </div>

      <div className="controls-bar">
        <div className="segmented-tabs" role="tablist">
          <button
            role="tab"
            aria-selected={subTab === "bookmarks"}
            className={`segmented-tab ${subTab === "bookmarks" ? "active" : ""}`}
            onClick={() => setSubTab("bookmarks")}
          >
            <Bookmark size={15} />
            <span>
              {t.tabBookmarks} ({bookmarkedItems.length})
            </span>
          </button>

          <button
            role="tab"
            aria-selected={subTab === "notes"}
            className={`segmented-tab ${subTab === "notes" ? "active" : ""}`}
            onClick={() => setSubTab("notes")}
          >
            <StickyNote size={15} />
            <span>
              {t.tabNotes} ({noteEntries.length})
            </span>
          </button>
        </div>
      </div>

      {subTab === "bookmarks" ? (
        bookmarkedItems.length === 0 ? (
          <div className="surface-card empty-state">
            <Bookmark size={28} strokeWidth={1.6} />
            <p>{t.noBookmarks}</p>
          </div>
        ) : (
          <div className="items-grid">
            {bookmarkedItems.map((item) => (
              <article key={item.id} className="surface-card item-card">
                <div className="item-card-header">
                  <div className="item-card-meta-row">
                    <span className="item-code" style={{ color: item.subjectColor }}>
                      {lang === "my" ? item.subjectNameMm : item.subjectNameEn}
                    </span>
                    <span className="item-code">· {item.code}</span>
                  </div>
                  <button
                    className="mini-icon-btn active-bookmark"
                    onClick={() => onToggleBookmark(item.id)}
                    title="Remove bookmark"
                  >
                    <Bookmark size={16} fill="currentColor" />
                  </button>
                </div>

                <button className="item-title-btn" onClick={() => onOpenItem(item)}>
                  <h3 className="item-title">{item.title}</h3>
                  <p className="item-subtitle">{item.subtitle}</p>
                </button>

                <div className="item-footer">
                  <span className="item-code">{item.kind}</span>
                  <button className="open-inline-btn" onClick={() => onOpenItem(item)}>
                    <span>{t.openLesson}</span>
                    <ArrowUpRight size={14} />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )
      ) : noteEntries.length === 0 ? (
        <div className="surface-card empty-state">
          <StickyNote size={28} strokeWidth={1.6} />
          <p>{t.noNotes}</p>
        </div>
      ) : (
        <div className="items-grid">
          {noteEntries.map(({ item, entry }) => (
            <article key={item.id} className="surface-card item-card">
              <div className="item-card-header">
                <div className="item-card-meta-row">
                  <span className="item-code" style={{ color: item.subjectColor }}>
                    {lang === "my" ? item.subjectNameMm : item.subjectNameEn}
                  </span>
                  <span className="item-code">· {item.code}</span>
                </div>
                <button
                  className="mini-icon-btn"
                  onClick={() => onSaveNote(item.id, "")}
                  title="Delete note"
                  aria-label="Delete note"
                >
                  <Trash2 size={15} />
                </button>
              </div>

              <div>
                <h3 className="item-title">{item.title}</h3>
                <p
                  className="item-subtitle"
                  style={{
                    whiteSpace: "pre-wrap",
                    marginTop: "10px",
                    padding: "12px",
                    borderRadius: "10px",
                    background: "var(--bg-canvas)",
                    color: "var(--text-primary)",
                  }}
                >
                  {entry.text}
                </p>
              </div>

              <div className="item-footer">
                <span className="item-code">
                  {entry.updatedAt
                    ? new Date(entry.updatedAt).toLocaleDateString("en-GB", {
                        day: "numeric",
                        month: "short",
                      })
                    : ""}
                </span>
                <button className="open-inline-btn" onClick={() => onOpenItem(item)}>
                  <span>{t.openLesson}</span>
                  <ArrowUpRight size={14} />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
