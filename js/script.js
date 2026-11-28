// Aahana's portfolio interactions
const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
const progressBar = document.getElementById("progressBar");
const backToTop = document.getElementById("backToTop");
const year = document.getElementById("year");
const cursorGlow = document.querySelector(".cursor-glow");

year.textContent = new Date().getFullYear();

menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});

mainNav.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

function updateScrollUI() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  progressBar.style.width = `${progress}%`;
  backToTop.classList.toggle("visible", window.scrollY > 500);
}
window.addEventListener("scroll", updateScrollUI, { passive: true });
updateScrollUI();

backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

// Reveal elements as they enter the viewport.
const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(element => revealObserver.observe(element));

// Soft ambient cursor glow on desktop.
if (window.matchMedia("(pointer: fine)").matches && cursorGlow) {
  window.addEventListener("pointermove", event => {
    cursorGlow.style.left = `${event.clientX}px`;
    cursorGlow.style.top = `${event.clientY}px`;
  }, { passive: true });
}

// Smoothly highlight the current navigation section.
const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll(".main-nav a[href^='#']");
const activeObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => {
        link.classList.toggle("active", link.getAttribute("href") === `#${entry.target.id}`);
      });
    }
  });
}, { rootMargin: "-35% 0px -55% 0px" });
sections.forEach(section => activeObserver.observe(section));


/* =========================================
   LIGHT / DARK MODE FUNCTIONALITY
   ========================================= */

const themeToggle = document.getElementById("themeToggle");

// Restore the previously selected theme.
// Default theme is light.
const savedTheme = localStorage.getItem("aahana-theme") || "light";

document.body.setAttribute("data-theme", savedTheme);

function updateThemeButton() {
  const isDark =
    document.body.getAttribute("data-theme") === "dark";

  themeToggle.setAttribute(
    "aria-label",
    isDark ? "Switch to light mode" : "Switch to dark mode"
  );

  themeToggle.setAttribute(
    "title",
    isDark ? "Switch to light mode" : "Switch to dark mode"
  );
}

updateThemeButton();

themeToggle.addEventListener("click", () => {
  const currentTheme =
    document.body.getAttribute("data-theme");

  const newTheme =
    currentTheme === "dark" ? "light" : "dark";

  // Apply the selected theme
  document.body.setAttribute("data-theme", newTheme);

  // Remember the selection
  localStorage.setItem("aahana-theme", newTheme);

  // Update accessibility labels
  updateThemeButton();
});


/* =========================================
   PROJECT CARDS — 3D CURSOR INTERACTION
   ========================================= */

const projectCards = document.querySelectorAll(".project-card");

projectCards.forEach(card => {

  card.addEventListener("pointermove", event => {

    // Only activate for mouse-like pointers
    if (event.pointerType !== "mouse") return;

    const rect = card.getBoundingClientRect();

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateY = ((x - centerX) / centerX) * 3;
    const rotateX = ((centerY - y) / centerY) * 3;

    // Move the card gently towards the cursor
    card.style.transform = `
      perspective(1100px)
      rotateX(${rotateX}deg)
      rotateY(${rotateY}deg)
      translateY(-5px)
    `;

    // Move the spotlight with the cursor
    card.style.setProperty("--spot-x", `${x}px`);
    card.style.setProperty("--spot-y", `${y}px`);

  });

  card.addEventListener("pointerleave", () => {

    card.style.transform = "";

    card.style.setProperty("--spot-x", "50%");
    card.style.setProperty("--spot-y", "50%");

  });

});
