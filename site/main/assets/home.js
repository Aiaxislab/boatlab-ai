(function () {
  var list = document.querySelector("[data-quest-list]");
  if (!list || !window.GF_QUESTS) return;
  var done = {};
  try { done = JSON.parse(localStorage.getItem("gf-stamps") || "{}"); } catch (e) {}
  list.textContent = "";
  window.GF_QUESTS.forEach(function (q) {
    var card = document.createElement(q.url ? "a" : "div");
    card.className = "qcard" + (q.url ? "" : " soon");
    if (q.url) card.href = q.url;
    var tag = document.createElement("span");
    tag.textContent = q.topic;
    var h = document.createElement("h3");
    h.textContent = q.title;
    var state = document.createElement("b");
    state.textContent = !q.url ? "Coming soon" : done[q.id] ? "\u2713 Stamp earned" : "Play free \u2192";
    card.append(tag, h, state);
    list.appendChild(card);
  });
})();
