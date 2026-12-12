(function () {
  window.Nexora = window.Nexora || {};
  const root = document.documentElement;
  const saved = window.Nexora.storage?.get("theme");
  const initial = saved === "dark" || saved === "light" ? saved : "light";
  root.dataset.theme = initial;
  window.Nexora.setTheme = function (theme) {
    if (theme !== "light" && theme !== "dark") return;
    root.dataset.theme = theme;
    window.Nexora.storage?.set("theme", theme);
  };
  document.addEventListener("click", function (event) {
    const toggle = event.target.closest("[data-theme-toggle]");
    if (!toggle) return;
    window.Nexora.setTheme(root.dataset.theme === "dark" ? "light" : "dark");
  });
})();
