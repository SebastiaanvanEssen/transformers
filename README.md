# Transformers

Website van de podcast Transformers van T-Systems. Alle afleveringen komen uit de RSS-feed; elk uur wordt de site opnieuw gebouwd, dus nieuwe afleveringen verschijnen vanzelf.

## Publiceren

1. Ga naar **Settings > Pages** en kies bij **Source** voor **GitHub Actions**.
2. Ga naar **Actions > Site bouwen en publiceren** en klik op **Run workflow**.
3. Eigen domein: vul het in bij **Settings > Pages > Custom domain** en stel bij de domeinprovider de DNS-records in die GitHub noemt.

## Aanpassen

| Wat | Waar |
| --- | --- |
| Titels en teksten van afleveringen | In de podcasthost; de site neemt ze over |
| Introtekst, platformlinks, footer | `site.config.mjs` |
| Pagina Over en veelgestelde vragen | `src/about.mjs` |
| Links per aflevering naar Spotify en YouTube | Automatisch; `platform-links.json` is de vaste lijst en aanvulling |
| Verwijzingen naar de andere podcastsites | `related.json` (verwante afleveringen) en `sisters` in `site.config.mjs`; verschijnen zodra een site bereikbaar is |
| Engelse titels en teksten van afleveringen | `translations/en.json`; zonder vertaling toont de Engelse site de Nederlandse tekst |
| Engelse pagina Over | `src/about.en.mjs` |
| Engelse knoppen en labels | `src/i18n.mjs` |
| Vormgeving | `src/style.css` |
| Logo | Wordt opgehaald van t-systems.com; een eigen `src/logo.svg` gaat voor |

TeleNeo is een gelicentieerd lettertype en hoort niet in deze openbare repository. De site gebruikt het als het op het apparaat van de bezoeker staat, en anders Inter.

## Lokaal

```
npm install
npm test
npm run build
```

De site staat daarna in `dist/`.
