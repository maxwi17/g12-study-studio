import { useCallback, useEffect, useState } from "react";
import { SUBJECTS_BY_ID } from "./data/curriculum";
import { COPY } from "./data/i18n";
import { loadStudioState, saveStudioState } from "./utils/storage";
import { getStreakState, recordStudyActivity } from "./utils/streak";
import { TopNav } from "./components/TopNav";
import { HomeView } from "./components/HomeView";
import { SubjectView } from "./components/SubjectView";
import { ExamHallView } from "./components/ExamHallView";
import { SavedNotesView } from "./components/SavedNotesView";
import { PlannerView } from "./components/PlannerView";
import { StudyViewer } from "./components/StudyViewer";
import { SearchModal } from "./components/SearchModal";
import { OfflineModal } from "./components/OfflineModal";

export default function App() {
  const [state, setState] = useState(() => loadStudioState());
  const [streakState, setStreakState] = useState(() => getStreakState());
  const [activeTab, setActiveTab] = useState("home");
  const [selectedSubjectId, setSelectedSubjectId] = useState(null);
  const [activeItem, setActiveItem] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [offlineOpen, setOfflineOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== "undefined" ? navigator.onLine : true
  );
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia?.("(display-mode: standalone)")?.matches ||
        window.navigator?.standalone === true
      : false
  );

  // Sync theme to document root and persist state
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", state.theme);
    saveStudioState(state);
  }, [state]);

  // Refresh streak state if the user returns on a new local day
  useEffect(() => {
    const syncStreak = () => setStreakState(getStreakState());
    const onVisibility = () => {
      if (document.visibilityState === "visible") syncStreak();
    };
    window.addEventListener("focus", syncStreak);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.removeEventListener("focus", syncStreak);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  // Listen for online/offline transitions & native phone install prompt
  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    const onInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
    };
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const handleTriggerInstall = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    try {
      const choice = await installPrompt.userChoice;
      if (choice?.outcome === "accepted") {
        setInstallPrompt(null);
      }
    } catch {
      // ignore cancelled prompt
    }
  };

  // Always start at the top when switching pages or subjects
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [activeTab, selectedSubjectId]);

  // Global "/" or Cmd/Ctrl+K shortcut to open search
  useEffect(() => {
    const onKeyDown = (e) => {
      if (activeItem) return;
      const tag = document.activeElement?.tagName;
      const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      } else if (!typing && e.key === "/") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeItem]);

  const lang = state.lang === "my" ? "my" : "en";
  const t = COPY[lang];

  const handleToggleTheme = () => {
    setState((prev) => ({
      ...prev,
      theme: prev.theme === "light" ? "dark" : "light",
    }));
  };

  const handleToggleLang = () => {
    setState((prev) => ({
      ...prev,
      lang: prev.lang === "en" ? "my" : "en",
    }));
  };

  const handleOpenItem = useCallback((item) => {
    setActiveItem(item);
    if (item?.kind === "chapter" || item?.kind === "center" || item?.kind === "exam") {
      setStreakState(recordStudyActivity(item.kind));
    }
    setState((prev) => ({
      ...prev,
      recentIds: [item.id, ...prev.recentIds.filter((id) => id !== item.id)].slice(0, 12),
    }));
  }, []);

  const handleToggleComplete = useCallback((itemId) => {
    setState((prev) => {
      const exists = prev.completedIds.includes(itemId);
      return {
        ...prev,
        completedIds: exists
          ? prev.completedIds.filter((id) => id !== itemId)
          : [...prev.completedIds, itemId],
      };
    });
  }, []);

  const handleToggleBookmark = useCallback((itemId) => {
    setState((prev) => {
      const exists = prev.bookmarkedIds.includes(itemId);
      return {
        ...prev,
        bookmarkedIds: exists
          ? prev.bookmarkedIds.filter((id) => id !== itemId)
          : [itemId, ...prev.bookmarkedIds],
      };
    });
  }, []);

  const handleSaveNote = useCallback((itemId, text) => {
    setState((prev) => {
      const nextNotes = { ...prev.notes };
      if (!text.trim()) {
        delete nextNotes[itemId];
      } else {
        nextNotes[itemId] = { text, updatedAt: Date.now() };
      }
      return { ...prev, notes: nextNotes };
    });
  }, []);

  const handleSaveScore = useCallback((examId, score) => {
    setState((prev) => ({
      ...prev,
      examScores: {
        ...prev.examScores,
        [examId]: { score, date: Date.now() },
      },
      completedIds: prev.completedIds.includes(examId)
        ? prev.completedIds
        : [...prev.completedIds, examId],
    }));
  }, []);

  const handleUpdateExamDate = useCallback((examDate) => {
    setState((prev) => ({ ...prev, examDate }));
  }, []);

  const handleLogMinute = useCallback((minutes) => {
    setState((prev) => ({
      ...prev,
      studyMinutes: prev.studyMinutes + minutes,
    }));
  }, []);

  const handleAddTask = useCallback((text, subjectId) => {
    setState((prev) => ({
      ...prev,
      tasks: [
        { id: `t-${Date.now()}`, text, subjectId, done: false },
        ...prev.tasks,
      ],
    }));
  }, []);

  const handleToggleTask = useCallback((taskId) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((tk) => (tk.id === taskId ? { ...tk, done: !tk.done } : tk)),
    }));
  }, []);

  const handleDeleteTask = useCallback((taskId) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((tk) => tk.id !== taskId),
    }));
  }, []);

  const handleClearDoneTasks = useCallback(() => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((tk) => !tk.done),
    }));
  }, []);

  const handleSelectTab = (tabId) => {
    setActiveTab(tabId);
    setSelectedSubjectId(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSelectSubject = (subjectId) => {
    setActiveTab("home");
    setSelectedSubjectId(subjectId);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const selectedSubject = selectedSubjectId ? SUBJECTS_BY_ID[selectedSubjectId] : null;
  const savedCount =
    state.bookmarkedIds.length +
    Object.values(state.notes).filter((n) => n?.text?.trim()).length;

  return (
    <div className="app-shell">
      <TopNav
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenOffline={() => setOfflineOpen(true)}
        isOnline={isOnline}
        canInstallPrompt={!!installPrompt}
        theme={state.theme}
        onToggleTheme={handleToggleTheme}
        lang={lang}
        onToggleLang={handleToggleLang}
        savedCount={savedCount}
        t={t}
      />

      <main style={{ flex: 1 }}>
        {activeTab === "home" && !selectedSubject && (
          <HomeView
            state={state}
            streakState={streakState}
            onSelectSubject={handleSelectSubject}
            onOpenItem={handleOpenItem}
            onUpdateExamDate={handleUpdateExamDate}
            onNavigateTab={handleSelectTab}
            lang={lang}
            t={t}
          />
        )}

        {activeTab === "home" && selectedSubject && (
          <SubjectView
            subject={selectedSubject}
            state={state}
            onBack={() => setSelectedSubjectId(null)}
            onOpenItem={handleOpenItem}
            onToggleComplete={handleToggleComplete}
            onToggleBookmark={handleToggleBookmark}
            lang={lang}
            t={t}
          />
        )}

        {activeTab === "exams" && (
          <ExamHallView
            state={state}
            onOpenItem={handleOpenItem}
            onToggleComplete={handleToggleComplete}
            onToggleBookmark={handleToggleBookmark}
            onSaveScore={handleSaveScore}
            lang={lang}
            t={t}
          />
        )}

        {activeTab === "saved" && (
          <SavedNotesView
            state={state}
            onOpenItem={handleOpenItem}
            onToggleBookmark={handleToggleBookmark}
            onSaveNote={handleSaveNote}
            lang={lang}
            t={t}
          />
        )}

        {activeTab === "planner" && (
          <PlannerView
            state={state}
            onAddTask={handleAddTask}
            onToggleTask={handleToggleTask}
            onDeleteTask={handleDeleteTask}
            onClearDoneTasks={handleClearDoneTasks}
            onLogMinute={handleLogMinute}
            onSelectSubject={handleSelectSubject}
            lang={lang}
            t={t}
          />
        )}
      </main>

      <footer className="app-footer">
        <span className="footer-brand-badge">
          <img
            src="./brand/think-education-symbol.png"
            alt=""
            aria-hidden="true"
            className="footer-symbol-img"
          />
        </span>
        <span>{t.footerText}</span>
      </footer>

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onOpenItem={handleOpenItem}
        lang={lang}
        t={t}
      />

      <OfflineModal
        open={offlineOpen}
        onClose={() => setOfflineOpen(false)}
        isOnline={isOnline}
        isInstalled={isInstalled}
        canInstallPrompt={!!installPrompt}
        onTriggerInstall={handleTriggerInstall}
        lang={lang}
        t={t}
      />

      {activeItem && (
        <StudyViewer
          item={activeItem}
          state={state}
          onClose={() => setActiveItem(null)}
          onSelectItem={handleOpenItem}
          onToggleComplete={handleToggleComplete}
          onToggleBookmark={handleToggleBookmark}
          onSaveNote={handleSaveNote}
          onSaveScore={handleSaveScore}
          onLogMinute={handleLogMinute}
          lang={lang}
          t={t}
        />
      )}
    </div>
  );
}
