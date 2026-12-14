const menuToggle = document.getElementById("menuToggle");
const mainNav = document.getElementById("mainNav");

menuToggle.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
});

mainNav.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Open navigation");
  });
});

document.getElementById("year").textContent = new Date().getFullYear();

const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const story = document.querySelector(".story");
const slides = story.querySelectorAll(".slide");
const dots = story.querySelectorAll(".dots i");
const bar = document.querySelector(".progress");

function onScroll() {
  const max = document.documentElement.scrollHeight - innerHeight;
  bar.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  const travel = story.offsetHeight - story.firstElementChild.offsetHeight;
  const done = Math.min(Math.max((76 - story.getBoundingClientRect().top) / travel, 0), 0.999);
  const active = Math.floor(done * slides.length);
  slides.forEach((s, i) => s.classList.toggle("on", i === active));
  dots.forEach((d, i) => d.classList.toggle("on", i === active));
}

// Short screens and reduced-motion users get a simple stacked list.
function setMode() {
  story.classList.toggle("pinned", !calm && innerHeight >= 560);
  onScroll();
}
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", setMode);
setMode();

if (!calm && "IntersectionObserver" in window) {
  document.body.classList.add("motion");
  const seen = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("show"); seen.unobserve(e.target); }
  }), { threshold: 0.15 });
  const add = (selector, side) => document.querySelectorAll(selector).forEach((el, i) => {
    el.classList.add("reveal");
    if (side) el.classList.add(i % 2 ? "right" : "left");
    seen.observe(el);
  });
  add(".intro > div, .property-band > div", true);
  add(".section-top, .step, .why-heading, .why-list article, .cta-box");
}

// Circular gallery: scrolling turns the ring, back cards come forward.
const orbit = document.querySelector(".orbit");
const cards = [...orbit.querySelectorAll(".ring figure")];
const band = document.querySelector(".property-visual");
let target = 0, turn = 0;
function draw() {
  const spread = Math.min(innerWidth * 0.3, 390);
  cards.forEach((card, i) => {
    const a = ((i - turn) / cards.length) * Math.PI * 2;
    const depth = (Math.cos(a) + 1) / 2; // 1 = front, 0 = back
    const x = Math.sin(a) * spread;
    card.style.transform = `translate(-50%, -50%) translateX(${x}px) translateY(${(depth - 1) * 46}px) rotate(${Math.sin(a) * 9}deg) scale(${0.62 + depth * 0.38})`;
    card.style.zIndex = Math.round(depth * 100);
    card.style.filter = `brightness(${0.4 + depth * 0.6})`;
    card.classList.toggle("front", depth > 0.92);
  });
}
function glide() {
  turn += (target - turn) * (calm ? 1 : 0.09);
  draw();
  const box = band.getBoundingClientRect();
  if (!calm) band.firstElementChild.style.translate = `0 ${(box.top + box.height / 2 - innerHeight / 2) * -0.06}px`;
  requestAnimationFrame(glide);
}
function aim() {
  const travel = orbit.offsetHeight - innerHeight;
  const done = Math.min(Math.max(-orbit.getBoundingClientRect().top / travel, 0), 1);
  target = done * cards.length; // one full circle
}
addEventListener("scroll", aim, { passive: true });
addEventListener("resize", aim);
cards.forEach((card, i) => card.addEventListener("click", () => {
  const travel = orbit.offsetHeight - innerHeight;
  scrollTo({ top: orbit.offsetTop + (i / cards.length) * travel, behavior: calm ? "auto" : "smooth" });
}));
aim();
glide();

// Headlines rise word by word.
if (document.body.classList.contains("motion")) {
  const watch = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("lit"); watch.unobserve(e.target); }
  }), { threshold: 0.4 });
  document.querySelectorAll("h1, h2").forEach((title) => {
    let n = 0;
    [...title.childNodes].forEach((node) => {
      if (node.nodeType !== 3) return;
      const parts = node.textContent.split(/(\s+)/).map((word) => {
        if (!word.trim()) return word;
        const outer = document.createElement("span");
        const inner = document.createElement("span");
        outer.className = "word";
        inner.textContent = word;
        inner.style.transitionDelay = `${n++ * 80}ms`;
        outer.append(inner);
        return outer;
      });
      node.replaceWith(...parts);
    });
    watch.observe(title);
  });
}
