import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  FileCheck2,
  Flame,
  Target,
  Zap,
} from "lucide-react";
import { ITEMS_BY_ID, SUBJECTS_BY_ID } from "../data/curriculum";

const RECOMMENDED_SPEED_CENTERS = {
  physics: "phy-c4",
  chemistry: "chm-c7",
  mathematics: "mth-c4",
  biology: "bio-c9",
  english: "eng-c1",
  myanmar: "mya-c1",
};

const DAILY_GOAL_MINUTES = 15;

export function DailyMissionCard({
  streakState,
  recentIds = [],
  onSelectSubject,
  onOpenItem,
  onNavigateTab,
  lang,
}) {
  const isMm = lang === "my" || lang === "mm";

  const currentStreak = streakState?.currentStreak ?? 0;
  const bestStreak = streakState?.bestStreak ?? 0;
  const lessonsOpened = streakState?.lessonsOpened ?? 0;
  const drillsOpened = streakState?.drillsOpened ?? 0;
  const examsOpened = streakState?.examsOpened ?? 0;
  const minutesEstimated = streakState?.minutesEstimated ?? 0;

  const chapterDone = lessonsOpened >= 1;
  const drillDone = drillsOpened >= 1;
  const examDone = examsOpened >= 1;

  const completedTasks = (chapterDone ? 1 : 0) + (drillDone ? 1 : 0) + (examDone ? 1 : 0);
  const progressPct = Math.round((completedTasks / 3) * 100);
  const allDone = completedTasks === 3;

  // Pick a helpful subject based on the student's recent study item, defaulting to Physics
  const lastItem = recentIds.length > 0 ? ITEMS_BY_ID[recentIds[0]] : null;
  const recommendedSubjectId =
    lastItem?.subjectId && SUBJECTS_BY_ID[lastItem.subjectId] ? lastItem.subjectId : "physics";
  const recommendedSubject = SUBJECTS_BY_ID[recommendedSubjectId] || SUBJECTS_BY_ID.physics;
  const recommendedSubjectName = isMm ? recommendedSubject.nameMm : recommendedSubject.nameEn;

  const centerId = RECOMMENDED_SPEED_CENTERS[recommendedSubjectId] || "phy-c4";
  const recommendedCenter = ITEMS_BY_ID[centerId] || ITEMS_BY_ID["phy-c4"];

  const streakLabel =
    currentStreak > 0
      ? isMm
        ? `${currentStreak} ရက်ဆက်တိုက် လေ့လာမှု`
        : `${currentStreak}-Day Study Streak`
      : isMm
        ? "ဒီနေ့ ပထမဆုံးရက် စတင်ပါ!"
        : "Start Day 1 today!";

  const bestLabel = isMm ? `အမြင့်ဆုံး ${bestStreak} ရက်` : `Best: ${bestStreak}d`;

  const minutesText =
    minutesEstimated >= DAILY_GOAL_MINUTES
      ? isMm
        ? "၁၅+ မိနစ်"
        : "15+ min"
      : isMm
        ? `${minutesEstimated} / ၁၅ မိနစ်`
        : `${minutesEstimated} / 15 min`;

  const missions = [
    {
      id: "mission-chapter",
      done: chapterDone,
      icon: BookOpen,
      title: isMm ? "သင်ခန်းစာ ၁ ခု ဖတ်ရန်" : "Read 1 Chapter / Lesson",
      meta: chapterDone
        ? isMm
          ? `ဒီနေ့ ${lessonsOpened} ခု ဖတ်ပြီး`
          : `${lessonsOpened} opened today`
        : isMm
          ? `${recommendedSubjectName} ဖွင့်ရန်`
          : `Open ${recommendedSubjectName}`,
      onClick: () => onSelectSubject(recommendedSubject.id),
    },
    {
      id: "mission-center",
      done: drillDone,
      icon: Zap,
      title: isMm ? "လေ့ကျင့်ခန်း ၁ ခု ဖြေရန်" : "Practice 1 Speed Center",
      meta: drillDone
        ? isMm
          ? `ဒီနေ့ ${drillsOpened} ခု လေ့ကျင့်ပြီး`
          : `${drillsOpened} practiced today`
        : isMm
          ? `${recommendedSubjectName} အမြန်လေ့ကျင့်ခန်း`
          : `${recommendedSubjectName} Speed Drill`,
      onClick: () => {
        if (recommendedCenter && onOpenItem) {
          onOpenItem(recommendedCenter);
        } else {
          onSelectSubject(recommendedSubject.id);
        }
      },
    },
    {
      id: "mission-exam",
      done: examDone,
      icon: FileCheck2,
      title: isMm ? "စမ်းသပ်စာမေးပွဲ ၁ ခု ကြည့်ရန်" : "Try 1 Mock Exam",
      meta: examDone
        ? isMm
          ? `ဒီနေ့ ${examsOpened} ခု ကြည့်ပြီး`
          : `${examsOpened} viewed today`
        : isMm
          ? "စာမေးပွဲခန်းမ သွားရန်"
          : "Open Exam Hall",
      onClick: () => onNavigateTab("exams"),
    },
  ];

  return (
    <section
      className="surface-card daily-mission-card"
      aria-label={isMm ? "ဒီနေ့ ၁၅ မိနစ် ပန်းတိုင်" : "Today's 15-Minute Mission"}
    >
      <div className="mission-header">
        <div className="mission-title-group">
          <div className="mission-icon-badge" aria-hidden="true">
            <Target size={19} />
          </div>
          <div>
            <div className="mission-title-row">
              <h2 className="mission-heading">
                {isMm ? "ဒီနေ့ ၁၅ မိနစ် ပန်းတိုင်" : "Today's 15-Minute Mission"}
              </h2>
              {allDone && (
                <span className="mission-complete-pill">
                  {isMm ? "ပြီးမြောက်ပါပြီ!" : "Mission Complete!"}
                </span>
              )}
            </div>
            <p className="mission-sub">
              {allDone
                ? isMm
                  ? `ဒီနေ့ ပန်းတိုင် ၃ ခုလုံး ပြီးမြောက်ပါပြီ · ${minutesText}`
                  : `All 3 daily study habits completed · ${minutesText}`
                : isMm
                  ? `နေ့စဉ် အနည်းငယ်စီ လေ့လာပြီး စာမေးပွဲအတွက် အသင့်ဖြစ်စေပါ · ${minutesText}`
                  : `Build a steady daily study habit · ${minutesText}`}
            </p>
          </div>
        </div>

        <div className="mission-streak-group">
          <div
            className={`streak-badge ${currentStreak > 0 ? "active" : ""}`}
            aria-live="polite"
          >
            <Flame size={16} aria-hidden="true" />
            <span>{streakLabel}</span>
          </div>
          {bestStreak > 0 && (
            <div className="streak-best-pill">
              <Award size={14} aria-hidden="true" />
              <span>{bestLabel}</span>
            </div>
          )}
        </div>
      </div>

      <div className="mission-progress-row">
        <div
          className="progress-track mission-progress-track"
          role="progressbar"
          aria-valuenow={completedTasks}
          aria-valuemin={0}
          aria-valuemax={3}
          aria-label={isMm ? "ဒီနေ့ ပန်းတိုင် တိုးတက်မှု" : "Daily mission progress"}
        >
          <div
            className="progress-fill mission-progress-fill"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <span className={`mission-ratio-pill ${allDone ? "done" : ""}`}>
          {completedTasks}/3
        </span>
      </div>

      <div className="mission-chips-grid">
        {missions.map((mission) => {
          const Icon = mission.done ? CheckCircle2 : mission.icon;
          return (
            <button
              key={mission.id}
              id={mission.id}
              type="button"
              className={`mission-chip ${mission.done ? "done" : ""}`}
              onClick={mission.onClick}
            >
              <span className="mission-chip-icon" aria-hidden="true">
                <Icon size={17} />
              </span>
              <span className="mission-chip-body">
                <span className="mission-chip-title">{mission.title}</span>
                <span className="mission-chip-meta">{mission.meta}</span>
              </span>
              {mission.done ? (
                <span className="mission-chip-done-tag">
                  {isMm ? "ပြီးပြီ" : "Done"}
                </span>
              ) : (
                <ArrowRight size={15} className="mission-chip-arrow" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
