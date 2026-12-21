const STORAGE_KEY = "g12_study_studio_v1";

const DEFAULT_STATE = {
  theme: "light",
  lang: "en",
  examDate: "2027-03-11",
  completedIds: [],
  bookmarkedIds: [],
  recentIds: [],
  notes: {},
  examScores: {},
  studyMinutes: 0,
  tasks: [
    { id: "t-1", text: "Review Physics Chapter 1 formulas", subjectId: "physics", done: false },
    { id: "t-2", text: "Practise 15 English Vocabulary items", subjectId: "english", done: false },
    { id: "t-3", text: "Memorize 1 Myanmar prescribed poem", subjectId: "myanmar", done: false },
  ],
};

export function loadStudioState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...parsed,
      completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
      bookmarkedIds: Array.isArray(parsed.bookmarkedIds) ? parsed.bookmarkedIds : [],
      recentIds: Array.isArray(parsed.recentIds) ? parsed.recentIds : [],
      notes: parsed.notes && typeof parsed.notes === "object" ? parsed.notes : {},
      examScores: parsed.examScores && typeof parsed.examScores === "object" ? parsed.examScores : {},
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : DEFAULT_STATE.tasks,
      studyMinutes: typeof parsed.studyMinutes === "number" ? parsed.studyMinutes : 0,
    };
  } catch {
    return { ...DEFAULT_STATE };
  }
}

export function saveStudioState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
