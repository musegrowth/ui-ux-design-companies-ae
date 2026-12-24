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
