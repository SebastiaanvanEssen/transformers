const day = (locale) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Amsterdam" });

export const STRINGS = {
  nl: {
    locale: "nl_NL", day: day("nl-NL"), minutes: "minuten", spoken: {},
    skip: "Naar de inhoud", menu: "Hoofdmenu", episodes: "Afleveringen", about: "Over", switchLabel: "Read this page in English",
    listenOn: "Luister via", aboutCompany: "Over T-Systems", listen: "Beluister",
    all: "Alle afleveringen", searchLabel: "Zoek een aflevering", searchHint: "Zoek op gast, organisatie of thema", none: "Geen aflevering gevonden. Probeer een andere zoekterm.",
    player: "Speler", pause: "Pauzeren", position: "Positie in de aflevering", back: "15 seconden terug", forward: "30 seconden vooruit", speed: "Afspeelsnelheid 1 keer",
    bySector: "Afleveringen per sector", faq: "Veelgestelde vragen", listenSpotify: (name) => `Beluister ${name} op Spotify`, visitSite: (name) => `Naar de website van ${name}`, allPodcasts: "Bekijk alle podcasts van T-Systems",
    sister: "Ook van T-Systems", related: (name) => `Verwante afleveringen van ${name}`,
    also: "Luister ook via", alsoLabel: "Deze aflevering op andere platforms", more: "Meer afleveringen", newer: "Nieuwere aflevering", older: "Oudere aflevering", originalTitle: "Originele titel",
  },
  en: {
    locale: "en_GB", day: day("en-GB"), minutes: "minutes", spoken: { nl: "In Dutch", en: "In English" },
    skip: "Skip to content", menu: "Main menu", episodes: "Episodes", about: "About", switchLabel: "Lees deze pagina in het Nederlands",
    listenOn: "Listen on", aboutCompany: "About T-Systems", listen: "Listen",
    all: "All episodes", searchLabel: "Search for an episode", searchHint: "Search guest, organisation or topic", none: "No episodes found. Try a different search term.",
    player: "Player", pause: "Pause", position: "Position in the episode", back: "Back 15 seconds", forward: "Forward 30 seconds", speed: "Playback speed 1 times",
    bySector: "Episodes by sector", faq: "Frequently asked questions", listenSpotify: (name) => `Listen to ${name} on Spotify`, visitSite: (name) => `Visit the ${name} website`, allPodcasts: "View all T-Systems podcasts (in Dutch)",
    sister: "Also by T-Systems", related: (name) => `Related episodes of ${name}`,
    also: "Also available on", alsoLabel: "This episode on other platforms", more: "More episodes", newer: "Newer episode", older: "Older episode", originalTitle: "Original title",
  },
};
