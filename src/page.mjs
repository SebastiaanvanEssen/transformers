import { about } from "./about.mjs";
import { aboutEn } from "./about.en.mjs";
import { STRINGS } from "./i18n.mjs";
import { PLATFORMS } from "./platforms.mjs";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const play = `<svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg><svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>`;
const ext = (l, cls = "") => `<a${cls && ` class="${cls}"`} href="${esc(l.url)}">${esc(l.name)}</a>`;
const art = (src, size, attrs = "") => src
  ? `<img src="${esc(src)}" width="${size}" height="${size}" alt="" ${attrs}>`
  : `<span class="noart" aria-hidden="true"></span>`;

// Paden per soort pagina, vanaf de hoofdmap van de site
export const PATHS = {
  nl: { home: "", about: "over/", episode: (slug) => `afleveringen/${slug}/` },
  en: { home: "en/", about: "en/about/", episode: (slug) => `en/episodes/${slug}/` },
};
const pathOf = (lang, kind, slug) => kind === "episode" ? PATHS[lang].episode(slug) : PATHS[lang][kind];
const upTo = (path) => "../".repeat(path.split("/").length - 1);
const aboutPages = { nl: about, en: aboutEn };

// Zet de vertaling over de aflevering heen; zonder vertaling blijft de Nederlandse tekst staan
export const localize = (episodes, lang, translations = {}) => lang === "nl" ? episodes.map((e) => translations[e.slug]?.audio === "en" ? { ...e, audioLang: "en", foreign: true } : e) : episodes.map((e) => {
  const t = translations[e.slug];
  return t ? { ...e, title: t.title, text: t.text, audioLang: t.audio, original: e.title } : { ...e, untranslated: true, original: e.title };
});
const sisterBase = ({ siteUrl, name }, sisters) => sisters[name]?.includes(siteUrl) ? siteUrl : siteUrl.replace("https:", "http:");
// Link naar de andere podcast: de eigen website als die bereikbaar is, anders Spotify
const sisterLink = ({ c, t, lang, sisters = {} }, name) => {
  const s = c.sisters.find((y) => y.name === name);
  return sisters[name] ? { url: sisterBase(s, sisters) + PATHS[lang].home, label: t.visitSite(name) } : { url: s.spotify, label: t.listenSpotify(name) };
};
// Verwante afleveringen op de andere sites, voor zover die pagina's daar bestaan
export const relatedEpisodes = ({ config, sisters = {}, related = {}, lang = "nl" }, slug) => (related[slug] ?? [])
  .map((r) => ({ site: r.site, title: r[lang], url: sisterBase(config.sisters.find((s) => s.name === r.site), sisters) + PATHS[lang].episode(r.slug) }))
  .filter((r) => sisters[r.site]?.includes(r.url));
const textLang = (e) => e.untranslated ? ' lang="nl"' : e.foreign ? ' lang="en"' : "";
const context = (o, kind, slug) => {
  const lang = o.lang ?? "nl", path = pathOf(lang, kind, slug), t = STRINGS[lang];
  const base = upTo(path);
  return { ...o, lang, t, kind, slug, path, base, c: { ...o.config, ...(lang === "en" && o.config.en) }, home: base + PATHS[lang].home || "./", episodeUrl: (e) => base + PATHS[lang].episode(e.slug), episodes: localize(o.episodes, lang, o.translations) };
};

const meta = (e, t) => `<p class="meta"><time datetime="${e.date.toISOString()}">${t.day.format(e.date)}</time>${e.seconds ? `<span>${Math.max(1, Math.round(e.seconds / 60))} ${t.minutes}</span>` : ""}${t.spoken[e.audioLang] ? `<span>${t.spoken[e.audioLang]}</span>` : ""}</p>`;
const playButton = (e, base, t) => `<a class="btn play" href="${esc(e.audio)}" data-seconds="${e.seconds}" data-title="${esc(e.title)}"${e.art ? ` data-art="${base}${esc(e.art)}"` : ""} aria-label="${t.listen}: ${esc(e.title)}">${play}<span class="label">${t.listen}</span></a>`;

const episode = (x) => (e, i) => `
      <li class="ep" id="${esc(e.slug)}">
        <a class="art" href="${x.episodeUrl(e)}" tabindex="-1" aria-hidden="true">${art(e.art && x.base + e.art, 400, i > 2 ? 'loading="lazy"' : "")}</a>
        <div class="body"${textLang(e)}>
          ${meta(e, x.t)}
          <h3><a href="${x.episodeUrl(e)}">${esc(e.title)}</a></h3>
          ${e.text.map((p) => `<p>${esc(p)}</p>`).join("\n          ")}
          ${playButton(e, x.base, x.t)}
        </div>
      </li>`;

const player = ({ v = "", base, t }) => `
<section class="player" aria-label="${t.player}" hidden>
  <button class="round toggle" type="button" aria-label="${t.pause}">${play}</button>
  <div class="now">
    <p class="nowtitle"></p>
    <div class="track"><span class="cur">0:00</span><input class="seek" type="range" min="0" max="100" value="0" step="1" aria-label="${t.position}"><span class="dur"></span></div>
  </div>
  <div class="extra">
    <button type="button" data-skip="-15" aria-label="${t.back}">−15 s</button>
    <button type="button" data-skip="30" aria-label="${t.forward}">+30 s</button>
    <button type="button" class="speed" aria-label="${t.speed}">1×</button>
  </div>
  <audio preload="none"></audio>
</section>
<script src="${base}app.js${v}" defer></script>`;

function layout(x, { og = x.og, type = "website", title, description, jsonLd, scripts = "" }, main) {
  const { c, t, lang, base, kind, slug, logo, year, v = "" } = x;
  const abs = (l) => esc(new URL(pathOf(l, kind, slug), c.siteUrl));
  const url = new URL(x.path, c.siteUrl);
  const other = lang === "nl" ? "en" : "nl";
  const tab = (href, name, active) => `<a class="tab${active ? " active" : ""}" href="${href}"${active ? ' aria-current="page"' : ""}>${name}</a>`;
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(url)}">
<link rel="alternate" hreflang="nl" href="${abs("nl")}">
<link rel="alternate" hreflang="en" href="${abs("en")}">
<link rel="alternate" hreflang="x-default" href="${abs("nl")}">
<meta property="og:type" content="${type}">
<meta property="og:locale" content="${t.locale}">
<meta property="og:site_name" content="${esc(c.title)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(url)}">
${og ? `<meta property="og:image" content="${esc(new URL(og, c.siteUrl))}">` : ""}
<meta name="theme-color" content="#E20074">
<link rel="icon" href="${base}favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="${esc(c.title)}" href="${esc(c.feedUrl)}">
<link rel="stylesheet" href="${base}style.css${v}">
${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd).replace(/</g, "\\u003c")}</script>` : ""}
</head>
<body>
<a class="skip" href="#inhoud">${t.skip}</a>
<header class="top">
  <div class="wrap">
    <nav class="tabs" aria-label="${t.menu}">
      <a class="tab active logo" href="${esc(c.companyUrl)}">${logo ? `<img src="${base}${esc(logo)}" alt="T-Systems">` : "T-Systems"}</a>
      ${tab(x.home, t.episodes, kind === "home")}
      ${tab(base + PATHS[lang].about, t.about, kind === "about")}
      <a class="tab" href="${base + pathOf(other, kind, slug) || "./"}" hreflang="${other}" lang="${other}" aria-label="${t.switchLabel}">${other.toUpperCase()}</a>
    </nav>
    <nav class="platforms" aria-label="${t.listenOn}">${c.platforms.map((p) => ext(p)).join("")}</nav>
  </div>
</header>
<main id="inhoud">${main}
</main>
<footer>
  <div class="wrap">
    <nav aria-label="${t.aboutCompany}">${c.footerLinks.map((l) => ext(l)).join("")}</nav>
    <p>${c.footerNote ? `${esc(c.footerNote)}<br>` : ""}© ${year} ${esc(c.copyright)}</p>
  </div>
</footer>${scripts}
</body>
</html>
`;
}

const hero = (title, lead, intro, cover, base) => `
  <section class="hero">
    <div class="wrap">
      <div>
        <h1>${esc(title)}</h1>
        <p class="lead">${esc(lead)}</p>
        <p class="intro">${esc(intro)}</p>
      </div>
      ${cover ? `<div class="cover">${art(base + cover, 640)}</div>` : ""}
    </div>
  </section>`;

export function renderPage(o) {
  const x = context(o, "home");
  const { c, t, base, episodes, cover, og } = x;
  const description = `${c.lead} ${c.intro}`;
  const jsonLd = {
    "@context": "https://schema.org", "@type": "PodcastSeries",
    name: c.title, description, url: String(new URL(x.path, c.siteUrl)), inLanguage: c.languages ?? "nl", webFeed: c.feedUrl,
    ...(og && { image: String(new URL(og, c.siteUrl)) }),
    publisher: { "@type": "Organization", name: "T-Systems Nederland", url: c.companyUrl },
    sameAs: c.platforms.map((p) => p.url),
  };
  return layout(x, { title: c.metaTitle, description, jsonLd, scripts: player(x) }, `${hero(c.title, c.lead, c.intro, cover, base)}
  <section class="wrap list" id="afleveringen">
    <div class="listhead">
      <h2>${t.all}</h2>
      <label class="search" hidden><span class="sr">${t.searchLabel}</span><input type="search" placeholder="${t.searchHint}" autocomplete="off"></label>
    </div>
    <p class="none" role="status" hidden>${t.none}</p>
    <ol>${episodes.map(episode(x)).join("")}
    </ol>
  </section>
  <section class="wrap sister">
    <h2>${t.sister.replace("T-Systems", `<span class="nb">T-Systems</span>`)}</h2>
    <div class="cols">${aboutPages[x.lang].others.map((p) => `
      <div><h3>${esc(p.name)}</h3><p>${esc(p.text)}</p><p><a class="btn" href="${esc(sisterLink(x, p.name).url)}">${esc(sisterLink(x, p.name).label)}</a></p></div>`).join("")}
    </div>
  </section>`);
}

export function renderAbout(o) {
  const x = context(o, "about");
  const { t, base } = x, a = aboutPages[x.lang];
  const nb = (html) => html.replaceAll("T-Systems", '<span class="nb">T-Systems</span>');
  const link = (match, label) => {
    const e = o.episodes.find((y) => y.title.includes(match));
    if (!e) console.warn(`Pagina Over: geen aflevering gevonden voor "${match}"`);
    return e ? `<a href="${x.episodeUrl(e)}">${esc(label)}</a>` : esc(label);
  };
  const sister = (name, label = name) => `<a href="${esc(sisterLink(x, name).url)}">${esc(label)}</a>`;
  return layout(x, { title: a.metaTitle, description: a.metaDescription }, `${hero(a.heading, a.lead, a.intro, o.cover, base)}
  <div class="wrap about">
    <section class="cols">${a.blocks.map((b) => `
      <div><h2>${esc(b.title)}</h2><p>${nb(esc(b.text))}</p></div>`).join("")}
    </section>
    <section>
      <h2>${t.bySector}</h2>
      <dl>${a.sectors.map(([name, eps]) => `
        <div><dt>${esc(name)}</dt><dd>${eps.map((e) => link(...e)).join(", ")}</dd></div>`).join("")}
      </dl>
      <p><a class="btn" href="${x.home}#afleveringen">${t.all}</a></p>
    </section>
    <section id="veelgestelde-vragen">
      <h2>${t.faq}</h2>${a.faq.map(([group, items]) => `
      <h3>${esc(group)}</h3>${items.map(([q, answer]) => `
      <details><summary>${esc(q)}</summary><p>${nb(answer(link, sister))}</p></details>`).join("")}`).join("")}
    </section>
    <section>
      <h2>${esc(a.othersTitle)}</h2>
      <div class="cols">${a.others.map((p) => `
        <div><h3>${esc(p.name)}</h3><p>${esc(p.text)}</p><p>${sister(p.name, sisterLink(x, p.name).label)}</p></div>`).join("")}
      </div>
      <p><a class="btn" href="${esc(a.overviewUrl)}">${t.allPodcasts}</a></p>
    </section>
  </div>`);
}

// Omschrijving voor zoekmachines: hele zinnen waar het kan, anders afgekapt op een woord
export function excerpt(paragraphs, max = 158) {
  const text = paragraphs.join(" ");
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const sentence = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("? "), cut.lastIndexOf("! "));
  return sentence > 80 ? cut.slice(0, sentence + 1) : `${cut.slice(0, cut.lastIndexOf(" "))}…`;
}

export function renderEpisode(o, index) {
  const x = context(o, "episode", o.episodes[index].slug);
  const { c, t, base, episodes, links = {} } = x;
  const e = episodes[index], newer = episodes[index - 1], older = episodes[index + 1];
  const found = PLATFORMS.filter(([id]) => links[e.slug]?.[id]).map(([id, name]) => ({ name, url: links[e.slug][id] }));
  const og = e.og || o.og;
  const description = excerpt(e.text) || c.lead;
  const renamed = e.original && e.original !== e.title;
  const jsonLd = {
    "@context": "https://schema.org", "@type": "PodcastEpisode",
    name: e.title, ...(renamed && { alternateName: e.original }), description: e.text.join(" "), url: String(new URL(x.path, c.siteUrl)),
    datePublished: e.date.toISOString(),
    ...(e.audioLang && { inLanguage: e.audioLang }),
    ...(e.seconds && { timeRequired: `PT${Math.round(e.seconds / 60)}M` }),
    ...(og && { image: String(new URL(og, c.siteUrl)) }),
    associatedMedia: { "@type": "MediaObject", contentUrl: e.audio },
    partOfSeries: { "@type": "PodcastSeries", name: c.title, url: c.siteUrl },
    ...(found.length && { sameAs: found.map((l) => l.url) }),
  };
  const kin = relatedEpisodes(x, e.slug);
  const near = (y, label) => y ? `
      <a href="${x.episodeUrl(y)}"><span>${label}</span>${esc(y.title)}</a>` : "";
  return layout(x, { og, type: "article", title: `${e.title} | ${c.title}`, description, jsonLd, scripts: player(x) }, `
  <div class="bar"></div>
  <article class="wrap single">
    <div class="art">${art(e.artLarge ? base + e.artLarge : null, 800)}</div>
    <div class="body">
      ${meta(e, t)}
      <div${textLang(e)}>
      <h1>${esc(e.title)}</h1>
      ${e.text.map((p) => `<p>${esc(p)}</p>`).join("\n      ")}
      </div>${renamed ? `
      <p class="meta">${t.originalTitle}:&nbsp;<span lang="nl">${esc(e.original)}</span></p>` : ""}
      ${playButton(e, base, t)}${found.length ? `
      <section class="also" aria-label="${t.alsoLabel}">
        <h2>${t.also}</h2>
        <p>${found.map((l) => `<a class="pill" href="${esc(l.url)}">${esc(l.name)}</a>`).join("")}</p>
      </section>` : ""}${kin.length ? `
      <section class="also kin">
        <h2>${t.related}</h2>
        <ul>${kin.map((l) => `<li><a href="${esc(l.url)}">${esc(l.title)}</a> <span>${esc(l.site)}</span></li>`).join("")}</ul>
      </section>` : ""}
    </div>
  </article>
  <nav class="wrap near" aria-label="${t.more}">
    <div>${near(newer, t.newer)}${near(older, t.older)}
    </div>
    <p><a class="btn" href="${x.home}#afleveringen">${t.all}</a></p>
  </nav>`);
}
