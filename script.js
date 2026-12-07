document.documentElement.classList.add("js");

const root = document.documentElement;
const themeToggle = document.querySelector("#theme-toggle");
const menuToggle = document.querySelector("#menu-toggle");
const mainNav = document.querySelector(".main-nav");

function syncThemeButton() {
  const isDark = root.dataset.theme === "dark";
  themeToggle.setAttribute("aria-pressed", String(isDark));
  themeToggle.setAttribute("aria-label", isDark ? "切换浅色主题" : "切换深色主题");
}

syncThemeButton();

themeToggle.addEventListener("click", () => {
  const nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = nextTheme;
  localStorage.setItem("ai-notes-theme", nextTheme);
  syncThemeButton();
});

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  mainNav.classList.toggle("open", !isOpen);
});

mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.setAttribute("aria-expanded", "false");
    mainNav.classList.remove("open");
  });
});

const progressBar = document.querySelector("#reading-progress-bar");

function updateReadingProgress() {
  const total = document.documentElement.scrollHeight - window.innerHeight;
  const progress = total > 0 ? Math.min(100, (window.scrollY / total) * 100) : 0;
  progressBar.style.width = `${progress}%`;
}

window.addEventListener("scroll", updateReadingProgress, { passive: true });
window.addEventListener("resize", updateReadingProgress);
updateReadingProgress();

const tocLinks = [...document.querySelectorAll("#toc a")];
const sections = tocLinks
  .map((link) => document.querySelector(link.getAttribute("href")))
  .filter(Boolean);

const sectionObserver = new IntersectionObserver(
  (entries) => {
    const visible = entries
      .filter((entry) => entry.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

    if (!visible.length) return;

    const activeId = `#${visible[0].target.id}`;
    tocLinks.forEach((link) => {
      link.classList.toggle("active", link.getAttribute("href") === activeId);
    });
  },
  { rootMargin: "-18% 0px -65% 0px", threshold: [0, 0.1, 0.5] },
);

sections.forEach((section) => sectionObserver.observe(section));

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.08 },
);

const revealElements = [...document.querySelectorAll(".reveal")];
revealElements.forEach((element) => revealObserver.observe(element));

// Keep content visible even if a browser skips observer callbacks in a background tab.
setTimeout(() => {
  revealElements.forEach((element) => element.classList.add("visible"));
}, 1200);

document.querySelectorAll(".copy-button").forEach((button) => {
  button.addEventListener("click", async () => {
    const code = button.closest(".code-panel").querySelector("code").innerText;
    try {
      await navigator.clipboard.writeText(code);
      button.textContent = "已复制";
      setTimeout(() => {
        button.textContent = "复制";
      }, 1600);
    } catch {
      button.textContent = "复制失败";
      setTimeout(() => {
        button.textContent = "复制";
      }, 1600);
    }
  });
});

const progressChecks = [...document.querySelectorAll(".progress-check")];
const progressLabel = document.querySelector("#progress-label");
const progressFill = document.querySelector("#progress-fill");
const progressStorageKey = "ai-course-module-progress";
let completedModules = [];

try {
  completedModules = JSON.parse(localStorage.getItem(progressStorageKey) || "[]");
} catch {
  completedModules = [];
}

progressChecks.forEach((checkbox) => {
  const moduleId = checkbox.closest("[data-module]").dataset.module;
  checkbox.checked = completedModules.includes(moduleId);
  checkbox.addEventListener("change", saveModuleProgress);
});

function saveModuleProgress() {
  completedModules = progressChecks
    .filter((checkbox) => checkbox.checked)
    .map((checkbox) => checkbox.closest("[data-module]").dataset.module);

  localStorage.setItem(progressStorageKey, JSON.stringify(completedModules));
  renderModuleProgress();
}

function renderModuleProgress() {
  const total = progressChecks.length;
  const completed = completedModules.length;
  progressLabel.textContent = `${completed} / ${total}`;
  progressFill.style.width = `${total ? (completed / total) * 100 : 0}%`;
}

renderModuleProgress();

const currentYear = new Date().getFullYear();
document.querySelectorAll("[data-current-year]").forEach((element) => {
  element.textContent = currentYear;
});
