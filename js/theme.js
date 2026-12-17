// Blocking script in <head>, not a module, so a saved theme applies before first paint.
(() => {
  const root = document.documentElement;
  const systemDark = matchMedia("(prefers-color-scheme: dark)");
  root.dataset.theme = "light";

  // Storage can be blocked; the button then works for this visit only.
  try {
    const saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") {
      root.dataset.theme = saved;
    }
  } catch {}

  function isDark() {
    if (root.dataset.theme) {
      return root.dataset.theme === "dark";
    }
    return systemDark.matches;
  }

  document.addEventListener("DOMContentLoaded", () => {
    const button = document.getElementById("theme-button");
    const update = () => button.setAttribute("aria-pressed", String(isDark()));

    button.addEventListener("click", () => {
      let next = "dark";
      if (isDark()) {
        next = "light";
      }
      root.dataset.theme = next;
      try {
        localStorage.setItem("theme", next);
      } catch {}
      update();
    });

    systemDark.addEventListener("change", update);
    update();
  });
})();
