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

export function renderPage({ config: c, episodes, cover, og, logo, year }) {
  const description = `${c.lead} ${c.intro}`;
  return `<!doctype html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(c.metaTitle)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(c.siteUrl)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="nl_NL">
<meta property="og:title" content="${esc(c.metaTitle)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${esc(c.siteUrl)}">
${og ? `<meta property="og:image" content="${esc(new URL(og, c.siteUrl))}">` : ""}
<meta name="theme-color" content="#E20074">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="alternate" type="application/rss+xml" title="${esc(c.title)}" href="${esc(c.feedUrl)}">
<link rel="stylesheet" href="style.css">
</head>
<body>
<a class="skip" href="#afleveringen">Naar de afleveringen</a>
<header class="top">
  <a class="logo" href="${esc(c.companyUrl)}">${logo ? `<img src="${esc(logo)}" alt="T-Systems">` : "T-Systems"}</a>
  <nav aria-label="Luister via">${c.platforms.map((p) => ext(p)).join("")}</nav>
</header>
<main>
  <section class="hero">
    <div class="wrap">
      <div>
        <h1>${esc(c.title)}</h1>
        <p class="lead">${esc(c.lead)}</p>
        <p class="intro">${esc(c.intro)}</p>
      </div>
      ${cover ? `<div class="cover">${art(cover, 640)}</div>` : ""}
    </div>
  </section>
  <section class="wrap list" id="afleveringen">
    <div class="listhead">
      <h2>Alle afleveringen</h2>
      <label class="search" hidden><span class="sr">Zoek een aflevering</span><input type="search" placeholder="Zoek op gast, organisatie of thema" autocomplete="off"></label>
    </div>
    <p class="none" role="status" hidden>Geen aflevering gevonden. Probeer een andere zoekterm.</p>
    <ol>${episodes.map(episode).join("")}
    </ol>
  </section>
</main>
<footer>
  <div class="wrap">
    <nav aria-label="Over T-Systems">${c.footerLinks.map((l) => ext(l)).join("")}</nav>
    <p>© ${year} ${esc(c.copyright)}</p>
  </div>
</footer>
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
<script src="app.js" defer></script>
</body>
</html>
`;
}
