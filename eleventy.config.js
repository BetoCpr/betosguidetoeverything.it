import markdownIt from "markdown-it";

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
  eleventyConfig.addPassthroughCopy("src/holee-sheet");
  eleventyConfig.ignores.add("src/holee-sheet/**");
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

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
