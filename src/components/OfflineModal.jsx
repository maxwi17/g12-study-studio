import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Download,
  Smartphone,
  Trash2,
  Wifi,
  WifiOff,
  X,
} from "lucide-react";
import { ALL_ITEMS, SUBJECTS, getSubjectItems } from "../data/curriculum";

const CACHE_NAME = "think-ed-g12-v2";

function toRelativeUrl(url) {
  return url.startsWith("/") ? `.${url}` : url;
}

export function OfflineModal({
  open,
  onClose,
  isOnline,
  isInstalled,
  canInstallPrompt,
  onTriggerInstall,
  lang,
  t,
}) {
  const [cachedSet, setCachedSet] = useState(() => new Set());
  const [downloadingId, setDownloadingId] = useState(null); // "all" or subjectId
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [statusMsg, setStatusMsg] = useState("");
  const [cacheSupported, setCacheSupported] = useState(true);

  const scanCachedUrls = useCallback(async () => {
    if (typeof window === "undefined" || !("caches" in window)) {
      setCacheSupported(false);
      return;
    }
    try {
      const cache = await caches.open(CACHE_NAME);
      const keys = await cache.keys();
      const matched = new Set();
      const cachedPathnames = new Set(keys.map((req) => new URL(req.url).pathname));
      for (const item of ALL_ITEMS) {
        const resolved = new URL(toRelativeUrl(item.url), window.location.href).pathname;
        if (cachedPathnames.has(resolved)) {
          matched.add(item.id);
        }
      }
      setCachedSet(matched);
    } catch {
      setCacheSupported(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      setStatusMsg("");
      scanCachedUrls();
    }
  }, [open, scanCachedUrls]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const cacheItems = async (id, items) => {
    if (!cacheSupported || downloadingId) return;
    if (!isOnline) {
      setStatusMsg(t.offlineNeedInternet);
      return;
    }
    setDownloadingId(id);
    setStatusMsg("");
    setProgress({ done: 0, total: items.length });

    let saved = 0;
    let failed = 0;
    try {
      const cache = await caches.open(CACHE_NAME);
      // Also make sure the app shell itself is cached
      const shellUrls = ["./", "./index.html", "./manifest.webmanifest", "./favicon.svg"];
      for (const u of shellUrls) {
        try {
          const res = await fetch(u);
          if (res.ok) await cache.put(u, res);
        } catch {
          // ignore individual shell errors
        }
      }

      // Download in smooth batches of 6 to avoid overwhelming slow mobile connections
      const batchSize = 6;
      for (let i = 0; i < items.length; i += batchSize) {
        const chunk = items.slice(i, i + batchSize);
        await Promise.all(
          chunk.map(async (item) => {
            const rel = toRelativeUrl(item.url);
            try {
              const res = await fetch(rel);
              if (res.ok) {
                await cache.put(rel, res);
                saved += 1;
              } else {
                failed += 1;
              }
            } catch {
              failed += 1;
            }
          })
        );
        setProgress({ done: Math.min(i + chunk.length, items.length), total: items.length });
      }
      await scanCachedUrls();
      setStatusMsg(
        failed === 0
          ? t.offlineSaveComplete(saved)
          : t.offlineSavePartial(saved, failed)
      );
    } catch {
      setStatusMsg(t.offlineSaveError);
    } finally {
      setDownloadingId(null);
    }
  };

  const handleClearCache = async () => {
    if (!cacheSupported || downloadingId) return;
    try {
      await caches.delete(CACHE_NAME);
      setCachedSet(new Set());
      setStatusMsg(t.offlineCleared);
    } catch {
      setStatusMsg(t.offlineSaveError);
    }
  };

  if (!open) return null;

  const totalItems = ALL_ITEMS.length;
  const totalSaved = cachedSet.size;
  const overallPct = totalItems > 0 ? Math.round((totalSaved / totalItems) * 100) : 0;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="offline-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="offline-modal-card">
        <div className="offline-modal-header">
          <div className="offline-modal-title-row">
            <span className="offline-icon-circle">
              <Smartphone size={18} />
            </span>
            <div>
              <h2 id="offline-modal-title" className="offline-modal-title">
                {t.offlineModalTitle}
              </h2>
              <div className="offline-status-line">
                {isOnline ? (
                  <>
                    <Wifi size={13} />
                    <span>{t.statusOnline}</span>
                  </>
                ) : (
                  <>
                    <WifiOff size={13} />
                    <span>{t.statusOffline}</span>
                  </>
                )}
              </div>
            </div>
          </div>
          <button
            className="icon-pill-btn"
            onClick={onClose}
            aria-label="Close"
            style={{ width: 34, padding: 0 }}
          >
            <X size={16} />
          </button>
        </div>

        <div className="offline-modal-body">
          {/* Section 1: Install as Phone App */}
          <div className="offline-section">
            <h3 className="offline-section-heading">{t.installSectionTitle}</h3>
            <p className="offline-section-desc">{t.installSectionDesc}</p>

            {isInstalled ? (
              <div className="offline-installed-pill">
                <CheckCircle2 size={16} />
                <span>{t.alreadyInstalled}</span>
              </div>
            ) : (
              <>
                {canInstallPrompt && (
                  <button
                    id="pwa-install-now-btn"
                    className="primary-btn"
                    onClick={onTriggerInstall}
                    style={{ width: "100%", marginBottom: 12 }}
                  >
                    <Download size={16} />
                    <span>{t.installNowBtn}</span>
                  </button>
                )}

                <div className="install-steps-grid">
                  <div className="install-step-box">
                    <strong>{t.androidTitle}</strong>
                    <p>{t.androidSteps}</p>
                  </div>
                  <div className="install-step-box">
                    <strong>{t.iphoneTitle}</strong>
                    <p>{t.iphoneSteps}</p>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Section 2: Save Lessons for Offline Study */}
          <div className="offline-section">
            <div className="offline-section-top">
              <div>
                <h3 className="offline-section-heading">{t.offlineSaveTitle}</h3>
                <p className="offline-section-desc">{t.offlineSaveDesc}</p>
              </div>
              <span className="offline-count-pill">
                {totalSaved} / {totalItems}
              </span>
            </div>

            <div className="progress-track" style={{ margin: "10px 0 12px" }}>
              <div className="progress-fill" style={{ width: `${overallPct}%` }} />
            </div>

            {downloadingId && (
              <div className="offline-progress-note">
                {t.offlineDownloading(progress.done, progress.total)}
              </div>
            )}

            {statusMsg && <div className="offline-feedback-banner">{statusMsg}</div>}

            {cacheSupported ? (
              <>
                <div className="offline-bulk-actions">
                  <button
                    id="offline-save-all-btn"
                    className="primary-btn"
                    disabled={!!downloadingId || !isOnline}
                    onClick={() => cacheItems("all", ALL_ITEMS)}
                  >
                    <Download size={15} />
                    <span>{t.saveAllBtn}</span>
                  </button>

                  {totalSaved > 0 && (
                    <button
                      className="secondary-btn"
                      disabled={!!downloadingId}
                      onClick={handleClearCache}
                    >
                      <Trash2 size={14} />
                      <span>{t.clearOfflineBtn}</span>
                    </button>
                  )}
                </div>

                <div className="offline-subject-list">
                  {SUBJECTS.map((subj) => {
                    const items = getSubjectItems(subj.id);
                    const done = items.filter((it) => cachedSet.has(it.id)).length;
                    const isFull = done === items.length && items.length > 0;
                    const busy = downloadingId === subj.id;
                    return (
                      <div key={subj.id} className="offline-subject-row">
                        <div className="offline-subject-info">
                          <strong>{lang === "my" ? subj.nameMm : subj.nameEn}</strong>
                          <span>
                            {done} / {items.length} {t.savedShort}
                          </span>
                        </div>
                        <button
                          className={`offline-row-btn ${isFull ? "done" : ""}`}
                          disabled={!!downloadingId || !isOnline}
                          onClick={() => cacheItems(subj.id, items)}
                        >
                          {busy ? (
                            <span>...</span>
                          ) : isFull ? (
                            <>
                              <CheckCircle2 size={14} />
                              <span>{t.savedBadge}</span>
                            </>
                          ) : (
                            <>
                              <Download size={14} />
                              <span>{t.saveBtn}</span>
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </>
            ) : (
              <p className="offline-section-desc">{t.offlineNotSupported}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
