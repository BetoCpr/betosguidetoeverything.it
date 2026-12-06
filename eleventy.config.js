export default function (eleventyConfig) {
  // File copiati così come sono, senza elaborazione
  eleventyConfig.addPassthroughCopy("src/assets");
  eleventyConfig.addPassthroughCopy("src/fumble");
  eleventyConfig.addPassthroughCopy("src/_headers");
  eleventyConfig.addPassthroughCopy("src/manifest.webmanifest");
  eleventyConfig.addPassthroughCopy("src/favicon.ico");
  // Pannello per scrivere gli articoli (Sveltia CMS)
  eleventyConfig.addPassthroughCopy("src/admin");
  eleventyConfig.ignores.add("src/admin/**");
  // Fu.mble è già un sito completo: non va elaborato come template
  eleventyConfig.ignores.add("src/fumble/**");

  // Articoli: tutti i file .md in src/articoli, dal più recente
  eleventyConfig.addCollection("articoli", (api) =>
    api.getFilteredByGlob("src/articoli/*.md")
      .filter((a) => !a.data.bozza)
      .sort((a, b) => b.date - a.date)
  );

  // Data in italiano, es. "6 dicembre 2026"
  const fmt = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Rome" });
  eleventyConfig.addFilter("dataIt", (d) => fmt.format(d));
  eleventyConfig.addFilter("dataIso", (d) => d.toISOString().slice(0, 10));
  eleventyConfig.addFilter("dataAnno", () => new Date().getFullYear());
  eleventyConfig.addFilter("primi", (arr, n) => arr.slice(0, n));

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    markdownTemplateEngine: "njk",
    htmlTemplateEngine: "njk",
  };
}
