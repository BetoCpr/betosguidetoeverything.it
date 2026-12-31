# CLAUDE.md — Beto’s Guide to Everything

Istruzioni e memoria del progetto per Claude. Leggile tutte prima di toccare qualcosa.
Ultimo aggiornamento: 7 dicembre 2026.

## Chi e cosa

- Proprietario: **Beto Caprera** (account GitHub `BetoCpr`). Scrive e fa il master di D&D, gestisce la community Nido Retold (Roma).
- Sito: **https://betosguidetoeverything.it** — blog in italiano su D&D 5.5e (edizione 2024), annunci propri,
  web app bilingui (per ora **Fu.MBLE** in `/fumble/`), sezione **Compendio 5.5e**.
- Beto non è uno sviluppatore: le istruzioni per lui vanno date **passo per passo, una cosa alla volta**,
  in italiano, aspettando il suo “fatto” prima del passo successivo. Diretto, niente giri di parole,
  segnalare apertamente idee deboli e rischi.

## Come lavorare su questo repository

1. **Sempre `git pull` prima di modificare**: Beto salva articoli e impostazioni dal pannello, che fa commit su `main`.
2. Modifica, poi `npm install` (se serve) e **`npm run build`** per verificare che il sito si generi senza errori.
3. Per modifiche visive: prova con Playwright su telefono (390×844) e computer (1280–1440) e guarda gli screenshot.
4. Commit su **`main`** e push: Cloudflare ripubblica da solo in circa un minuto. (Beto ha approvato di pubblicare direttamente su `main`.)
5. Articoli o pagine scritti da Claude vanno pubblicati **in bozza** (`bozza: true`): Beto li rilegge e li pubblica dal pannello.

## Tecnologia

- **Eleventy 3** (`eleventy.config.js`), sorgenti in `src/`, output in `_site/`.
- **Pagefind** per la ricerca: `npm run build` = `eleventy && pagefind --site _site`. Indicizza solo le pagine con
  `data-pagefind-body` (articoli e pagine del Compendio).
- **Hosting: Cloudflare Workers con file statici** (non Pages). `wrangler.jsonc`: cartella `_site`,
  domini `betosguidetoeverything.it` e `www.` dichiarati come custom domain, `workers_dev` e `preview_urls` spenti.
  Build su Cloudflare: comando `npm run build`, deploy `npx wrangler deploy`, Node 22 da `.nvmrc`.
- **Pannello**: Sveltia CMS in `/admin` (`src/admin/config.yml`). Accesso con **token GitHub fine-grained**
  (“Sign In Using Access Token”, permesso Contents read/write solo su questo repo). Il pulsante “Sign In with GitHub” non funziona: non c’è un servizio OAuth.
- **Modulo contatti**: Web3Forms, la chiave (pubblica per natura) è in `src/_data/contatti.json` → `chiave_modulo`.
  I messaggi arrivano a beto.caprera@gmail.com. Gratis fino a 250 messaggi al mese.
- **Newsletter**: Sender (sender.net, piano gratuito: 2.500 iscritti, 15.000 email al mese), pagina `/newsletter/`, dati in
  `src/_data/newsletter.json` (se `modulo` è vuoto, pagina e riquadri spariscono dal sito). Doppia conferma attiva. Lo script di Sender
  si carica **solo** in `/newsletter/`: lo dichiara la privacy, non spostarlo in `base.njk`. L’invio a ogni articolo è manuale, da Sender.
- **Video YouTube**: la build scarica le anteprime in `/assets/video/` (transform in `eleventy.config.js`); la pagina non deve mai
  richiamare immagini da YouTube (privacy). Senza rete resta il riquadro viola.

## Dominio, DNS e posta — attenzione

- Dominio registrato su **OVH**. DNS gestiti da **Cloudflare** (nameserver `indie.ns.cloudflare.com`, `johnathan.ns.cloudflare.com`). DNSSEC disattivato.
- Posta **info@betosguidetoeverything.it** su OVH (Zimbra). Su Cloudflare **non vanno toccati** questi record:
  4 MX `mx0/mx1/mx2/mx3.mail.ovh.net` (priorità 1/5/50/100), TXT SPF `v=spf1 include:mx.ovh.com include:sendersrv.com ~all` (uno solo: OVH + Sender), CNAME `sender._domainkey` (DKIM di Sender, DNS only),
  SRV `_autodiscover._tcp`, i due CNAME DKIM `ovhmo-selector-1._domainkey` e `ovhmo-selector-2._domainkey`
  (devono restare **DNS only, nuvola grigia**), TXT `_dmarc` (`p=none`).
- La zona DNS su OVH non conta più: si modifica solo su Cloudflare.

## Struttura di `src/`

- `index.njk` home: slider (ultimo articolo + fino a 3 “in evidenza”), poi gli articoli dal secondo in poi
  (il primo grande, gli altri a due colonne), poi banner delle web app.
- `articoli/*.md` articoli; `articoli/index.njk` elenco paginato (10 per pagina, `/articoli/pagina/N/`).
- `categoria.njk` una pagina per categoria: `/categorie/<slug>/` (filtro `slugCat`: “Risorse & Homebrew” → `risorse-homebrew`).
  **Risorse** nel menu = categoria “Risorse & Homebrew”.
- `compendio/*.md` pagine del Compendio 5.5e (tabelle raggruppate per `gruppo`, colonne con titolo configurabile);
  `compendio/index.njk` indice.
- `contatti/` modulo + pagina “grazie”; `cerca.njk` ricerca; `privacy.njk` informativa (art. 13 GDPR, aggiornata il 31/12/2026: newsletter con Sender, statistiche Cloudflare Web Analytics, dati salvati da Fu.MBLE e Holee Sheet);
  `web-app.njk`; `404.njk`.
- `sitemap.njk` → `/sitemap.xml` (indirizzo da dare a Google Search Console) e `robots.njk` → `/robots.txt`.
  Le pagine escluse dalle raccolte (indici di articoli e compendio, privacy, categorie) sono aggiunte a mano nella sitemap:
  se si crea una nuova pagina con `eleventyExcludeFromCollections`, valutare se aggiungerla lì.
- `_data/`: `sito.json` (nome, descrizione, PayPal, **menu**), `elenco_categorie.json` (si chiama così per non scontrarsi
  con il campo `categorie` degli articoli), `uscite.json`, `profilo.json` (bio e social), `contatti.json`, `partner.json`,
  `annunci.json`, `webapp.json`, `icone.json` (tracciati SVG dei social).
- `_includes/`: `base.njk` (testata, tre colonne, footer), `colonna-sinistra.njk` (supporto PayPal + uscite),
  `colonna-destra.njk` (cerca, bio, categorie con conteggio, annunci), `piede.njk`, `scheda.njk`, `griglia.njk`,
  `slider.njk`, `articolo.njk`, `compendio.njk`, `social.njk`, `annunci.njk`.
- `assets/`: `stile.css`, `sito.js` (slider), font, immagini (`img/`, `uscite/`, `partner/`, `icone/`), `articoli/` (immagini
  caricate dal pannello), `download/` (file allegati agli articoli).
- `fumble/`: Fu.MBLE pubblicato. **Non modificare `fumble/index.html` a mano**: i sorgenti sono in
  **`fumble-sorgenti/`** (leggi il suo README). Fu.MBLE è escluso dall’elaborazione di Eleventy e viene solo copiato.
- `holeesheet/`: **Holee Sheet** (builder di schede mostro A4, pagina unica `index.html` + `modern-screenshot.js` per l’export JPEG).
  Pubblica dall’11/12/2026: in `webapp.json` (banner `assets/img/holeesheet-banner.webp`, di Beto), nella sitemap, senza `noindex`. Provata su Chrome e iPhone.
  Copiata così com’è come Fu.MBLE (passthrough + ignore in `eleventy.config.js`).
- `souldraft/`: **Soul Draft** (carta che si gira e mostra una specie a caso, effetto olografico CSS 3D + giroscopio). **Pubblica** dal 13/12/2026 (ok di Daniel): in `webapp.json`, nella sitemap, senza `noindex`; citata nella privacy (salva solo la lingua). Bilingue IT/EN (pulsanti in alto, testi in `TESTI` dentro `index.html`). Specie in `souldraft/specie.js` (nome, nome_en, manuale, manuale_en, immagine; niente numero di pagina, scelta di Daniel), immagini in `souldraft/specie/`. Logo `souldraft/logo.svg` (bianco). Icona e manifest in `souldraft/` (icone di Daniel); banner `assets/img/souldraft-banner.webp`, icona `assets/souldraft-icon.png`. Disclaimer e bandierine come Fu.MBLE. Font della carta in `souldraft/fonts/` (Rubik Burned titolo, Playfair Display nome, Source Sans 3 resto). Passthrough + ignore come Holee Sheet.
- `assets/neve.js`: **nevicata stagionale** (1/12–6/1, da sola), pulsante ❄ in basso a sinistra per spegnerla (scelta salvata in localStorage, citata nella privacy). Niente neve con “riduci animazioni”. Voluta da Daniel il 18/12/2026.
- Le **bozze** (`bozza: true`) non vengono pubblicate affatto (preprocessore in `eleventy.config.js`).

## Grafica (dal PSD `TEMPLATE_SITO.psd` di Beto)

- Larghezza contenuto 1176 px (73.5rem). Testata con l’immagine dello stregone (sua) + logo + menu.
- Tre colonne: sinistra 248 px (supporto + uscite), centro (articoli), destra 248 px (cerca, “Piacere, sono Beto!”, categorie).
- Su telefono: una colonna, ordine **centro → destra → sinistra**.
- Font: **Oswald** (titoli, menu, etichette) e **Source Serif 4** (testo). Viola `#8e72c8` (fasce mese, segnaposto),
  viola scuro `#5b3cc4` (fascia footer con motivo dei dadi), accento `#613dc1`.
- Testi dell’interfaccia **in italiano** (“Leggi”, “Altri articoli”, “Cerca”, “Offrimi un caffè <3”).

## Decisioni prese (non rimetterle in discussione senza motivo)

- **Nota legale**: solo la fascia viola nel footer (blog amatoriale non ufficiale, non approvato né sponsorizzato da
  Wizards of the Coast; compatibile 5.5e; attribuzione SRD 5.2.1 con licenza CC BY 4.0).
  **Niente “©Wizards of the Coast”** né testo della Fan Content Policy: con la licenza SRD crea confusione.
- **Indirizzo e telefono** di Beto nel footer: scelta sua, consapevole.
- **Copertine ufficiali** nelle “Uscite”: scelta sua, consapevole; saranno link d’acquisto. Se diventano link affiliati,
  va aggiunta una dicitura che lo dichiari.
- **Link WhatsApp** di Nido Retold tra i partner: voluto.
- Menu: Home, Articoli, Risorse, Compendio 5.5e, Web App, Contatti. **Offerte**: per ora no (se arriveranno,
  sezione a parte, non dentro il Compendio).
- “Articoli”, non “Blog”, nell’indirizzo (`/articoli/`).
- Slider: “più letti” impossibile senza statistiche → si usa la spunta “In evidenza”.
- Le web app si aprono in una nuova scheda.
- Categorie iniziali: Settings, Avventure, Risorse & Homebrew, News & Update, D&D Beyond Drops, Unearthed Arcana.
- Terminologia italiana (scelte di Beto): **DM**, **TS**, **Indebolimento**, **CD del tiro salvezza sull’incantesimo**,
  minuscole come nell’SRD (azione bonus, reazione, attacchi di opportunità, punti ferita temporanei, colpo senz’armi).

## Contenuti

- Mai copiare articoli di altri: riscrivere con parole proprie e linkare la fonte.
- Non prendere immagini dal web per gli articoli: le fornisce Beto.
- Compendio: nomi, manuale e pagina sono dati di fatto; descrizioni e privilegi fuori dall’SRD non vanno riportati.
- Il tono del blog è quello di Beto: ironico, irriverente, “stile stupido” (parole sue).

## In sospeso

- Pagina **Specie** del Compendio: pubblicata. Il dato Adventurers League del Goblin di World of Warcraft è stato confermato corretto. Da verificare ancora dove si trova la regola di conversione delle vecchie razze; le voci non hanno ancora link.
- Pagina **Sottoclassi** del Compendio: pubblicata l’8/12/2026 (87 voci, colonne Sottoclasse / Manuale / Descrizione con i testi di Beto). Pagina **Manuali**: pubblicata l’8/12/2026 (formato `uscite`: una tabella per anno, copertina, tipologia, lingua, data, link Amazon). Tag di affiliazione Amazon **betosguidetoe-21**: la dicitura obbligatoria compare da sola quando un link contiene `tag=`; la privacy (punto 6) ne parla. Copertine: mai scaricarle da Amazon (lo vieta il contratto di affiliazione); le manda Beto, vanno in `assets/copertine/`.
- Pagina **Creare un mostro** del Compendio: pubblicata l’11/12/2026 (`formato: mostri`, include `compendio-mostri.njk`, dati in `_data/mostri_gs.json` e `mostri_regole.json`, non modificabili dal pannello). Numeri = mediane del Manuale dei Mostri 2024 calcolate da noi. **Non usare materiale di Sly Flourish** (Beto non vuole citarlo; la sua licenza CC BY lo richiederebbe). Etichetta “Regola Homebrew”, “Tarrasque”. Titolo “Come creare un mostro per D&D 5.5e (2024)”. Versione inglese (solo questa pagina) in `src/en/compendium/how-to-create-a-monster.njk` + `compendio-mostri-en.njk` + `mostri_regole_en.json`: le coppie di traduzioni stanno in `_data/traduzioni.json` (hreflang in `base.njk`, link “Read in English” da `cambio-lingua.njk`); se cambi la pagina italiana, aggiorna anche l’inglese.
- Il controllo “Workers Builds” di Cloudflare fallisce sui rami delle PR (anche #1–#3) ma passa su `main`: non blocca la pubblicazione.
- “Bentornati” (`benvenuto.md`) è un articolo vero, pubblicato. (La bozza di prova `prova.md` non c’è più.)
- Eventuale menu a tendina se si aggiungono altre voci (su telefono il menu va già su due righe).
