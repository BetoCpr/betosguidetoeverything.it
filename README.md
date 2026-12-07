# Beto’s Guide to Everything

> Per Claude: leggi prima `CLAUDE.md`. Sorgenti di Fu.MBLE: `fumble-sorgenti/`.

Sito di **betosguidetoeverything.it**: blog in italiano, annunci propri e web app (Fu.MBLE).
È un sito statico generato con [Eleventy](https://www.11ty.dev/) e pubblicato su Cloudflare Pages.

## Struttura

```
src/
  index.njk            Home (slider, articoli, app)
  articoli/            Un file .md per articolo (+ elenco paginato)
  categoria.njk        Una pagina per ogni categoria (/categorie/…/)
  contatti/            Contatti con modulo (Web3Forms) e pagina di ringraziamento
  cerca.njk, privacy.njk, web-app.njk
  fumble/              Fu.MBLE pubblicato (non modificare a mano: vedi fumble-sorgenti/)
  admin/               Pannello (Sveltia CMS)
  _data/               Dati modificabili dal pannello: sito, categorie, uscite,
                       profilo, contatti, partner, annunci, web app
  _includes/           Modelli: testata, colonne laterali, schede, slider, footer
  assets/              Stile, font, immagini, file da scaricare
```

## Scrivere articoli e modificare il sito: il pannello

Vai su **https://betosguidetoeverything.it/admin** e accedi con **Sign In Using Access Token**
(token GitHub "fine-grained" con permesso *Contents: Read and write* solo su questo repository).

Dal pannello si gestiscono:
- **Articoli**: titolo, riassunto, data, categorie, immagine, "in evidenza nello slider", bozza, testo, file da scaricare;
- **Impostazioni**: categorie, uscite in programma (copertine e link), chi sono e social, contatti
  (compresa la chiave del modulo Web3Forms), partner, annunci.

Ogni salvataggio ripubblica il sito in circa un minuto.

### Come funziona la home
- Lo **slider** mostra l'ultimo articolo pubblicato più fino a 3 articoli segnati "in evidenza".
- Sotto, gli articoli successivi (il primo grande, gli altri a due colonne).
- La **ricerca** (Pagefind) indicizza solo gli articoli, a ogni pubblicazione.

## Pubblicazione su Cloudflare

Il file `wrangler.jsonc` dice a Cloudflare di pubblicare la cartella `_site`.
Configurazione (una volta sola): **Workers & Pages → Create → Import a repository**,
scegli questo repository e imposta:

| Impostazione | Valore |
|---|---|
| Project name | `betosguidetoeverything-it` (uguale a `name` in `wrangler.jsonc`) |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |

La versione di Node è indicata in `.nvmrc`. A ogni modifica su `main` il sito si ripubblica da solo.

Poi, nelle impostazioni del progetto, **Domains & Routes → Add → Custom domain** con `betosguidetoeverything.it`.
Prima di spostare i DNS su Cloudflare, ricrea lì i record della posta di OVH (MX, SPF, eventuali TXT/CNAME):
altrimenti l’email smette di funzionare.

## Provare il sito sul computer

```
npm install
npm start
```

e apri http://localhost:8080.
