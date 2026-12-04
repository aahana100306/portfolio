(() => {
  const body = document.body;
  const toggle = document.getElementById("legalThemeToggle");
  const savedTheme = localStorage.getItem("aahana-theme") || "light";

  body.setAttribute("data-theme", savedTheme);

  function updateToggle() {
    if (!toggle) return;

    const dark = body.getAttribute("data-theme") === "dark";

    toggle.setAttribute(
      "aria-label",
      dark ? "Switch to light mode" : "Switch to dark mode"
    );
  }

  updateToggle();

  toggle?.addEventListener("click", () => {
    const nextTheme =
      body.getAttribute("data-theme") === "dark" ? "light" : "dark";

    body.setAttribute("data-theme", nextTheme);
    localStorage.setItem("aahana-theme", nextTheme);
    updateToggle();
  });

  const year = document.getElementById("legalYear");

  if (year) {
    year.textContent = new Date().getFullYear();
  }
})();