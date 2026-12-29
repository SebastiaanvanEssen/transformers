// Zoekt per aflevering de link op Spotify, Apple Podcasts, YouTube en Deezer.
// Een platform dat niet bereikbaar is, houdt de build nooit tegen: dan geldt de laatst bekende link.
import { slugify } from "./feed.mjs";

export const PLATFORMS = [["spotify", "Spotify"], ["apple", "Apple Podcasts"], ["youtube", "YouTube"], ["deezer", "Deezer"]];
const urls = {
  spotify: (id) => `https://open.spotify.com/episode/${id}`,
  youtube: (id) => `https://www.youtube.com/watch?v=${id}`,
  deezer: (id) => `https://www.deezer.com/nl/episode/${id}`,
};
const uniq = (text, re) => [...new Set([...text.matchAll(re)].map((m) => m[1]))];

export async function findLinks({ episodes, seeds, showIds, cache, get, log = console.warn }) {
  const json = async (url) => JSON.parse((await get(url)).toString("utf8"));
  const text = async (url) => (await get(url)).toString("utf8");
  const attempt = async (name, fn, fallback) => {
    try { return await fn(); } catch (e) { log(`${name}: ${e.message}`); return fallback; }
  };
  cache.titles ??= {};
  cache.links ??= {};
  const links = Object.fromEntries(episodes.map((e) => [e.slug, {}]));
  const byTitle = new Map(episodes.map((e) => [slugify(e.title), e.slug]));

  await attempt("Apple Podcasts", async () => {
    const { results } = await json(`https://itunes.apple.com/lookup?id=${showIds.apple}&entity=podcastEpisode&limit=200&country=nl`);
    const byGuid = new Map(episodes.map((e) => [e.guid, e.slug]));
    for (const r of results.filter((x) => x.wrapperType === "podcastEpisode")) {
      const slug = byGuid.get(r.episodeGuid) ?? byTitle.get(slugify(r.trackName));
      if (slug) links[slug].apple = r.trackViewUrl.replace(/&uo=\d+$/, "");
    }
  });

  await attempt("Deezer", async () => {
    for (let url = `https://api.deezer.com/podcast/${showIds.deezer}/episodes?limit=100`, n = 0; url && n < 10; n++) {
      const page = await json(url);
      if (!page.data) throw new Error("onverwacht antwoord");
      for (const d of page.data) {
        const slug = byTitle.get(slugify(d.title));
        if (slug) links[slug].deezer = urls.deezer(d.id);
      }
      url = page.next;
    }
  });

  // Spotify en YouTube: vaste lijst plus nieuwe nummers van de showpagina, elk gecontroleerd op titel
  const show = `https://open.spotify.com`;
  const list = `https://www.youtube.com`;
  const sources = {
    spotify: {
      pages: [`${show}/show/${showIds.spotify}`, `${show}/embed/show/${showIds.spotify}`],
      re: /episode[/:]([A-Za-z0-9]{22})/g,
      oembed: (id) => `${show}/oembed?url=${encodeURIComponent(urls.spotify(id))}`,
    },
    youtube: {
      pages: [`${list}/feeds/videos.xml?playlist_id=${showIds.youtube}`, `${list}/playlist?list=${showIds.youtube}`],
      re: /(?:"videoId":"|<yt:videoId>)([\w-]{11})/g,
      oembed: (id) => `${list}/oembed?format=json&url=${encodeURIComponent(urls.youtube(id))}`,
    },
  };
  for (const [name, s] of Object.entries(sources)) {
    const found = [];
    for (const page of s.pages) found.push(...(await attempt(`${name} (${page})`, async () => uniq(await text(page), s.re), [])));
    const seeded = new Map(Object.entries(seeds).filter(([, v]) => v[name]).map(([slug, v]) => [v[name], slug]));
    const ids = [...new Set([...seeded.keys(), ...found, ...Object.keys(cache.titles).filter((k) => k.startsWith(name + ":")).map((k) => k.slice(name.length + 1))])];
    let checked = 0;
    for (const id of ids) {
      const key = `${name}:${id}`;
      cache.titles[key] ??= (await attempt(key, async () => (await json(s.oembed(id))).title, undefined));
      const title = cache.titles[key];
      if (title) checked++; else delete cache.titles[key];
      const seed = seeded.get(id);
      const slug = title ? byTitle.get(slugify(title)) ?? (seed && links[seed] && !byTitle.has(seed) ? seed : undefined) : seed;
      if (title && seed && slug !== seed) log(`${key} hoort bij "${title}", niet bij ${seed}`);
      if (slug && links[slug]) links[slug][name] = urls[name](id);
    }
    log(`${name}: ${found.length} gevonden op de showpagina, ${checked} van ${ids.length} op titel gecontroleerd`);
  }

  for (const slug of Object.keys(links)) links[slug] = { ...cache.links[slug], ...links[slug] };
  cache.links = links;
  return links;
}
