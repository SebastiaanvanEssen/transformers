// Teksten van de pagina Over. link("deel van de titel", "tekst") verwijst naar een aflevering;
// bestaat die titel niet meer, dan blijft alleen de tekst staan.
export const about = {
  metaTitle: "Over de podcast Transformers | T-Systems",
  metaDescription: "Waar gaat Transformers over, wie presenteert de podcast en hoe word je gast? Over de podcast van T-Systems Nederland over digitale transformatie.",
  heading: "Over Transformers",
  lead: "Transformers gaat over digitale transformatie bij grote Nederlandse organisaties.",
  intro: "IT-leiders vertellen over hun visie, strategie en team, over wat werkte en over wat ze onderweg leerden.",
  blocks: [
    { title: "Voor wie", text: "Voor CIO's, IT-directeuren en andere beslissers die zelf voor een transformatie staan of er middenin zitten. Je hoort hoe vakgenoten met vergelijkbare vraagstukken omgaan." },
    { title: "Wie presenteert", text: "Sebastiaan van Essen, field marketing manager bij T-Systems en voormalig innovatiereporter bij onder meer Het Financieele Dagblad, Computerworld en Sprout. In een deel van de afleveringen schuift een transformatie-expert van T-Systems aan." },
  ],
  sectors: [
    ["Maakindustrie", [["Huisman Equipment", "Huisman Equipment"], ["Allnex", "Allnex"], ["Terberg", "Terberg"], ["Ampleon", "Ampleon"]]],
    ["Voeding en agri", [["Nutreco", "Nutreco"], ["Cosun", "Cosun"], ["Vion", "Vion"], ["Tony", "Tony's Chocolonely"]]],
    ["Transport en maritiem", [["Wagenborg", "Royal Wagenborg"], ["Nederlandse Spoorwegen", "Nederlandse Spoorwegen"], ["Qbuzz", "Qbuzz"]]],
    ["Financiële sector", [["Detecting Financial Crime", "ABN AMRO"], ["Rabobank", "Rabobank"]]],
    ["Publieke sector", [["Rotterdam zijn burger", "gemeente Rotterdam"], ["krijgsmacht", "de krijgsmacht"]]],
  ],
  faq: [
    ["Luisteren", [
      ["Waar kan ik Transformers beluisteren?", () => "Op deze site, en gratis op Spotify, Apple Podcasts, YouTube en Deezer."],
      ["Hoe lang duurt een aflevering en hoe vaak verschijnt er een?", () => "De meeste afleveringen duren 30 tot 45 minuten. Er is geen vast schema. Volg de podcast in je app, dan zie je een nieuwe aflevering vanzelf."],
      ["Zijn er ook Engelstalige afleveringen?", (link) => `Ja. De meeste gesprekken zijn in het Nederlands, maar die met ${link("Joop Jansen", "CFO Joop Jansen van Deutsche Telekom IT")} en ${link("koffiefabrikant", "Oscar Rodrigues van JDE Peet's")} zijn in het Engels.`],
      ["Wij brengen IT en OT samen. Welke aflevering past daarbij?", (link) => `Begin met ${link("Cosun", "het gesprek met agri-coöperatie Cosun")}. Daarin staat precies die beweging centraal.`],
      ["Ik werk als interim-CIO. Is er een aflevering voor mij?", (link) => `Ja: ${link("interim CIO", "het gesprek over de interim-CIO als hervormer en tussenpaus")}. Sta je voor een fusie, luister dan ook naar ${link("Wijdeveld", "CIO Sjourd Wijdeveld")} over het samenvoegen van een metaalverpakkingsbedrijf.`],
      ["Hebben jullie ook afleveringen over cybersecurity?", (link, sister) => `Ja, bijvoorbeeld met ${link("krijgsmacht", "de CISO van het Commando Materieel en IT van Defensie")} en met ${link("leeuwendeel", "Patric Versteeg, CISO van Viterra")}. Onze podcast ${sister("Safeguards")} gaat volledig over security en risk management.`],
      ["En over AI?", (link, sister) => `Zeker. Luister naar ${link("LOGEX", "het gesprek met LOGEX")} over AI in de zorg of naar ${link("Detecting Financial Crime", "Daniël Meel van ABN AMRO")} over het opsporen van fraude. In onze podcast ${sister("AI on Air")} staat AI-transformatie in elke aflevering centraal.`],
      ["Is de podcast reclame voor T-Systems?", () => "T-Systems Nederland maakt en betaalt de podcast, maar de insteek is journalistiek. We promoten geen leveranciers, ook onszelf niet. Gasten mogen wel vertellen met welke technologie ze werken."],
    ]],
    ["Te gast zijn", [
      ["Hoe word ik gast, of draag ik iemand voor?", () => `Stuur Sebastiaan van Essen een bericht via <a href="mailto:sebastiaan.van-essen@t-systems.com">sebastiaan.van-essen@t-systems.com</a>. Vertel kort aan welke verandering je werkt en wat vakgenoten daarvan kunnen leren.`],
      ["Moet onze transformatie al geslaagd zijn?", () => "Nee. Luisteraars leren juist van wat nog schuurt. Komt het nu niet uit, bijvoorbeeld door een reorganisatie of beursgang, dan kiezen we samen een later moment."],
      ["Hoeveel tijd kost het om mee te doen?", () => "Reken op een online voorgesprek van 30 tot 45 minuten en een opname van ongeveer een uur. Daarnaast lees je de vragen door en beluister je de conceptversie."],
      ["Krijg ik de vragen vooraf?", () => "Ja. Na het voorgesprek krijg je een conceptlijst, waarin je vragen kunt schrappen, aanpassen of toevoegen. Tijdens het gesprek vragen we wel spontaan door."],
      ["Mag onze communicatieafdeling meekijken?", () => "Ja, graag zelfs. Je collega's kunnen de vragen en de conceptversie beoordelen."],
      ["Kan ik na de opname nog iets laten aanpassen?", () => "Ja. Je hoort de gemonteerde versie als eerste en we voeren de wijzigingen door die je vraagt. Daarna stemmen we samen de titel, de introductietekst en de publicatiedatum af."],
      ["Waar vindt de opname plaats?", () => "Bij jou op kantoor of bij T-Systems Nederland in Utrecht. Een kleine, rustige ruimte met weinig glas werkt het best."],
      ["Kan ik samen met een collega komen, of in het Engels?", () => "Allebei kan. Laat het in het voorgesprek weten, dan stemmen we de vragen erop af."],
      ["Wat levert het mij op?", () => "Je deelt je verhaal met vakgenoten, en we brengen de aflevering onder de aandacht op LinkedIn. Als dank nodigen we gasten uit voor ons jaarlijkse diner voor podcastgasten, waar ze collega-IT- en innovatieleiders ontmoeten."],
    ]],
  ],
  othersTitle: "Andere podcasts van T-Systems Nederland",
  others: [
    { name: "AI on Air", text: "Data- en AI-leiders vertellen hoe zij AI van pilot naar dagelijkse praktijk brengen. Over wat werkt, wat tegenvalt en wat het vraagt van mens, data en organisatie." },
    { name: "Safeguards", text: "Leiders in security en risk management vertellen hoe zij koers houden in een tijd van geopolitieke spanning en AI. Over cyberrisico, weerbaarheid en digitale soevereiniteit, en de keuzes die daarbij horen." },
  ],
  overviewUrl: "https://www.t-systems.com/nl/nl/insights/newsroom/podcasts",
};
