import { useState } from "react";
import {
  ArrowRight,
  Bookmark,
  Calendar,
  Clock,
  FileCheck2,
  Play,
} from "lucide-react";
import { ALL_ITEMS, ITEMS_BY_ID, SUBJECTS, getSubjectItems } from "../data/curriculum";
import { SubjectIcon } from "./SubjectIcon";
import { DailyMissionCard } from "./DailyMissionCard";

function computeDaysLeft(dateStr) {
  if (!dateStr) return null;
  const target = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  return diff;
}

function formatReadableDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

export function HomeView({
  state,
  streakState,
  onSelectSubject,
  onOpenItem,
  onUpdateExamDate,
  onNavigateTab,
  lang,
  t,
}) {
  const [editingDate, setEditingDate] = useState(false);
  const [draftDate, setDraftDate] = useState(state.examDate);

  const totalItems = ALL_ITEMS.length;
  const completedSet = new Set(state.completedIds);
  const completedCount = ALL_ITEMS.filter((item) => completedSet.has(item.id)).length;
  const overallPct = totalItems > 0 ? Math.round((completedCount / totalItems) * 100) : 0;

  const daysLeft = computeDaysLeft(state.examDate);
  const lastItem = state.recentIds.length > 0 ? ITEMS_BY_ID[state.recentIds[0]] : null;
  const suggestedItem = lastItem || ITEMS_BY_ID["phy-ch1"];

  const loggedExamCount = Object.keys(state.examScores).length;

  const handleSaveDate = () => {
    if (draftDate) {
      onUpdateExamDate(draftDate);
    }
    setEditingDate(false);
  };

  return (
    <div className="page-container">
      {/* Hero Section */}
      <section className="hero-grid" aria-label="Study overview">
        <div className="surface-card hero-main">
          <div>
            <div className="hero-brand-row">
              <span className="hero-slogan-pill">{t.brandSlogan}</span>
              <p className="hero-kicker">{t.heroKicker}</p>
            </div>
            <h1 className="display-heading">{t.heroTitle}</h1>
            <p className="hero-desc">{t.heroDesc}</p>
          </div>

          <div className="hero-progress-block">
            <div className="progress-row-meta">
              <strong>{t.overallProgress}</strong>
              <span>
                {t.completedOf(completedCount, totalItems)} ({overallPct}%)
              </span>
            </div>
            <div className="progress-track" role="progressbar" aria-valuenow={overallPct} aria-valuemin={0} aria-valuemax={100}>
              <div className="progress-fill" style={{ width: `${overallPct}%` }} />
            </div>
          </div>
        </div>

        <div className="hero-side">
          {/* Exam Countdown */}
          <div className="surface-card countdown-card">
            <div className="countdown-top">
              <span className="countdown-label">
                <Calendar size={14} />
                {t.examCountdown}
              </span>
              {!editingDate && (
                <button
                  id="edit-exam-date-btn"
                  className="text-link-btn"
                  onClick={() => {
                    setDraftDate(state.examDate);
                    setEditingDate(true);
                  }}
                >
                  {t.editDate}
                </button>
              )}
            </div>

            <div className="countdown-number-row">
              {daysLeft !== null && daysLeft >= 0 ? (
                <>
                  <span className="countdown-days">{daysLeft}</span>
                  <span className="countdown-unit">{t.daysLeft}</span>
                </>
              ) : (
                <span className="countdown-unit">{t.examPassed}</span>
              )}
            </div>

            {editingDate ? (
              <div className="date-editor-row">
                <input
                  id="exam-date-input"
                  type="date"
                  className="date-input"
                  value={draftDate}
                  onChange={(e) => setDraftDate(e.target.value)}
                />
                <button id="save-exam-date-btn" className="primary-btn" onClick={handleSaveDate}>
                  {t.save}
                </button>
              </div>
            ) : (
              <p className="countdown-date-text">
                {t.targetExamLabel} {formatReadableDate(state.examDate)}
              </p>
            )}
          </div>

          {/* Continue Studying */}
          {suggestedItem && (
            <div className="surface-card continue-card">
              <div>
                <div className="continue-label">
                  {lastItem ? t.continueStudying : t.startHere}
                </div>
                <h2 className="continue-title">{suggestedItem.title}</h2>
                <p className="continue-meta">
                  {lang === "my" ? suggestedItem.subjectNameMm : suggestedItem.subjectNameEn} · {suggestedItem.code}
                </p>
              </div>
              <button
                id="continue-studying-btn"
                className="primary-btn"
                onClick={() => onOpenItem(suggestedItem)}
              >
                <Play size={15} fill="currentColor" />
                <span>{lastItem ? t.resumeLesson : t.openLesson}</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {/* Quick Stats Strip */}
      <section className="stats-strip" aria-label="Study summary">
        <button className="surface-card stat-tile" onClick={() => onNavigateTab("saved")}>
          <div>
            <div className="stat-tile-value">{state.bookmarkedIds.length}</div>
            <div className="stat-tile-label">{t.statBookmarks}</div>
          </div>
          <div className="stat-icon-box">
            <Bookmark size={18} />
          </div>
        </button>

        <button className="surface-card stat-tile" onClick={() => onNavigateTab("exams")}>
          <div>
            <div className="stat-tile-value">{loggedExamCount}</div>
            <div className="stat-tile-label">{t.statExams}</div>
          </div>
          <div className="stat-icon-box">
            <FileCheck2 size={18} />
          </div>
        </button>

        <button className="surface-card stat-tile" onClick={() => onNavigateTab("planner")}>
          <div>
            <div className="stat-tile-value">{state.studyMinutes} min</div>
            <div className="stat-tile-label">{t.statMinutes}</div>
          </div>
          <div className="stat-icon-box">
            <Clock size={18} />
          </div>
        </button>
      </section>

      {/* Daily Study Streak & 15-Minute Mission */}
      <DailyMissionCard
        streakState={streakState}
        recentIds={state.recentIds}
        onSelectSubject={onSelectSubject}
        onOpenItem={onOpenItem}
        onNavigateTab={onNavigateTab}
        lang={lang}
      />

      {/* Six Subjects */}
      <section aria-label="Six Grade 12 subjects">
        <div className="section-header">
          <div>
            <h2 className="section-heading">{t.subjectsHeading}</h2>
            <p className="section-sub">{t.subjectsSub}</p>
          </div>
        </div>

        <div className="subjects-grid">
          {SUBJECTS.map((subject) => {
            const items = getSubjectItems(subject.id);
            const done = items.filter((i) => completedSet.has(i.id)).length;
            const pct = items.length > 0 ? Math.round((done / items.length) * 100) : 0;

            return (
              <button
                key={subject.id}
                id={`subject-card-${subject.id}`}
                className="surface-card subject-card"
                onClick={() => onSelectSubject(subject.id)}
              >
                <div className="subject-card-top">
                  <div
                    className="subject-emblem"
                    style={{
                      background: `color-mix(in srgb, ${subject.colorVar} 12%, transparent)`,
                      color: subject.colorVar,
                    }}
                  >
                    <SubjectIcon subjectId={subject.id} size={22} />
                  </div>
                  <span className="subject-percent">{pct}%</span>
                </div>

                <div>
                  <h3 className="subject-card-title">
                    {lang === "my" ? subject.nameMm : subject.nameEn}
                  </h3>
                  <p className="subject-card-mm">
                    {lang === "my" ? subject.nameEn : subject.nameMm}
                  </p>
                  <p className="subject-card-summary">
                    {lang === "my" ? subject.taglineMm : subject.taglineEn}
                  </p>
                </div>

                <div className="subject-counts">
                  <span className="count-chip">
                    {subject.chapters.length}{" "}
                    {lang === "my" ? subject.chaptersLabelMm : subject.chaptersLabelEn}
                  </span>
                  {subject.centers.length > 0 && (
                    <span className="count-chip">
                      {subject.centers.length} {t.centers}
                    </span>
                  )}
                  <span className="count-chip">
                    {subject.exams.length} {t.exams}
                  </span>
                </div>

                <div className="subject-card-footer">
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${pct}%`, background: subject.colorVar }}
                    />
                  </div>
                  <div className="subject-open-row">
                    <span>{t.openSubject}</span>
                    <ArrowRight size={15} />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
