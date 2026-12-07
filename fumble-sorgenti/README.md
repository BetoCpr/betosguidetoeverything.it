# Fu.MBLE — sorgenti

Qui c’è tutto quello che serve per rigenerare **Fu.MBLE** (`src/fumble/index.html`).
Il file pubblicato è un’unica pagina HTML con dentro tutto (carte, font, immagini):
**non modificarlo a mano**, modifica i sorgenti qui e rigenera.

## Rigenerare

```
python3 fumble-sorgenti/build.py
```

Scrive `src/fumble/index.html`. Serve solo Python 3, nessuna libreria.
Lo script controlla che ci siano esattamente 50 carte per categoria in entrambe le lingue.

**Dopo ogni modifica** aumenta di 1 il numero di versione in `src/fumble/sw.js`
(`var CACHE="fumble-vN"`): così chi ha Fu.MBLE installato come app riceve l’aggiornamento.

Verifica facoltativa (richiede Playwright): `python3 fumble-sorgenti/verifica.py`
controlla che tutte le 400 carte entrino nella carta e che i mazzi non ripetano.

## File

| File | Cosa contiene |
|---|---|
| `it_raw.json` | Le carte in italiano: `{melee, ranged, magic, natural}`, 50 per categoria, ognuna `[titolo, effetto]` |
| `en_data.py` | Le carte in inglese (`EN`), stesso ordine dell’italiano. Usa costanti per le frasi ripetute (es. `PRONE`, `DEX`) |
| `template.html` | La pagina: HTML, CSS e JavaScript, con segnaposto `__NOME__` riempiti da `build.py` |
| `build.py` | Unisce tutto in `src/fumble/index.html` |
| `pattern.txt` | Motivo di sfondo della carta (SVG in data URI) |
| `assets/` | Loghi (`logo.svg` con tagline italiana, `logo_crop.svg` senza tagline per l’inglese), logo Beto, icona PayPal, dorso della carta (`retro.webp`), favicon |
| `fonts/` | Oswald, Lora, Atkinson Hyperlegible (woff2) |
| `originali/` | File originali di Beto: loghi SVG, dorso della carta SVG, icona, anteprima link, prima versione dell’app |
| `verifica.py` | Test automatico facoltativo |

Le icone dell’app, il manifest, `sw.js` e `og.jpg` non sono generati: stanno direttamente in `src/fumble/`.

## Regole da rispettare

- **Stesso ordine in italiano e in inglese**: la carta n° X è la stessa nelle due lingue.
- **L’ordine conta per la modalità DM**: la carta n° N corrisponde ai tiri di d100 `2N−1` e `2N`
  (carta 1 = 1–2, carta 50 = 99–100). Spostare o togliere una carta cambia la tabella.
- **Terminologia 2024**: inglese dall’SRD 5.2.1; italiano dall’SRD 5.2.1 italiano, con queste scelte di Beto:
  si usano **DM** e **TS** (abbreviazioni volute), **Indebolimento** (non Esaurimento),
  **CD del tiro salvezza sull’incantesimo**, minuscole come nell’SRD (azione bonus, reazione,
  attacchi di opportunità, punti ferita temporanei, colpo senz’armi, velocità).
- Nessun riferimento a siti esterni di regole nel testo.
- In italiano le virgolette dritte vengono convertite da sole in tipografiche (“ ” ’);
  in inglese vanno scritte già tipografiche.

## Come funziona la pagina (in breve)

- 4 bottoni (Mischia/Distanza/Magia/Naturale, Melee/Ranged/Magic/Natural): ognuno pesca da un mazzo
  da 50 mescolato; il contatore mostra le carte rimaste; a mazzo finito si rimescola
  (la prima del nuovo mazzo non è mai l’ultima uscita).
- Carta a dimensione fissa (proporzioni del dorso 1632×2464), testo ridimensionato da solo.
  Le misure usano `svh`, non `dvh`: con `dvh` la carta cambiava misura scorrendo sul telefono.
- Animazione di rotazione alla pesca (disattivata con “riduci movimento”).
- **Modalità DM segreta**: 6 tocchi rapidi sul logo di Beto. Si inserisce il tiro di d100
  (0/00/100 = 100, 01 = 1) e si sceglie la categoria. Si spegne con “DM MODE ✕” o ricaricando.
- Lingua IT/EN con le bandierine, salvata nel browser. Link PayPal in inglese con `locale.x=en_US`.
- Link “Torna su betosguidetoeverything.it” e nota legale (non ufficiale + attribuzione SRD 5.2.1).
