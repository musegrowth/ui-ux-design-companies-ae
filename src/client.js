// Menus, tabs and the English/Arabic switch. Every page works without this file.
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Phone menu
const burger = document.querySelector(".burger");
const nav = document.querySelector(".nav");
burger?.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  burger.setAttribute("aria-expanded", open);
  burger.textContent = open ? "Close" : "Menu";
});

// Dropdowns: one open at a time, closed by an outside click or Escape.
const drops = $$(".nav details");
drops.forEach((d) => d.addEventListener("toggle", () => d.open && drops.forEach((o) => o !== d && (o.open = false))));
document.addEventListener("click", (e) => drops.forEach((d) => !d.contains(e.target) && (d.open = false)));
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  const d = drops.find((x) => x.open);
  if (d) {
    d.open = false;
    d.querySelector("summary").focus();
  }
});

// Industry and region tabs
$$("[data-tabs]").forEach((box) => {
  const tabs = $$("[role=tab]", box);
  box.querySelector("[role=tablist]").hidden = false;
  const show = (t, focus) => {
    tabs.forEach((x) => {
      const on = x === t;
      x.setAttribute("aria-selected", on);
      x.tabIndex = on ? 0 : -1;
      document.getElementById(x.getAttribute("aria-controls")).hidden = !on;
    });
    if (focus) t.focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => show(t));
    t.addEventListener("keydown", (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      show(tabs[(i + step + tabs.length) % tabs.length], true);
    });
  });
  show(tabs[0]);
});

// Hero panel: switch language and reading direction
const panel = document.querySelector(".flip");
const sw = document.querySelector(".flip-switch");
if (panel && sw) {
  sw.hidden = false;
  $$("button", sw).forEach((b) =>
    b.addEventListener("click", () => {
      const lang = b.dataset.lang;
      if (panel.lang === lang) return;
      panel.lang = lang;
      panel.dir = lang === "ar" ? "rtl" : "ltr";
      $$("[data-ar]", panel).forEach((el) => (el.textContent = el.dataset[lang]));
      $$("button", sw).forEach((x) => x.setAttribute("aria-pressed", x === b));
      panel.classList.remove("turn");
      void panel.offsetWidth; // restart the animation
      panel.classList.add("turn");
    }),
  );
}

// Home page: keep the lower-ranked profiles closed until asked for. A link to
// one of them, or a find-in-page match, opens the list.
const more = document.getElementById("more");
const moreBar = document.querySelector(".more-bar");
const moreBtn = document.querySelector(".more-btn");
if (more && moreBtn) {
  const set = (open) => {
    if (open) more.removeAttribute("hidden");
    else more.setAttribute("hidden", "until-found");
    moreBar.classList.toggle("open", open);
    moreBtn.setAttribute("aria-expanded", open);
    moreBtn.textContent = open ? moreBtn.dataset.less : moreBtn.dataset.more;
  };
  const target = (hash) => {
    const el = hash.length > 1 && document.getElementById(decodeURIComponent(hash.slice(1)));
    return el && more.contains(el) ? el : null;
  };
  // Keep the page still: the first new profile appears where the bar was.
  const top = (el) => el.getBoundingClientRect().top;
  moreBtn.addEventListener("click", () => {
    const open = moreBtn.getAttribute("aria-expanded") !== "true";
    const y = top(open ? moreBar : moreBtn);
    set(open);
    window.scrollBy({ top: top(open ? more : moreBtn) - y, behavior: "instant" });
    if (open) {
      more.tabIndex = -1;
      more.focus({ preventScroll: true });
    }
  });
  document.addEventListener("click", (e) => {
    const a = e.target.closest?.("a[href*='#']");
    if (a && a.pathname === location.pathname && target(a.hash)) set(true);
  });
  window.addEventListener("hashchange", () => target(location.hash) && set(true));
  more.addEventListener("beforematch", () => set(true));
  moreBar.hidden = false;
  set(Boolean(target(location.hash)));
  // Closing the list changes the page height, so go to the linked spot again.
  if (location.hash.length > 1) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: "instant" });
}

// Sliding row of platforms: ease to a stop on hover or Pause, and back again.
const slide = document.querySelector(".slide");
const pause = document.querySelector(".pause");
const run = slide?.querySelector(".track").getAnimations?.()[0];
if (run && pause) {
  let stopped = false;
  let over = false;
  let frame;
  const ease = () => {
    cancelAnimationFrame(frame);
    const from = run.playbackRate;
    const to = stopped || over ? 0 : 1;
    let start;
    const step = (now) => {
      start ??= now;
      const t = Math.min((now - start) / 500, 1);
      run.playbackRate = from + (to - from) * t * (2 - t);
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };
  slide.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && ((over = true), ease()));
  slide.addEventListener("pointerleave", () => ((over = false), ease()));
  pause.hidden = false;
  pause.addEventListener("click", () => {
    stopped = !stopped;
    pause.textContent = stopped ? "Play" : "Pause";
    ease();
  });
}
