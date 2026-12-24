// Page templates. Content lives in src/data/.
import { site } from "./data/site.mjs";
import { companies as raw } from "./data/companies.mjs";
import { checks, points, total } from "./data/checks.mjs";
import { lists } from "./data/lists.mjs";
import { guide, faqs as rawFaqs } from "./data/copy.mjs";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const words = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
const num = (n) => words[n] ?? String(n);
const Num = (n) => num(n)[0].toUpperCase() + num(n).slice(1);
const listOf = (a) => (a.length < 2 ? a.join("") : `${a.slice(0, -1).join(", ")} and ${a.at(-1)}`);

/* ---------- Ranking ---------- */

for (const c of raw) if (c.facts.lighthouse == null) throw new Error(`${c.slug}: add its Lighthouse score`);

export const companies = raw
  .map((c) => ({ ...c, points: points(c) }))
  .map((c) => ({ ...c, total: total(c.points) }))
  .sort((a, b) => b.total - a.total || b.facts.reviews - a.facts.reviews || a.name.localeCompare(b.name))
  .map((c, i) => ({ ...c, rank: i + 1, score: c.total.toFixed(1) }));

const bySlug = Object.fromEntries(companies.map((c) => [c.slug, c]));
const inList = (l) => companies.filter((c) => l.entries[c.slug]);
for (const l of lists) for (const s of Object.keys(l.entries)) if (!bySlug[s]) throw new Error(`${l.slug}: unknown company ${s}`);

const n = companies.length;
const industries = lists.filter((l) => l.kind === "industry");
const regions = lists.filter((l) => l.kind === "region");

const fill = {
  LEAD:
    companies[0].score === companies[1].score
      ? `${companies[0].name} and ${companies[1].name} share the highest score in our ${site.year} ranking, at ${companies[0].score} out of 10. ${companies[0].name} is listed first because it has more Clutch reviews. ${companies[2].name} is third.`
      : `${companies[0].name} has the highest score in our ${site.year} ranking, at ${companies[0].score} out of 10, followed by ${companies[1].name} and ${companies[2].name}.`,
  ARABIC: listOf(companies.filter((c) => c.facts.arabic === "shown").map((c) => c.name)),
  REVIEWED: site.reviewed,
};
const faqs = rawFaqs.map((f) => ({ q: f.q, a: f.a.replace(/{{(\w+)}}/g, (_, k) => fill[k]) }));

/* ---------- Pieces ---------- */

const logo = (c, size = 48) => `<img class="logo" src="/logos/${c.logo}" alt="" width="${size}" height="${size}"${size > 40 ? ' loading="lazy"' : ""}>`;
const np = (v) => (v == null ? '<span class="soft">Not published</span>' : esc(v));

const navItem = (path, href, label) => `<a href="${href}"${path === href ? ' aria-current="page"' : ""}>${label}</a>`;
const drop = (path, label, items) =>
  `<details><summary>${label}</summary><div class="menu">${items.map((l) => navItem(path, `/${l.slug}/`, esc(l.name))).join("")}</div></details>`;

const mark = `<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#00843d"/><g transform="rotate(45 16 16)"><path fill="#fff" d="M16 29.5l-7-12.500 3.200-7.500h7.600l3.200 7.500z"/><path fill="#fff" d="M11.500 2.500h9v5h-9z"/><path stroke="#00843d" stroke-width="2" d="M16 29.500v-11"/><circle cx="16" cy="16.800" r="2.500" fill="#00843d"/></g></svg>`;

const header = (path) => `<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="wrap">
  <a class="brand" href="/">${mark}<span>UI/UX Design Companies <b>AE</b></span></a>
  <button class="burger" aria-expanded="false" aria-controls="nav">Menu</button>
  <nav class="nav" id="nav" aria-label="Main">
    ${drop(path, "Industry", industries)}
    ${drop(path, "Region", regions)}
    ${navItem(path, "/how-we-rank/", "How we rank")}
    ${navItem(path, "/about/", "About")}
    ${navItem(path, "/contact/", "Contact")}
  </nav>
</div></header>`;

const footer = `<footer class="foot"><div class="wrap">
  <div class="foot-lead"><a class="brand" href="/">${mark}<span>UI/UX Design Companies <b>AE</b></span></a>
  <p>${Num(n)} UI/UX design companies with a base in UAE, scored on public evidence. Last checked ${site.reviewed}.</p></div>
  <div><h2>Industry</h2><ul>${industries.map((l) => `<li><a href="/${l.slug}/">${esc(l.name)}</a></li>`).join("")}</ul></div>
  <div><h2>Region</h2><ul>${regions.map((l) => `<li><a href="/${l.slug}/">${esc(l.name)}</a></li>`).join("")}</ul></div>
  <div><h2>This site</h2><ul><li><a href="/">Full ranking</a></li><li><a href="/how-we-rank/">How we rank</a></li><li><a href="/about/">About</a></li><li><a href="/contact/">Contact</a></li><li><a href="/sitemap/">Sitemap</a></li></ul></div>
  <p class="legal">© ${site.year} ${site.name}. Company names and logos belong to their owners.</p>
</div></footer>`;

function page({ path, title, description, body, ld = [], noindex }) {
  const url = site.url + path;
  const html = `<!doctype html>
<html lang="en-AE">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${site.name}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${site.url}/og.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#000000">
<link rel="icon" href="/favicon.ico?v=3" sizes="48x48">
<link rel="icon" href="/favicon.svg?v=3" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png?v=3">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Alexandria:wght@500;600;700&family=IBM+Plex+Sans+Arabic:wght@400;600&family=IBM+Plex+Sans:wght@400;500;600&display=swap">
<link rel="stylesheet" href="/styles.css">
${ld.map((d) => `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", ...d }).replace(/</g, "\\u003c")}</script>`).join("\n")}
</head>
<body>
${header(path)}
<main id="main">
${body}
</main>
${footer}
<script src="/client.js" defer></script>
</body>
</html>
`;
  return { path, html };
}

const itemList = (name, rows) => ({
  "@type": "ItemList",
  name,
  numberOfItems: rows.length,
  itemListElement: rows.map((c, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: { "@type": "Organization", name: c.name, ...(site.linkOut && { url: c.website }), address: { "@type": "PostalAddress", addressLocality: c.city, addressCountry: "AE" } },
  })),
});
const crumbs = (name, path) => ({
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${site.url}/` },
    { "@type": "ListItem", position: 2, name, item: site.url + path },
  ],
});

/** Ranking table. Low-priority columns drop out on phones. */
const table = (rows, caption) => `<div class="table"><table>
<caption class="sr">${esc(caption)}</caption>
<thead><tr><th scope="col">Rank</th><th scope="col">Company</th><th scope="col" class="lg">Known for</th><th scope="col" class="md">Base</th><th scope="col" class="md">Projects from</th><th scope="col" class="lg">Hourly rate</th><th scope="col" class="r">Score</th></tr></thead>
<tbody>${rows
  .map(
    (c, i) => `<tr><td class="rk">${i + 1}</td><th scope="row"><a href="/#${c.slug}">${logo(c, 32)}<span>${esc(c.name)}</span></a></th><td class="lg">${esc(c.specialty)}</td><td class="md">${c.city}</td><td class="md">${np(c.min)}</td><td class="lg">${np(c.rate)}</td><td class="r sc">${c.score}</td></tr>`,
  )
  .join("")}</tbody></table></div>`;

const scoreBars = (c) => `<dl class="bars">${checks
  .map((k) => `<div><dt>${k.name}</dt><dd><span class="bar" style="--v:${c.points[k.key] * 10}%"></span><span class="n">${c.points[k.key]}</span></dd></div>`)
  .join("")}</dl>`;

// Sliding row of platforms a reader can use to check a company. These are not
// the sources of our scores: those are Clutch, Lighthouse and company websites.
const platforms = [
  ["Clutch", "clutch"],
  ["Awwwards", "awwwards"],
  ["Dribbble", "dribbble"],
  ["Behance", "behance"],
  ["Nielsen Norman", "nielsen-norman"],
  ["UX Collective", "ux-collective"],
  ["It's Nice That", "its-nice-that"],
  ["Fast Company", "fast-company"],
  ["App Store / Play", "app-store", "google-play"],
  ["Google Maps", "google-maps"],
];
const platformRow = (extra = "") => `<ul${extra}>${platforms.map(([name, ...files]) => `<li>${files.map((f) => logo({ logo: `platform-${f}.png` }, 28)).join("")}${esc(name)}</li>`).join("")}</ul>`;
const platformSlide = `<section class="from"><div class="wrap split"><div><h2>Check any company yourself</h2>
  <p class="sub">Ten places to see a company's reviews, work, apps and office, and to read about good design.</p></div>
  <button class="pause" type="button" hidden>Pause</button></div>
  <div class="slide">${platformRow()}${platformRow(' aria-hidden="true"').repeat(2)}</div></section>`;

// Profiles shown on the home page before the "Show more" button.
const shown = 6;
const profile = (c) => `<article class="co" id="${c.slug}">
  <div class="co-head">
    ${logo(c, 56)}
    <h3>${c.rank}. ${esc(c.name)}</h3>
    <p class="total"><b>${c.score}</b> out of 10</p>
  </div>
  <div class="co-body">
    <div class="co-text">
      <p class="best"><b>Best for</b> ${esc(c.bestFor[0].toLowerCase() === c.bestFor[0] || /^(SaaS|E-learning)/.test(c.bestFor) ? c.bestFor : c.bestFor[0].toLowerCase() + c.bestFor.slice(1))}.</p>
      ${c.text.map((t) => `<p>${esc(t)}</p>`).join("")}
      <p class="nofit"><b>Look elsewhere if</b> ${esc(c.notFit)}</p>
      <p class="src"><b>Sources</b> ${c.sources.map(([l, u]) => site.linkOut ? `<a href="${esc(u)}" rel="noopener">${esc(l)}</a>` : esc(l)).join(", ")}</p>
    </div>
    <div class="co-side">
      ${scoreBars(c)}
      <dl class="facts">
        <div><dt>Office</dt><dd>${esc(c.office)}</dd></div>
        <div><dt>Founded</dt><dd>${np(c.founded)}</dd></div>
        <div><dt>Team</dt><dd>${c.team ? `${esc(c.team)} people` : np(null)}</dd></div>
        <div><dt>Projects from</dt><dd>${np(c.min)}</dd></div>
        <div><dt>Hourly rate</dt><dd>${np(c.rate)}</dd></div>
        <div><dt>Clutch</dt><dd>${c.facts.reviews ? `${c.facts.rating.toFixed(1)} from ${c.facts.reviews} reviews` : '<span class="soft">No reviews</span>'}</dd></div>
        <div><dt>Lighthouse</dt><dd>${c.facts.lighthouse} for accessibility</dd></div>
        <div><dt>Services</dt><dd>${esc(c.services)}</dd></div>
        <div><dt>Clients</dt><dd>${esc(c.clients)}</dd></div>
      </dl>
    </div>
  </div>
</article>`;

const picks = (ls) => `<div class="picks">${ls
  .map((l) => {
    const cs = inList(l);
    return `<a class="pick" href="/${l.slug}/"><b>${esc(l.name)}</b><span>${esc(cs.slice(0, 3).map((c) => c.name).join(", "))}</span><em>${cs.length} companies</em></a>`;
  })
  .join("")}</div>`;

/* ---------- Home ---------- */

const cityAr = { Dubai: "دبي", "Abu Dhabi": "أبوظبي" };
const both = (en, ar) => `data-en="${esc(en)}" data-ar="${ar}">${esc(en)}`;

const flip = `<div class="demo">
  <div class="flip-switch" role="group" aria-label="Panel language" hidden><button type="button" data-lang="en" aria-pressed="true">English</button><button type="button" data-lang="ar" aria-pressed="false" lang="ar">العربية</button></div>
  <div class="flip" lang="en" dir="ltr">
    <p class="flip-h" ${both("Top agencies in UAE", "أفضل الوكالات في الإمارات")}</p>
    <ol>${companies
      .slice(0, 5)
      .map((c) => `<li><a href="#${c.slug}">${logo(c, 40)}<span class="who"><b dir="ltr">${esc(c.name)}</b><small ${both(c.city, cityAr[c.city])}</small></span><span class="pt"><i style="--v:${c.total * 10}%"></i><b>${c.score}</b></span></a></li>`)
      .join("")}</ol>
    <a class="flip-all" href="#ranking" ${both(`See all ${n} companies`, `عرض جميع الشركات (${n})`)}</a>
  </div>
  <p class="demo-note">Switch it to Arabic. The logos, scores and bars all change sides, and any app designed for UAE should do the same.</p>
</div>`;

const homeTitle = `Top ${n} UI/UX Design Companies in UAE (${site.year})`;
const home = page({
  path: "/",
  title: `Top UI/UX Design Companies in UAE: ${site.year} Rankings`,
  description: `Compare ${n} UI/UX design companies in UAE, scored on UX focus, research, Arabic design, accessibility and reviews, with prices, team sizes and sources.`,
  ld: [
    { "@type": "WebSite", name: site.name, url: `${site.url}/` },
    itemList(homeTitle, companies),
    { "@type": "FAQPage", mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ],
  body: `<section class="hero"><div class="wrap">
  <div class="hero-t">
    <h1>${homeTitle}</h1>
    <p class="lede">${Num(n)} companies with a base in UAE, scored on six things you can check yourself. Each profile lists its sources and says who should look elsewhere.</p>
    <p class="btns"><a class="btn cta" href="#ranking">Compare all ${n}</a><a class="btn ghost" href="/how-we-rank/">How we rank</a></p>
  </div>
  ${flip}
</div></section>

${platformSlide}

<section class="sec"><div class="wrap" data-tabs>
  <div class="split"><h2>Find companies by industry or region</h2>
  <div role="tablist" aria-label="Browse by" hidden><button role="tab" id="t-ind" aria-controls="p-ind">Industry</button><button role="tab" id="t-reg" aria-controls="p-reg">Region</button></div></div>
  <div role="tabpanel" id="p-ind" aria-labelledby="t-ind">${picks(industries)}</div>
  <div role="tabpanel" id="p-reg" aria-labelledby="t-reg">${picks(regions)}</div>
</div></section>

<section class="sec grey" id="ranking"><div class="wrap">
  <h2>The ${site.year} ranking</h2>
  <p class="sub">Select a company to read its profile. Prices are the minimums each one gives on Clutch.</p>
  ${table(companies, homeTitle)}
</div></section>

<section class="sec"><div class="wrap">
  <h2>What each company is good at</h2>
  <p class="sub">Facts come from each company's own website and its Clutch profile, checked on ${site.reviewed}.</p>
  ${companies.slice(0, shown).map(profile).join("\n")}
  <div id="more">${companies.slice(shown).map(profile).join("\n")}</div>
  <div class="more-bar" hidden>
    <div class="more-who"><span class="more-logos" aria-hidden="true">${companies.slice(shown).map((c) => logo(c, 40)).join("")}</span>
    <p>${companies.slice(shown, shown + 3).map((c) => esc(c.name)).join(", ")} and ${num(n - shown - 3)} others</p></div>
    <button class="more-btn" type="button" aria-controls="more" aria-expanded="true" data-more="Show ${n - shown} more companies" data-less="Show fewer companies"></button>
  </div>
</div></section>

<section class="sec ink"><div class="wrap">
  <h2>How to hire a UI/UX design company in UAE</h2>
  <p class="sub">Six steps, from writing the brief to comparing the quotes.</p>
  <ol class="guide">${guide
    .map((g, i) => `<li><span class="num" aria-hidden="true">${i + 1}</span><div><h3>${esc(g.h)}</h3><p>${esc(g.p)}</p></div><div class="do"><b>${esc(g.do)}</b><ul>${g.li.map((t) => `<li>${esc(t)}</li>`).join("")}</ul></div></li>`)
    .join("")}</ol>
</div></section>

<section class="sec"><div class="wrap two">
  <div><h2>How we rank</h2><p>Six checks, ten points each. The score is the average.</p><p><a href="/how-we-rank/">See the points for every company</a></p></div>
  <dl class="checks">${checks.map((k) => `<div><dt>${k.name}</dt><dd>${esc(k.what)}</dd></div>`).join("")}</dl>
</div></section>

<section class="sec grey"><div class="wrap two">
  <h2>Questions people ask</h2>
  <div class="faq">${faqs.map((f, i) => `<details${i === 0 ? " open" : ""}><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join("")}</div>
</div></section>`,
});

/* ---------- Industry and region pages ---------- */

const note = (c, entry) => {
  const [place, detail] = Array.isArray(entry) ? entry : [null, entry];
  return `<li class="note">${logo(c, 48)}<div><h3><a href="/#${c.slug}">${esc(c.name)}</a></h3>${place ? `<p class="place">${esc(place)}</p>` : ""}<p>${esc(detail)}</p></div></li>`;
};

const listPage = (l) => {
  const rows = inList(l);
  const path = `/${l.slug}/`;
  const others = (l.kind === "industry" ? industries : regions).filter((o) => o !== l);
  return page({
    path,
    title: l.title,
    description: l.description,
    ld: [itemList(l.h1, rows), crumbs(l.name, path)],
    body: `<section class="hero small"><div class="wrap"><div class="hero-t">
  <h1>${esc(l.h1)}</h1><p class="lede">${esc(l.intro)}</p></div></div></section>
<section class="sec"><div class="wrap">
  <h2>${Num(rows.length)} companies, compared</h2>
  <p class="sub">Each score is the average of six checks marked out of ten: UX focus, research evidence, Arabic interfaces, accessibility, client reviews and work in UAE. ${esc(l.compare)} See <a href="/how-we-rank/">how we rank each company</a>.</p>
  ${table(rows, l.h1)}
</div></section>
<section class="sec grey"><div class="wrap">
  <h2>${l.kind === "industry" ? "The work behind each name" : "Where each company works from"}</h2>
  <p class="sub">Select a name to read the full profile.</p>
  <ul class="notes">${rows.map((c) => note(c, l.entries[c.slug])).join("")}</ul>
  ${l.also ? `<p class="also">${esc(l.also)}</p>` : ""}
</div></section>
<section class="sec"><div class="wrap two">
  <h2>What to ask before you hire</h2>
  <dl class="checks">${l.ask.map(([q, a]) => `<div><dt>${esc(q)}</dt><dd>${esc(a)}</dd></div>`).join("")}</dl>
</div></section>
<section class="sec grey"><div class="wrap"><h2>${l.kind === "industry" ? "Other industries" : "Other regions"}</h2>${picks(others)}</div></section>`,
  });
};

/* ---------- Smaller pages ---------- */

const plain = (path, title, description, h1, lede, body) =>
  page({ path, title, description, ld: [crumbs(h1, path)], body: `<section class="hero small"><div class="wrap"><div class="hero-t"><h1>${h1}</h1><p class="lede">${lede}</p></div></div></section>${body}` });

const howWeRank = plain(
  "/how-we-rank/",
  "How We Rank UI/UX Design Companies in UAE",
  `The six checks behind our ${site.year} ranking of UI/UX design companies in UAE, what earns full points in each, and the points every company received.`,
  "How we rank",
  "Six checks, worth ten points each. The score is the average, and every point comes from public evidence.",
  `<section class="sec"><div class="wrap two"><h2>The six checks</h2>
  <dl class="checks wide">${checks.map((k) => `<div><dt>${k.name}</dt><dd>${esc(k.what)}</dd><dd class="scale">${esc(k.scale)}</dd></div>`).join("")}</dl></div></section>
<section class="sec grey"><div class="wrap"><h2>Points for every company</h2>
  <p class="sub">When two companies have the same score, the one with more Clutch reviews goes first.</p>
  <div class="table"><table class="pts"><caption class="sr">Points per check for each company</caption>
  <thead><tr><th scope="col">Company</th><th scope="col" class="r">Score</th>${checks.map((k) => `<th scope="col" class="r">${k.short}</th>`).join("")}</tr></thead>
  <tbody>${companies.map((c) => `<tr><th scope="row"><a href="/#${c.slug}"><span>${esc(c.name)}</span></a></th><td class="r sc">${c.score}</td>${checks.map((k) => `<td class="r">${c.points[k.key]}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
</div></section>
<section class="sec"><div class="wrap two"><h2>Who gets in</h2><div class="prose">
  <p>A company needs a UAE base on its own website and UI/UX design among its services. A UAE location on Clutch is not enough by itself, which is why some companies near the top of Clutch's UAE list are missing here.</p>
  <h3>What the score leaves out</h3>
  <p>Price is shown on each profile but earns no points, because cheaper is not better or worse. We have not hired these companies, and the score does not judge how their designs look. If something isn't on a page we could read, the company gets no credit for it, even if it does the work.</p>
  <p>That can be unfair to companies with confidential clients. If yours is one of them, <a href="/contact/">send us a public link</a> and we will check it.</p>
  <h3>When it was checked</h3>
  <p>All facts and Lighthouse scores were last checked on ${site.reviewed}. We check them again every three months.</p>
</div></div></section>`,
);

const about = plain(
  "/about/",
  "About UI/UX Design Companies AE",
  "What this directory of UI/UX design companies in UAE covers, how companies are chosen, and how to report something that is wrong.",
  "About this directory",
  `It helps people in UAE choose a UI/UX design company without reading ${num(n)} sales pages.`,
  `<section class="sec"><div class="wrap two"><h2>What you will find</h2><div class="prose">
  <p>${Num(n)} companies with a base in UAE, one profile each. A profile tells you what the company does best, what it charges, where its team sits and when to look elsewhere. The pages by industry and region narrow the list to companies with matching work.</p>
  <h3>Places are not for sale</h3>
  <p>Companies can't pay to be listed or to move up. The order comes from <a href="/how-we-rank/">six checks</a>, and you can see the points for each one.</p>
  <h3>Where the facts come from</h3>
  <p>We read each company's own website and its Clutch profile. Prices, team sizes and review counts are the ones shown there. Every profile lists the pages we used.</p>
  <h3>Mistakes</h3>
  <p>If a price, office or client is wrong, <a href="/contact/">tell us</a> and include a link that shows the right one. We fix facts whoever reports them. Scores change only when the evidence does.</p>
</div></div></section>`,
);

const mail = `<a href="mailto:${site.email}">${site.email}</a>`;
const contact = plain(
  "/contact/",
  "Contact UI/UX Design Companies AE",
  "Suggest a UI/UX design company in UAE, report a mistake in a profile, or ask a question about the ranking.",
  "Contact",
  `Email ${mail} for anything on this site.`,
  `<section class="sec"><div class="wrap two"><h2>What to send</h2><dl class="checks wide">
  <div><dt>To suggest a company</dt><dd>Send its website, the page that shows its UAE office, and links to two or three UI/UX projects. We look at suggestions at the next quarterly check. Sending one doesn't guarantee a place.</dd></div>
  <div><dt>To correct a profile</dt><dd>Tell us what is wrong and include a public link that shows the right information.</dd></div>
  <div><dt>If you work for a listed company</dt><dd>New case studies count. Send the link and tell us which <a href="/how-we-rank/">check</a> it supports.</dd></div>
</dl></div></section>`,
);

const mapBlock = (name, links) =>
  `<div class="two"><h2>${name}</h2><ul class="map">${links.map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`).join("")}</ul></div>`;
const sitemap = plain(
  "/sitemap/",
  "Sitemap: UI/UX Design Companies AE",
  "Every page in this directory of UI/UX design companies in UAE: the full ranking, the region and industry lists, and how we rank.",
  "Sitemap",
  "Every page on this site.",
  `<section class="sec"><div class="wrap maps">${[
    mapBlock("Main pages", [["/", "Full ranking"], ["/how-we-rank/", "How we rank"], ["/about/", "About"], ["/contact/", "Contact"]]),
    mapBlock("Region", regions.map((l) => [`/${l.slug}/`, l.name])),
    mapBlock("Industry", industries.map((l) => [`/${l.slug}/`, l.name])),
  ].join("")}</div></section>`,
);

const notFound = page({
  path: "/404",
  title: "Page not found",
  description: "This page does not exist.",
  noindex: true,
  body: `<section class="hero small"><div class="wrap"><div class="hero-t"><h1>We can't find that page</h1><p class="lede">The address may be wrong, or the page may have moved.</p><p class="btns"><a class="btn cta" href="/">Go to the ranking</a></p></div></div></section>`,
});

export const pages = [home, ...lists.map(listPage), howWeRank, about, contact, sitemap, notFound];
