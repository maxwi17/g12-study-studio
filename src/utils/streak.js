const STREAK_STORAGE_KEY = "g12_study_streak_v1";
const MAX_STORED_DATES = 400;
const MINUTES_PER_ACTIVITY = 5;
const MAX_DAILY_ESTIMATED_MINUTES = 180;

const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

let memoryFallback = null;

/**
 * Returns local calendar date key in YYYY-MM-DD format.
 */
export function getTodayDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getPreviousDateKey(dateKey) {
  const [y, m, d] = dateKey.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  dt.setDate(dt.getDate() - 1);
  return getTodayDateKey(dt);
}

function sanitizeDateList(dates) {
  if (!Array.isArray(dates)) return [];
  const valid = new Set();
  for (const d of dates) {
    if (typeof d === "string" && DATE_KEY_RE.test(d)) {
      valid.add(d);
    }
  }
  return Array.from(valid).sort().slice(-MAX_STORED_DATES);
}

function computeCurrentStreak(studyDates, todayKey) {
  if (studyDates.length === 0) return 0;
  const dateSet = new Set(studyDates);
  const yesterdayKey = getPreviousDateKey(todayKey);

  let cursor = null;
  if (dateSet.has(todayKey)) {
    cursor = todayKey;
  } else if (dateSet.has(yesterdayKey)) {
    cursor = yesterdayKey;
  } else {
    return 0;
  }

  let count = 0;
  while (dateSet.has(cursor)) {
    count += 1;
    cursor = getPreviousDateKey(cursor);
  }
  return count;
}

function computeLongestRun(studyDates) {
  if (studyDates.length === 0) return 0;
  const dateSet = new Set(studyDates);
  let longest = 0;

  for (const dateKey of studyDates) {
    // Only start counting from the beginning of a consecutive run
    const prevKey = getPreviousDateKey(dateKey);
    if (!dateSet.has(prevKey)) {
      let run = 1;
      let cursor = dateKey;
      while (true) {
        const [y, m, d] = cursor.split("-").map(Number);
        const nextDt = new Date(y, m - 1, d);
        nextDt.setDate(nextDt.getDate() + 1);
        const nextKey = getTodayDateKey(nextDt);
        if (!dateSet.has(nextKey)) break;
        run += 1;
        cursor = nextKey;
      }
      if (run > longest) longest = run;
    }
  }
  return longest;
}

function buildNormalizedState(raw, todayKey) {
  const studyDates = sanitizeDateList(raw?.studyDates);
  const isSameDay = raw?.todayDate === todayKey;

  const lessonsOpened =
    isSameDay && typeof raw?.lessonsOpened === "number" && raw.lessonsOpened >= 0
      ? Math.floor(raw.lessonsOpened)
      : 0;
  const drillsOpened =
    isSameDay && typeof raw?.drillsOpened === "number" && raw.drillsOpened >= 0
      ? Math.floor(raw.drillsOpened)
      : 0;
  const examsOpened =
    isSameDay && typeof raw?.examsOpened === "number" && raw.examsOpened >= 0
      ? Math.floor(raw.examsOpened)
      : 0;

  const totalToday = lessonsOpened + drillsOpened + examsOpened;
  const minutesEstimated = Math.min(
    MAX_DAILY_ESTIMATED_MINUTES,
    totalToday * MINUTES_PER_ACTIVITY
  );

  const currentStreak = computeCurrentStreak(studyDates, todayKey);
  const longestRun = computeLongestRun(studyDates);
  const storedBest =
    typeof raw?.bestStreak === "number" && raw.bestStreak >= 0
      ? Math.floor(raw.bestStreak)
      : 0;
  const bestStreak = Math.max(storedBest, longestRun, currentStreak);
  const studiedToday = studyDates.includes(todayKey);

  return {
    todayDate: todayKey,
    studyDates,
    currentStreak,
    bestStreak,
    studiedToday,
    lessonsOpened,
    drillsOpened,
    examsOpened,
    minutesEstimated,
  };
}

function readRawStore() {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      const raw = window.localStorage.getItem(STREAK_STORAGE_KEY);
      if (raw) {
        return JSON.parse(raw);
      }
    }
  } catch {
    // Fallback to in-memory copy when localStorage is restricted (e.g., private browsing)
  }
  return memoryFallback;
}

function writeRawStore(state) {
  memoryFallback = state;
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(STREAK_STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

/**
 * Loads and normalizes the student's local study streak & today's activity counters.
 */
export function getStreakState() {
  const todayKey = getTodayDateKey();
  try {
    const raw = readRawStore();
    return buildNormalizedState(raw, todayKey);
  } catch {
    return buildNormalizedState(null, todayKey);
  }
}

/**
 * Records a study activity ("chapter" | "center" | "exam") for today's local date,
 * updates streak counts, persists safely offline, and returns the updated state.
 */
export function recordStudyActivity(kind) {
  const todayKey = getTodayDateKey();
  try {
    const current = getStreakState();
    const isValidKind = kind === "chapter" || kind === "center" || kind === "exam";
    if (!isValidKind) {
      return current;
    }

    const nextDates = current.studyDates.includes(todayKey)
      ? current.studyDates
      : [...current.studyDates, todayKey].slice(-MAX_STORED_DATES);

    const nextRaw = {
      todayDate: todayKey,
      studyDates: nextDates,
      bestStreak: current.bestStreak,
      lessonsOpened: current.lessonsOpened + (kind === "chapter" ? 1 : 0),
      drillsOpened: current.drillsOpened + (kind === "center" ? 1 : 0),
      examsOpened: current.examsOpened + (kind === "exam" ? 1 : 0),
    };

    const normalized = buildNormalizedState(nextRaw, todayKey);
    writeRawStore(normalized);
    return normalized;
  } catch {
    return buildNormalizedState(null, todayKey);
  }
}
