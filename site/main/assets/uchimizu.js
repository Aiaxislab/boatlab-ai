// クエスト1「打ち水はなぜ涼しい？」。ミニ実験の数値は考え方を示すための単純なモデルで、実測値ではない
(function () {
  var CASES = {
    "noon-sun": { start: 55, drop: 12, lasts: 10, label: "Noon, in the sun" },
    "noon-shade": { start: 36, drop: 6, lasts: 30, label: "Noon, in the shade" },
    "evening-sun": { start: 40, drop: 8, lasts: 25, label: "Evening, low sun" },
    "evening-shade": { start: 32, drop: 5, lasts: 50, label: "Evening, in the shade" },
  };
  var NS = "http://www.w3.org/2000/svg";

  function play(box, ready) {
    var tried = {};
    var wrap = document.createElement("div");
    wrap.innerHTML =
      '<p>Pick a place and time, then splash. Try at least two.</p>' +
      '<div class="picks"></div>' +
      '<svg viewBox="0 0 320 180" role="img" aria-label="Ground temperature over 60 minutes"></svg>' +
      '<p class="result" role="status">Choose a place above.</p>' +
      '<p class="muted">A simplified model to show the idea, not real measurements.</p>';
    box.appendChild(wrap);
    var svg = wrap.querySelector("svg");
    var result = wrap.querySelector(".result");
    function add(tag, attrs, text) {
      var e = document.createElementNS(NS, tag);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      if (text) e.textContent = text;
      svg.appendChild(e);
    }
    function y(t) { return 150 - (t - 20) * 3.5; }
    function draw(c) {
      svg.textContent = "";
      [30, 40, 50].forEach(function (t) {
        add("line", { x1: 34, x2: 310, y1: y(t), y2: y(t), class: "grid" });
        add("text", { x: 2, y: y(t) + 4 }, t + "\u00b0C");
      });
      add("text", { x: 34, y: 172 }, "splash");
      add("text", { x: 262, y: 172 }, "60 min");
      if (!c) return;
      var pts = [];
      for (var m = 0; m <= 60; m++) {
        var cool = m < 3 ? c.drop * m / 3 : c.drop * Math.max(0, 1 - Math.pow((m - 3) / c.lasts, 2));
        pts.push((34 + m * 4.6) + "," + y(c.start - cool).toFixed(1));
      }
      add("line", { x1: 34, x2: 310, y1: y(c.start), y2: y(c.start), class: "dry" });
      add("polyline", { points: pts.join(" "), class: "wet" });
    }
    draw();
    var picks = wrap.querySelector(".picks");
    Object.keys(CASES).forEach(function (key) {
      var c = CASES[key];
      var b = document.createElement("button");
      b.type = "button";
      b.className = "pick";
      b.textContent = c.label;
      b.addEventListener("click", function () {
        picks.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        draw(c);
        result.textContent = c.label + ": up to " + c.drop + "\u00b0C cooler, gone after about " + (c.lasts + 3) + " minutes.";
        tried[key] = true;
        if (Object.keys(tried).length >= 2) ready();
      });
      picks.appendChild(b);
    });
  }

  window.GF_run({
    id: "why-uchimizu",
    stamp: "\ud83d\udca7 Heat Detective",
    predict: {
      question: "When will the cooling from a splash of water last the longest?",
      options: ["At noon, in strong sun", "In the evening, in the shade", "It lasts the same anywhere"],
      answer: 1,
    },
    play: play,
    home: {
      needs: "a cup of water left in the room for 30 minutes, and your two hands. Optional: a thermometer and a small cloth.",
      steps: [
        "Dab a few drops of water on the back of one hand. Keep the other hand dry.",
        "Blow gently on both. Which feels cooler? Guess why before reading on.",
        "Optional: wrap the tip of a thermometer in a damp room-temperature cloth, fan it for 2 minutes, and compare with the room temperature.",
      ],
      safety: "Do this with a grown-up. Never touch pavement or metal that has been in the sun.",
    },
    explain: {
      question: "The water was not colder than the room. So why did it feel cool?",
      options: [
        { text: "Water is always cold", hint: "This water sat in the room, so it was about room temperature. Try again!" },
        { text: "Water takes heat away as it turns into vapor", right: true },
        { text: "Water blocks the heat of the air", hint: "Think about what happens to the drops: after a while, where did they go?" },
      ],
      summary: "Water needs heat to evaporate. It takes that heat from your skin, or from the street, and leaves it cooler. Sweating works the same way.",
    },
  });
})();
