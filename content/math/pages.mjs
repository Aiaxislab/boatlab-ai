// 算数（塾マス）のページの型と点検。1課 = 予想 → ポイント → 考え方 → 例題 → まとめ → 練習問題（全問に解き方つき）
import { SITE, shell, crumbs, esc } from "../page.mjs";
import lessons from "./lessons.mjs";
import problems from "./problems.mjs";
import { fig, card } from "./figs.mjs";

export { lessons, card };
const total = Object.values(problems).flat().length;
const url = (x) => `/math/${x.s}/`, dash = (g) => g.replace("-", "&ndash;");
const figure = (d) => { const [s, h] = fig(d); return `<figure class="mfig"><svg viewBox="0 0 480 ${h}" role="img" aria-label="${esc("Diagram: " + (d.caption || d.type))}">${s}</svg>${d.caption ? `<figcaption>${esc(d.caption)}</figcaption>` : ""}</figure>`; };
const steps = (a) => `<ol class="solve">${a.map((t) => `<li>${esc(t)}</li>`).join("")}</ol>`;
const ul = (a) => `<ul>${a.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;
const grade = (g) => `<span class="grade">Grade ${esc(g)}</span>`;

export const mcard = (x) => `<a class="lcard" href="${url(x)}" data-id="math-${x.s}"><img src="/thumbs/math-${x.s}.svg" alt="" width="480" height="280" loading="lazy" decoding="async"><span>Math ${x.no} &middot; Grades ${dash(x.grades)}</span><h3>${esc(x.t)}</h3></a>`;

const SETS = { 1: ["Level 1: with a picture", "Copy the picture, then fill in each question mark."], 2: ["Level 2: draw your own", "Sketch the picture first. A rough one is fine."], 3: ["Level 3: one more twist", "There is an extra step, so say your plan before you calculate."] };
const MIXED = { 1: ["Set A: problems 1 to 15", "Name the method before you calculate."], 2: ["Set B: problems 16 to 30", "These are the harder ones from each lesson."] };

function practice(x) {
  const ps = problems[x.s], sets = x.clues ? MIXED : SETS; let n = 0;
  return `<section class="sec" id="practice"><h2>${ps.length} practice problems</h2><p>Work on paper, then open the answer to see every step.</p>
${Object.entries(sets).map(([lv, [h, p]]) => `<h3>${h}</h3><p class="muted">${p}</p><ol class="prob" start="${n + 1}">${ps.filter((q) => q.level === +lv).map((q) => { n++; const m = q.method && lessons.find((l) => l.s === q.method); return `<li><p>${esc(q.q)} ${grade(q.grade)}</p>${q.fig ? figure(q.fig) : ""}<details><summary>Answer to problem ${n}</summary><p class="a">${esc(q.a)}</p>${steps(q.steps)}${m ? `<p>Method: <a href="${url(m)}">Math ${m.no}, ${esc(m.t)}</a></p>` : ""}</details></li>`; }).join("")}</ol>`).join("\n")}</section>`;
}

export function mathBody(x) {
  return `<section class="sec guessbox" data-answer="${x.g[2]}">
  <h2>Guess first</h2>
  <p class="q">${esc(x.g[0])}</p>
  <div class="opts">${x.g[1].map((o, i) => `<button type="button" class="choice" data-i="${i}">${"ABC"[i]}. ${esc(o)}</button>`).join("")}</div>
  <details class="ans"><summary>Show the answer</summary><p><b>${"ABC"[x.g[2]]}. ${esc(x.g[1][x.g[2]])}</b></p><p>${esc(x.g[3])}</p></details>
</section>
<p class="point"><span>Key point</span>${esc(x.tag)}</p>
<section class="sec"><h2>When to use it</h2><p>${esc(x.when)}</p>
${x.clues ? `<div class="scroll"><table class="clues"><thead><tr><th>Clue words</th><th>Method</th><th>Picture</th></tr></thead><tbody>${x.clues.map(([c, p], i) => `<tr><td>${esc(c)}</td><td><a href="${url(lessons[i])}">${lessons[i].no}. ${esc(lessons[i].t)}</a></td><td>${esc(p)}</td></tr>`).join("")}</tbody></table></div>` : ""}</section>
<section class="sec"><h2>Two ways to think</h2><div class="ways"><div><h3>The usual way</h3><p>${esc(x.usual)}</p></div><div><h3>The juku way</h3><p>${esc(x.juku)}</p></div></div><p>${esc(x.payoff)}</p></section>
<section class="sec"><h2>The big idea in one picture</h2><p>${esc(x.picture)}</p>${figure(x.fig)}<p>${esc(x.solve)}</p>
<div class="math"><p><b>Rule.</b> ${esc(x.rule)}</p></div></section>
${x.ex.length ? `<section class="sec"><h2>${x.ex.length} worked examples</h2>${x.ex.map((e, i) => `<div class="example"><h3>Example ${i + 1} ${grade(e.grade)}</h3><p>${esc(e.q)}</p>${figure(e.fig)}${steps(e.steps)}<p class="a">Answer: ${esc(e.a)}</p><p class="tip"><b>For parents:</b> ${esc(e.tip)}</p></div>`).join("")}</section>` : ""}
<section class="sec"><h2>Remember, and watch out</h2><div class="ways"><div><h3>Remember</h3>${ul(x.remember)}</div><div><h3>Common mistakes</h3>${ul(x.watch)}</div></div></section>
${x.romaji ? `<aside class="japan"><h2>Japan notebook</h2><p>In Japan this kind of problem is called <b>${esc(x.romaji)}</b> (<span lang="ja">${esc(x.kanji)}</span>), or ${esc(x.mean)}. Students often meet it in <i>juku</i>, the classes many of them take after school.</p></aside>` : ""}
<div class="ad-slot" data-ad="lesson" hidden></div>
${x.quick.length ? `<section class="sec check"><h2>Quick check</h2>${x.quick.map(([q, a], i) => `<details><summary>Q${i + 1}. ${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>` : ""}
${practice(x)}`;
}

const who = { "@type": "Organization", name: "Jitsuyo Learning Institute", alternateName: "実用学習研究所", url: SITE + "/" };
const HUB = ["Math", "/math/"], CCSS = "Standards are from the Common Core State Standards. &copy; Copyright 2010 National Governors Association Center for Best Practices and Council of Chief State School Officers. All rights reserved. Matching lessons to standards is our own reading.";

function lessonPage(x, cfg) {
  const i = lessons.indexOf(x), prev = lessons[i - 1], next = lessons[i + 1], path = url(x), rel = [1, 2, 3].map((d) => lessons[(i + d) % lessons.length]);
  const ld = [{ "@context": "https://schema.org", "@type": ["LearningResource", "Article"], headline: x.t, name: x.t, description: x.d, url: SITE + path, image: `${SITE}/og/math-${x.s}.png`, inLanguage: "en", isAccessibleForFree: true, learningResourceType: ["Lesson", "Practice problem"], educationalLevel: `Grades ${x.grades}`, typicalAgeRange: "8-", about: "Math word problems", teaches: x.rule, author: who, publisher: who, datePublished: cfg.date, dateModified: cfg.date }, crumbs([["Home", "/"], HUB, [x.t, path]])];
  return shell({ title: `${x.t}${x.romaji ? ": the Japanese picture method" : ""} | Guess First Global`, desc: x.d, path, cfg, ld, og: `/og/math-${x.s}.png`, scripts: ["lesson"], main: `<article class="in lesson" data-id="math-${x.s}">
<nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a> &rsaquo; <a href="/math/">Math word problems</a></nav>
<header class="lhead"><p class="no">Math ${x.no}</p><h1>${esc(x.t)}</h1><p class="meta">Suggested for grades ${dash(x.grades)} and curious adults &middot; <a href="#practice">${problems[x.s].length} practice problems</a></p></header>
${mathBody(x)}
<p class="stampbox"><button type="button" class="btn" data-stamp hidden>I can draw this one. Stamp it!</button></p>
<nav class="pn" aria-label="Previous and next lesson">${prev ? `<a href="${url(prev)}"><small>Previous</small>${esc(prev.t)}</a>` : "<span></span>"}${next ? `<a href="${url(next)}"><small>Next</small>${esc(next.t)}</a>` : "<span></span>"}</nav>
<div class="ad-slot" data-ad="lessonEnd" hidden></div>
<section><h2>More math lessons</h2><div class="lcards">${rel.map(mcard).join("")}</div></section>
<details class="parents"><summary>For parents and teachers</summary><p>${x.ccss ? `Related US math standards: ${esc(x.ccss)}. ` : ""}Ask &ldquo;Can you draw it?&rdquo; before &ldquo;What is the answer?&rdquo; Grade labels are suggestions. You may print this page for your own home or class.</p>${x.ccss ? `<p class="muted">${CCSS}</p>` : ""}</details>
</article>` });
}

const hub = () => `<section class="in wide">
<nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a></nav>
<h1>Juku Math: word problems, solved with pictures</h1>
<p class="lead">You can add, subtract, multiply and divide, but a word problem still looks like a wall. Students in Japan learn a small set of pictures that turn the story into simple arithmetic. Here are ${lessons.length} lessons and ${total} practice problems, all with step-by-step answers.</p>
<a class="btn" href="${url(lessons[0])}">Start at Math 1</a>
<div class="lcards mathcards">${lessons.map(mcard).join("")}</div>
<h2>How to use the lessons</h2><ol><li>Make a guess before you read the explanation.</li><li>Follow the worked examples and find each number in the picture.</li><li>Solve the practice problems on paper. Every problem shows a suggested US grade.</li><li>Come back a week later and solve the ones you missed.</li></ol>
<p>New to this? Lessons 1 to 4 need only whole-number arithmetic. Lessons 5 to 10 use speed, ratios and percents. Lesson 11 turns the pictures into algebra, and Lesson 12 mixes everything.</p>
<div class="ad-slot" data-ad="lessonEnd" hidden></div>
</section>`;

export const homeSection = () => `<section class="in wide" id="math"><h2>Math word problems, solved with pictures</h2><p>Chickens and rabbits, trees on a road, two people walking toward each other: ${lessons.length} picture methods from Japan, with ${total} practice problems. <a href="/math/">See all math lessons</a></p><div class="lcards">${[0, 3, 5, 8].map((i) => mcard(lessons[i])).join("")}</div></section>`;
export const parentsSection = () => `<h2>Math lessons</h2><p>The <a href="/math/">math lessons</a> teach ${lessons.length - 1} picture methods for word problems, plus a mixed set. Every problem has a suggested US grade and a step-by-step answer.</p><div class="scroll"><table><thead><tr><th>Math lesson</th><th>Related Common Core standards</th></tr></thead><tbody>${lessons.filter((x) => x.ccss).map((x) => `<tr><td><a href="${url(x)}">${x.no}. ${esc(x.t)}</a></td><td>${esc(x.ccss)}</td></tr>`).join("")}</tbody></table></div><p class="muted">${CCSS}</p>`;

lessons.forEach((x, i) => { x.no = i + 1; });

// ---- 点検 ----
// 「a × b = c」の形の途中式をすべて計算し直す。5 5/11 のような帯分数や、9x + 9 のような文字を含む式は飛ばす
export function badSums(text) {
  const out = [], t = text.replace(/(\d),(?=\d{3})/g, "$1").replace(/[$¢°]/g, "");
  for (const m of t.matchAll(/(?<![\w./%]|[×÷+−=] )\d+(?:\.\d+)?%?(?: [×÷+−=] \d+(?:\.\d+)?%?)+(?![\w/%]| \d+\/\d|\.\d)/g)) {
    const side = m[0].split(" = ").map((e) => { const p = e.split(" ").map((v) => (/%$/.test(v) ? parseFloat(v) / 100 : /\d/.test(v) ? parseFloat(v) : v)); for (const ops of ["×÷", "+−"]) for (let i = 1; i < p.length;) { if (!ops.includes(p[i])) { i += 2; continue; } const [a, o, b] = p.slice(i - 1, i + 2); p.splice(i - 1, 3, o === "×" ? a * b : o === "÷" ? a / b : o === "+" ? a + b : a - b); } return [p[0], /%/.test(e)]; });
    for (let i = 1; i < side.length; i++) { const [a, pa] = side[i - 1], [b, pb] = side[i]; if (Math.abs(a - b) > 1e-6 && !((pa || pb) && Math.abs(a - b * 100) < 1e-6)) { out.push(m[0]); break; } }
  }
  return out;
}

export function check() {
  const e = [], seen = new Set();
  for (const x of lessons) {
    const bad = (m) => e.push(`math/${x.s}: ${m}`), ps = problems[x.s] || [];
    if (seen.has(x.s) || !/^[a-z0-9-]+$/.test(x.s)) bad("名前が重複か、使えない文字"); seen.add(x.s);
    if (x.d.length > 170) bad(`説明文が長い (${x.d.length})`);
    if (x.g[1].length !== 3 || !(x.g[2] in x.g[1])) bad("予想の選択肢がおかしい");
    if (!ps.length || new Set(ps.map((p) => p.q)).size !== ps.length) bad("練習問題が無いか、重複");
    for (const p of ps) { if (!p.q || !p.a || !p.steps.length || !p.grade) bad("問題・答え・解き方・学年のどれかが無い: " + p.q); if (!(p.level in (x.clues ? MIXED : SETS))) bad("level がおかしい: " + p.q); if (p.method && !lessons.some((l) => l.s === p.method)) bad("method のレッスンが無い: " + p.method); }
    for (const d of [x.fig, ...x.ex.map((q) => q.fig), ...ps.map((q) => q.fig).filter(Boolean)]) if (/NaN|undefined/.test(fig(d)[0])) bad("図に NaN か undefined: " + JSON.stringify(d));
    for (const t of [x.g[3], x.solve, x.usual, x.fig.caption, ...x.remember, ...x.watch, ...x.ex.flatMap((q) => [...q.steps, q.tip, q.fig.caption]), ...ps.flatMap((p) => p.steps)]) for (const s of badSums(t || "")) if (!x.usual.includes(s)) bad("計算が合わない: " + s);
  }
  return e;
}

// [URL, HTML, sitemap に載せる画像]
export const pages = (cfg) => [
  ["/math/", shell({ title: `Juku Math: ${total} word problems solved with pictures | Guess First Global`, desc: `${lessons.length} free lessons on the picture methods Japanese students use for word problems, with ${total} practice problems and step-by-step answers. Grades 3 to 7.`, path: "/math/", main: hub(), cfg, og: "/og/math.png", scripts: ["lesson"], ld: [{ "@context": "https://schema.org", "@type": "ItemList", itemListElement: lessons.map((x, i) => ({ "@type": "ListItem", position: i + 1, url: SITE + url(x), name: x.t })) }, crumbs([["Home", "/"], HUB])] }), ["/og/math.png"]],
  ...lessons.map((x) => [url(x), lessonPage(x, cfg), [`/og/math-${x.s}.png`]]),
];
export const ogJobs = [...lessons.map((x) => ["math-" + x.s, x.t, `Math ${x.no}  Juku Math`, card(x.fig)]), ["math", "Word problems, solved with pictures", `${lessons.length} lessons, ${total} practice problems`, card(lessons[3].fig)]];
