import { initializeSavingsCalculator, initializeDividendSimulator } from "./calculators.js";
import { initializeNewsletterForm } from "./newsletter.js";

const menuToggle = document.querySelector("#menuToggle");
const mobileMenu = document.querySelector("#mobileMenu");
const navLinks = document.querySelectorAll("#mobileMenu a");
const yearElement = document.querySelector("#currentYear");
const revealItems = document.querySelectorAll(".reveal");

if (yearElement) {
  yearElement.textContent = `© ${new Date().getFullYear()} QIPU`;
}

if (menuToggle && mobileMenu) {
  menuToggle.addEventListener("click", () => {
    const expanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!expanded));
    mobileMenu.classList.toggle("hidden");
  });

  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      mobileMenu.classList.add("hidden");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.15 }
);

revealItems.forEach((item) => revealObserver.observe(item));

const counterObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const target = Number.parseFloat(entry.target.dataset.target || "0");
        const suffix = entry.target.dataset.suffix || "";
        const duration = 1200;
        const start = performance.now();

        const tick = (now) => {
          const progress = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - progress, 3);
          const current = target * eased;
          entry.target.textContent = `${current.toFixed(1)}${suffix}`;
          if (progress < 1) {
            requestAnimationFrame(tick);
          } else {
            entry.target.textContent = `${target.toFixed(1)}${suffix}`;
          }
        };

        requestAnimationFrame(tick);
        counterObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.4 }
);

document.querySelectorAll(".counter-stat").forEach((item) => counterObserver.observe(item));

initializeSavingsCalculator();
initializeDividendSimulator();
initializeNewsletterForm();
