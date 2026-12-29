import { about } from "./about.mjs";

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const day = new Intl.DateTimeFormat("nl-NL", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Amsterdam" });

const play = `<svg class="i-play" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg><svg class="i-pause" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>`;
const ext = (l, cls = "") => `<a${cls && ` class="${cls}"`} href="${esc(l.url)}">${esc(l.name)}</a>`;
const art = (src, size, attrs = "") => src
  ? `<img src="${esc(src)}" width="${size}" height="${size}" alt="" ${attrs}>`
  : `<span class="noart" aria-hidden="true"></span>`;

const episode = (e, i) => `
      <li class="ep" id="${esc(e.slug)}">
        <div class="art">${art(e.art, 400, i > 2 ? 'loading="lazy"' : "")}</div>
        <div class="body">
          <p class="meta"><time datetime="${e.date.toISOString()}">${day.format(e.date)}</time>${e.seconds ? `<span>${Math.max(1, Math.round(e.seconds / 60))} minuten</span>` : ""}</p>
          <h3><a href="#${esc(e.slug)}">${esc(e.title)}</a></h3>
          ${e.text.map((p) => `<p>${esc(p)}</p>`).join("\n          ")}
          <a class="btn play" href="${esc(e.audio)}" data-seconds="${e.seconds}" aria-label="Beluister: ${esc(e.title)}">${play}<span class="label">Beluister</span></a>
        </div>
      </li>`;

const player = (v = "") => `
<section class="player" aria-label="Speler" hidden>
  <button class="round toggle" type="button" aria-label="Pauzeren">${play}</button>
  <div class="now">
    <p class="nowtitle"></p>
    <div class="track"><span class="cur">0:00</span><input class="seek" type="range" min="0" max="100" value="0" step="1" aria-label="Positie in de aflevering"><span class="dur"></span></div>
  </div>
  <div class="extra">
    <button type="button" data-skip="-15" aria-label="15 seconden terug">−15 s</button>
    <button type="button" data-skip="30" aria-label="30 seconden vooruit">+30 s</button>
    <button type="button" class="speed" aria-label="Afspeelsnelheid 1 keer">1×</button>
  </div>
  <audio preload="none"></audio>
</section>
<script src="app.js${v}" defer></script>`;

// base is het pad terug naar de homepage: "" of "../"
function layout({ config: c, og, logo, year, base, path, title, description, jsonLd, scripts = "", v = "" }, main) {
  const url = new URL(path, c.siteUrl);
  const tab = (href, name, active) => `<a class="tab${active ? " active" : ""}" href="${href}"${active ? ' aria-current="page"' : ""}>${name}</a>`;
  return `<!doctype html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="nl_NL">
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
<a class="skip" href="#inhoud">Naar de inhoud</a>
<header class="top">
  <div class="wrap">
    <nav class="tabs" aria-label="Hoofdmenu">
      <a class="tab active logo" href="${esc(c.companyUrl)}">${logo ? `<img src="${base}${esc(logo)}" alt="T-Systems">` : "T-Systems"}</a>
      ${tab(base || "./", "Afleveringen", !base)}
      ${tab(`${base}over/`, "Over", !!base)}
    </nav>
    <nav class="platforms" aria-label="Luister via">${c.platforms.map((p) => ext(p)).join("")}</nav>
  </div>
</header>
<main id="inhoud">${main}
</main>
<footer>
  <div class="wrap">
    <nav aria-label="Over T-Systems">${c.footerLinks.map((l) => ext(l)).join("")}</nav>
    <p>© ${year} ${esc(c.copyright)}</p>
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
  const { config: c, episodes, cover, og } = o;
  const description = `${c.lead} ${c.intro}`;
  const jsonLd = {
    "@context": "https://schema.org", "@type": "PodcastSeries",
    name: c.title, description, url: c.siteUrl, inLanguage: "nl", webFeed: c.feedUrl,
    ...(og && { image: String(new URL(og, c.siteUrl)) }),
    publisher: { "@type": "Organization", name: "T-Systems Nederland", url: c.companyUrl },
    sameAs: c.platforms.map((p) => p.url),
  };
  return layout({ ...o, base: "", path: "", title: c.metaTitle, description, jsonLd, scripts: player(o.v) }, `${hero(c.title, c.lead, c.intro, cover, "")}
  <section class="wrap list" id="afleveringen">
    <div class="listhead">
      <h2>Alle afleveringen</h2>
      <label class="search" hidden><span class="sr">Zoek een aflevering</span><input type="search" placeholder="Zoek op gast, organisatie of thema" autocomplete="off"></label>
    </div>
    <p class="none" role="status" hidden>Geen aflevering gevonden. Probeer een andere zoekterm.</p>
    <ol>${episodes.map(episode).join("")}
    </ol>
  </section>`);
}

export function renderAbout(o) {
  const a = about;
  const link = (match, label) => {
    const e = o.episodes.find((x) => x.title.includes(match));
    if (!e) console.warn(`Pagina Over: geen aflevering gevonden voor "${match}"`);
    return e ? `<a href="../#${esc(e.slug)}">${esc(label)}</a>` : esc(label);
  };
  return layout({ ...o, base: "../", path: "over/", title: a.metaTitle, description: a.metaDescription }, `${hero(a.heading, a.lead, a.intro, o.cover, "../")}
  <div class="wrap about">
    <section class="cols">${a.blocks.map((b) => `
      <div><h2>${esc(b.title)}</h2><p>${esc(b.text).replaceAll("T-Systems", '<span class="nb">T-Systems</span>')}</p></div>`).join("")}
    </section>
    <section>
      <h2>Afleveringen per sector</h2>
      <dl>${a.sectors.map(([name, eps]) => `
        <div><dt>${esc(name)}</dt><dd>${eps.map((e) => link(...e)).join(", ")}</dd></div>`).join("")}
      </dl>
      <p><a class="btn" href="../#afleveringen">Alle afleveringen</a></p>
    </section>
    <section id="veelgestelde-vragen">
      <h2>Veelgestelde vragen</h2>${a.faq.map(([group, items]) => `
      <h3>${esc(group)}</h3>${items.map(([q, answer]) => `
      <details><summary>${esc(q)}</summary><p>${answer(link).replace(/T-Systems/g, '<span class="nb">T-Systems</span>')}</p></details>`).join("")}`).join("")}
    </section>
    <section>
      <h2>${esc(a.othersTitle)}</h2>
      <div class="cols">${a.others.map((p) => `
        <div><h3>${esc(p.name)}</h3><p>${esc(p.text)}</p><p><a href="${esc(p.url)}">Beluister ${esc(p.name)} op Spotify</a></p></div>`).join("")}
      </div>
      <p><a class="btn" href="${esc(a.overviewUrl)}">Bekijk alle podcasts van T-Systems</a></p>
    </section>
  </div>`);
}
