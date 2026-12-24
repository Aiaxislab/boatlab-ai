// 広告ゾーン（1ページに1か所、学びの内容が終わったあと）。config.js で有効にしたときだけ読み込む。
// 子ども向け扱いと「個人に合わせない広告」の指定を必ず付ける
(function () {
  var ads = (window.GF_CONFIG || {}).ads, zone = document.querySelector(".ad-zone");
  if (!zone || !ads || !ads.enabled || !ads.client || !ads.slot) return;
  zone.hidden = false;
  var label = document.createElement("p");
  label.className = "ad-label";
  label.textContent = "Advertisements"; // AdSense が認める見出しは Advertisements か Sponsored Links だけ
  var ins = document.createElement("ins");
  ins.className = "adsbygoogle";
  ins.style.display = "block";
  ins.setAttribute("data-ad-client", ads.client);
  ins.setAttribute("data-ad-slot", ads.slot);
  ins.setAttribute("data-ad-format", "rectangle");
  ins.setAttribute("data-full-width-responsive", "false"); // スマホで画面いっぱいに広げない
  ins.setAttribute("data-tag-for-age-treatment", "1");
  zone.append(label, ins);
  var queue = (window.adsbygoogle = window.adsbygoogle || []);
  queue.requestNonPersonalizedAds = 1;
  queue.push({});
  var s = document.createElement("script");
  s.async = true;
  s.crossOrigin = "anonymous";
  s.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(ads.client);
  document.head.appendChild(s);
})();
