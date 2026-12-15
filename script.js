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

function jumpToSectionImmediately(sectionId) {
  if (!sectionId) return;

  const target = document.getElementById(sectionId);
  if (!target) return;

  // Reveal elements already at or before the destination so nothing stays invisible
  document.querySelectorAll(".reveal").forEach((el) => {
    if (el.compareDocumentPosition(target) & Node.DOCUMENT_POSITION_FOLLOWING || target.contains(el) || el.contains(target)) {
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
}
else {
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
  if (!heroGreeting) return;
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
  if (!heroRole) return;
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

// 4. Fixed 3-slot contextual nav + ink contrast over pink #work
const heroNav = document.querySelector(".hero-nav");
const slot1 = document.getElementById("nav-slot-1");
const slot2 = document.getElementById("nav-slot-2");
const slot3 = document.getElementById("nav-slot-3");

const workSec = document.getElementById("work");
const aboutSec = document.getElementById("about");
const contactSec = document.getElementById("contact");

const navStates = {
  top: {
    s1: { label: "Work", href: "#work" },
    s2: { label: "About", href: "#about" },
    s3: { label: "Contact", href: "#contact" },
  },
  work: {
    s1: { label: "Top", href: "#top" },
    s2: { label: "About", href: "#about" },
    s3: { label: "Contact", href: "#contact" },
  },
  about: {
    s1: { label: "Top", href: "#top" },
    s2: { label: "Work", href: "#work" },
    s3: { label: "Contact", href: "#contact" },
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

function updateNavOnScroll() {
  const triggerY = window.innerHeight * 0.45;

  let activeKey = "top";
  if (contactSec && contactSec.getBoundingClientRect().top <= triggerY) {
    activeKey = "contact";
  } else if (aboutSec && aboutSec.getBoundingClientRect().top <= triggerY) {
    activeKey = "about";
  } else if (workSec && workSec.getBoundingClientRect().top <= triggerY) {
    activeKey = "work";
  }
  applyNavState(activeKey);

  // Check if the fixed nav vertical center overlaps the pink #work section
  if (heroNav && workSec) {
    const navRect = heroNav.getBoundingClientRect();
    const workRect = workSec.getBoundingClientRect();
    const navCenterY = navRect.top + navRect.height / 2;
    const overWork = navCenterY >= workRect.top && navCenterY <= workRect.bottom;
    heroNav.classList.toggle("on-pink", overWork);
  }
}

window.addEventListener("scroll", updateNavOnScroll, { passive: true });
window.addEventListener("resize", updateNavOnScroll, { passive: true });
updateNavOnScroll();

// 5. Contact form handler (placeholder before wiring Brevo/Formspree)
const contactForm = document.getElementById("contact-form");
contactForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const btn = contactForm.querySelector("button");
  const originalText = btn.textContent;
  btn.textContent = "Message ready (wire form endpoint next)";
  setTimeout(() => {
    btn.textContent = originalText;
  }, 3000);
});