(() => {
  const root = document.documentElement;
  root.dataset.theme = "light";

  try {
    const saved = localStorage.getItem("theme");
    if (saved === "light" || saved === "dark") {
      root.dataset.theme = saved;
    }
  } catch {}

  function isDark() {
    return root.dataset.theme === "dark";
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

    update();
  });
})();
