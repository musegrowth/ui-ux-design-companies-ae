# UI/UX Design Companies AE

A ranked directory of UI/UX design companies with a base in UAE. Static HTML, built by a small Node script with no dependencies.

## Commands

```bash
npm run dev     # build, then serve at http://localhost:4323
npm run build   # write the site to dist/
npm run serve   # serve the last build (set PORT to change the port)
```

Needs Node 18 or later. Nothing to install.

## Pages

| URL | Page |
| --- | --- |
| `/` | Full ranking, profiles, hiring guide and FAQs |
| `/industries/fintech/`, `/industries/government/`, `/industries/real-estate/`, `/industries/healthcare/`, `/industries/ecommerce/`, `/industries/travel-hospitality/` | One industry |
| `/ui-ux-companies-in-dubai/`, `/ui-ux-companies-in-abu-dhabi/`, `/ui-ux-companies-in-sharjah/` | One region |
| `/how-we-rank/` | The six checks and every company's points |
| `/about/`, `/contact/` | About and contact |
| `/sitemap/` | Links to every page. The file for search engines is `/sitemap.xml` |

The build also writes `sitemap.xml`, `robots.txt` and `404.html`. It stops if an internal link, logo or score is missing.

## Editing content

| What | File |
| --- | --- |
| Domain, email, year, review date, links to other sites on/off (`linkOut`) | `src/data/site.mjs` |
| Companies: facts, text, sources | `src/data/companies.mjs` |
| Checks, and how facts become points | `src/data/checks.mjs` |
| Industry and region pages | `src/data/lists.mjs` |
| Hiring guide and FAQs | `src/data/copy.mjs` |
| Page templates | `src/pages.mjs` |
| Colours, type and layout | `src/styles.css` |

Ranks and scores are calculated. To re-rank, change a company's `facts` and rebuild. Never type a score by hand.

**Adding a company:** its own website must show a UAE base. Fill in every field in `companies.mjs`, put a square logo in `public/logos/`, and add its slug to the matching pages in `lists.mjs`, naming a real project.

**Accessibility scores** come from Lighthouse on the company's homepage:

```bash
npx lighthouse https://example.com --only-categories=accessibility
```

**Each quarter:** check every fact again, then update `reviewed` and `reviewedISO` in `site.mjs`.

## Hosting on Cloudflare

The site runs on Cloudflare Workers as static files. Settings are in `wrangler.jsonc`. Every push to `main` builds and deploys:

- Build command: `npm run build`
- Deploy command: `npx wrangler deploy`

The site's address is `https://www.uiuxdesigncompanies.ae`. The bare domain redirects to it with a Redirect Rule in the Cloudflare dashboard. Canonical links, the sitemap and structured data use the address in `src/data/site.mjs`.

## Design

The palette matches webdevelopmentagencies.ae and comes from the UAE flag: green `#00843d` for links and scores, red `#c8102e` for the main button and the band beside each page heading, black for the large areas. Type is Alexandria for headings and IBM Plex Sans for text. Both have Arabic versions, which the English/Arabic panel on the home page uses.
