// The six checks behind every score. Each is worth 0 to 10 points; the total is
// their average. `scale` is printed on the site, so keep it in step with the
// functions below, which turn recorded facts into points.

export const checks = [
  {
    key: "focus",
    name: "UX focus",
    short: "Focus",
    what: "How much of the company's work is UI/UX design, from the service mix on its Clutch profile.",
    scale: "45% or more earns 10, 30% earns 8, 20% earns 6, 15% earns 5, less earns 3. With no Clutch profile, a company whose own service list is mostly UX earns 8.",
  },
  {
    key: "research",
    name: "Research evidence",
    short: "Research",
    what: "Whether a published case study gives the research method, the size of the study and what changed because of it.",
    scale: "All three earn 10, two earn 7, one earns 4. Research listed only as a service earns 2.",
  },
  {
    key: "arabic",
    name: "Arabic interfaces",
    short: "Arabic",
    what: "Evidence that the company has designed for Arabic readers, whose screens run right to left.",
    scale: "A project page or listing that shows Arabic design or testing earns 10. A named bilingual project earns 6. Offering it as a service earns 3.",
  },
  {
    key: "access",
    name: "Accessibility",
    short: "Access",
    what: "The Google Lighthouse accessibility score of the company's own homepage, which we ran ourselves.",
    scale: "95 or more earns 10, 90 earns 8, 85 earns 6, 80 earns 4, less earns 2.",
  },
  {
    key: "reviews",
    name: "Client reviews",
    short: "Reviews",
    what: "Verified reviews on Clutch.",
    scale: "50 or more earn 10, 25 earn 8, 10 earn 6, fewer earn 4, none earns 0. A rating under 4.8 loses a point.",
  },
  {
    key: "uae",
    name: "Work in UAE",
    short: "UAE work",
    what: "Published projects for clients in UAE.",
    scale: "A case study on the company's own site earns 10. UAE clients named without one earn 5.",
  },
];

export function points(a) {
  const f = a.facts;
  const share = f.uxShare;
  const focus = share == null ? (f.mostlyUx ? 8 : 4) : share >= 45 ? 10 : share >= 30 ? 8 : share >= 20 ? 6 : share >= 15 ? 5 : 3;
  const research = { all: 10, two: 7, one: 4, service: 2, none: 0 }[f.research];
  const arabic = { shown: 10, project: 6, service: 3, none: 0 }[f.arabic];
  const lh = f.lighthouse;
  const access = lh >= 95 ? 10 : lh >= 90 ? 8 : lh >= 85 ? 6 : lh >= 80 ? 4 : 2;
  const n = f.reviews;
  const reviews = n === 0 ? 0 : (n >= 50 ? 10 : n >= 25 ? 8 : n >= 10 ? 6 : 4) - (f.rating < 4.8 ? 1 : 0);
  const uae = { caseStudy: 10, named: 5, none: 0 }[f.uae];
  const row = { focus, research, arabic, access, reviews, uae };
  for (const [k, v] of Object.entries(row)) {
    if (typeof v !== "number" || Number.isNaN(v)) throw new Error(`${a.slug}: no value for ${k}`);
  }
  return row;
}

export const total = (row) => Object.values(row).reduce((s, v) => s + v, 0) / checks.length;
