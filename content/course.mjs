// 絵で学ぶ数学シリーズ（微分積分・お金の数学）で共通の、ページの型と点検。シリーズごとの中身は <名前>/lessons.mjs と <名前>/pages.mjs
// 1課 = 予想 → ポイント → 図 → しくみ → 動かせる図 → 記号の読み方 → 数字で確かめる → かんちがい → 使われる場面 → 確認
import { SITE, ORG, shell, crumbs, esc, rich, plain, svg, guessBox, talk, japan, checkYourself, keyWords, readMore, quizLd } from "./page.mjs";
import { badSums } from "./math/pages.mjs";
import { nextBook } from "./books.mjs";

// 動かせる図。calc.js が中身を描く。JavaScript が無いときは出さない。w = [見出し, 説明, つまみの名前, 最大, 最小, 初めの値]
const widget = ([h, p, l, max, min = 1, value = min], k) => `<section class="sec" data-calc="${k}" hidden><h2>${h}</h2><p>${p}</p><figure><div class="plot"></div><label class="slide"><span>${l}</span><input type="range" min="${min}" max="${max}" value="${value}"></label><p class="read" role="status"></p></figure></section>`;

function body(x, c) {
  let n = 0;
  const figure = (f, cap, label) => `<figure>${svg(f(), "Diagram: " + label)}<figcaption><b>Fig. ${++n}</b> ${esc(cap)}</figcaption></figure>`;
  return `${guessBox(x.g)}
<p class="point"><span>Key point</span>${esc(x.big)}</p>
${figure(x.fig, x.cap, x.big)}
<section class="sec"><div class="h2row"><h2>How it works</h2><button type="button" class="sheet" aria-pressed="false" hidden>Red sheet: hide key words</button></div>
<ol class="mech">${x.st.map(([h, t]) => `<li><h3>${esc(h)}</h3><p>${rich(t)}</p></li>`).join("")}</ol></section>
${x.fig2 ? figure(x.fig2, x.cap2, x.cap2) : ""}
${x.w ? widget(c.widgets[x.w], x.w) : ""}
<section class="sec"><h2>${c.symTitle}</h2><dl class="words${c.symClass}">${x.sy.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl></section>
<section class="sec math"><h2>See it in numbers: ${esc(x.ex[0])}</h2><ol class="solve">${x.ex[1].map((t) => `<li>${esc(t)}</li>`).join("")}</ol><p><b>Result: ${esc(x.ex[2])}.</b></p></section>
${talk(x.mix)}
<section class="sec"><h2>Where you meet it</h2><p>${esc(x.life)}</p></section>
${japan(x.jp)}
${checkYourself(x.q)}
${keyWords(x.k)}${x.more ? "\n" + readMore(x.more) : ""}${c.note ? `\n<p class="muted">${esc(c.note)}</p>` : ""}${c.shelf ? "\n" + nextBook(c.shelf) : ""}`;
}

// c = { id（URL と図の名前）, name（シリーズ名）, short（短い名前）, about, age, meta, lessons, widgets, date, symTitle, symClass, shelf（本の棚）, note（課の最後の但し書き）,
//       h1, title, desc, lead, after（一覧の下の文）, ogFig（一覧の共有画像に使う課の番号）, home: [見出し, 文, 課4つ], parents }
export function course(c) {
  const { lessons } = c, base = `/${c.id}/`, HUB = [c.short, base], url = (x) => `${base}${x.s}/`;
  lessons.forEach((x, i) => { x.no = i + 1; });
  const card = (x) => `<a class="lcard" href="${url(x)}" data-id="${c.id}-${x.s}"><img src="/thumbs/${c.id}-${x.s}.svg" alt="" width="480" height="280" loading="lazy" decoding="async"><span>${c.short} ${x.no}</span><h3>${esc(x.t)}</h3></a>`;

  function lessonPage(x, cfg) {
    const i = lessons.indexOf(x), prev = lessons[i - 1], next = lessons[i + 1], path = url(x), rel = [2, 3, 4].map((d) => lessons[(i + d) % lessons.length]);
    const ld = [{ "@context": "https://schema.org", "@type": ["LearningResource", "Article"], headline: x.t, name: x.t, description: x.d, url: SITE + path, image: `${SITE}/og/${c.id}-${x.s}.png`, inLanguage: "en", isAccessibleForFree: true, learningResourceType: "Lesson", typicalAgeRange: c.age, about: c.about, teaches: x.big, keywords: x.k.map((w) => w[0]).join(", "), author: { ...ORG, url: SITE + "/about" }, publisher: ORG, datePublished: c.date, dateModified: c.date }, crumbs([["Home", "/"], HUB, [x.t, path]]), quizLd(x.t, "Mathematics", c.age, x.q)];
    return shell({ title: x.t, desc: x.d, path, cfg, ld, og: `/og/${c.id}-${x.s}.png`, scripts: ["lesson", ...(x.w ? ["calc"] : [])], main: `<article class="in lesson" data-id="${c.id}-${x.s}">
<nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a> &rsaquo; <a href="${base}">${c.name}</a></nav>
<header class="lhead"><p class="no">${c.short} ${x.no} of ${lessons.length}</p><h1>${esc(x.t)}</h1><p class="meta">${c.meta}</p></header>
${body(x, c)}
<p class="stampbox"><button type="button" class="btn" data-stamp hidden>I can explain this. Stamp it!</button></p>
<nav class="pn" aria-label="Previous and next lesson">${prev ? `<a href="${url(prev)}"><small>Previous</small>${esc(prev.t)}</a>` : "<span></span>"}${next ? `<a href="${url(next)}"><small>Next</small>${esc(next.t)}</a>` : "<span></span>"}</nav>
<section><h2>More from ${c.name}</h2><div class="lcards">${rel.map(card).join("")}</div></section>
</article>` });
  }

  const hub = () => `<section class="in wide">
<nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a></nav>
<h1>${esc(c.h1)}</h1>
<p class="lead">${c.lead}</p>
<a class="btn" href="${url(lessons[0])}">Start with lesson 1</a>
<div class="lcards mathcards">${lessons.map(card).join("")}</div>
${c.after}${c.shelf ? "\n" + nextBook(c.shelf) : ""}
</section>`;

  const homeSection = () => `<section class="in wide" id="${c.id}"><h2>${c.home[0]}</h2>
<p>${c.home[1]}</p>
<div class="lcards duo">${c.home[2].map((s) => card(lessons.find((x) => x.s === s))).join("")}</div>
<p><a class="btn" href="${base}">See all ${lessons.length} lessons</a></p></section>`;

  function check() {
    const e = [], seen = new Set();
    for (const x of c.lessons) {
      const bad = (m) => e.push(`${c.id}/${x.s}: ${m}`);
      if (seen.has(x.s) || !/^[a-z0-9-]+$/.test(x.s)) bad("名前が重複か、使えない文字"); seen.add(x.s);
      for (const k of ["t", "d", "g", "big", "fig", "cap", "st", "sy", "ex", "life", "mix", "q", "k"]) if (!x[k]) bad(k + " が無い");
      if (x.d.length > 170) bad(`説明文が長い (${x.d.length})`);
      if (x.g[1].length !== 3 || !(x.g[2] in x.g[1])) bad("予想の選択肢がおかしい");
      if (x.st.length !== 4 || x.q.length !== 3) bad("しくみ4つ・問題3つになっていない");
      if (x.w && !c.widgets[x.w]) bad("動かせる図の名前が違う: " + x.w);
      if (/NaN|undefined/.test(x.fig() + (x.fig2 ? x.fig2() : ""))) bad("図に NaN か undefined");
      for (const t of [x.g[3], x.cap, plain(x.st.flat().join(" ")), ...x.ex[1], ...x.q.flat()]) for (const s of badSums(t)) bad("計算が合わない: " + s);
    }
    return e;
  }

  // [URL, HTML, sitemap に載せる画像, 日付]
  const pages = (cfg) => [
    [base, shell({ title: c.title, desc: c.desc, path: base, main: hub(), cfg, og: `/og/${c.id}.png`, scripts: ["lesson"], ld: [{ "@context": "https://schema.org", "@type": "ItemList", itemListElement: lessons.map((x, i) => ({ "@type": "ListItem", position: i + 1, url: SITE + url(x), name: x.t })) }, crumbs([["Home", "/"], HUB])] }), [`/og/${c.id}.png`], c.date],
    ...lessons.map((x) => [url(x), lessonPage(x, cfg), [`/og/${c.id}-${x.s}.png`], c.date]),
  ];
  const ogJobs = [...lessons.map((x) => [`${c.id}-${x.s}`, x.t, `${c.name}  ${x.no}`, x.fig()]), [c.id, c.h1, `${lessons.length} free lessons`, lessons[c.ogFig].fig()]];
  return { id: c.id, name: c.name, lessons, homeSection, parentsSection: () => c.parents, check, pages, ogJobs };
}
