// Builds the static site into dist/. No dependencies.
// Files are overwritten in place; delete dist/ yourself after renaming a page.
import { mkdir, writeFile, cp, readdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { site } from "../src/data/site.mjs";
import { pages } from "../src/pages.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");

await mkdir(dist, { recursive: true });
await cp(join(root, "public"), dist, { recursive: true });
await cp(join(root, "src/styles.css"), join(dist, "styles.css"));
await cp(join(root, "src/client.js"), join(dist, "client.js"));

const paths = new Set(pages.map((p) => p.path));
const logos = new Set(await readdir(join(root, "public/logos")));
for (const p of pages) {
  // Catch broken internal links and missing logos before they ship.
  for (const [, href] of p.html.matchAll(/href="(\/[^"#]*)/g)) {
    if (!paths.has(href) && !/\.(css|svg|png|xml|ico)(\?v=\d+)?$/.test(href)) throw new Error(`${p.path}: broken link ${href}`);
  }
  for (const [, id] of p.html.matchAll(/href="\/?#([^"]+)"/g)) {
    if (!pages[0].html.includes(`id="${id}"`) && !p.html.includes(`id="${id}"`)) throw new Error(`${p.path}: no #${id}`);
  }
  for (const [, file] of p.html.matchAll(/src="\/logos\/([^"]+)"/g)) {
    if (!logos.has(file)) throw new Error(`${p.path}: missing logo ${file}`);
  }
  const file = p.path === "/404" ? join(dist, "404.html") : join(dist, p.path, "index.html");
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, p.html);
}

const urls = pages.filter((p) => p.path !== "/404");
await writeFile(
  join(dist, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((p) => `  <url><loc>${site.url}${p.path}</loc><lastmod>${site.reviewedISO}</lastmod></url>`)
    .join("\n")}\n</urlset>\n`,
);
await writeFile(join(dist, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`);
console.log(`Built ${pages.length} pages into dist/`);
