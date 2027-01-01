// Bouwt de complete site in dist/ op basis van de RSS-feed.
// Gebruik: npm run build            (haalt de feed op)
//          FEED_FILE=x.xml npm run build   (gebruikt een lokaal bestand)
import { copyFile, mkdir, readFile, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import config from "./site.config.mjs";
import { parseFeed } from "./src/feed.mjs";
import { findLinks } from "./src/platforms.mjs";
import { PATHS, relatedEpisodes, renderAbout, renderEpisode, renderPage } from "./src/page.mjs";

process.chdir(fileURLToPath(new URL(".", import.meta.url)));

async function get(url, tries = 3) {
  for (let n = 1; ; n++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(30000), headers: { "User-Agent": "podcasttransformers.nl" } });
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return Buffer.from(await r.arrayBuffer());
    } catch (e) {
      if (n >= tries) throw new Error(`${url}: ${e.message}`);
      await new Promise((ok) => setTimeout(ok, n * 1500));
    }
  }
}

await rm("dist", { recursive: true, force: true });
await mkdir("dist/img", { recursive: true });
await mkdir(".cache", { recursive: true });

const xml = process.env.FEED_FILE ? await readFile(process.env.FEED_FILE, "utf8") : (await get(config.feedUrl)).toString("utf8");
const state = JSON.parse(await readFile(".cache/state.json", "utf8").catch(() => "{}"));
const { cover, episodes } = parseFeed(xml, state.slugs);
state.slugs = Object.fromEntries(episodes.filter((e) => e.guid).map((e) => [e.guid, e.slug]));
const seeds = JSON.parse(await readFile("platform-links.json", "utf8"));
const links = await findLinks({ episodes, seeds, showIds: config.showIds, cache: state, get: (url) => get(url, process.env.FEED_FILE ? 1 : 2) });
await writeFile(".cache/state.json", JSON.stringify(state));

// Afbeeldingen verkleinen en zelf hosten; originelen blijven in .cache
async function image(url, size, type = "webp") {
  if (!url) return null;
  const id = createHash("sha256").update(url).digest("hex").slice(0, 16);
  const name = `img/${id}-${size}.${type}`;
  try {
    if (!existsSync(`.cache/${id}`)) await writeFile(`.cache/${id}`, await get(url));
    const img = sharp(`.cache/${id}`).resize(size, size, { fit: "cover" });
    await (type === "webp" ? img.webp({ quality: 80 }) : img.jpeg({ quality: 82 })).toFile(`dist/${name}`);
    return name;
  } catch (e) {
    await rm(`.cache/${id}`, { force: true });
    console.warn(`Afbeelding overgeslagen: ${e.message}`);
    return null;
  }
}

// Alleen naar een andere podcastsite linken als die bereikbaar is, en alleen naar pagina's die daar bestaan.
// Werkt https nog niet (nieuw domein), dan tijdelijk via http.
const sisters = (state.sisters ??= {});
for (const { name, siteUrl } of config.sisters) {
  for (const base of [siteUrl, siteUrl.replace("https:", "http:")]) {
    if (base !== siteUrl && sisters[name]?.includes(siteUrl)) break;
    try {
      const map = (await get(new URL("sitemap.xml", base), process.env.FEED_FILE ? 1 : 2)).toString("utf8");
      const urls = [...map.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
      if (!urls.includes(siteUrl)) throw new Error("geen geldige sitemap");
      sisters[name] = urls.map((u) => u.replace(siteUrl, base));
      break;
    } catch (e) {
      console.warn(`${name}: ${e.message}`);
    }
  }
}
delete state.sister;
await writeFile(".cache/state.json", JSON.stringify(state));

const coverArt = await image(cover, 640);
const og = await image(cover, 1200, "jpg");
const fallback = await image(cover, 400);
for (let i = 0; i < episodes.length; i += 6)
  await Promise.all(episodes.slice(i, i + 6).map(async (e) => { e.art = (await image(e.image, 400)) || fallback;
    e.artLarge = (await image(e.image, 800)) || coverArt;
    e.og = await image(e.image, 800, "jpg");
  }));

let logo = "logo.svg";
try {
  const svg = existsSync("src/logo.svg") ? await readFile("src/logo.svg") : await get(config.logoUrl);
  if (!/<svg[\s>]/.test(svg.toString("utf8"))) throw new Error("logo is geen svg");
  await writeFile("dist/logo.svg", svg);
} catch (e) {
  console.warn(`Logo als tekst getoond: ${e.message}`);
  logo = null;
}

for (const f of ["style.css", "app.js", "favicon.svg"]) await copyFile(`src/${f}`, `dist/${f}`);
await copyFile("node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2", "dist/inter.woff2");
// Versiecode in de links, zodat browsers na een wijziging nooit oude opmaak tonen
const v = "?v=" + createHash("sha256").update(await readFile("src/style.css")).update(await readFile("src/app.js")).digest("hex").slice(0, 8);
const translations = JSON.parse(await readFile("translations/en.json", "utf8"));
const related = JSON.parse(await readFile("related.json", "utf8"));
const page = { v, sisters, related, config, links, translations, episodes, cover: coverArt, og, logo, year: new Date().getFullYear() };
const write = async (path, html) => { await mkdir(`dist/${path}`, { recursive: true }); await writeFile(`dist/${path}index.html`, html); };
for (const lang of ["nl", "en"]) {
  const x = { ...page, lang }, paths = PATHS[lang];
  await write(paths.home, renderPage(x));
  await write(paths.about, renderAbout(x));
  for (const [i, e] of episodes.entries()) await write(paths.episode(e.slug), renderEpisode(x, i));
}

const date = (e) => e.date.toISOString().slice(0, 10);
const entries = [[(p) => p.home, date(episodes[0])], [(p) => p.about], ...episodes.map((e) => [(p) => p.episode(e.slug), date(e)])];
const abs = (path) => new URL(path, config.siteUrl);
await writeFile("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.flatMap(([path, mod]) => ["nl", "en"].map((lang) => `<url><loc>${abs(path(PATHS[lang]))}</loc>${mod ? `<lastmod>${mod}</lastmod>` : ""}${["nl", "en"].map((l) => `<xhtml:link rel="alternate" hreflang="${l}" href="${abs(path(PATHS[l]))}"/>`).join("")}</url>`)).join("\n")}
</urlset>
`);
await writeFile("dist/robots.txt", `User-agent: *\nAllow: /\nSitemap: ${new URL("sitemap.xml", config.siteUrl)}\n`);
console.log(`Klaar: ${episodes.length} afleveringen, ${episodes.filter((e) => e.art && e.art !== fallback).length} met eigen afbeelding, logo: ${logo ? "ja" : "nee"}`);
for (const id of ["spotify", "apple", "youtube", "deezer"]) {
  const missing = episodes.filter((e) => !links[e.slug][id]).map((e) => e.slug);
  console.log(`Links ${id}: ${episodes.length - missing.length} van ${episodes.length}${missing.length ? `, ontbreekt: ${missing.join(", ")}` : ""}`);
}
for (const { name } of config.sisters) console.log(`Links naar ${name}: ${sisters[name] ? `website (${new URL(sisters[name][0]).protocol.slice(0, -1)})` : "Spotify (website nog niet bereikbaar)"}`);
console.log(`Afleveringen met verwante gesprekken: ${episodes.filter((e) => relatedEpisodes(page, e.slug).length).length}`);
const todo = episodes.filter((e) => !translations[e.slug]).map((e) => e.slug);
console.log(todo.length ? `::warning::Engelse vertaling ontbreekt: ${todo.join(", ")}` : "Engelse vertaling: compleet");
