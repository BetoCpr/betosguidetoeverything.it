// Nevicata stagionale: dal 1° dicembre al 6 gennaio, poi si spegne da sola.
// Un solo <canvas> sopra la pagina, che non intercetta clic né tocchi.
// Niente neve per chi ha chiesto al sistema di ridurre le animazioni.
(function () {
  var oggi = new Date();
  var mese = oggi.getMonth(); // 0 = gennaio, 11 = dicembre
  var inStagione = mese === 11 || (mese === 0 && oggi.getDate() <= 6);
  if (!inStagione) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Pulsante ❄ per spegnere/riaccendere: la scelta resta salvata nel browser.
  var spenta = false;
  try { spenta = localStorage.getItem("neve") === "spenta"; } catch (e) {}
  var pulsante = document.createElement("button");
  pulsante.type = "button";
  pulsante.className = "neve-pulsante";
  pulsante.textContent = "\u2744\uFE0E";
  document.body.appendChild(pulsante);
  function aggiornaPulsante() {
    var testo = spenta ? "Accendi la neve" : "Spegni la neve";
    pulsante.setAttribute("aria-label", testo);
    pulsante.title = testo;
    pulsante.setAttribute("aria-pressed", spenta ? "false" : "true");
    pulsante.classList.toggle("spenta", spenta);
  }
  aggiornaPulsante();

  var tela = document.createElement("canvas");
  tela.className = "neve";
  tela.setAttribute("aria-hidden", "true");
  document.body.appendChild(tela);
  var ctx = tela.getContext("2d");

  var larghezza, altezza, scala, fiocchi = [];

  function nuovoFiocco(ovunque) {
    var r = 1 + Math.random() * 2.6;
    return {
      x: Math.random() * larghezza,
      y: ovunque ? Math.random() * altezza : -r * 2,
      r: r,
      v: 0.35 + r * 0.32,              // i fiocchi grandi cadono più in fretta
      oscilla: Math.random() * Math.PI * 2,
      ampiezza: 0.3 + Math.random() * 0.7,
      alfa: 0.45 + Math.random() * 0.45
    };
  }

  function dimensiona() {
    scala = Math.min(window.devicePixelRatio || 1, 2);
    larghezza = window.innerWidth;
    altezza = window.innerHeight;
    tela.width = larghezza * scala;
    tela.height = altezza * scala;
    ctx.setTransform(scala, 0, 0, scala, 0, 0);
    // densità leggera: circa un fiocco ogni 14.000 px², massimo 90
    var quanti = Math.min(90, Math.round((larghezza * altezza) / 14000));
    while (fiocchi.length < quanti) fiocchi.push(nuovoFiocco(true));
    fiocchi.length = quanti;
  }

  var ultimo = 0, attivo = !spenta;
  function disegna(t) {
    if (!attivo) return;
    var dt = ultimo ? Math.min((t - ultimo) / 16.7, 3) : 1;
    ultimo = t;
    ctx.clearRect(0, 0, larghezza, altezza);
    for (var i = 0; i < fiocchi.length; i++) {
      var f = fiocchi[i];
      f.oscilla += 0.01 * dt;
      f.y += f.v * dt;
      f.x += Math.sin(f.oscilla) * f.ampiezza * dt * 0.5;
      if (f.y > altezza + 5 || f.x < -10 || f.x > larghezza + 10) {
        fiocchi[i] = nuovoFiocco(false);
        continue;
      }
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255," + f.alfa + ")";
      ctx.shadowColor = "rgba(91,60,196,0.35)"; // ombra viola: si vedono anche sul bianco
      ctx.shadowBlur = 3;
      ctx.fill();
    }
    requestAnimationFrame(disegna);
  }

  function avvia() {
    var prima = attivo;
    attivo = !spenta && !document.hidden;
    tela.style.display = spenta ? "none" : "";
    if (attivo && !prima) { ultimo = 0; requestAnimationFrame(disegna); }
  }

  pulsante.addEventListener("click", function () {
    spenta = !spenta;
    try { localStorage.setItem("neve", spenta ? "spenta" : "accesa"); } catch (e) {}
    aggiornaPulsante();
    avvia();
  });
  // scheda nascosta = niente lavoro
  document.addEventListener("visibilitychange", avvia);
  window.addEventListener("resize", dimensiona);
  dimensiona();
  tela.style.display = spenta ? "none" : "";
  if (attivo) requestAnimationFrame(disegna);
})();
