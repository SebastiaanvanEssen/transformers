import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import config from "../site.config.mjs";
import { parseFeed } from "../src/feed.mjs";
import { findLinks } from "../src/platforms.mjs";
import { excerpt, renderAbout, renderEpisode, renderPage } from "../src/page.mjs";

const xml = await readFile(new URL("fixture.xml", import.meta.url), "utf8");
const { episodes } = parseFeed(xml);

test("leest afleveringen, nieuwste eerst, en slaat items zonder audio over", () => {
  assert.equal(episodes.length, 3);
  assert.equal(episodes[0].title, "Detecting Financial Crime: zo innoveren Daniël Meel en zijn team");
  assert.equal(episodes[0].seconds, 2265);
  assert.equal(episodes[1].slug, "zo-oogst-agri-cooperatie-cosun-met-de-samensmelting-van-ot-it");
});
test("maakt schone alinea's zonder links of lege regels", () => {
  assert.match(episodes[0].text[0], /Design & Change/);
  assert.equal(episodes[1].text.length, 2);
  assert.match(episodes[1].text[1], /Royal Cosun's CIO Chris Migchelbrink/);
  assert.match(episodes[2].text[0], /LOGEX' antwoord/);
});
test("pagina bevat geen beheerlinks of e-mailadressen uit de feed", () => {
  const html = renderPage({ config, episodes, year: 2026 });
  assert.doesNotMatch(html, /\/admin\/|@example|undefined/);
  assert.equal(html.match(/class="btn play"/g).length, 3);
});
test("een lege of kapotte feed stopt de build", () => {
  assert.throws(() => parseFeed("<html></html>"));
  assert.throws(() => parseFeed("<rss><channel></channel></rss>"));
});
test("pagina Over linkt naar bestaande afleveringen en naar het overzicht", () => {
  const html = renderAbout({ config, episodes, year: 2026 });
  assert.match(html, /href="\.\.\/afleveringen\/zo-oogst-agri-cooperatie-cosun-met-de-samensmelting-van-ot-it\/"/);
  assert.match(html, /insights\/newsroom\/podcasts/);
  assert.doesNotMatch(html, /undefined|\[object/);
});
test("een gewijzigde titel houdt dezelfde URL", () => {
  const x = xml.replace("<item><title>", "<item><guid>g1</guid><title>");
  assert.equal(parseFeed(x, { g1: "oude-url" }).episodes[0].slug, "oude-url");
});
test("koppelt links op guid en titel en weigert een verkeerde link", async () => {
  const [a, b] = episodes;
  const id = (c) => c.repeat(22);
  const reply = (url) => {
    if (url.includes("itunes")) return { results: [{ wrapperType: "podcastEpisode", trackName: a.title, trackViewUrl: "https://podcasts.apple.com/x?i=1&uo=4" }] };
    if (url.includes("deezer")) return { data: [{ id: 7, title: b.title }] };
    if (url.includes("spotify.com/oembed")) return { title: url.includes(id("A")) ? a.title : b.title };
    throw new Error("niet bereikbaar");
  };
  const links = await findLinks({ episodes, seeds: { [a.slug]: { spotify: id("B"), youtube: "abcdefghijk" } }, showIds: {}, cache: {}, log() {},
    get: async (url) => Buffer.from(url.includes("/show/") ? `x/episode/${id("A")}"` : JSON.stringify(reply(url))) });
  assert.equal(links[a.slug].apple, "https://podcasts.apple.com/x?i=1");
  assert.equal(links[a.slug].spotify, `https://open.spotify.com/episode/${id("A")}`);
  assert.equal(links[b.slug].spotify, `https://open.spotify.com/episode/${id("B")}`);
  assert.equal(links[a.slug].youtube, "https://www.youtube.com/watch?v=abcdefghijk");
  assert.equal(links[b.slug].deezer, "https://www.deezer.com/nl/episode/7");
});
test("afleveringspagina toont alleen platforms met een link", () => {
  const html = renderEpisode({ config, episodes, year: 2026, links: { [episodes[0].slug]: { spotify: "https://open.spotify.com/episode/x" } } }, 0);
  assert.equal(html.match(/class="pill"/g).length, 1);
  assert.doesNotMatch(html, /undefined|null|NaN/);
  assert.ok(excerpt(episodes[0].text).length <= 159);
});
test("Engelse pagina's zijn vertaald en verwijzen naar de Nederlandse tegenhanger", async () => {
  const translations = JSON.parse(await readFile(new URL("../translations/en.json", import.meta.url), "utf8"));
  const o = { config, episodes, translations, lang: "en", year: 2026 };
  const slug = episodes[0].slug;
  const page = renderEpisode(o, 0);
  assert.match(page, /<html lang="en">/);
  assert.match(page, /how Daniël Meel and his team innovate/);
  assert.ok(page.includes(`href="../../../afleveringen/${slug}/" hreflang="nl"`));
  for (const html of [renderPage(o), renderAbout(o), page]) {
    assert.doesNotMatch(html, /undefined|\[object|Beluister|Alle afleveringen|Pauzeren/);
  }
  assert.match(renderEpisode({ ...o, translations: {} }, 0), /<div lang="nl">/);
});
test("linkt naar een andere podcastsite zodra die bereikbaar is, anders naar Spotify", async () => {
  const related = JSON.parse(await readFile(new URL("../related.json", import.meta.url), "utf8"));
  const slug = episodes[0].slug, r = related[slug][0];
  const { name, siteUrl: site, spotify } = config.sisters.find((s) => s.name === r.site);
  const there = `${site}afleveringen/${r.slug}/`;
  const o = { config, episodes, related, year: 2026 };
  const on = { ...o, sisters: { [name]: [site, there] } };
  for (const render of [renderPage, renderAbout]) {
    assert.ok(render(on).includes(`href="${site}"`));
    assert.ok(!render(o).includes(site) && render(o).includes(spotify));
  }
  assert.ok(renderEpisode(on, 0).includes(`href="${there}"`));
  assert.ok(!renderEpisode(o, 0).includes(site));
  const http = (u) => u.replace("https:", "http:");
  assert.ok(renderEpisode({ ...o, sisters: { [name]: [http(site), http(there)] } }, 0).includes(`href="${http(there)}"`));
  assert.ok(renderPage({ ...on, lang: "en" }).includes(`href="${site}en/"`));
  for (const list of Object.values(related)) for (const y of list) assert.ok(y.nl && y.en && config.sisters.some((s) => s.name === y.site));
});
