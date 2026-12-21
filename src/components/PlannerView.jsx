import { useEffect, useState } from "react";
import { CheckCircle2, Circle, Pause, Play, Plus, RotateCcw, Trash2 } from "lucide-react";
import { SUBJECTS, SUBJECTS_BY_ID, getSubjectItems } from "../data/curriculum";

const TIMER_MODES = [
  { id: "focus25", minutes: 25 },
  { id: "focus50", minutes: 50 },
  { id: "break5", minutes: 5 },
];

export function PlannerView({
  state,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onClearDoneTasks,
  onLogMinute,
  onSelectSubject,
  lang,
  t,
}) {
  const [modeId, setModeId] = useState("focus25");
  const currentMode = TIMER_MODES.find((m) => m.id === modeId) || TIMER_MODES[0];
  const [secondsLeft, setSecondsLeft] = useState(currentMode.minutes * 60);
  const [running, setRunning] = useState(false);

  const [newTaskText, setNewTaskText] = useState("");
  const [newTaskSubject, setNewTaskSubject] = useState("physics");

  useEffect(() => {
    if (!running) return undefined;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (modeId !== "break5") {
            onLogMinute(currentMode.minutes);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [running, modeId, currentMode.minutes, onLogMinute]);

  const switchMode = (id) => {
    const m = TIMER_MODES.find((x) => x.id === id);
    setModeId(id);
    setRunning(false);
    setSecondsLeft(m.minutes * 60);
  };

  const resetTimer = () => {
    setRunning(false);
    setSecondsLeft(currentMode.minutes * 60);
  };

  const totalSec = currentMode.minutes * 60;
  const progress = totalSec > 0 ? 1 - secondsLeft / totalSec : 0;
  const radius = 84;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference * (1 - progress);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  const handleTaskSubmit = (e) => {
    e.preventDefault();
    const trimmed = newTaskText.trim();
    if (!trimmed) return;
    onAddTask(trimmed, newTaskSubject);
    setNewTaskText("");
  };

  const completedSet = new Set(state.completedIds);
  const hasDoneTasks = state.tasks.some((tk) => tk.done);

  return (
    <div className="page-container">
      <div className="section-header">
        <div>
          <h1 className="display-heading" style={{ fontSize: "34px" }}>
            {t.plannerTitle}
          </h1>
          <p className="section-sub">{t.plannerSub}</p>
        </div>
      </div>

      <section className="planner-grid">
        {/* Focus Timer */}
        <div className="surface-card timer-card">
          <div className="segmented-tabs">
            {TIMER_MODES.map((m) => (
              <button
                key={m.id}
                className={`segmented-tab ${modeId === m.id ? "active" : ""}`}
                onClick={() => switchMode(m.id)}
              >
                {t[m.id]}
              </button>
            ))}
          </div>

          <div className="timer-ring-wrap">
            <svg width="196" height="196" className="timer-ring-svg">
              <circle
                cx="98"
                cy="98"
                r={radius}
                fill="none"
                stroke="var(--bg-subtle)"
                strokeWidth="8"
              />
              <circle
                cx="98"
                cy="98"
                r={radius}
                fill="none"
                stroke="var(--accent-primary)"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeOffset}
                style={{ transition: "stroke-dashoffset 400ms linear" }}
              />
            </svg>
            <div className="timer-display">
              <span className="timer-digits">
                {mm}:{ss}
              </span>
              <span className="timer-mode-label">{t[modeId]}</span>
            </div>
          </div>

          <div style={{ display: "flex", gap: "10px" }}>
            <button
              id="timer-toggle-btn"
              className="primary-btn"
              onClick={() => setRunning((r) => !r)}
              style={{ minWidth: "120px" }}
            >
              {running ? <Pause size={16} /> : <Play size={16} />}
              <span>{running ? t.pause : t.start}</span>
            </button>
            <button id="timer-reset-btn" className="secondary-btn" onClick={resetTimer}>
              <RotateCcw size={15} />
              <span>{t.reset}</span>
            </button>
          </div>
        </div>

        {/* Daily Study Checklist */}
        <div className="surface-card checklist-card">
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px" }}>
            <h2 className="section-heading" style={{ fontSize: "20px" }}>
              {t.dailyChecklist}
            </h2>
            {hasDoneTasks && (
              <button className="text-link-btn" onClick={onClearDoneTasks}>
                {t.clearDone}
              </button>
            )}
          </div>

          <form className="task-form" onSubmit={handleTaskSubmit}>
            <input
              id="new-task-input"
              type="text"
              className="task-input"
              placeholder={t.addTaskPlaceholder}
              value={newTaskText}
              onChange={(e) => setNewTaskText(e.target.value)}
            />
            <select
              className="task-select"
              value={newTaskSubject}
              onChange={(e) => setNewTaskSubject(e.target.value)}
              aria-label="Subject"
            >
              {SUBJECTS.map((s) => (
                <option key={s.id} value={s.id}>
                  {lang === "my" ? s.nameMm : s.nameEn}
                </option>
              ))}
            </select>
            <button id="add-task-btn" type="submit" className="primary-btn">
              <Plus size={16} />
              <span>{t.add}</span>
            </button>
          </form>

          <div className="task-list">
            {state.tasks.length === 0 ? (
              <p className="section-sub" style={{ textAlign: "center", padding: "24px 0" }}>
                All clear for today. Add a goal above whenever you are ready.
              </p>
            ) : (
              state.tasks.map((task) => {
                const subj = SUBJECTS_BY_ID[task.subjectId];
                return (
                  <div key={task.id} className="task-row">
                    <button
                      className="task-row-left"
                      onClick={() => onToggleTask(task.id)}
                    >
                      {task.done ? (
                        <CheckCircle2 size={18} style={{ color: "var(--accent-success)", flexShrink: 0 }} />
                      ) : (
                        <Circle size={18} style={{ color: "var(--text-muted)", flexShrink: 0 }} />
                      )}
                      <span className={`task-text ${task.done ? "done" : ""}`}>{task.text}</span>
                    </button>

                    <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      {subj && (
                        <span className="count-chip" style={{ color: subj.colorVar }}>
                          {subj.shortCode}
                        </span>
                      )}
                      <button
                        className="mini-icon-btn"
                        onClick={() => onDeleteTask(task.id)}
                        aria-label="Delete task"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* Readiness by Subject */}
      <section>
        <div className="section-header">
          <h2 className="section-heading">{t.subjectReadiness}</h2>
        </div>

        <div className="readiness-grid">
          {SUBJECTS.map((subject) => {
            const items = getSubjectItems(subject.id);
            const done = items.filter((i) => completedSet.has(i.id)).length;
            const pct = items.length > 0 ? Math.round((done / items.length) * 100) : 0;

            return (
              <button
                key={subject.id}
                className="surface-card readiness-card"
                onClick={() => onSelectSubject(subject.id)}
                style={{ textAlign: "left" }}
              >
                <div className="progress-row-meta">
                  <strong>{lang === "my" ? subject.nameMm : subject.nameEn}</strong>
                  <span>
                    {done}/{items.length} ({pct}%)
                  </span>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{ width: `${pct}%`, background: subject.colorVar }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
}
