// Forward Companion & Transport — page behavior.
// Plain ES module, no dependencies. Every feature degrades to a working static page without JS.

const root = document.documentElement;
root.classList.add("js");

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- Page-load sequence ---------- */
// Wait for fonts so the headline doesn't animate in a fallback face and then jump.
const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
Promise.race([fontsReady, new Promise((r) => setTimeout(r, 1200))]).then(() => {
  requestAnimationFrame(() => root.classList.add("is-ready"));
});

/* ---------- Background video ---------- */
// Muted + playsInline must be set as properties for iOS/Android autoplay; HTML attrs alone are flaky.
// Reduced-motion visitors get the still poster. Video pauses once the hero scrolls away to save battery.
const video = document.querySelector(".hero-video");
const hero = document.querySelector(".hero");
if (video) {
  video.muted = true;
  video.defaultMuted = true;
  video.playsInline = true;
  video.setAttribute("muted", "");
  video.setAttribute("playsinline", "");
  video.setAttribute("webkit-playsinline", "");

  const tryPlay = () => {
    if (reduceMotion.matches) return;
    const play = video.play();
    if (play && typeof play.catch === "function") play.catch(() => {});
  };

  if (reduceMotion.matches) {
    video.removeAttribute("autoplay");
    video.pause();
  } else {
    tryPlay();
    video.addEventListener("loadeddata", tryPlay, { once: true });
    video.addEventListener("canplay", tryPlay, { once: true });
    // iOS may block until the tab is visible again or the page is interacted with.
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) tryPlay();
    });
    window.addEventListener("pageshow", tryPlay);
    const unlock = () => tryPlay();
    document.addEventListener("touchstart", unlock, { once: true, passive: true });
    document.addEventListener("click", unlock, { once: true });

    if (hero) {
      new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) tryPlay();
        else video.pause();
      }).observe(hero);
    }
  }
}

/* ---------- Header + hero scroll ---------- */
const header = document.querySelector(".site-header");
let ticking = false;

function onScroll() {
  const y = window.scrollY;
  const h = hero ? hero.offsetHeight : 600;
  header?.classList.toggle("is-solid", y > h - 90);
  if (hero && !reduceMotion.matches) {
    // 0 at the top, 1 once the hero has scrolled ~70% away. Drives the copy's parallax in CSS.
    const progress = Math.min(Math.max(y / (h * 0.7), 0), 1);
    hero.style.setProperty("--scroll", progress.toFixed(3));
  }
  ticking = false;
}
window.addEventListener(
  "scroll",
  () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(onScroll);
    }
  },
  { passive: true }
);
onScroll();

/* ---------- Services accordion ---------- */
document.querySelectorAll(".service").forEach((item) => {
  const button = item.querySelector(".service-toggle");
  const panel = item.querySelector(".service-panel");
  if (!button || !panel) return;

  const set = (open) => {
    item.classList.toggle("is-open", open);
    button.setAttribute("aria-expanded", String(open));
    // inert keeps collapsed text out of the tab order and screen readers
    panel.inert = !open;
  };
  set(item.hasAttribute("data-open"));
  button.addEventListener("click", () => set(button.getAttribute("aria-expanded") !== "true"));
});

/* ---------- Map routes draw in once ---------- */
const map = document.querySelector(".map");
if (map) {
  new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          map.classList.add("is-drawn");
          obs.disconnect();
        }
      });
    },
    { threshold: 0.35 }
  ).observe(map);
}

/* ---------- Footer year ---------- */
const year = document.querySelector("[data-year]");
if (year) year.textContent = String(new Date().getFullYear());
