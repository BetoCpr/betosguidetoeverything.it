// Slider della home: frecce e scorrimento con il dito
(function () {
  var s = document.querySelector(".slider");
  if (!s) return;
  var b = s.querySelector(".slider-binario");
  function vai(dir) {
    var w = b.clientWidth, max = b.scrollWidth - w;
    var x = b.scrollLeft + dir * w;
    if (x > max + 5) x = 0;
    if (x < -5) x = max;
    b.scrollTo({ left: x, behavior: "smooth" });
  }
  var p = s.querySelector(".prec"), n = s.querySelector(".succ");
  if (p) p.addEventListener("click", function () { vai(-1); });
  if (n) n.addEventListener("click", function () { vai(1); });
  b.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") { e.preventDefault(); vai(-1); }
    if (e.key === "ArrowRight") { e.preventDefault(); vai(1); }
  });
})();

// Video YouTube leggero: niente richieste a YouTube finché non si preme play
(function () {
  var vv = document.querySelectorAll(".video-yt[data-yt]");
  Array.prototype.forEach.call(vv, function (v) {
    var id = v.getAttribute("data-yt");
    if (!/^[\w-]{6,20}$/.test(id)) return;
    var link = v.querySelector("a");
    var url = link ? link.href : "https://www.youtube.com/watch?v=" + id;
    v.innerHTML = '<button type="button" class="video-yt-play" aria-label="Guarda il video"><span aria-hidden="true">▶</span></button>' +
      '<p class="video-yt-nota">Il video si carica da YouTube solo quando premi play. <a href="' + url + '" target="_blank" rel="noopener">Oppure guardalo su YouTube</a>.</p>';
    v.querySelector("button").addEventListener("click", function () {
      v.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1" title="Video YouTube" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
    });
  });
})();

// Telefono: barra compatta (menu a comparsa; il logo piccolo appare quando la testata esce dallo schermo)
(function () {
  var barra = document.getElementById("barra");
  if (!barra) return;
  var bott = barra.querySelector(".barra-pulsante"), voci = document.getElementById("barra-voci");
  function chiudi() { bott.setAttribute("aria-expanded", "false"); voci.hidden = true; }
  bott.addEventListener("click", function () {
    var aperto = bott.getAttribute("aria-expanded") === "true";
    bott.setAttribute("aria-expanded", aperto ? "false" : "true");
    voci.hidden = aperto;
  });
  document.addEventListener("click", function (e) { if (!barra.contains(e.target)) chiudi(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") chiudi(); });
  var testata = document.querySelector(".testata");
  if (testata && "IntersectionObserver" in window) {
    new IntersectionObserver(function (ee) {
      barra.classList.toggle("staccata", !ee[0].isIntersecting);
    }).observe(testata);
  }
})();

// Bio: "Continua a leggere" su telefono
(function () {
  var b = document.querySelector(".bio-altro");
  if (!b) return;
  b.addEventListener("click", function () {
    b.closest(".bio").classList.add("aperta");
    b.setAttribute("aria-expanded", "true");
  });
})();

// Uscite su telefono: "Altre N uscite" mostra e nasconde le righe dalla terza in poi
(function () {
  var b = document.querySelector(".uscite-altre");
  if (!b) return;
  b.addEventListener("click", function () {
    var aperto = b.getAttribute("aria-expanded") === "true";
    b.setAttribute("aria-expanded", aperto ? "false" : "true");
    b.closest(".uscite").classList.toggle("aperte", !aperto);
  });
})();
