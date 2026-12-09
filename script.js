// Année automatique
document.getElementById("year").textContent = new Date().getFullYear();

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Bouton « Haut » visible après un peu de défilement
const toTop = document.querySelector(".to-top");
window.addEventListener("scroll", () => {
  toTop.classList.toggle("visible", window.scrollY > 600);
}, { passive: true });

// Lien du menu actif selon la section visible
const navLinks = [...document.querySelectorAll(".navlinks a")];
const sections = navLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
const navObserver = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
  });
}, { rootMargin: "-40% 0px -55% 0px" });
sections.forEach((s) => navObserver.observe(s));

// Apparition progressive des blocs
if (!reduceMotion) {
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("visible");
        revealObserver.unobserve(e.target);
      }
    });
  }, { threshold: 0.12 });
  document.querySelectorAll(".section-head, .skill-group, .about-grid > *, .project-inner > *, footer .footer-inner")
    .forEach((el) => { el.classList.add("reveal"); revealObserver.observe(el); });
}

// Compteurs animés sur les chiffres-clés du haut
function animateCount(el) {
  const target = Number(el.dataset.count);
  const suffix = el.dataset.suffix || "";
  const duration = 1200;
  const start = performance.now();
  const step = (now) => {
    const p = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - p, 3);
    el.textContent = Math.round(target * eased) + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
if (!reduceMotion) {
  document.querySelectorAll("[data-count]").forEach(animateCount);
}
