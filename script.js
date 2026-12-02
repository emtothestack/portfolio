const greetings = [
  "Hello",
  "Hola",
  "Moi",
  "Oi",
  "Hej",
  "やあ",
  "Ciao",
  "Salut",
  "Γεια",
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

// 1. Preloader sequence (0.4s per word), then smooth reveal into hero
const introInterval = setInterval(() => {
  index++;
  if (index < preloaderCount) {
    preloaderWord.textContent = greetings[index];
  } else {
    clearInterval(introInterval);
    preloader.classList.add("done");
    document.body.classList.add("loaded");
    startHeroGreetingLoop();
    startRoleLoop();
  }
}, 400);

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

// 4. Contact form handler (placeholder before wiring Brevo/Formspree)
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
