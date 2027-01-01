// Alle vaste teksten en links van de site staan hier. Afleveringen komen uit de RSS-feed.
export default {
  feedUrl: "https://anchor.fm/s/114000cd4/podcast/rss",
  siteUrl: "https://podcasttransformers.nl/",
  title: "Transformers",
  metaTitle: "Transformers | Podcast van T-Systems",
  lead: "IT-leiders van grote Nederlandse organisaties vertellen hoe zij hun organisatie over de volle breedte transformeren.",
  intro: "Over strategie, leiderschap en technologie, en over hoe je collega's meekrijgt.",
  platforms: [
    { name: "Spotify", url: "https://open.spotify.com/show/72tJ0PmeVS62qJQHwiZKn8" },
    { name: "Apple Podcasts", url: "https://podcasts.apple.com/nl/podcast/transformers/id1742980846" },
    { name: "YouTube", url: "https://www.youtube.com/playlist?list=PLS-KnJtClMf4" },
    { name: "Deezer", url: "https://www.deezer.com/nl/show/6134565" },
  ],
  // De andere podcastsites. Zolang een site niet bereikbaar is, verwijst deze site naar Spotify.
  sisters: [
    { name: "Safeguards", siteUrl: "https://podcastsafeguards.nl/", spotify: "https://open.spotify.com/show/6ck0an9po1owOl0yTyyBaV" },
    { name: "AI on Air", siteUrl: "https://podcastaionair.eu/", spotify: "https://open.spotify.com/show/5e4LSfmCBC5Iy5oBXOz0hs" },
  ],
  // Nummers van de show per platform, om links per aflevering op te zoeken.
  showIds: { spotify: "72tJ0PmeVS62qJQHwiZKn8", apple: "1742980846", youtube: "PLS-KnJtClMf4", deezer: "6134565" },
  companyUrl: "https://www.t-systems.com/nl/nl",
  // Officieel logo (wit). Een eigen bestand src/logo.svg gaat voor.
  logoUrl: "https://www.t-systems.com/resource/crblob/1027474/b217473c50948ba19c36f965d1fd38f2/logo-t-systems-sans-serif-white-svg-data.svg",
  footerLinks: [
    { name: "Contact", url: "https://www.t-systems.com/nl/nl/contact" },
    { name: "Over deze website", url: "https://www.t-systems.com/nl/nl/imprint" },
    { name: "Privacyverklaring", url: "https://www.t-systems.com/nl/nl/data-privacy" },
    { name: "Disclaimer", url: "https://www.t-systems.com/nl/nl/disclaimer" },
  ],
  en: {
    metaTitle: "Transformers | Podcast by T-Systems",
    lead: "IT leaders at large Dutch organisations explain how they are transforming their organisation across the board.",
    intro: "On strategy, leadership and technology, and on how to bring your colleagues along. Most episodes are in Dutch.",
    companyUrl: "https://www.t-systems.com",
    // T-Systems Nederland heeft geen Engelse versies van deze pagina's.
    footerLinks: [
      { name: "Contact", url: "https://www.t-systems.com/nl/nl/contact" },
      { name: "About this website", url: "https://www.t-systems.com/nl/nl/imprint" },
      { name: "Privacy statement", url: "https://www.t-systems.com/nl/nl/data-privacy" },
      { name: "Disclaimer", url: "https://www.t-systems.com/nl/nl/disclaimer" },
    ],
    footerNote: "Pages on t-systems.com are in Dutch",
    copyright: "T-Systems International GmbH. All rights reserved.",
  },
  copyright: "T-Systems International GmbH. Alle rechten voorbehouden.",
};
