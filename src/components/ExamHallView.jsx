import { useMemo, useState } from "react";
import { ArrowUpRight, Award, Bookmark, CheckCircle2, Circle, FileCheck2 } from "lucide-react";
import { ALL_ITEMS, SUBJECTS } from "../data/curriculum";

const LEVELS = ["All", "Official Past Paper", "Foundation", "Mastery", "Distinction"];

export function ExamHallView({
  state,
  onOpenItem,
  onToggleComplete,
  onToggleBookmark,
  onSaveScore,
  lang,
  t,
}) {
  const [subjectFilter, setSubjectFilter] = useState("all");
  const [levelFilter, setLevelFilter] = useState("All");
  const [editingScoreId, setEditingScoreId] = useState(null);
  const [scoreInput, setScoreInput] = useState("");

  const allExams = useMemo(() => ALL_ITEMS.filter((i) => i.kind === "exam"), []);
  const completedSet = useMemo(() => new Set(state.completedIds), [state.completedIds]);
  const bookmarkedSet = useMemo(() => new Set(state.bookmarkedIds), [state.bookmarkedIds]);

  const filteredExams = useMemo(() => {
    return allExams.filter((exam) => {
      if (subjectFilter !== "all" && exam.subjectId !== subjectFilter) return false;
      if (levelFilter !== "All") {
        if (levelFilter === "Official Past Paper") {
          return exam.level?.includes("Official") || exam.level?.includes("Practice");
        }
        return exam.level?.includes(levelFilter);
      }
      return true;
    });
  }, [allExams, subjectFilter, levelFilter]);

  const scores = Object.values(state.examScores).map((s) => s.score);
  const avgScore = scores.length > 0 ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : null;
  const distinctions = scores.filter((s) => s >= 80).length;

  const commitScore = (examId) => {
    const num = Number(scoreInput);
    if (!Number.isNaN(num) && num >= 0 && num <= 100) {
      onSaveScore(examId, Math.round(num));
    }
    setEditingScoreId(null);
    setScoreInput("");
  };

  return (
    <div className="page-container">
      <div className="section-header">
        <div>
          <h1 className="display-heading" style={{ fontSize: "34px" }}>
            {t.examHallTitle}
          </h1>
          <p className="section-sub">{t.examHallSub}</p>
        </div>
      </div>

      {/* Exam Summary Strip */}
      <section className="stats-strip" aria-label="Exam statistics">
        <div className="surface-card stat-tile" style={{ cursor: "default" }}>
          <div>
            <div className="stat-tile-value">{scores.length} / {allExams.length}</div>
            <div className="stat-tile-label">{t.examsRecorded}</div>
          </div>
          <div className="stat-icon-box">
            <FileCheck2 size={18} />
          </div>
        </div>

        <div className="surface-card stat-tile" style={{ cursor: "default" }}>
          <div>
            <div className="stat-tile-value">{avgScore !== null ? `${avgScore} / 100` : "—"}</div>
            <div className="stat-tile-label">{t.avgScore}</div>
          </div>
          <div className="stat-icon-box">
            <CheckCircle2 size={18} />
          </div>
        </div>

        <div className="surface-card stat-tile" style={{ cursor: "default" }}>
          <div>
            <div className="stat-tile-value">{distinctions}</div>
            <div className="stat-tile-label">{t.distinctions}</div>
          </div>
          <div className="stat-icon-box" style={{ color: "var(--accent-gold)" }}>
            <Award size={18} />
          </div>
        </div>
      </section>

      {/* Subject Filter Pills */}
      <div className="pill-filters" aria-label="Filter exams by subject">
        <button
          className={`pill-filter-btn ${subjectFilter === "all" ? "active" : ""}`}
          onClick={() => setSubjectFilter("all")}
        >
          {t.allSubjects}
        </button>
        {SUBJECTS.map((s) => (
          <button
            key={s.id}
            className={`pill-filter-btn ${subjectFilter === s.id ? "active" : ""}`}
            onClick={() => setSubjectFilter(s.id)}
          >
            {lang === "my" ? s.nameMm : s.nameEn}
          </button>
        ))}
      </div>

      {/* Level Filter Pills */}
      <div className="pill-filters" style={{ marginBottom: "22px" }} aria-label="Filter exams by level">
        {LEVELS.map((lvl) => (
          <button
            key={lvl}
            className={`pill-filter-btn ${levelFilter === lvl ? "active" : ""}`}
            onClick={() => setLevelFilter(lvl)}
          >
            {lvl === "All" ? t.allLevels : lvl}
          </button>
        ))}
      </div>

      {/* Exam Cards */}
      <div className="items-grid">
        {filteredExams.map((exam) => {
          const isDone = completedSet.has(exam.id);
          const isSaved = bookmarkedSet.has(exam.id);
          const savedScore = state.examScores[exam.id];

          return (
            <article key={exam.id} className={`surface-card item-card ${isDone ? "completed" : ""}`}>
              <div className="item-card-header">
                <div className="item-card-meta-row">
                  <span className="item-code" style={{ color: exam.subjectColor }}>
                    {lang === "my" ? exam.subjectNameMm : exam.subjectNameEn}
                  </span>
                  <span className="item-code">· {exam.code}</span>
                  {exam.level && (
                    <span
                      className={`level-tag ${
                        exam.level.includes("Official")
                          ? "official"
                          : exam.level === "Distinction"
                          ? "distinction"
                          : ""
                      }`}
                    >
                      {exam.level}
                    </span>
                  )}
                </div>

                <div className="item-card-actions">
                  <button
                    className={`mini-icon-btn ${isSaved ? "active-bookmark" : ""}`}
                    onClick={() => onToggleBookmark(exam.id)}
                    aria-label={t.bookmark}
                  >
                    <Bookmark size={16} fill={isSaved ? "currentColor" : "none"} />
                  </button>
                  <button
                    className={`mini-icon-btn ${isDone ? "active-done" : ""}`}
                    onClick={() => onToggleComplete(exam.id)}
                    aria-label={t.markDone}
                  >
                    {isDone ? <CheckCircle2 size={17} /> : <Circle size={17} />}
                  </button>
                </div>
              </div>

              <button className="item-title-btn" onClick={() => onOpenItem(exam)}>
                <h3 className="item-title">{exam.title}</h3>
                <p className="item-subtitle">{exam.subtitle}</p>
              </button>

              <div className="item-footer">
                <div className="item-footer-left">
                  {editingScoreId === exam.id ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        commitScore(exam.id);
                      }}
                      style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}
                    >
                      <input
                        type="number"
                        min={0}
                        max={100}
                        autoFocus
                        className="score-input"
                        style={{ width: "64px", padding: "4px 6px" }}
                        placeholder="0–100"
                        value={scoreInput}
                        onChange={(e) => setScoreInput(e.target.value)}
                      />
                      <button type="submit" className="text-link-btn">
                        {t.save}
                      </button>
                    </form>
                  ) : savedScore ? (
                    <button
                      className="score-pill"
                      onClick={() => {
                        setEditingScoreId(exam.id);
                        setScoreInput(String(savedScore.score));
                      }}
                      title="Update score"
                    >
                      {savedScore.score}/100{savedScore.score >= 80 ? ` · ${t.distinctionBadge}` : ""}
                    </button>
                  ) : (
                    <button
                      className="text-link-btn"
                      onClick={() => {
                        setEditingScoreId(exam.id);
                        setScoreInput("");
                      }}
                    >
                      + {t.recordScore}
                    </button>
                  )}
                </div>

                <button className="open-inline-btn" onClick={() => onOpenItem(exam)}>
                  <span>Start Exam</span>
                  <ArrowUpRight size={14} />
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
