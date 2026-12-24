// 微分積分の動かせる図。secant＝2点を近づけて接線にする、riemann＝短冊を細くして面積に近づける
(function () {
  var X = 50, Y = 20, W = 410, H = 210;
  function line(x1, y1, x2, y2, c, w) { return '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="' + c + '" stroke-width="' + w + '" stroke-linecap="round"/>'; }
  function text(x, y, t) { return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" font-size="14" text-anchor="middle" fill="#566074">' + t + "</text>"; }
  function dot(x, y, c) { return '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="6" fill="' + c + '" stroke="#fff" stroke-width="2"/>'; }
  function plot(xm, ym, f, under, over, ticks) {
    var d = "", px = function (a) { return X + a / xm * W; }, py = function (b) { return Y + H - b / ym * H; };
    for (var i = 0; i <= 100; i++) { var a = i * xm / 100; if (f(a) <= ym) d += (d ? "L" : "M") + px(a).toFixed(1) + " " + py(f(a)).toFixed(1); }
    var s = under(px, py) + line(X, Y + H, X + W, Y + H, "#566074", 2) + line(X, Y, X, Y + H, "#566074", 2);
    for (var t = 1; t <= xm; t++) s += text(px(t), Y + H + 18, t);
    ticks.forEach(function (b) { s += text(X - 16, py(b) + 5, b); });
    return '<svg viewBox="0 0 480 256" aria-hidden="true">' + s + '<path d="' + d + '" fill="none" stroke="#1479a8" stroke-width="3.5"/>' + over(px, py) + "</svg>";
  }
  var draw = {
    secant: function (v) {
      var h = Math.max(0.01, 1.5 * Math.pow(1 - (v - 1) / 99, 1.6)), m = 2 + h, sq = function (x) { return x * x; };
      return [plot(3, 7, sq, function () { return ""; }, function (px, py) {
        var x0 = 1 - 1 / m, x1 = Math.min(3, 1 + 6 / m);
        return line(px(x0), py(0), px(x1), py(1 + m * (x1 - 1)), "#e07b2c", 3) + dot(px(1 + h), py(sq(1 + h)), "#e07b2c") + dot(px(1), py(1), "#c4432b");
      }, [1, 3, 5, 7]), "Distance " + h.toFixed(2) + ". Slope of the line: " + m.toFixed(2) + (v >= 100 ? ". It closes in on 2, the derivative at x = 1." : ""), h.toFixed(2)];
    },
    riemann: function (n) {
      var f = function (t) { return 6 * t - t * t; }, w = 6 / n, sum = 0;
      for (var i = 0; i < n; i++) sum += f((i + 0.5) * w) * w;
      return [plot(6, 10, f, function (px, py) {
        var s = "";
        for (var i = 0; i < n; i++) { var y = f((i + 0.5) * w); s += '<rect x="' + px(i * w).toFixed(1) + '" y="' + py(y).toFixed(1) + '" width="' + (px(w) - px(0)).toFixed(1) + '" height="' + (py(0) - py(y)).toFixed(1) + '" fill="#c4e5f4" stroke="#1479a8" stroke-width="' + (n > 30 ? 0.5 : 1.2) + '"/>'; }
        return s;
      }, function () { return ""; }, [3, 6, 9]), n + (n === 1 ? " strip: " : " strips: ") + sum.toFixed(2) + " m. The exact distance is 36 m.", n + (n === 1 ? " strip" : " strips")];
    }
  };
  document.querySelectorAll("[data-calc]").forEach(function (box) {
    var go = draw[box.dataset.calc], input = box.querySelector("input");
    function run() { var r = go(+input.value); box.querySelector(".plot").innerHTML = r[0]; box.querySelector(".read").textContent = r[1]; input.setAttribute("aria-valuetext", r[2]); }
    input.addEventListener("input", run); box.hidden = false; run();
  });
})();
