const greetings = [
  "Hello!",
  "Hola!",
  "Moi!",
  "Oi!",
  "Hej!",
  "Ciao!",
  "Bonjour!",
];

const roles = [
  "a web designer",
  "a ux designer",
  "a web developer",
  "a product designer",
];

const footerPhrases = [
  "Building\nsomething?",
  "Start a\nproject.",
  "Say\nhello.",
  "Let's work\ntogether.",
];

const preloader = document.getElementById("preloader");
const preloaderWord = document.getElementById("preloader-word");
const heroGreeting = document.getElementById("hero-greeting");
const heroRole = document.getElementById("hero-role");

let index = 0;
const preloaderCount = 5;
const seenPreloader = sessionStorage.getItem("preloaderSeen") === "1";
const returnedSection = sessionStorage.getItem("returnToSection");
const hashSection = window.location.hash ? window.location.hash.slice(1) : "";
const targetSectionId = returnedSection || hashSection;
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function jumpToSectionImmediately(sectionId) {
  if (!sectionId) return;

  const target = document.getElementById(sectionId);
  if (!target) return;

  document.querySelectorAll(".reveal").forEach((el) => {
    if (
      el.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING ||
      target.contains(el) ||
      el.contains(target)
    ) {
      el.classList.add("visible");
    }
  });

  if (sectionId === "work") {
    document.querySelectorAll("#work .reveal").forEach((el) => {
      el.classList.add("visible");
    });
  }

  const htmlEl = document.documentElement;
  const prevBehavior = htmlEl.style.scrollBehavior;
  htmlEl.style.scrollBehavior = "auto";
  target.scrollIntoView({ behavior: "instant" });

  requestAnimationFrame(() => {
    target.scrollIntoView({ behavior: "instant" });
    htmlEl.style.scrollBehavior = prevBehavior;
  });
}

function revealHero() {
  if (preloader) {
    preloader.classList.add("done");
  }
  document.body.classList.add("loaded");
  startHeroGreetingLoop();
  startRoleLoop();

  if (targetSectionId) {
    sessionStorage.removeItem("returnToSection");
    jumpToSectionImmediately(targetSectionId);
  }
}

// 1. Play greeting preloader only once per session; skip when returning from a work page
if (!preloader || seenPreloader || returnedSection || hashSection) {
  revealHero();
} else {
  sessionStorage.setItem("preloaderSeen", "1");
  const introInterval = setInterval(() => {
    index++;
    if (index < preloaderCount) {
      preloaderWord.textContent = greetings[index];
    } else {
      clearInterval(introInterval);
      revealHero();
    }
  }, 400);
}

// 2. Continuous gentle fade loop on the hero greeting
function startHeroGreetingLoop() {
  if (!heroGreeting || prefersReducedMotion) return;
  let heroIndex = 0;
  setInterval(() => {
    heroIndex = (heroIndex + 1) % greetings.length;
    heroGreeting.classList.add("fading");
    setTimeout(() => {
      heroGreeting.textContent = greetings[heroIndex];
      heroGreeting.classList.remove("fading");
    }, 160);
  }, 2200);
}

// 2b. Continuous gentle fade loop on the hero role
function startRoleLoop() {
  if (!heroRole || prefersReducedMotion) return;
  let roleIndex = 0;
  setInterval(() => {
    roleIndex = (roleIndex + 1) % roles.length;
    heroRole.classList.add("fading");
    setTimeout(() => {
      heroRole.textContent = roles[roleIndex];
      heroRole.classList.remove("fading");
    }, 160);
  }, 2200);
}

// 3. Scroll-triggered reveal animations
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

// 4. Fixed 3-slot contextual nav + ink contrast over pink sections (#work & #footer)
const heroNav = document.querySelector(".hero-nav");
const slot1 = document.getElementById("nav-slot-1");
const slot2 = document.getElementById("nav-slot-2");
const slot3 = document.getElementById("nav-slot-3");

const workSec = document.getElementById("work");
const aboutSec = document.getElementById("about");
const footerSec = document.getElementById("footer");

const navStates = {
  top: {
    s1: { label: "Work", href: "#work" },
    s2: { label: "About", href: "#about" },
    s3: { label: "Contact", href: "#footer" },
  },
  work: {
    s1: { label: "Top", href: "#top" },
    s2: { label: "About", href: "#about" },
    s3: { label: "Contact", href: "#footer" },
  },
  about: {
    s1: { label: "Top", href: "#top" },
    s2: { label: "Work", href: "#work" },
    s3: { label: "Contact", href: "#footer" },
  },
  contact: {
    s1: { label: "Top", href: "#top" },
    s2: { label: "Work", href: "#work" },
    s3: { label: "About", href: "#about" },
  },
};

let currentNavKey = "top";

function setLinkValue(el, config) {
  if (!el) return;
  const labelChanged = el.textContent !== config.label;
  el.setAttribute("href", config.href);

  if (!labelChanged) return;
  el.classList.add("is-swapping");
  setTimeout(() => {
    el.textContent = config.label;
    el.classList.remove("is-swapping");
  }, 150);
}

function applyNavState(key) {
  if (key === currentNavKey) return;
  currentNavKey = key;
  const state = navStates[key] || navStates.top;
  setLinkValue(slot1, state.s1);
  setLinkValue(slot2, state.s2);
  setLinkValue(slot3, state.s3);
}

function isPointInRect(y, rect) {
  return rect && y >= rect.top && y <= rect.bottom;
}

function updateNavOnScroll() {
  const triggerY = window.innerHeight * 0.50;
  const atBottom =
    window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24;

  let activeKey = "top";
  if (atBottom || (footerSec && footerSec.getBoundingClientRect().top <= triggerY)) {
    activeKey = "contact";
  } else if (aboutSec && aboutSec.getBoundingClientRect().top <= triggerY) {
    activeKey = "about";
  } else if (workSec && workSec.getBoundingClientRect().top <= triggerY) {
    activeKey = "work";
  }
  applyNavState(activeKey);

  if (heroNav) {
    const navRect = heroNav.getBoundingClientRect();
    const navCenterY = navRect.top + navRect.height / 2;
    const overPink =
      isPointInRect(navCenterY, workSec?.getBoundingClientRect()) ||
      isPointInRect(navCenterY, footerSec?.getBoundingClientRect());
    heroNav.classList.toggle("on-pink", overPink);
  }
}


window.addEventListener("scroll", updateNavOnScroll, { passive: true });
window.addEventListener("resize", updateNavOnScroll, { passive: true });
updateNavOnScroll();

// 5. Footer rotating CTA + clipboard helpers
const footerPhraseEl = document.getElementById("footer-rotating-phrase");
if (footerPhraseEl && !prefersReducedMotion) {
  let phraseIndex = 0;
  setInterval(() => {
    footerPhraseEl.classList.add("is-swapping");
    setTimeout(() => {
      phraseIndex = (phraseIndex + 1) % footerPhrases.length;
      footerPhraseEl.textContent = footerPhrases[phraseIndex];
      footerPhraseEl.classList.remove("is-swapping");
    }, 250);
  }, 2600);
}

function bindCopyPill(id, getValue) {
  const btn = document.getElementById(id);
  if (!btn) return;

  const value = getValue(btn);
  btn.textContent = value;

  let timerId;
  btn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(value);
      btn.textContent = `Copied ${value}`;
    } catch {
      btn.textContent = value;
    }
    clearTimeout(timerId);
    timerId = setTimeout(() => {
      btn.textContent = value;
    }, 2400);
  });
}

bindCopyPill(
  "copy-email-btn",
  (btn) => `${btn.dataset.user}@${btn.dataset.domain}`
);

bindCopyPill("copy-phone-btn", (btn) => btn.dataset.phone);
