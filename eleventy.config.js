import markdownIt from "markdown-it";
import sharp from "sharp";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";

export default function (eleventyConfig) {
  // File copiati così come sono, senza elaborazione
  eleventyConfig.addPassthroughCopy("src/assets");
  eleventyConfig.addPassthroughCopy("src/fumble");
  eleventyConfig.addPassthroughCopy("src/_headers");
  eleventyConfig.addPassthroughCopy("src/manifest.webmanifest");
  eleventyConfig.addPassthroughCopy("src/favicon.ico");
  // Fu.MBLE è già un sito completo: non va elaborato come template
  eleventyConfig.ignores.add("src/fumble/**");
  // Holee Sheet: pagina unica già pronta, copiata così com'è
  eleventyConfig.addPassthroughCopy("src/holeesheet");
  eleventyConfig.ignores.add("src/holeesheet/**");
  // Soul Draft: pagina unica già pronta, copiata così com'è (in prova)
  eleventyConfig.addPassthroughCopy("src/souldraft");
  eleventyConfig.ignores.add("src/souldraft/**");
  // Pannello per scrivere gli articoli (Sveltia CMS)
  eleventyConfig.addPassthroughCopy("src/admin");
  eleventyConfig.ignores.add("src/admin/**");

  // Articoli e pagine segnati come bozza: non vengono proprio pubblicati
  eleventyConfig.addPreprocessor("bozze", "md", (data) => {
    if (data.bozza) return false;
  });

  const md = markdownIt({ html: true, linkify: true, typographer: true });
  eleventyConfig.addFilter("md", (s) => (s ? md.render(String(s)) : ""));

  // Articoli pubblicati, dal più recente
  eleventyConfig.addCollection("articoli", (api) =>
    api.getFilteredByGlob("src/articoli/*.md")
      .filter((a) => !a.data.bozza)
      .sort((a, b) => b.date - a.date)
  );

  // Pagine del Compendio 5.5e pubblicate, nell'ordine scelto
  eleventyConfig.addCollection("compendio", (api) =>
    api.getFilteredByGlob("src/compendio/*.md")
      .filter((p) => !p.data.bozza)
      .sort((a, b) => (a.data.ordine || 99) - (b.data.ordine || 99))
  );
  // Voci del compendio raggruppate (es. sottoclassi per classe), nell'ordine in cui compaiono
  eleventyConfig.addFilter("gruppi", (voci) => {
    const out = [];
    for (const v of voci || []) {
      const nome = (v.gruppo || "").trim();
      let g = out.find((x) => x.nome === nome);
      if (!g) out.push((g = { nome, voci: [] }));
      g.voci.push(v);
    }
    return out;
  });
  // Pagina "uscite" (es. Manuali): voci in ordine di data, una tabella per anno
  const dataVoce = (v) => (v.data ? new Date(v.data) : null);
  eleventyConfig.addFilter("perAnno", (voci) => {
    const ordinate = [...(voci || [])].sort((a, b) => (dataVoce(a) || 0) - (dataVoce(b) || 0));
    const out = [];
    for (const v of ordinate) {
      const d = dataVoce(v);
      const nome = d && !isNaN(d) ? String(d.getUTCFullYear()) : "Senza data";
      let g = out.find((x) => x.nome === nome);
      if (!g) out.push((g = { nome, voci: [] }));
      g.voci.push(v);
    }
    return out;
  });
  const fmtBreve = new Intl.DateTimeFormat("it-IT", { day: "2-digit", month: "2-digit", year: "2-digit", timeZone: "UTC" });
  eleventyConfig.addFilter("dataBreve", (d) => (d ? fmtBreve.format(new Date(d)) : ""));
  eleventyConfig.addFilter("conAffiliazione", (voci) => (voci || []).some((v) => /[?&]tag=/.test(v.amazon || "")));
  eleventyConfig.addFilter("conCopertine", (voci) => (voci || []).some((v) => v.copertina));
  eleventyConfig.addFilter("conNote", (voci) => (voci || []).some((v) => v.note));
  // Terza colonna con testi lunghi (es. descrizioni): tabella impaginata diversamente
  eleventyConfig.addFilter("noteLunghe", (voci) => (voci || []).some((v) => (v.note || "").length > 80));

  // Slider della home: l'ultimo articolo + fino a 3 articoli "in evidenza"
  eleventyConfig.addFilter("perSlider", (arr) => {
    if (!arr.length) return [];
    const [primo, ...resto] = arr;
    return [primo, ...resto.filter((a) => a.data.evidenza).slice(0, 3)];
  });
  eleventyConfig.addFilter("perCategoria", (arr, nome) =>
    arr.filter((a) => Array.isArray(a.data.categorie) && a.data.categorie.includes(nome))
  );

  // Indirizzo di una categoria: "Risorse & Homebrew" -> "risorse-homebrew"
  eleventyConfig.addFilter("slugCat", (n) =>
    String(n).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()
      .replace(/&/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
  );

  const fmt = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Rome" });
  eleventyConfig.addFilter("dataIt", (d) => fmt.format(d));
  eleventyConfig.addFilter("dataIso", (d) => d.toISOString().slice(0, 10));
  eleventyConfig.addFilter("dataAnno", () => new Date().getFullYear());
  eleventyConfig.addFilter("primi", (arr, n) => arr.slice(0, n));
  eleventyConfig.addFilter("dopo", (arr, n) => arr.slice(n));
  eleventyConfig.addFilter("nomeFile", (p) => String(p).split("/").pop());

  // Anteprima per Facebook, WhatsApp & co.: l'immagine dell'articolo ritagliata a 1200×630
  // e compressa (WhatsApp scarta le immagini pesanti). Senza immagine: quella predefinita.
  const SOCIAL_W = 1200, SOCIAL_H = 630, SOCIAL_MAX = 300 * 1024;
  const PREDEFINITA = "/assets/img/social-predefinita.jpg";
  const socialFatte = new Map();
  async function immagineSocial(src) {
    if (!src || /^https?:/.test(src)) return src || null;
    const file = path.join("src", decodeURI(src));
    if (!existsSync(file)) return null;
    if (socialFatte.has(file)) return socialFatte.get(file);
    const dati = readFileSync(file);
    const hash = createHash("sha1").update(dati).digest("hex").slice(0, 8);
    const nome = path.basename(file).replace(/\.[^.]+$/, "").replace(/[^a-zA-Z0-9-]+/g, "-");
    const url = `/assets/social/${nome}-${hash}.jpg`;
    const dest = path.join("_site", url);
    if (!existsSync(dest)) {
      mkdirSync(path.dirname(dest), { recursive: true });
      const base = sharp(dati).resize(SOCIAL_W, SOCIAL_H, { fit: "cover", position: "centre" }).flatten({ background: "#ffffff" });
      let out;
      for (const q of [82, 72, 62, 52]) {
        out = await base.clone().jpeg({ quality: q, mozjpeg: true }).toBuffer();
        if (out.length <= SOCIAL_MAX) break;
      }
      await sharp(out).toFile(dest);
    }
    socialFatte.set(file, url);
    return url;
  }
  eleventyConfig.addShortcode("metaImmagine", async function (immagine, alt, titolo, urlSito) {
    const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
    let url = await immagineSocial(immagine);
    let dimensioni = true;
    if (!url) { url = PREDEFINITA; alt = "Logo di Beto’s Guide to Everything e lo stregone della testata"; }
    else if (/^https?:/.test(url)) dimensioni = false;
    const assoluto = /^https?:/.test(url) ? url : urlSito + url;
    const righe = [
      `<meta property="og:image" content="${esc(assoluto)}">`,
      ...(dimensioni ? [
        `<meta property="og:image:type" content="image/jpeg">`,
        `<meta property="og:image:width" content="${SOCIAL_W}">`,
        `<meta property="og:image:height" content="${SOCIAL_H}">`,
      ] : []),
      `<meta property="og:image:alt" content="${esc(alt || titolo)}">`,
      `<meta name="twitter:card" content="summary_large_image">`,
      `<meta name="twitter:image" content="${esc(assoluto)}">`,
    ];
    return righe.join("\n");
  });

  // Anteprime dei video YouTube: scaricate durante la build e servite dal nostro sito,
  // così la pagina continua a non contattare YouTube finché non si preme play (vedi privacy).
  // Se il download non riesce resta il riquadro viola di sempre: la build non si blocca.
  const YT_IMG = process.env.YT_IMG_BASE || "https://i.ytimg.com/vi";
  const anteprimeYt = new Map();
  async function anteprimaYt(id) {
    for (const nome of ["maxresdefault", "hqdefault"]) {
      try {
        const r = await fetch(`${YT_IMG}/${id}/${nome}.jpg`, { signal: AbortSignal.timeout(8000) });
        if (!r.ok) continue;
        const url = `/assets/video/${id}.jpg`;
        const dest = path.join("_site", url);
        mkdirSync(path.dirname(dest), { recursive: true });
        await sharp(Buffer.from(await r.arrayBuffer()))
          .resize(1280, 720, { fit: "cover", withoutEnlargement: true })
          .jpeg({ quality: 78, mozjpeg: true }).toFile(dest);
        return url;
      } catch { /* si prova la misura successiva */ }
    }
    console.warn(`[video] anteprima non disponibile per ${id}`);
    return null;
  }
  eleventyConfig.addTransform("anteprimeVideo", async function (html) {
    if (!String(this.page.outputPath || "").endsWith(".html")) return html;
    const re = /<div class="video-yt" data-yt="([\w-]{6,20})">/g;
    for (const id of new Set([...html.matchAll(re)].map((m) => m[1]))) {
      if (!anteprimeYt.has(id)) anteprimeYt.set(id, anteprimaYt(id));
      const url = await anteprimeYt.get(id);
      if (url) html = html.replaceAll(`<div class="video-yt" data-yt="${id}">`,
        `<div class="video-yt con-anteprima" data-yt="${id}" style="background-image:url(${url})">`);
    }
    return html;
  });

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
