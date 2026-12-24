import {
  BookMarked,
  CalendarClock,
  Download,
  FileCheck2,
  LayoutGrid,
  Moon,
  Search,
  Sun,
  WifiOff,
} from "lucide-react";

export function TopNav({
  activeTab,
  onSelectTab,
  onOpenSearch,
  onOpenOffline,
  isOnline,
  canInstallPrompt,
  theme,
  onToggleTheme,
  lang,
  onToggleLang,
  savedCount,
  t,
}) {
  const navItems = [
    { id: "home", label: t.navHome, icon: LayoutGrid },
    { id: "exams", label: t.navExams, icon: FileCheck2 },
    { id: "saved", label: t.navSaved, icon: BookMarked, badge: savedCount > 0 ? savedCount : null },
    { id: "planner", label: t.navPlanner, icon: CalendarClock },
  ];

  return (
    <>
      <header className="top-nav">
        <div className="brand-accent-bar" aria-hidden="true">
          <span className="brand-accent-emerald" />
          <span className="brand-accent-lime" />
        </div>
        <div className="top-nav-inner">
          <button
            id="brand-home-btn"
            className="brand-btn"
            onClick={() => onSelectTab("home")}
            aria-label="Go to Think Education home"
          >
            <span className="brand-logo-wrap">
              <img
                src="./brand/think-education-logo.png"
                alt="Think Education — သင့်ပညာရေး"
                className="brand-logo-img"
              />
            </span>
            <span className="brand-divider" aria-hidden="true" />
            <div className="brand-meta">
              <div className="brand-title">{t.brandTitle}</div>
              <div className="brand-subtitle">{t.brandSub}</div>
            </div>
          </button>

          <nav className="nav-links" aria-label="Main navigation">
            {navItems.map(({ id, label, icon: Icon, badge }) => (
              <button
                key={id}
                id={`nav-${id}-btn`}
                className={`nav-link-btn ${activeTab === id ? "active" : ""}`}
                onClick={() => onSelectTab(id)}
              >
                <Icon size={15} strokeWidth={2} />
                <span>{label}</span>
                {badge !== null && <span className="nav-badge">{badge}</span>}
              </button>
            ))}
          </nav>

          <div className="nav-actions">
            <button
              id="global-search-btn"
              className="search-trigger"
              onClick={onOpenSearch}
              aria-label={t.searchBtn}
            >
              <Search size={15} />
              <span>{t.searchBtn}</span>
              <kbd className="kbd-hint">/</kbd>
            </button>

            <button
              id="offline-app-btn"
              className={`icon-pill-btn ${!isOnline || canInstallPrompt ? "offline-highlight" : ""}`}
              onClick={onOpenOffline}
              aria-label={t.offlineBtnLabel}
              title={t.offlineBtnLabel}
            >
              {isOnline ? <Download size={15} /> : <WifiOff size={15} />}
              <span className="offline-btn-text">{t.offlineBtnShort}</span>
            </button>

            <button
              id="toggle-lang-btn"
              className="icon-pill-btn"
              onClick={onToggleLang}
              title="Switch English / Myanmar interface"
            >
              {lang === "en" ? "မြန်မာ" : "EN"}
            </button>

            <button
              id="toggle-theme-btn"
              className="icon-pill-btn"
              onClick={onToggleTheme}
              aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
              title={theme === "light" ? "Dark mode" : "Light mode"}
            >
              {theme === "light" ? <Moon size={15} /> : <Sun size={15} />}
            </button>
          </div>
        </div>
        {!isOnline && (
          <div className="offline-top-strip" role="status">
            <WifiOff size={14} />
            <span>{t.offlineBannerText}</span>
          </div>
        )}
      </header>

      <nav className="mobile-nav" aria-label="Mobile navigation">
        {navItems.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            className={`mobile-nav-btn ${activeTab === id ? "active" : ""}`}
            onClick={() => onSelectTab(id)}
          >
            <Icon size={18} strokeWidth={2} />
            <span>{label}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
