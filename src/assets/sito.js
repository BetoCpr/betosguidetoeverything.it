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
