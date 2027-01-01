// Engelse versie van about.mjs. Het eerste deel van link() zoekt op de Nederlandse titel.
import { about } from "./about.mjs";

const sectorNames = ["Manufacturing", "Food and agriculture", "Transport and maritime", "Financial services", "Public sector"];
const labels = { "Nederlandse Spoorwegen": "Dutch Railways (NS)", "gemeente Rotterdam": "City of Rotterdam", "de krijgsmacht": "the armed forces" };

export const aboutEn = {
  metaTitle: "About the Transformers podcast | T-Systems",
  metaDescription: "What is Transformers about, who hosts it and how do you become a guest? About the T-Systems Netherlands podcast on digital transformation.",
  heading: "About Transformers",
  lead: "Transformers is about digital transformation at large Dutch organisations.",
  intro: "IT leaders talk about their vision, strategy and team, about what worked and what they learned along the way.",
  blocks: [
    { title: "Who it is for", text: "For CIOs, IT directors and other decision-makers who are about to start a transformation or are in the middle of one. You hear how peers deal with similar challenges." },
    { title: "Who hosts it", text: "Sebastiaan van Essen, field marketing manager at T-Systems and former innovation reporter for Het Financieele Dagblad, Computerworld and Sprout, among others. In some episodes a transformation expert from T-Systems joins the conversation." },
  ],
  sectors: about.sectors.map(([, episodes], i) => [sectorNames[i], episodes.map(([match, label]) => [match, labels[label] ?? label])]),
  faq: [
    ["Listening", [
      ["Where can I listen to Transformers?", () => "On this site, and free of charge on Spotify, Apple Podcasts, YouTube and Deezer."],
      ["Are there episodes in English?", (link) => `Yes. Most conversations are in Dutch, but those with ${link("Joop Jansen", "CFO Joop Jansen of Deutsche Telekom IT")} and ${link("koffiefabrikant", "Oscar Rodrigues of JDE Peet's")} are in English.`],
      ["How long is an episode and how often are they released?", () => "Most episodes last 30 to 45 minutes. There is no fixed schedule. Follow the podcast in your app and new episodes will appear automatically."],
      ["We are bringing IT and OT together. Which episode fits?", (link) => `Start with ${link("Cosun", "the conversation with agricultural cooperative Cosun")}, which focuses on exactly that move.`],
      ["I work as an interim CIO. Is there an episode for me?", (link) => `Yes: ${link("interim CIO", "the conversation about how the interim CIO balances reform and transition")}. If you are facing a merger, also listen to ${link("Wijdeveld", "CIO Sjourd Wijdeveld")} on bringing a metal packaging company together.`],
      ["Do you also have episodes about cybersecurity?", (link, sister) => `Yes, for example with ${link("krijgsmacht", "the CISO of the Dutch defence organisation's Materiel and IT Command")} and with ${link("leeuwendeel", "Patric Versteeg, CISO at Viterra")}. Our podcast ${sister("Safeguards")} is entirely about security and risk management. Its episodes are in Dutch.`],
      ["And about AI?", (link, sister) => `Certainly. Listen to ${link("LOGEX", "the conversation with LOGEX")} about AI in healthcare or to ${link("Detecting Financial Crime", "Daniël Meel of ABN AMRO")} about detecting fraud. In our podcast ${sister("AI on Air")}, AI transformation is the focus of every episode.`],
      ["Is the podcast advertising for T-Systems?", () => "T-Systems Netherlands makes and pays for the podcast, but the approach is journalistic. We do not promote any vendors, including ourselves. Guests are free to say which technology they work with."],
    ]],
    ["Being a guest", [
      ["How do I become a guest, or suggest someone?", () => `Send Sebastiaan van Essen a message at <a href="mailto:sebastiaan.van-essen@t-systems.com">sebastiaan.van-essen@t-systems.com</a>. Briefly describe the change you are working on and what peers can learn from it.`],
      ["Does our transformation have to be a success already?", () => "No. Listeners learn precisely from what is still difficult. If the timing is wrong, for example because of a reorganisation or an IPO, we will choose a later moment together."],
      ["How much time does it take?", () => "Allow for an online preliminary call of 30 to 45 minutes and a recording of about an hour. You also read through the questions and listen to the draft version."],
      ["Will I get the questions in advance?", () => "Yes. After the preliminary call you receive a draft list in which you can delete, change or add questions. During the conversation we do ask spontaneous follow-up questions."],
      ["Can our communications department take a look?", () => "Yes, gladly. Your colleagues can review the questions and the draft version."],
      ["Can I still have something changed after the recording?", () => "Yes. You are the first to hear the edited version, and we make the changes you ask for. After that we agree on the title, the introduction and the publication date together."],
      ["Where does the recording take place?", () => "At your office or at T-Systems Netherlands in Utrecht. A small, quiet room with little glass works best."],
      ["Can I bring a colleague, or do it in English?", () => "Both are possible. Let us know in the preliminary call and we will adapt the questions accordingly."],
      ["What is in it for me?", () => "You share your story with peers, and we promote the episode on LinkedIn. As a thank you, we invite guests to our annual dinner for podcast guests, where they meet fellow IT and innovation leaders."],
    ]],
  ],
  othersTitle: "Other podcasts by T-Systems Netherlands",
  others: [
    { ...about.others[0], text: "Data and AI leaders explain how they take AI from pilot to everyday practice. About what works, what disappoints and what it asks of people, data and the organisation." },
    { ...about.others[1], text: "Leaders in security and risk management explain how they stay on course in a time of geopolitical tension and AI. About cyber risk, resilience and digital sovereignty, and the choices that come with them." },
  ],
  overviewUrl: about.overviewUrl,
};
