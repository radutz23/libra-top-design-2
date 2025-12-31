// Header background on scroll
const header = document.getElementById("header");
const setHeaderState = () => {
  const y = window.scrollY || 0;
  header.classList.toggle("scrolled", y > 10);
};
window.addEventListener("scroll", setHeaderState);
setHeaderState();

// Mobile nav toggle
const navToggle = document.getElementById("navToggle");
const navLinks = document.getElementById("navLinks");
if (navToggle && navLinks) {
  navToggle.addEventListener("click", () => {
    const open = navLinks.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(open));
  });

  // close menu on link click (mobile)
  navLinks.querySelectorAll("a").forEach(a => {
    a.addEventListener("click", () => {
      navLinks.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// Hero carousel
const carousel = document.getElementById("heroCarousel");
const dotsWrap = document.getElementById("heroDots");
let slides = [];
let dots = [];
let index = 0;
let timer = null;

function goTo(i){
  if (!slides.length) return;
  slides[index].classList.remove("is-active");
  dots[index]?.classList.remove("is-active");

  index = i;
  slides[index].classList.add("is-active");
  dots[index]?.classList.add("is-active");
}

function next(){
  const i = (index + 1) % slides.length;
  goTo(i);
}

function start(intervalMs = 5500){
  stop();
  timer = setInterval(next, intervalMs);
}
function stop(){
  if (timer) clearInterval(timer);
  timer = null;
}

if (carousel) {
  slides = Array.from(carousel.querySelectorAll(".slide"));

  // Build dots
  if (dotsWrap) {
    dotsWrap.innerHTML = "";
    dots = slides.map((_, i) => {
      const b = document.createElement("button");
      b.className = "dot" + (i === 0 ? " is-active" : "");
      b.type = "button";
      b.setAttribute("aria-label", `Slide ${i + 1}`);
      b.addEventListener("click", () => {
        goTo(i);
        start(); // restart timer after manual click
      });
      dotsWrap.appendChild(b);
      return b;
    });
  }

  // pause on hover / touch focus
  carousel.addEventListener("mouseenter", stop);
  carousel.addEventListener("mouseleave", () => start());
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else start();
  });

  start();
}

// Footer year
const y = document.getElementById("year");
if (y) y.textContent = String(new Date().getFullYear());
