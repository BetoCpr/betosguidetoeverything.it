# Beto’s Guide to Everything

Sito di **betosguidetoeverything.it**: blog in italiano, annunci propri e web app (Fu.MBLE).
È un sito statico generato con [Eleventy](https://www.11ty.dev/) e pubblicato su Cloudflare Pages.

## Struttura

```
src/
  index.njk            Home
  articoli/            Un file .md per articolo
  web-app.njk          Pagina delle web app
  fumble/              Fu.MBLE, copiato così com’è (non modificare a mano)
  _data/
    sito.json          Nome, indirizzo e descrizione del sito
    webapp.json        Elenco delle web app
    annunci.json       Banner pubblicitari
  _includes/           Modelli delle pagine
  assets/              Stile, logo, immagini
```

## Scrivere un articolo (da GitHub, anche dal telefono)

1. Apri la cartella `src/articoli` su GitHub e scegli **Add file → Create new file**.
2. Chiama il file con il nome che vuoi nell’indirizzo, ad esempio `nuova-campagna.md`
   (minuscole, trattini, niente spazi né accenti). L’articolo sarà su `/articoli/nuova-campagna/`.
3. In cima al file metti:

   ```
   ---
   title: Il titolo dell’articolo
   description: Una frase di riassunto (compare nell’elenco e nelle anteprime dei link)
   date: 2026-12-06
   ---

   Qui il testo dell’articolo.
   ```

4. Facoltativi: `immagine: /assets/articoli/foto.jpg` (copertina e anteprima del link),
   `immagine_alt: descrizione della foto`, `bozza: true` (l’articolo non viene pubblicato).
5. Salva con **Commit changes**: dopo un paio di minuti l’articolo è online.

Le immagini vanno in `src/assets/articoli/` (meglio JPG o WebP sotto i 300 KB).

## Annunci

In `src/_data/annunci.json` ogni annuncio ha immagine, testo alternativo e link.
Con `"attivo": true` compare nella colonna laterale (su telefono, in fondo alla pagina).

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
