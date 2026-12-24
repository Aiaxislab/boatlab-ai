// 課のページの動き：予想の答え合わせ、赤シート、スタンプ、一覧の絞り込み。入力や記録はどこにも送らない
(function () {
  var $ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function stamps() { try { return JSON.parse(localStorage.getItem("gf-stamps") || "{}"); } catch (e) { return {}; } }

  $(".guessbox").forEach(function (box) {
    var ans = box.querySelector(".ans"), sum = ans.querySelector("summary");
    $(".choice", box).forEach(function (b) {
      b.addEventListener("click", function () {
        var ok = b.dataset.i === box.dataset.answer;
        $(".choice", box).forEach(function (o) { o.setAttribute("aria-pressed", String(o === b)); });
        sum.textContent = ok ? "Good guess! Here is why" : "Interesting! Here is what happens";
        ans.open = true;
      });
    });
  });

  $(".sheet").forEach(function (b) {
    b.hidden = false;
    b.addEventListener("click", function () {
      var on = b.getAttribute("aria-pressed") !== "true", sec = b.closest(".sec");
      b.setAttribute("aria-pressed", String(on));
      b.textContent = on ? "Take the red sheet away" : "Red sheet: hide key words";
      sec.classList.toggle("covered", on);
      $(".k", sec).forEach(function (k) {
        k.classList.remove("seen");
        if (on) { k.tabIndex = 0; k.setAttribute("role", "button"); k.setAttribute("aria-label", "Hidden key word, press to show"); }
        else { k.removeAttribute("tabindex"); k.removeAttribute("role"); k.removeAttribute("aria-label"); }
      });
    });
  });
  function reveal(e) {
    var k = e.target.closest && e.target.closest(".covered .k");
    if (!k || (e.type === "keydown" && e.key !== "Enter" && e.key !== " ")) return;
    e.preventDefault();
    k.classList.toggle("seen");
    if (k.classList.contains("seen")) k.removeAttribute("aria-label"); else k.setAttribute("aria-label", "Hidden key word, press to show");
  }
  document.addEventListener("click", reveal);
  document.addEventListener("keydown", reveal);

  var done = stamps();
  $("[data-stamp]").forEach(function (b) {
    var id = b.closest("[data-id]").dataset.id;
    function show() { b.textContent = "Stamped! \u2713"; b.disabled = true; }
    b.hidden = false;
    if (done[id]) show();
    b.addEventListener("click", function () {
      try { var s = stamps(); s[id] = true; localStorage.setItem("gf-stamps", JSON.stringify(s)); } catch (e) {}
      show();
    });
  });
  $(".lcard[data-id], .toc li[data-id]").forEach(function (c) { if (done[c.dataset.id]) c.classList.add("got"); });

  var f = document.querySelector(".filter");
  if (f) {
    var q = document.getElementById("q"), g = document.getElementById("g"), count = document.getElementById("count");
    f.hidden = false;
    var run = function () {
      var w = q.value.toLowerCase().trim().split(/\s+/), n = 0;
      $(".ublock").forEach(function (u) {
        var any = 0;
        $("li", u).forEach(function (li) {
          var ok = (!g.value || li.dataset.g === g.value) && w.every(function (x) { return li.dataset.w.indexOf(x) >= 0; });
          li.hidden = !ok; if (ok) { any++; n++; }
        });
        u.hidden = !any;
      });
      count.textContent = n ? n + " lessons" : "No lesson found. Try a shorter word.";
    };
    q.addEventListener("input", run); g.addEventListener("change", run); run();
  }
})();
