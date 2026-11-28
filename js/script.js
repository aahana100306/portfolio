// =========================================================
// AAHANA'S PORTFOLIO — INTERACTIONS
// =========================================================


// =========================================================
// ELEMENT REFERENCES
// =========================================================

const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");
const progressBar = document.getElementById("progressBar");
const backToTop = document.getElementById("backToTop");
const year = document.getElementById("year");
const cursorGlow = document.querySelector(".cursor-glow");


// =========================================================
// FOOTER YEAR
// =========================================================

if (year) {
  year.textContent = new Date().getFullYear();
}


// =========================================================
// MOBILE NAVIGATION
// =========================================================

if (menuToggle && mainNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = mainNav.classList.toggle("open");

    menuToggle.setAttribute("aria-expanded", String(isOpen));
    menuToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation" : "Open navigation"
    );
  });

  mainNav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      mainNav.classList.remove("open");
      menuToggle.setAttribute("aria-expanded", "false");
      menuToggle.setAttribute("aria-label", "Open navigation");
    });
  });
}


// =========================================================
// SCROLL PROGRESS + BACK TO TOP
// =========================================================

function updateScrollUI() {
  const scrollable =
    document.documentElement.scrollHeight - window.innerHeight;

  const progress =
    scrollable > 0
      ? (window.scrollY / scrollable) * 100
      : 0;

  if (progressBar) {
    progressBar.style.width = `${progress}%`;
  }

  if (backToTop) {
    backToTop.classList.toggle("visible", window.scrollY > 500);
  }
}

window.addEventListener("scroll", updateScrollUI, {
  passive: true
});

updateScrollUI();

if (backToTop) {
  backToTop.addEventListener("click", () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  });
}


// =========================================================
// REVEAL ANIMATIONS
// =========================================================

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.12
  }
);

document.querySelectorAll(".reveal").forEach(element => {
  revealObserver.observe(element);
});


// =========================================================
// CURSOR GLOW
// =========================================================

if (
  window.matchMedia("(pointer: fine)").matches &&
  cursorGlow
) {
  window.addEventListener(
    "pointermove",
    event => {
      cursorGlow.style.left = `${event.clientX}px`;
      cursorGlow.style.top = `${event.clientY}px`;
    },
    {
      passive: true
    }
  );
}


// =========================================================
// ACTIVE NAVIGATION HIGHLIGHT
// =========================================================

const sections = document.querySelectorAll("main section[id]");
const navLinks = document.querySelectorAll(".main-nav a[href^='#']");

const activeObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(link => {
          link.classList.toggle(
            "active",
            link.getAttribute("href") === `#${entry.target.id}`
          );
        });
      }
    });
  },
  {
    rootMargin: "-35% 0px -55% 0px"
  }
);

sections.forEach(section => {
  activeObserver.observe(section);
});


// =========================================================
// LIGHT / DARK MODE
// =========================================================

const themeToggle = document.getElementById("themeToggle");

// Restore saved theme. Default is light.
const savedTheme = localStorage.getItem("aahana-theme") || "light";

document.body.setAttribute("data-theme", savedTheme);

function updateThemeButton() {
  if (!themeToggle) return;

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

if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const currentTheme =
      document.body.getAttribute("data-theme");

    const newTheme =
      currentTheme === "dark" ? "light" : "dark";

    document.body.setAttribute("data-theme", newTheme);

    localStorage.setItem("aahana-theme", newTheme);

    updateThemeButton();
  });
}


// =========================================================
// PROJECT CARDS — 3D CURSOR INTERACTION
// =========================================================

const projectCards = document.querySelectorAll(".project-card");

projectCards.forEach(card => {

  card.addEventListener("pointermove", event => {

    // Only activate for mouse-like pointers.
    if (event.pointerType !== "mouse") return;

    const rect = card.getBoundingClientRect();

    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;

    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    const rotateY = ((x - centerX) / centerX) * 3;
    const rotateX = ((centerY - y) / centerY) * 3;

    // Move the card gently towards the cursor.
    card.style.transform = `
      perspective(1100px)
      rotateX(${rotateX}deg)
      rotateY(${rotateY}deg)
      translateY(-5px)
    `;

    // Move the spotlight with the cursor.
    card.style.setProperty("--spot-x", `${x}px`);
    card.style.setProperty("--spot-y", `${y}px`);

  });

  card.addEventListener("pointerleave", () => {

    card.style.transform = "";

    card.style.setProperty("--spot-x", "50%");
    card.style.setProperty("--spot-y", "50%");

  });

});


// =========================================================
// PROJECT GALLERY — FILTERING
// =========================================================

const projectGrid = document.getElementById("projectGrid");

const projectFilters =
  document.querySelectorAll(".project-filter");

const visibleProjectCount =
  document.getElementById("visibleProjectCount");

const projectEmpty =
  document.getElementById("projectEmpty");

const projectModal =
  document.getElementById("projectModal");

const projectModalPanel =
  projectModal?.querySelector(".project-modal-panel");


// =========================================================
// PROJECT CASE STUDY DATA
// =========================================================

const projectDetails = {

  // -------------------------------------------------------
  // 1. DIY 3D LIDAR SCANNER
  // -------------------------------------------------------

  lidar: {
    eyebrow: "01 / ROBOTICS & AI",

    title: "DIY 3D LiDAR Scanner",

    summary:
      "A low-cost 3D scanning system that turns a 2D LiDAR into a 3D point-cloud scanner by combining controlled tilt movement with IMU angle readings.",

    area: "Robotics · 3D perception",

    status: "Research project",

    contribution:
      "Developed the frontend visualization interface for the scanner. Built an interactive point-cloud viewer with free camera controls, point accumulation, scan management, point-size adjustment, dark mode and export functionality. Also collaborated on integrating real-time LiDAR data with AI-based human and object detection.",

    approach:
      "The YDLidar X2 captures 2D distance measurements while a servo changes its tilt angle. An MPU6050 provides orientation information, allowing successive scans to be assembled into a 3D point cloud. The Raspberry Pi handles the scanner-side data flow and the viewer displays the resulting geometry.",

    stack: [
      "React",
      "Vite",
      "React Three Fiber",
      "Three.js",
      "Tailwind CSS",
      "Python",
      "Open3D",
      "PyTorch",
      "ESP32",
      "MPU6050"
    ],

    note:
      "The system is a collaborative hardware and software project. The description separates the visualization work from the wider scanner and AI integration."
  },


  // -------------------------------------------------------
  // 2. SPEECH EMOTION RECOGNITION
  // -------------------------------------------------------

  ser: {
    eyebrow: "02 / DEEP LEARNING",

    title: "Speech Emotion Recognition",

    summary:
      "An audio deep-learning project exploring how emotion can be classified from speech using a unified multi-dataset preparation and training workflow.",

    area: "AI · Audio classification",

    status: "Model development",

    contribution:
      "Worked on dataset preparation, manifest creation, preprocessing and model-training experiments. The workflow brings speech samples from CREMA-D, RAVDESS and TESS into a common structure for training and evaluation.",

    approach:
      "Audio data is organized into a unified manifest, processed into model-ready features and divided into training, validation and test splits. The model-development workflow focuses on recognizing emotion categories from speech rather than relying on text transcripts.",

    stack: [
      "Python",
      "PyTorch",
      "Audio processing",
      "CUDA",
      "CREMA-D",
      "RAVDESS",
      "TESS"
    ],

    note:
      "This is an ongoing machine-learning project. No accuracy or performance figures are presented here because verified final evaluation results have not been added."
  },


  // -------------------------------------------------------
  // 3. DESK HELPER
  // -------------------------------------------------------

  deskhelper: {
    eyebrow: "03 / PRODUCT DEVELOPMENT",

    title: "Desk Helper — Programmable Macro Pad",

    summary:
      "A desktop configurator designed to make a programmable macro pad easier to customize and manage.",

    area: "Frontend · Desktop application",

    status: "Team project",

    contribution:
      "Designed and developed the desktop configurator UI. Built interfaces for key mapping, macro editing, encoder configuration, OLED customization, profiles, firmware workflows and persistent state management.",

    approach:
      "The application organizes the macro pad's configuration into focused screens. Users can work with key assignments, macros, encoder behavior, OLED content and profiles through a single desktop interface.",

    stack: [
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Tauri",
      "Zustand"
    ],

    note:
      "Team project with Karthik Kumar, Rohan Alex Basil and Sparsh Tyagi. My documented focus was frontend and configurator development."
  },


  // -------------------------------------------------------
  // 4. MASKED FLIPPER
  // -------------------------------------------------------

  maskedflipper: {
    eyebrow: "04 / EMBEDDED SYSTEMS",

    title: "Masked Flipper",

    summary:
      "A Raspberry Pi 4-based modular multi-tool that brings together several hardware interfaces for cybersecurity education, research and ethical security testing.",

    area: "Embedded systems · Security",

    status: "Team project",

    contribution:
      "Contributed to project architecture and hardware/software integration for a modular platform. The project combines Sub-GHz RF, NFC/RFID, infrared, WiFi/Bluetooth, USB HID and GPIO capabilities.",

    approach:
      "The platform is designed around a Raspberry Pi and modular hardware interfaces. Its software and hardware components are organized so different capabilities can be integrated into one portable research and learning device.",

    stack: [
      "Raspberry Pi 4",
      "Python",
      "GPIO",
      "RF modules",
      "NFC/RFID",
      "Linux"
    ],

    note:
      "The project is intended for cybersecurity education and authorized testing. This summary describes the documented project scope and contribution without claiming unverified feature completion."
  },


  // -------------------------------------------------------
  // 5. AEROCADASTRA
  // -------------------------------------------------------

  aerocadastra: {
    eyebrow: "05 / AERIAL ROBOTICS",

    title: "AeroCadastra — Autonomous Multi-Aircraft Fleet",

    summary:
      "A fleet-oriented unmanned aerial system combining a fixed-wing carrier with two autonomous child drones.",

    area: "Autonomous systems · Robotics",

    status: "In progress",

    contribution:
      "Contributing to system architecture for coordinated flight, deployment, independent live video feeds and a unified ground-station interface.",

    approach:
      "The system is designed around a fixed-wing carrier and two child drones coordinated through GNSS, telemetry and relative-position logic. The architecture is intended to scale to additional child drones.",

    stack: [
      "Flight controllers",
      "GNSS",
      "Telemetry",
      "ESP32",
      "Python",
      "Computer Vision",
      "AI"
    ],

    note:
      "AeroCadastra is an ongoing collaborative project. The case study describes the current system direction, not a completed deployment."
  }

};


// =========================================================
// UPDATE PROJECT COUNT
// =========================================================

function updateProjectCount() {

  if (!projectGrid) return;

  const visibleCards = [
    ...projectGrid.querySelectorAll(".project-card")
  ].filter(card => !card.hidden);

  if (visibleProjectCount) {
    visibleProjectCount.textContent =
      String(visibleCards.length).padStart(2, "0");
  }

  if (projectEmpty) {
    projectEmpty.hidden = visibleCards.length !== 0;
  }
}


// =========================================================
// PROJECT FILTER BUTTONS
// =========================================================

projectFilters.forEach(filterButton => {

  filterButton.addEventListener("click", () => {

    const selectedFilter = filterButton.dataset.filter;

    // Update active filter styling.
    projectFilters.forEach(button => {

      const isActive = button === filterButton;

      button.classList.toggle("active", isActive);

      button.setAttribute(
        "aria-pressed",
        String(isActive)
      );

    });

    // Show or hide project cards.
    projectGrid.querySelectorAll(".project-card").forEach(card => {

      const categories =
        (card.dataset.category || "").split(" ");

      card.hidden =
        selectedFilter !== "all" &&
        !categories.includes(selectedFilter);

    });

    updateProjectCount();

  });

});


// =========================================================
// OPEN PROJECT CASE STUDY MODAL
// =========================================================

function openProjectModal(projectKey, triggerButton) {

  const project = projectDetails[projectKey];

  if (!project || !projectModal) return;

  document.getElementById("modalEyebrow").textContent =
    project.eyebrow;

  document.getElementById("modalTitle").textContent =
    project.title;

  document.getElementById("modalSummary").textContent =
    project.summary;

  document.getElementById("modalArea").textContent =
    project.area;

  document.getElementById("modalStatus").textContent =
    project.status;

  document.getElementById("modalContribution").textContent =
    project.contribution;

  document.getElementById("modalApproach").textContent =
    project.approach;

  document.getElementById("modalNote").textContent =
    project.note;


  // Add technology tags.
  const stackContainer =
    document.getElementById("modalStack");

  stackContainer.replaceChildren();

  project.stack.forEach(technology => {

    const tag = document.createElement("span");

    tag.textContent = technology;

    stackContainer.appendChild(tag);

  });


  // Display modal.
  projectModal.classList.add("open");

  projectModal.setAttribute("aria-hidden", "false");

  document.body.classList.add("modal-open");

  // Save the button that opened the modal.
  projectModal._triggerButton = triggerButton;

  // Move keyboard focus into the modal.
  projectModalPanel.focus();

}


// =========================================================
// CLOSE PROJECT CASE STUDY MODAL
// =========================================================

function closeProjectModal() {

  if (
    !projectModal ||
    !projectModal.classList.contains("open")
  ) {
    return;
  }

  projectModal.classList.remove("open");

  projectModal.setAttribute("aria-hidden", "true");

  document.body.classList.remove("modal-open");

  // Return focus to the button that opened the modal.
  const triggerButton = projectModal._triggerButton;

  if (triggerButton) {
    triggerButton.focus();
  }

}


// =========================================================
// PROJECT CARD CLICK EVENTS
// =========================================================

document.querySelectorAll(".project-open").forEach(button => {

  button.addEventListener("click", () => {

    const card = button.closest(".project-card");

    openProjectModal(card?.dataset.project, button);

  });

});


// =========================================================
// MODAL BACKDROP AND CLOSE BUTTON
// =========================================================

projectModal?.querySelectorAll("[data-modal-close]").forEach(closeTarget => {

  closeTarget.addEventListener("click", closeProjectModal);

});


// =========================================================
// MODAL KEYBOARD ACCESSIBILITY
// =========================================================

document.addEventListener("keydown", event => {

  if (!projectModal?.classList.contains("open")) return;

  // Escape closes the modal.
  if (event.key === "Escape") {

    closeProjectModal();

    return;

  }

  // Keep keyboard focus inside the modal.
  if (event.key === "Tab") {

    const focusable = [
      ...projectModalPanel.querySelectorAll(
        'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])'
      )
    ];

    if (!focusable.length) return;

    const first = focusable[0];

    const last = focusable[focusable.length - 1];

    if (
      event.shiftKey &&
      document.activeElement === first
    ) {

      event.preventDefault();

      last.focus();

    } else if (
      !event.shiftKey &&
      document.activeElement === last
    ) {

      event.preventDefault();

      first.focus();

    }

  }

});


// =========================================================
// INITIALIZE PROJECT COUNT
// =========================================================

updateProjectCount();