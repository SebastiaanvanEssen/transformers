import { XMLParser } from "fast-xml-parser";
import { decodeHTML } from "entities";

const list = (v) => (v == null ? [] : Array.isArray(v) ? v : [v]);
const raw = (v) => (v == null ? "" : String(typeof v === "object" ? (v["#text"] ?? "") : v)).trim();
const clean = (s) => decodeHTML(s).replace(/[\s\u00a0]+/g, " ").trim();
const https = (u) => (/^https:\/\//.test(u || "") ? decodeHTML(u) : null);

// Beschrijvingen worden platte alinea's: opmaak en links uit de feed komen niet op de site.
export const paragraphs = (html) =>
  html
    .replace(/<\/(p|div|li|h\d)>|<br\s*\/?>/gi, "\n")
    .replace(/<[^>]*>/g, "")
    .split("\n")
    .map(clean)
    .filter(Boolean);

export const seconds = (d) => {
  const n = raw(d).split(":").map(Number);
  return n.some(Number.isNaN) ? 0 : n.reduce((t, x) => t * 60 + x, 0);
};

export const slugify = (s) =>
  s.normalize("NFD").replace(/[\u0300-\u036f'’]/g, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// known: eerder gebruikte slugs per guid, zodat een gewijzigde titel de URL niet verandert
export function parseFeed(xml, known = {}) {
  const channel = new XMLParser({
    ignoreAttributes: false,
    parseTagValue: false,
    processEntities: false,
  }).parse(xml)?.rss?.channel;
  if (!channel) throw new Error("Dit is geen geldige podcastfeed");

  const used = new Set();
  const episodes = list(channel.item)
    .map((i) => ({
      guid: raw(i.guid),
      title: clean(raw(i.title).replace(/<[^>]*>/g, "")),
      date: new Date(raw(i.pubDate)),
      seconds: seconds(i["itunes:duration"]),
      audio: https(i.enclosure?.["@_url"]),
      image: https(i["itunes:image"]?.["@_href"]),
      text: paragraphs(raw(i.description)),
    }))
    .filter((e) => e.title && e.audio && !Number.isNaN(+e.date))
    .sort((a, b) => b.date - a.date);

  // Oudste eerst nummeren, zodat bestaande links nooit verschuiven.
  for (const e of episodes) if (known[e.guid]) used.add((e.slug = known[e.guid]));
  for (const e of [...episodes].reverse()) {
    if (e.slug) continue;
    const base = slugify(e.title) || "aflevering";
    let slug = base;
    for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
    used.add((e.slug = slug));
  }
  if (!episodes.length) throw new Error("Geen afleveringen in de feed gevonden");
  return { cover: https(channel["itunes:image"]?.["@_href"]), episodes };
}
