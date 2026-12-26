/* Think Education (သင့်ပညာရေး) — Live Light/Dark Theme Sync for Lessons & Exams */
(function () {
  var STORAGE_KEY = "g12_study_studio_v1";

  function applyTheme(theme) {
    var mode = theme === "dark" ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", mode);
  }

  function readStoredTheme() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return "light";
      var parsed = JSON.parse(raw);
      return parsed && parsed.theme === "dark" ? "dark" : "light";
    } catch (_e) {
      return "light";
    }
  }

  applyTheme(readStoredTheme());

  try {
    if (window.self !== window.top) {
      document.documentElement.classList.add("in-think-frame");
    }
  } catch (_e) {
    document.documentElement.classList.add("in-think-frame");
  }

  window.addEventListener("storage", function (ev) {
    if (ev.key === STORAGE_KEY) {
      applyTheme(readStoredTheme());
    }
  });

  window.addEventListener("message", function (ev) {
    if (ev && ev.data && ev.data.type === "THINK_THEME") {
      applyTheme(ev.data.theme);
    }
  });
})();
