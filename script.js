// =========================================================
//  Portfolio — Hameth DIALLO
// =========================================================

document.getElementById("year").textContent = new Date().getFullYear();

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

// ---------- 1. Barre de progression + bouton « Haut » ----------
const progress = document.querySelector(".scroll-progress");
const toTop = document.querySelector(".to-top");
function onScroll() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
  toTop.classList.toggle("visible", window.scrollY > 600);
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// ---------- Menu mobile (hamburger) ----------
const navToggle = document.querySelector(".nav-toggle");
const menu = document.getElementById("menu");
function setMenu(open) {
  menu.classList.toggle("open", open);
  navToggle.setAttribute("aria-expanded", open);
  navToggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
}
navToggle.addEventListener("click", () => setMenu(!menu.classList.contains("open")));
menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
document.addEventListener("click", (e) => {
  if (menu.classList.contains("open") && !e.target.closest("header.site")) setMenu(false);
});
document.addEventListener("keydown", (e) => e.key === "Escape" && setMenu(false));
window.addEventListener("resize", () => window.innerWidth > 900 && setMenu(false));

// ---------- 2. Lien du menu actif ----------
const navLinks = [...document.querySelectorAll(".navlinks a")];
const sections = navLinks.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
const navObserver = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + e.target.id));
  });
}, { rootMargin: "-40% 0px -55% 0px" });
sections.forEach((s) => navObserver.observe(s));

if (!reduceMotion) {
  // ---------- 3. Titre du hero : apparition mot par mot ----------
  const h1 = document.querySelector(".hero h1");
  const typedEl = h1.querySelector(".typed");
  [...h1.childNodes].forEach((node) => {
    if (node.nodeType !== Node.TEXT_NODE || !node.textContent.trim()) return;
    const frag = document.createDocumentFragment();
    node.textContent.split(/(\s+)/).forEach((part) => {
      if (!part) return;
      if (/^\s+$/.test(part)) { frag.append(part); return; }
      const span = document.createElement("span");
      span.className = "word";
      span.textContent = part;
      frag.append(span);
    });
    node.replaceWith(frag);
  });
  typedEl.classList.add("word");
  h1.querySelectorAll(".word").forEach((w, i) => setTimeout(() => w.classList.add("in"), 120 + i * 90));

  // ---------- 4. Mot qui s'écrit / s'efface en boucle ----------
  const words = typedEl.dataset.words.split("|");
  let wi = 0, ci = words[0].length, deleting = false;
  function type() {
    const word = words[wi];
    if (!deleting && ci === word.length) { deleting = true; return setTimeout(type, 2200); }
    if (deleting && ci === 0) { deleting = false; wi = (wi + 1) % words.length; return setTimeout(type, 300); }
    ci += deleting ? -1 : 1;
    typedEl.textContent = words[wi].slice(0, ci);
    setTimeout(type, deleting ? 45 : 85);
  }
  setTimeout(type, 2500);

  // ---------- 5. Apparition progressive des blocs ----------
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("visible");
      revealObserver.unobserve(e.target);
      // Une fois la cascade terminée, on retire les délais pour que les survols restent réactifs
      if (e.target.classList.contains("stagger")) {
        setTimeout(() => [...e.target.children].forEach((c) => (c.style.transitionDelay = "")), 1200);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(".section-head, .about-grid > *, .project-inner > :not(.kpi-row), footer .footer-inner")
    .forEach((el) => { el.classList.add("reveal"); revealObserver.observe(el); });

  // En cascade : enfants qui arrivent les uns après les autres
  document.querySelectorAll(".chip-row, .kpi-row, .proof-strip, .demonstrates ul, .how-i-work, .tool-tags, .cta-row")
    .forEach((group) => {
      group.classList.add("stagger");
      [...group.children].forEach((child, i) => (child.style.transitionDelay = `${i * 70}ms`));
      revealObserver.observe(group);
    });

  // ---------- 6. Compteurs animés (déclenchés quand ils sont visibles) ----------
  function animateNumber(el) {
    // Récupère le premier nombre du texte (ex. "-40 %", "50k", "3 sem.") et garde le reste
    const original = el.textContent;
    const match = original.match(/-?\d+([.,]\d+)?/);
    if (!match) return;
    const target = parseFloat(match[0].replace(",", "."));
    const decimals = (match[1] || "").length ? match[1].length - 1 : 0;
    const before = original.slice(0, match.index);
    const after = original.slice(match.index + match[0].length);
    const duration = 1400;
    const start = performance.now();
    const step = (now) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = before + (target * eased).toFixed(decimals) + after;
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = original;
    };
    requestAnimationFrame(step);
  }
  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      animateNumber(e.target);
      countObserver.unobserve(e.target);
    });
  }, { threshold: 0.6 });
  document.querySelectorAll(".proof-num, .kpi-num").forEach((el) => countObserver.observe(el));

  // ---------- Effets liés à la souris (ordinateur uniquement) ----------
  if (finePointer) {
    // 7. Halo lumineux qui suit la souris
    const spot = document.querySelector(".spotlight");
    window.addEventListener("pointermove", (e) => {
      spot.style.setProperty("--mx", e.clientX + "px");
      spot.style.setProperty("--my", e.clientY + "px");
    }, { passive: true });

    // 8. Boutons magnétiques : ils suivent légèrement le curseur
    document.querySelectorAll(".btn, .to-top").forEach((btn) => {
      btn.classList.add("magnetic");
      btn.addEventListener("pointermove", (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.25;
        const y = (e.clientY - r.top - r.height / 2) * 0.35;
        btn.style.transform = `translate(${x}px, ${y}px)`;
      });
      btn.addEventListener("pointerleave", () => (btn.style.transform = ""));
    });

    // 9. Inclinaison 3D des captures d'écran
    document.querySelectorAll(".shot-frame").forEach((frame) => {
      frame.addEventListener("pointermove", (e) => {
        const r = frame.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5;
        const py = (e.clientY - r.top) / r.height - 0.5;
        frame.style.transform = `perspective(900px) rotateY(${px * 8}deg) rotateX(${-py * 8}deg) translateY(-4px)`;
        frame.classList.add("tilting");
      });
      frame.addEventListener("pointerleave", () => {
        frame.style.transform = "";
        frame.classList.remove("tilting");
      });
    });
  }
}
