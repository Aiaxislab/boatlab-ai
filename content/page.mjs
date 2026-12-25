// ページの型。1課 = 予想 → ポイント → 図解 → しくみ → 計算 → よくあるかんちがい → 確認問題。実験の手順は載せない
import { readFileSync, existsSync } from "node:fs";

export const NAME = "Journey to Why Global"; // サイトの名前。ここを変えると全ページに効く（og/ の画像は og.mjs で作り直す）
export const TAGLINE = "Explore how things work and enjoy learning"; // 名前の下の一言
export const SITE = "https://aiaxislab.win";
export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// *語* は赤シートで隠せるキーワード
export const rich = (s) => esc(s).replace(/\*([^*]+)\*/g, '<b class="k">$1</b>');
const plain = (s) => String(s).replace(/\*/g, "");
const json = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;

const ICONS = {
  bolt: "M13 2L4 14h6l-1 8 9-12h-6z", magnet: "M5 3v9a7 7 0 0 0 14 0V3h-5v9a2 2 0 0 1-4 0V3z", heat: "M12 2c2 5 6 7 6 12a6 6 0 0 1-12 0c0-3 2-4 3-7 1 1 2 2 2 3 1-2 1-5 1-8z",
  force: "M3 10h11V5l8 7-8 7v-5H3z", gear: "M10 2h4l1 3 3 1 3-1 1 4-2 2v2l2 2-1 4-3-1-3 1-1 3h-4l-1-3-3-1-3 1-1-4 2-2v-2L2 9l1-4 3 1 3-1zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  drop: "M12 2s-7 9-7 13a7 7 0 0 0 14 0c0-4-7-13-7-13z", light: "M12 6a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM11 0h2v4h-2zM11 20h2v4h-2zM0 11h4v2H0zM20 11h4v2h-4z", sound: "M3 9v6h4l6 5V4L7 9zM16 8q3 4 0 8l1.500 1q4-5 0-10zM19 5q5 7 0 14l1.500 1q6-8 0-16z",
  atom: "M9 2h6v2h-1v5l6 10a2 2 0 0 1-2 3H6a2 2 0 0 1-2-3l6-10V4H9z", globe: "M2 20L9 7l3 5 2-3 8 11z", star: "M14 2a10 10 0 1 0 8 14A9 9 0 0 1 14 2z", leaf: "M4 20C2 8 10 3 21 3c0 12-6 18-14 15l-2 4H3z",
};
export const icon = (n) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${ICONS[n]}"/></svg>`;
export const svg = (body, label) => `<svg viewBox="0 0 480 280" role="img" aria-label="${esc(label)}">${body}</svg>`;

const FACE = {
  ren: '<svg class="face" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="32" r="22" fill="#f3e4c3" stroke="#1c2433" stroke-width="2.500"/><path d="M8 30C6 8 54 8 52 30c-8-10-34-10-44 0z" fill="#1c2433"/><circle cx="22" cy="34" r="2.500"/><circle cx="38" cy="34" r="2.500"/><path d="M25 44q5-4 10 0" fill="none" stroke="#1c2433" stroke-width="2.500" stroke-linecap="round"/></svg>',
  drop: '<svg class="face" viewBox="0 0 60 60" aria-hidden="true"><path d="M30 4S10 27 10 38a20 20 0 0 0 40 0C50 27 30 4 30 4z" fill="#8fd3f4" stroke="#1c2433" stroke-width="2.500"/><circle cx="23" cy="36" r="2.500"/><circle cx="37" cy="36" r="2.500"/><path d="M23 44q7 7 14 0" fill="none" stroke="#1c2433" stroke-width="2.500" stroke-linecap="round"/></svg>',
};

// 検索結果で切れないよう、長い題名にはサイト名を付けない（サイト名は検索結果に別に出る）
const headTitle = (t) => { const s = `${t} | ${NAME}`; return t.includes(NAME) || s.length > 65 ? t : s; };

// 広告ゾーンは1ページに1か所。学びの内容（main）がすべて終わったあと、フッターの前にだけ置く。
// 画面を操作するクエスト、案内・規約・問い合わせ、本のページには置かない
const hasAdZone = (path) => path === "/" || /^\/(learn|units|lessons|words|math|money|calculus)\//.test(path);

export function shell({ title, desc, path, main, cfg, ld = [], og, scripts = [], noindex }) {
  const url = SITE + path, img = SITE + (og || "/og/home.png");
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(headTitle(title))}</title>
<meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">
<meta name="robots" content="max-image-preview:large">`}
<meta property="og:site_name" content="${NAME}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${img}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="stylesheet" href="/assets/style.css?v=${cfg.v}">
${cfg.adsClient ? `<meta name="google-adsense-account" content="${esc(cfg.adsClient)}">\n` : ""}${["config", "ads", ...scripts].map((s) => `<script src="/assets/${s}.js?v=${cfg.v}" defer></script>`).join("")}
${ld.map(json).join("\n")}
</head><body>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="in">
  <a class="brand" href="/"><img src="/favicon.svg" alt="" width="36" height="36"><span>${NAME}<small>${TAGLINE}</small></span></a>
  <nav aria-label="Main"><a href="/lessons/">Science</a><a href="/math/">Math</a><a href="/money/">Money</a><a href="/calculus/">Calculus</a><a href="/words/">Key words</a><a href="/parents">Parents &amp; teachers</a></nav>${cfg.books ? `
  <a class="booktab" href="/books/">Our Books</a>` : ""}
</div></header>
<main id="main">
${main}
</main>
${hasAdZone(path) ? `<aside class="ad-zone" aria-label="Advertisements" hidden></aside>
` : ""}<footer><div class="in">
  <nav aria-label="Footer"><a href="/lessons/">Science</a><a href="/math/">Math</a><a href="/money/">Money</a><a href="/calculus/">Calculus</a><a href="/words/">Key words</a><a href="/about">About</a><a href="/parents">Parents &amp; teachers</a>${cfg.books ? `<a href="/books/">Our Books</a>` : ""}<a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/contact">Contact</a></nav>
  <p class="note">For general reference only. The pages are made with the help of AI and may contain mistakes, so please check anything important with another source. <a href="/terms">Terms of use</a></p>
  <p>&copy; Jitsuyo Learning Institute</p>
</div></footer>
</body></html>
`;
}

export const crumbs = (items) => ({ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE + path })) });

// 運営者。検索向けの構造化データで使う
export const ORG = { "@type": "Organization", name: "Jitsuyo Learning Institute", alternateName: "実用学習研究所", url: SITE + "/", logo: SITE + "/icon-512.png" };
// 確認問題をカードとして検索に伝える（Google の Education Q&A）。問題文と答えは、そのページに実際に載っているものだけにする
export const quizLd = (name, subject, age, qa) => ({ "@context": "https://schema.org", "@type": "Quiz", name: `Quiz: ${name}`, about: { "@type": "Thing", name }, typicalAgeRange: age, educationalAlignment: [{ "@type": "AlignmentObject", alignmentType: "educationalSubject", targetName: subject }], hasPart: qa.map(([q, a]) => ({ "@type": "Question", eduQuestionType: "Flashcard", text: q, acceptedAnswer: { "@type": "Answer", text: a } })) });

// 予想の問題。g = [問い, [選択肢3つ], 正解の番号, 理由]。art は問いの上の絵、more は答えの下に足すリンク
export const guessBox = (g, { title = "What do you think?", art = "", more = "" } = {}) => `<section class="sec guessbox" data-answer="${g[2]}">
  <h2>${esc(title)}</h2>${art}
  <p class="q">${esc(g[0])}</p>
  <div class="opts">${g[1].map((o, i) => `<button type="button" class="choice" data-i="${i}">${"ABC"[i]}. ${esc(o)}</button>`).join("")}</div>
  <details class="ans"><summary>Show the answer</summary><p><b>${"ABC"[g[2]]}. ${esc(g[1][g[2]])}</b></p><p>${esc(g[3])}</p>${more}</details>
</section>`;

// 課の後ろに並ぶ部品（理科と微分積分で共通）
export const talk = (mix) => `<section class="sec talk"><h2>Watch out for this mix-up</h2>
<div class="say">${FACE.ren}<p><b>Ren</b>${esc(mix[0])}</p></div>
<div class="say me">${FACE.drop}<p><b>Shizuku</b>${esc(mix[1])}</p></div></section>`;
export const japan = (t) => t ? `<aside class="japan"><h2>Japan notebook</h2><p>${esc(t)}</p></aside>` : "";
export const checkYourself = (qa) => `<section class="sec check"><h2>Check yourself</h2>${qa.map(([q, a], i) => `<details><summary>Q${i + 1}. ${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>`;
export const keyWords = (k) => `<section class="sec"><h2>Key words</h2><dl class="words">${k.map(([w, d]) => `<div><dt>${esc(w)}</dt><dd>${esc(d)}</dd></div>`).join("")}</dl></section>`;

// ほかのコーナーの関係する課への案内。教材に more: [URL, 題名, 一言] を足すと出る
export const readMore = (m) => m ? `<section class="sec"><h2>Keep exploring</h2><a class="quest-banner" href="${m[0]}"><b>${esc(m[1])}</b><span>${esc(m[2])}</span></a></section>` : "";

// 課の本文（公開ページと、確認用の一覧で共通）
export function lessonBody(x, u, { photo } = {}) {
  let fig = 0;
  const figure = (inner, cap) => `<figure>${inner}<figcaption><b>Fig. ${++fig}</b> ${esc(cap)}</figcaption></figure>`;
  return `${guessBox(x.g)}
<p class="point"><span>Key point</span>${esc(x.big)}</p>
${figure(svg(x.fig(), "Diagram: " + plain(x.big)), x.cap)}
<section class="sec"><div class="h2row"><h2>How it works</h2><button type="button" class="sheet" aria-pressed="false" hidden>Red sheet: hide key words</button></div>
<ol class="mech">${x.st.map(([h, t]) => `<li><h3>${esc(h)}</h3><p>${rich(t)}</p></li>`).join("")}</ol></section>
${photo ? figure(photo, "AI-generated picture. It shows the idea and is not a real measurement or event.") : ""}
${x.n ? `<section class="sec math"><h2>${esc(x.n[0])}</h2><p>${rich(x.n[1])}</p></section>` : ""}
${talk(x.mix)}
${japan(x.jp)}
${checkYourself(x.q)}
${keyWords(x.k)}`;
}

export const lcard = (x) => `<a class="lcard" href="/learn/${x.s}/" data-id="${x.s}"><img src="/thumbs/${x.s}.svg" alt="" width="480" height="280" loading="lazy" decoding="async"><span>${x.no} &middot; Ages ${x.l.replace("-", "&ndash;")}</span><h3>${esc(x.t)}</h3></a>`;

export function lessonPage(x, u, all, cfg, photo) {
  const i = all.indexOf(x), prev = all[i - 1], next = all[i + 1], path = `/learn/${x.s}/`;
  const others = u.lessons.filter((o) => o !== x), k = u.lessons.indexOf(x), rel = [0, 1, 2].map((d) => others[(k + d) % others.length]);
  const ld = [{ "@context": "https://schema.org", "@type": ["LearningResource", "Article"], headline: x.t, name: x.t, description: x.d, url: SITE + path, image: `${SITE}/og/${x.s}.png`, inLanguage: "en", isAccessibleForFree: true, learningResourceType: "Lesson", typicalAgeRange: x.l, about: u.title, teaches: plain(x.big), keywords: x.k.map((w) => w[0]).join(", "), author: { ...ORG, url: SITE + "/about" }, publisher: ORG, datePublished: x.date || cfg.date, dateModified: x.date || cfg.date }, crumbs([["Home", "/"], [u.title, `/units/${u.id}/`], [x.t, path]]), quizLd(x.t, u.topics.split(":")[0], x.l, x.q)];
  return shell({ title: x.t, desc: x.d, path, cfg, ld, og: `/og/${x.s}.png`, scripts: ["lesson"], main: `<article class="in lesson" data-id="${x.s}" style="--u:${u.color}">
<nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a> &rsaquo; <a href="/units/${u.id}/">Unit ${u.no}: ${esc(u.title)}</a></nav>
<header class="lhead"><p class="no">${icon(u.icon)}Lesson ${x.no}</p><h1>${esc(x.t)}</h1><p class="meta">Suggested for ages ${x.l.replace("-", "&ndash;")} and curious adults &middot; about 5 minutes</p></header>
${lessonBody(x, u, { photo })}
${readMore(x.more)}
<p class="stampbox"><button type="button" class="btn" data-stamp hidden>I can explain this. Stamp it!</button></p>
<nav class="pn" aria-label="Previous and next lesson">${prev ? `<a href="/learn/${prev.s}/"><small>Previous</small>${esc(prev.t)}</a>` : "<span></span>"}${next ? `<a href="/learn/${next.s}/"><small>Next</small>${esc(next.t)}</a>` : "<span></span>"}</nav>
<section><h2>More from ${esc(u.title)}</h2><div class="lcards">${rel.map(lcard).join("")}</div></section>
<details class="parents"><summary>For parents and teachers</summary><p>School topics in this unit: ${esc(u.topics)}. Ask your child to explain the diagram out loud without reading the text. Quiz answers are on this page. You may print it for your own class.</p></details>
</article>` });
}
export { plain };
