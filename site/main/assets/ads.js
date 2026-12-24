// 広告枠。config.js で有効にしたときだけ読み込む。子ども向け扱い（年齢区分の指定）を必ず付ける。
// クエストを遊んでいる画面の中には置かない
(function () {
  var ads = (window.GF_CONFIG || {}).ads;
  if (!ads || !ads.enabled || !ads.client) return;
  var shown = 0;
  document.querySelectorAll(".ad-slot[data-ad]").forEach(function (box) {
    var slot = ads.slots[box.dataset.ad];
    if (!slot) return;
    box.hidden = false;
    var label = document.createElement("p");
    label.className = "ad-label";
    label.textContent = "Advertisements"; // AdSense が認める見出しは Advertisements か Sponsored Links だけ
    var ins = document.createElement("ins");
    ins.className = "adsbygoogle";
    ins.style.display = "block";
    ins.setAttribute("data-ad-client", ads.client);
    ins.setAttribute("data-ad-slot", slot);
    ins.setAttribute("data-ad-format", "auto");
    ins.setAttribute("data-full-width-responsive", "true");
    ins.setAttribute("data-tag-for-age-treatment", "1");
    box.append(label, ins);
    (window.adsbygoogle = window.adsbygoogle || []).push({});
    shown++;
  });
  if (!shown) return;
  var s = document.createElement("script");
  s.async = true;
  s.crossOrigin = "anonymous";
  s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(ads.client);
  document.head.appendChild(s);
})();
