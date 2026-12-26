import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  StickyNote,
  X,
} from "lucide-react";
import { ALL_ITEMS } from "../data/curriculum";

export function StudyViewer({
  item,
  state,
  onClose,
  onSelectItem,
  onToggleComplete,
  onToggleBookmark,
  onSaveNote,
  onSaveScore,
  onLogMinute,
  lang,
  t,
}) {
  const iframeRef = useRef(null);
  const [notesOpen, setNotesOpen] = useState(false);
  const existingNote = state.notes[item.id]?.text || "";
  const [noteDraft, setNoteDraft] = useState(existingNote);

  const existingScore = state.examScores[item.id]?.score ?? "";
  const [scoreDraft, setScoreDraft] = useState(existingScore === "" ? "" : String(existingScore));

  // Sync drafts when switching between prev/next lessons
  useEffect(() => {
    setNoteDraft(state.notes[item.id]?.text || "");
    const sc = state.examScores[item.id]?.score;
    setScoreDraft(sc !== undefined ? String(sc) : "");
  }, [item.id, state.notes, state.examScores]);

  // Sync light/dark theme into the active lesson iframe
  useEffect(() => {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        { type: "THINK_THEME", theme: state.theme },
        "*"
      );
    } catch {
      // ignore cross-origin or unloaded iframe
    }
  }, [state.theme, item.url]);

  // Gently log 1 study minute every 60 seconds while reading
  useEffect(() => {
    const timer = setInterval(() => {
      onLogMinute(1);
    }, 60000);
    return () => clearInterval(timer);
  }, [onLogMinute]);

  // Sibling items in same subject & kind for Prev / Next navigation
  const siblings = ALL_ITEMS.filter(
    (other) => other.subjectId === item.subjectId && other.kind === item.kind
  );
  const currentIdx = siblings.findIndex((s) => s.id === item.id);
  const prevItem = currentIdx > 0 ? siblings[currentIdx - 1] : null;
  const nextItem = currentIdx >= 0 && currentIdx < siblings.length - 1 ? siblings[currentIdx + 1] : null;

  const isDone = state.completedIds.includes(item.id);
  const isSaved = state.bookmarkedIds.includes(item.id);

  const handleNoteChange = (val) => {
    setNoteDraft(val);
    onSaveNote(item.id, val);
  };

  const handleScoreSubmit = (e) => {
    e.preventDefault();
    const num = Number(scoreDraft);
    if (!Number.isNaN(num) && num >= 0 && num <= 100) {
      onSaveScore(item.id, Math.round(num));
    }
  };

  const handleIframeLoad = () => {
    try {
      iframeRef.current?.contentWindow?.postMessage(
        { type: "THINK_THEME", theme: state.theme },
        "*"
      );
    } catch {
      // ignore
    }
  };

  return (
    <div className="viewer-shell" role="dialog" aria-label={item.title}>
      <header className="viewer-topbar">
        <div className="viewer-left">
          <button id="viewer-back-btn" className="viewer-back-btn" onClick={onClose}>
            <ArrowLeft size={15} />
            <span>Back</span>
          </button>

          <div className="viewer-title-group">
            <div className="viewer-subject-tag">
              {lang === "my" ? item.subjectNameMm : item.subjectNameEn} · {item.code}
            </div>
            <div className="viewer-item-title" title={item.title}>
              {item.title}
            </div>
          </div>
        </div>

        <div className="viewer-right">
          <button
            className="viewer-tool-btn"
            disabled={!prevItem}
            onClick={() => prevItem && onSelectItem(prevItem)}
            title={prevItem ? `${t.prev}: ${prevItem.title}` : t.prev}
          >
            <ChevronLeft size={15} />
            <span>{t.prev}</span>
          </button>

          <button
            className="viewer-tool-btn"
            disabled={!nextItem}
            onClick={() => nextItem && onSelectItem(nextItem)}
            title={nextItem ? `${t.next}: ${nextItem.title}` : t.next}
          >
            <span>{t.next}</span>
            <ChevronRight size={15} />
          </button>

          <button
            id="viewer-notes-btn"
            className={`viewer-tool-btn ${notesOpen ? "active" : ""}`}
            onClick={() => setNotesOpen((v) => !v)}
          >
            <StickyNote size={15} />
            <span>{t.notes}</span>
          </button>

          <button
            id="viewer-bookmark-btn"
            className={`viewer-tool-btn ${isSaved ? "bookmarked" : ""}`}
            onClick={() => onToggleBookmark(item.id)}
          >
            <Bookmark size={15} fill={isSaved ? "currentColor" : "none"} />
            <span>{isSaved ? t.bookmarked : t.bookmark}</span>
          </button>

          <button
            id="viewer-complete-btn"
            className={`viewer-tool-btn ${isDone ? "done" : ""}`}
            onClick={() => onToggleComplete(item.id)}
          >
            <CheckCircle2 size={15} />
            <span>{isDone ? t.completed : t.markDone}</span>
          </button>

          <a
            href={item.url.startsWith("/") ? `.${item.url}` : item.url}
            target="_blank"
            rel="noopener noreferrer"
            className="viewer-tool-btn"
            title={t.openNewTab}
          >
            <ExternalLink size={15} />
          </a>
        </div>
      </header>

      <div className="viewer-body">
        <iframe
          ref={iframeRef}
          key={item.url}
          src={item.url.startsWith("/") ? `.${item.url}` : item.url}
          title={item.title}
          className="viewer-iframe"
          onLoad={handleIframeLoad}
        />

        {notesOpen && (
          <aside className="notes-drawer" aria-label={t.notesTitle}>
            <div className="notes-drawer-header">
              <strong>{t.notesTitle}</strong>
              <button className="mini-icon-btn" onClick={() => setNotesOpen(false)} aria-label="Close notes">
                <X size={16} />
              </button>
            </div>

            {item.kind === "exam" && (
              <form className="score-inline-box" onSubmit={handleScoreSubmit}>
                <label htmlFor="viewer-score-input" style={{ fontSize: "13px", fontWeight: 600, flex: 1 }}>
                  {t.recordScore}
                </label>
                <input
                  id="viewer-score-input"
                  type="number"
                  min={0}
                  max={100}
                  className="score-input"
                  placeholder="0–100"
                  value={scoreDraft}
                  onChange={(e) => setScoreDraft(e.target.value)}
                />
                <span style={{ fontSize: "12.5px", color: "var(--text-muted)" }}>{t.scoreOutOf}</span>
                <button type="submit" className="primary-btn" style={{ padding: "6px 12px", fontSize: "12.5px" }}>
                  {t.save}
                </button>
              </form>
            )}

            <textarea
              id="lesson-notes-textarea"
              className="notes-textarea"
              placeholder={t.notesPlaceholder}
              value={noteDraft}
              onChange={(e) => handleNoteChange(e.target.value)}
            />

            <span style={{ fontSize: "12px", color: "var(--text-muted)" }}>
              {t.savedAutomatically}
            </span>
          </aside>
        )}
      </div>
    </div>
  );
}
