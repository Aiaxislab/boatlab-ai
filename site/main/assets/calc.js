// 動かせる図。微分積分：secant＝2点を近づけて接線にする、riemann＝短冊を細くして面積に近づける
// お金の数学：compound＝単利と複利、loan＝返済の内訳、card＝毎月の返済額と期間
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
  function money(v) { return "$" + Math.round(v).toString().replace(/\B(?=(\d{3})+$)/g, ","); }
  function rect(x, y, w, h, c) { return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + Math.max(0, h).toFixed(1) + '" fill="' + c + '" stroke="#1c2433" stroke-width="2"/>'; }
  function box(s) { return '<svg viewBox="0 0 480 256" aria-hidden="true">' + s + "</svg>"; }
  // 線の図。series = [[色, 関数]]、横は 0〜xm、縦は 0〜ym
  function chart(xm, ym, xt, yt, series, over) {
    var px = function (a) { return X + 10 + a / xm * (W - 10); }, py = function (b) { return Y + H - b / ym * H; }, s = "";
    yt.forEach(function (b) { s += line(px(0), py(b), px(xm), py(b), "#e8e3d6", 1) + '<text x="' + (X + 4) + '" y="' + (py(b) + 5) + '" font-size="14" text-anchor="end" fill="#566074">' + money(b) + "</text>"; });
    xt.forEach(function (a) { s += text(px(a), Y + H + 18, a); });
    s += line(px(0), py(0), px(xm), py(0), "#566074", 2);
    series.forEach(function (q) { var d = ""; for (var i = 0; i <= 80; i++) d += (d ? "L" : "M") + px(i * xm / 80).toFixed(1) + " " + py(q[1](i * xm / 80)).toFixed(1); s += '<path d="' + d + '" fill="none" stroke="' + q[0] + '" stroke-width="3.5"/>'; });
    return box(s + over(px, py));
  }
  var draw = {
    compound: function (n) {
      var c = function (t) { return 1000 * Math.pow(1.05, t); }, s = function (t) { return 1000 + 50 * t; };
      return [chart(40, 7500, [10, 20, 30, 40], [2000, 4000, 6000], [["#e07b2c", s], ["#1479a8", c]], function (px, py) {
        return line(px(n), py(0), px(n), py(c(n)), "#c9c2b2", 2) + dot(px(n), py(s(n)), "#e07b2c") + dot(px(n), py(c(n)), "#1479a8");
      }), "After " + n + (n === 1 ? " year: " : " years: ") + money(s(n)) + " with simple interest, " + money(c(n)) + " with compound interest.", n + (n === 1 ? " year" : " years")];
    },
    loan: function (y) {
      var i = 0.005, pay = 200000 * i / (1 - Math.pow(1 + i, -360)), m = (y - 1) * 12, k = Math.pow(1 + i, m), owe = 200000 * k - pay * (k - 1) / i, int = owe * i, w = 420, a = w * int / pay;
      return [box('<text x="30" y="34" font-size="15" fill="#1c2433">First payment of year ' + y + ", split two ways</text>" + rect(30, 48, a, 54, "#fbe3dc") + rect(30 + a, 48, w - a, 54, "#9fd0a8") + '<text x="30" y="124" font-size="14" fill="#b03420">interest ' + money(int) + '</text><text x="450" y="124" font-size="14" text-anchor="end" fill="#2c6b40">pays off the loan ' + money(pay - int) + '</text><text x="30" y="174" font-size="15" fill="#1c2433">Still owed before this payment</text>' + rect(30, 188, w, 36, "#fff") + rect(30, 188, w * owe / 200000, 36, "#c4e5f4") + '<text x="30" y="246" font-size="14" fill="#1c2433">' + money(owe) + " of $200,000</text>"), "Year " + y + ": " + money(int) + " of the payment is interest, and " + money(pay - int) + " lowers the debt.", "Year " + y];
    },
    card: function (pay) {
      var left = [3000], b = 3000, paid = 0;
      while (b > 0.005) { b *= 1 + 0.2 / 12; var q = Math.min(pay, b); b -= q; paid += q; left.push(b); }
      var n = left.length - 1, y = Math.floor(n / 12), r = n % 12;
      var time = [y ? y + (y === 1 ? " year" : " years") : "", r ? r + (r === 1 ? " month" : " months") : ""].filter(Boolean).join(" and ");
      return [chart(150, 3300, [0, 50, 100, 150], [1000, 2000, 3000], [], function (px, py) {
        return '<path d="' + left.map(function (v, i) { return (i ? "L" : "M") + px(i).toFixed(1) + " " + py(v).toFixed(1); }).join("") + '" fill="none" stroke="#1479a8" stroke-width="3.5"/>' + dot(px(n), py(0), "#c4432b") + '<text x="455" y="36" font-size="14" text-anchor="end" fill="#566074">balance left, by month</text>';
      }), "$" + pay + " a month: paid off in " + time + ", with " + money(paid - 3000) + " of interest.", "$" + pay + " a month"];
    },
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
