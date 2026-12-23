// クエスト共通の進行（予想 → ミニ実験 → 家で試す → 理由を説明 → スタンプ）。
// 新しいクエストは GF_run({...}) にデータと play(box) を渡すだけで作れる。入力内容はどこにも送らない
window.GF_run = function (quest) {
  var root = document.getElementById("quest");
  var dots = document.querySelectorAll(".steps li");
  var guess = null;

  function el(tag, text, cls) {
    var e = document.createElement(tag);
    if (text) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  }
  function button(text, fn, cls) {
    var b = el("button", text, cls || "btn");
    b.type = "button";
    b.addEventListener("click", fn);
    return b;
  }
  function show(step, title, build, moved) {
    dots.forEach(function (d, i) {
      d.className = i < step ? "done" : i === step ? "now" : "";
    });
    root.textContent = "";
    var h = el("h2", title);
    h.tabIndex = -1;
    root.appendChild(h);
    build(root);
    if (moved) h.focus();
  }

  function predict(moved) {
    show(0, "Make your guess", function (box) {
      box.appendChild(el("p", quest.predict.question));
      quest.predict.options.forEach(function (o, i) {
        box.appendChild(button(o, function () { guess = i; play(); }, "choice"));
      });
      box.appendChild(el("p", "There is no penalty for a wrong guess.", "muted"));
    }, moved);
  }
  function play() {
    show(1, "Test it in the mini lab", function (box) {
      box.appendChild(el("p", "Your guess: " + quest.predict.options[guess], "guess"));
      var lab = el("div");
      box.appendChild(lab);
      var next = button("Next: try it at home", tryIt);
      next.disabled = true;
      quest.play(lab, function () {
        next.disabled = false;
      });
      box.appendChild(next);
    }, true);
  }
  function tryIt() {
    show(2, "Try it at home", function (box) {
      box.appendChild(el("p", guess === quest.predict.answer
        ? "Your guess matched the mini lab. Now check the idea with real things."
        : "The mini lab showed something different from your guess. That is how discoveries start!"));
      box.appendChild(el("p", "You need: " + quest.home.needs));
      var ol = el("ol");
      quest.home.steps.forEach(function (s) { ol.appendChild(el("li", s)); });
      box.appendChild(ol);
      box.appendChild(el("p", quest.home.safety, "safety"));
      box.appendChild(button("I tried it", explain));
      box.appendChild(button("I will try it later", explain, "link"));
    }, true);
  }
  function explain() {
    show(3, "Explain why", function (box) {
      box.appendChild(el("p", quest.explain.question));
      var msg = el("p", "", "feedback");
      msg.setAttribute("role", "status");
      quest.explain.options.forEach(function (o) {
        box.appendChild(button(o.text, function () {
          if (o.right) finish();
          else msg.textContent = o.hint;
        }, "choice"));
      });
      box.appendChild(msg);
    }, true);
  }
  function finish() {
    try {
      var s = JSON.parse(localStorage.getItem("gf-stamps") || "{}");
      s[quest.id] = true;
      localStorage.setItem("gf-stamps", JSON.stringify(s));
    } catch (e) {}
    show(4, "You earned a stamp!", function (box) {
      box.appendChild(el("div", quest.stamp, "stamp"));
      box.appendChild(el("p", quest.explain.summary));
      box.appendChild(el("p", "Now say it in your own words to someone at home.", "guess"));
      var a = el("a", "Back to all quests", "btn");
      a.href = "/#quests";
      box.appendChild(a);
      box.appendChild(button("Play again", function () { guess = null; predict(true); }, "link"));
    }, true);
  }
  predict(false);
};
