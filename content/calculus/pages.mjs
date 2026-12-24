// 微分積分のページの型と点検。1課 = 予想 → ポイント → 図 → しくみ → 動かせる図 → 記号の読み方 → 数字で確かめる → かんちがい → 使われる場面 → 確認
import { SITE, ORG, shell, crumbs, esc, rich, plain, svg, guessBox, talk, japan, checkYourself, keyWords, quizLd } from "../page.mjs";
import { badSums } from "../math/pages.mjs";
import { nextBook } from "../books.mjs";
import lessons from "./lessons.mjs";

export { lessons };
const url = (x) => `/calculus/${x.s}/`, HUB = ["Calculus", "/calculus/"], AGE = "15-";
lessons.forEach((x, i) => { x.no = i + 1; });

export const ccard = (x) => `<a class="lcard" href="${url(x)}" data-id="calculus-${x.s}"><img src="/thumbs/calculus-${x.s}.svg" alt="" width="480" height="280" loading="lazy" decoding="async"><span>Calculus ${x.no}</span><h3>${esc(x.t)}</h3></a>`;

// 動かせる図。calc.js が中身を描く。JavaScript が無いときは出さない
const WIDGET = {
  secant: ["Watch the average turn into the derivative", "The curve is y = x². The orange line joins the red point at x = 1 to a second point. Move the slider to bring the second point closer.", "Distance between the points", 100],
  riemann: ["Watch the strips close in on the total", "A car speeds up and slows down again within 6 seconds. The exact distance is 36 m. Move the slider to use more strips.", "Number of strips", 60],
};
const widget = (k) => { const [h, p, l, max] = WIDGET[k]; return `<section class="sec" data-calc="${k}" hidden><h2>${h}</h2><p>${p}</p><figure><div class="plot"></div><label class="slide"><span>${l}</span><input type="range" min="1" max="${max}" value="1"></label><p class="read" role="status"></p></figure></section>`; };

function body(x) {
  let n = 0;
  const figure = (f, cap, label) => `<figure>${svg(f(), "Diagram: " + label)}<figcaption><b>Fig. ${++n}</b> ${esc(cap)}</figcaption></figure>`;
  return `${guessBox(x.g)}
<p class="point"><span>Key point</span>${esc(x.big)}</p>
${figure(x.fig, x.cap, x.big)}
<section class="sec"><div class="h2row"><h2>How it works</h2><button type="button" class="sheet" aria-pressed="false" hidden>Red sheet: hide key words</button></div>
<ol class="mech">${x.st.map(([h, t]) => `<li><h3>${esc(h)}</h3><p>${rich(t)}</p></li>`).join("")}</ol></section>
${x.fig2 ? figure(x.fig2, x.cap2, x.cap2) : ""}
${x.w ? widget(x.w) : ""}
<section class="sec"><h2>How to read the symbols</h2><dl class="words sym">${x.sy.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl></section>
<section class="sec math"><h2>See it in numbers: ${esc(x.ex[0])}</h2><ol class="solve">${x.ex[1].map((t) => `<li>${esc(t)}</li>`).join("")}</ol><p><b>Result: ${esc(x.ex[2])}.</b></p></section>
${talk(x.mix)}
<section class="sec"><h2>Where you meet it</h2><p>${esc(x.life)}</p></section>
${japan(x.jp)}
${checkYourself(x.q)}
${keyWords(x.k)}
${nextBook("calculus")}`;
}

function lessonPage(x, cfg) {
  const i = lessons.indexOf(x), prev = lessons[i - 1], next = lessons[i + 1], path = url(x), rel = [2, 3, 4].map((d) => lessons[(i + d) % lessons.length]);
  const ld = [{ "@context": "https://schema.org", "@type": ["LearningResource", "Article"], headline: x.t, name: x.t, description: x.d, url: SITE + path, image: `${SITE}/og/calculus-${x.s}.png`, inLanguage: "en", isAccessibleForFree: true, learningResourceType: "Lesson", typicalAgeRange: AGE, about: "Calculus", teaches: x.big, keywords: x.k.map((w) => w[0]).join(", "), author: { ...ORG, url: SITE + "/about" }, publisher: ORG, datePublished: DATE, dateModified: DATE }, crumbs([["Home", "/"], HUB, [x.t, path]]), quizLd(x.t, "Mathematics", AGE, x.q)];
  return shell({ title: x.t, desc: x.d, path, cfg, ld, og: `/og/calculus-${x.s}.png`, scripts: ["lesson", ...(x.w ? ["calc"] : [])], main: `<article class="in lesson" data-id="calculus-${x.s}">
<nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a> &rsaquo; <a href="/calculus/">Calculus from Scratch</a></nav>
<header class="lhead"><p class="no">Calculus ${x.no} of ${lessons.length}</p><h1>${esc(x.t)}</h1><p class="meta">For adults starting again and high school students &middot; about 7 minutes</p></header>
${body(x)}
<p class="stampbox"><button type="button" class="btn" data-stamp hidden>I can explain this. Stamp it!</button></p>
<nav class="pn" aria-label="Previous and next lesson">${prev ? `<a href="${url(prev)}"><small>Previous</small>${esc(prev.t)}</a>` : "<span></span>"}${next ? `<a href="${url(next)}"><small>Next</small>${esc(next.t)}</a>` : "<span></span>"}</nav>
<section><h2>More calculus</h2><div class="lcards">${rel.map(ccard).join("")}</div></section>
</article>` });
}
const DATE = "2026-12-25";

const hub = () => `<section class="in wide">
<nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a></nav>
<h1>Calculus from Scratch: the ideas, in pictures</h1>
<p class="lead">Did calculus go by in a blur of rules? Start again with the ideas. These ${lessons.length} short lessons show why each rule is true, with a picture, plain words and numbers you can follow.</p>
<a class="btn" href="${url(lessons[0])}">Start with lesson 1</a>
<div class="lcards mathcards">${lessons.map(ccard).join("")}</div>
<h2>Who it is for</h2><p>Adults who want to understand what they once memorized, and high school students who want to know why. You need basic arithmetic and a little algebra, such as knowing that x² means x times x. Every new symbol is explained in words.</p>
<h2>What it does not do</h2><p>This is a first look at a few big ideas. It does not cover every rule or replace a course, and it has no long problem sets. For more puzzles to solve by drawing, see <a href="/math/">Juku-Style Math</a>.</p>
${nextBook("calculus")}
</section>`;

export const homeSection = () => `<section class="in wide" id="calculus"><h2>Calculus, for anyone starting again</h2>
<p>For grown-ups and high school students: the ideas behind the rules, one picture at a time. No memorizing.</p>
<div class="lcards duo">${["what-is-calculus", "why-x-squared-becomes-2x", "what-is-a-second-derivative", "what-is-e"].map((s) => ccard(lessons.find((x) => x.s === s))).join("")}</div>
<p><a class="btn" href="/calculus/">See all ${lessons.length} calculus lessons</a></p></section>`;
export const parentsSection = () => `<h2>Calculus lessons</h2><p>The ${lessons.length} <a href="/calculus/">calculus lessons</a> are written for adults who are learning again and for high school students. They explain derivatives, integrals and the number e with pictures.</p>`;

export function check() {
  const e = [], seen = new Set();
  for (const x of lessons) {
    const bad = (m) => e.push(`calculus/${x.s}: ${m}`);
    if (seen.has(x.s) || !/^[a-z0-9-]+$/.test(x.s)) bad("名前が重複か、使えない文字"); seen.add(x.s);
    for (const k of ["t", "d", "g", "big", "fig", "cap", "st", "sy", "ex", "life", "mix", "q", "k"]) if (!x[k]) bad(k + " が無い");
    if (x.d.length > 170) bad(`説明文が長い (${x.d.length})`);
    if (x.g[1].length !== 3 || !(x.g[2] in x.g[1])) bad("予想の選択肢がおかしい");
    if (x.st.length !== 4 || x.q.length !== 3) bad("しくみ4つ・問題3つになっていない");
    if (x.w && !WIDGET[x.w]) bad("動かせる図の名前が違う: " + x.w);
    if (/NaN|undefined/.test(x.fig() + (x.fig2 ? x.fig2() : ""))) bad("図に NaN か undefined");
    for (const t of [x.g[3], x.cap, plain(x.st.flat().join(" ")), ...x.ex[1], ...x.q.flat()]) for (const s of badSums(t)) bad("計算が合わない: " + s);
  }
  return e;
}

// [URL, HTML, sitemap に載せる画像, 日付]
export const pages = (cfg) => [
  ["/calculus/", shell({ title: `Calculus from Scratch: ${lessons.length} free lessons in pictures`, desc: `Relearn calculus with pictures and plain words: what derivatives and integrals mean, why x² becomes 2x, and what e is. ${lessons.length} free lessons for adults and high school students.`, path: "/calculus/", main: hub(), cfg, og: "/og/calculus.png", scripts: ["lesson"], ld: [{ "@context": "https://schema.org", "@type": "ItemList", itemListElement: lessons.map((x, i) => ({ "@type": "ListItem", position: i + 1, url: SITE + url(x), name: x.t })) }, crumbs([["Home", "/"], HUB])] }), ["/og/calculus.png"], DATE],
  ...lessons.map((x) => [url(x), lessonPage(x, cfg), [`/og/calculus-${x.s}.png`], DATE]),
];
export const ogJobs = [...lessons.map((x) => ["calculus-" + x.s, x.t, `Calculus from Scratch  ${x.no}`, x.fig()]), ["calculus", "Calculus from Scratch: the ideas, in pictures", `${lessons.length} free lessons`, lessons[2].fig()]];
