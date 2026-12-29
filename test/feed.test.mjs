import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import config from "../site.config.mjs";
import { parseFeed } from "../src/feed.mjs";
import { renderAbout, renderPage } from "../src/page.mjs";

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
  assert.match(html, /href="\.\.\/#zo-oogst-agri-cooperatie-cosun-met-de-samensmelting-van-ot-it"/);
  assert.match(html, /insights\/newsroom\/podcasts/);
  assert.doesNotMatch(html, /undefined|\[object/);
});
