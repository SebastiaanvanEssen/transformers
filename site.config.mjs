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
  copyright: "T-Systems International GmbH. Alle rechten voorbehouden.",
};
