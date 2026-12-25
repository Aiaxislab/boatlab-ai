// 算数（塾マス）のページの型と点検。1課 = 予想 → ポイント → 考え方 → 例題 → まとめ → 練習問題（全問に解き方つき）
import { SITE, ORG, shell, crumbs, esc, guessBox, readMore, quizLd } from "../page.mjs";
import lessons from "./lessons.mjs";
import problems from "./problems.mjs";
import { fig, card } from "./figs.mjs";

export { lessons, card };
const total = Object.values(problems).flat().length;
const url = (x) => `/math/${x.s}/`, dash = (g) => g.replace("-", "&ndash;");
const figure = (d) => { const [s, h] = fig(d); return `<figure class="mfig"><svg viewBox="0 0 480 ${h}" role="img" aria-label="${esc("Diagram: " + (d.caption || d.type))}">${s}</svg>${d.caption ? `<figcaption>${esc(d.caption)}</figcaption>` : ""}</figure>`; };
const steps = (a) => `<ol class="solve">${a.map((t) => `<li>${esc(t)}</li>`).join("")}</ol>`;
const ul = (a) => `<ul>${a.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;
const age = (g) => `<span class="age">${/\+/.test(g) ? "Age" : "Ages"} ${dash(g)}</span>`;

export const mcard = (x) => `<a class="lcard" href="${url(x)}" data-id="math-${x.s}"><img src="/thumbs/math-${x.s}.svg" alt="" width="480" height="280" loading="lazy" decoding="async"><span>Math ${x.no} &middot; Ages ${dash(x.ages)}</span><h3>${esc(x.t)}</h3></a>`;

const SETS = { 1: ["Level 1: with a picture", "Copy the picture, then fill in each question mark."], 2: ["Level 2: draw your own", "Sketch the picture first. A rough one is fine."], 3: ["Level 3: one more twist", "There is an extra step, so say your plan before you calculate."] };
const MIXED = { 1: ["Set A: problems 1 to 15", "Name the method before you calculate."], 2: ["Set B: problems 16 to 30", "These are the harder ones from each lesson."] };

function practice(x) {
  const ps = problems[x.s], sets = x.clues ? MIXED : SETS; let n = 0;
  return `<section class="sec" id="practice"><h2>${ps.length} practice problems</h2><p>Work on paper, then open the answer to see every step.</p>
${Object.entries(sets).map(([lv, [h, p]]) => `<h3>${h}</h3><p class="muted">${p}</p><ol class="prob" start="${n + 1}">${ps.filter((q) => q.level === +lv).map((q) => { n++; const m = q.method && lessons.find((l) => l.s === q.method); return `<li><p>${esc(q.q)} ${age(q.age)}</p>${q.fig ? figure(q.fig) : ""}<details><summary>Answer to problem ${n}</summary><p class="a">${esc(q.a)}</p>${steps(q.steps)}${m ? `<p>Method: <a href="${url(m)}">Math ${m.no}, ${esc(m.t)}</a></p>` : ""}</details></li>`; }).join("")}</ol>`).join("\n")}</section>`;
}

export function mathBody(x) {
  return `${guessBox(x.g)}
<p class="point"><span>Key point</span>${esc(x.tag)}</p>
<section class="sec"><h2>When to use it</h2><p>${esc(x.when)}</p>
${x.clues ? `<div class="scroll"><table class="clues"><thead><tr><th>Clue words</th><th>Method</th><th>Picture</th></tr></thead><tbody>${x.clues.map(([c, p], i) => `<tr><td>${esc(c)}</td><td><a href="${url(lessons[i])}">${lessons[i].no}. ${esc(lessons[i].t)}</a></td><td>${esc(p)}</td></tr>`).join("")}</tbody></table></div>` : ""}</section>
<section class="sec"><h2>Two ways to think</h2><div class="ways"><div><h3>The usual way</h3><p>${esc(x.usual)}</p></div><div><h3>The juku way</h3><p>${esc(x.juku)}</p></div></div><p>${esc(x.payoff)}</p></section>
<section class="sec"><h2>The big idea in one picture</h2><p>${esc(x.picture)}</p>${figure(x.fig)}<p>${esc(x.solve)}</p>
<div class="math"><p><b>Rule.</b> ${esc(x.rule)}</p></div></section>
${x.ex.length ? `<section class="sec"><h2>${x.ex.length} worked examples</h2>${x.ex.map((e, i) => `<div class="example"><h3>Example ${i + 1} ${age(e.age)}</h3><p>${esc(e.q)}</p>${figure(e.fig)}${steps(e.steps)}<p class="a">Answer: ${esc(e.a)}</p><p class="tip"><b>For parents:</b> ${esc(e.tip)}</p></div>`).join("")}</section>` : ""}
<section class="sec"><h2>Remember, and watch out</h2><div class="ways"><div><h3>Remember</h3>${ul(x.remember)}</div><div><h3>Common mistakes</h3>${ul(x.watch)}</div></div></section>
${x.romaji ? `<aside class="japan"><h2>Japan notebook</h2><p>In Japan this kind of problem is called <b>${esc(x.romaji)}</b> (<span lang="ja">${esc(x.kanji)}</span>), or ${esc(x.mean)}. Students often meet it in <i>juku</i>, the classes many of them take after school.</p></aside>` : ""}
${x.quick.length ? `<section class="sec check"><h2>Quick check</h2>${x.quick.map(([q, a], i) => `<details><summary>Q${i + 1}. ${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}</section>` : ""}
${practice(x)}`;
}

const HUB = ["Math", "/math/"];

function lessonPage(x, cfg) {
  const i = lessons.indexOf(x), prev = lessons[i - 1], next = lessons[i + 1], path = url(x), rel = [1, 2, 3].map((d) => lessons[(i + d) % lessons.length]);
  const ld = [{ "@context": "https://schema.org", "@type": ["LearningResource", "Article"], headline: x.t, name: x.t, description: x.d, url: SITE + path, image: `${SITE}/og/math-${x.s}.png`, inLanguage: "en", isAccessibleForFree: true, learningResourceType: ["Lesson", "Practice problem"], typicalAgeRange: x.ages, about: "Math word problems", teaches: x.rule, author: ORG, publisher: ORG, datePublished: cfg.date, dateModified: cfg.date }, crumbs([["Home", "/"], HUB, [x.t, path]]), ...(x.quick.length ? [quizLd(x.t, "Mathematics", x.ages, x.quick)] : [])];
  return shell({ title: `${x.t}${x.romaji ? ": the Japanese picture method" : ""}`, desc: x.d, path, cfg, ld, og: `/og/math-${x.s}.png`, scripts: ["lesson"], main: `<article class="in lesson" data-id="math-${x.s}">
<nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a> &rsaquo; <a href="/math/">Math word problems</a></nav>
<header class="lhead"><p class="no">Math ${x.no}</p><h1>${esc(x.t)}</h1><p class="meta">Suggested for ages ${dash(x.ages)} and curious adults &middot; <a href="#practice">${problems[x.s].length} practice problems</a></p></header>
${mathBody(x)}
${readMore(x.more)}
<p class="stampbox"><button type="button" class="btn" data-stamp hidden>I can draw this one. Stamp it!</button></p>
<nav class="pn" aria-label="Previous and next lesson">${prev ? `<a href="${url(prev)}"><small>Previous</small>${esc(prev.t)}</a>` : "<span></span>"}${next ? `<a href="${url(next)}"><small>Next</small>${esc(next.t)}</a>` : "<span></span>"}</nav>
<section><h2>More math lessons</h2><div class="lcards">${rel.map(mcard).join("")}</div></section>
<details class="parents"><summary>For parents and teachers</summary><p>School topics: ${esc(x.topics)}. Ask &ldquo;Can you draw it?&rdquo; before &ldquo;What is the answer?&rdquo; The ages are only a suggestion. You may print this page for your own home or class.</p></details>
</article>` });
}

const hub = () => `<section class="in wide">
<nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a></nav>
<h1>Juku-Style Math: Japanese word problems, solved with pictures</h1>
<p class="lead">You can add, subtract, multiply and divide, but a word problem still looks like a wall. Students in Japan learn a small set of pictures that turn the story into simple arithmetic. Here are ${lessons.length} lessons and ${total} practice problems, all with step-by-step answers.</p>
<a class="btn" href="${url(lessons[0])}">Start at Math 1</a>
<div class="lcards mathcards">${lessons.map(mcard).join("")}</div>
<h2>What is juku math?</h2>
<p><i>Juku</i> (say &ldquo;joo-koo&rdquo;) are the after-school classes that many students in Japan take. Their word problems are known for being a bit like brain teasers: the arithmetic is simple, but you have to find the trick. Each type of problem has its own name, such as crane-and-turtle math, and its own picture.</p>
<p>If you have used <b>bar models</b> or <b>tape diagrams</b> at school, some of the pictures will look familiar. These lessons are our own, written for this site.</p>
<h2>How to use the lessons</h2><ol><li>Make a guess before you read the explanation.</li><li>Follow the worked examples and find each number in the picture.</li><li>Solve the practice problems on paper. Every problem shows a suggested age.</li><li>Come back a week later and solve the ones you missed.</li></ol>
<p>New to this? Lessons 1 to 4 need only whole-number arithmetic. Lessons 5 to 10 use speed, ratios and percents. Lesson 11 turns the pictures into algebra, and Lesson 12 mixes everything.</p>
<h2>More math in pictures</h2><p><a href="/money/">Money Math</a> covers percentages, interest and loans. <a href="/calculus/">Calculus from Scratch</a> is a first look at derivatives and integrals, for adults and high school students.</p>
</section>`;

const sample = lessons.find((x) => x.s === "heads-and-legs-problems");
export const homeSection = () => `<section class="in wide" id="math"><h2>Japanese juku-style math</h2>
<div class="split"><div><p>In Japan, many students go to <i>juku</i> (say &ldquo;joo-koo&rdquo;), classes they take after school. The word problems there are a bit like brain teasers: simple arithmetic, but you have to find the trick. And the trick is usually a picture.</p>
<p>Here you can work through that style of math in English: ${lessons.length} lessons and ${total} practice problems, each with a step-by-step answer. If your class uses bar models or tape diagrams, some of it will look familiar.</p>
<a class="btn" href="/math/">See all math lessons</a></div>
${guessBox(sample.g, { title: "A juku classic", more: `<p><a href="${url(sample)}">See the picture that solves it</a></p>` })}</div>
<div class="lcards duo">${["meeting-and-chasing-problems", "clock-angle-problems", "fence-post-problems", "work-together-problems"].map((s) => mcard(lessons.find((x) => x.s === s))).join("")}</div></section>`;
export const parentsSection = () => `<h2>Math lessons</h2><p>The <a href="/math/">math lessons</a> teach ${lessons.length - 1} picture methods for word problems, plus a mixed set. Every problem has a suggested age and a step-by-step answer.</p><div class="scroll"><table><thead><tr><th>Math lesson</th><th>School topics</th></tr></thead><tbody>${lessons.map((x) => `<tr><td><a href="${url(x)}">${x.no}. ${esc(x.t)}</a></td><td>${esc(x.topics)}</td></tr>`).join("")}</tbody></table></div>`;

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
    for (const p of ps) { if (!p.q || !p.a || !p.steps.length || !p.age) bad("問題・答え・解き方・年齢のどれかが無い: " + p.q); if (!(p.level in (x.clues ? MIXED : SETS))) bad("level がおかしい: " + p.q); if (p.method && !lessons.some((l) => l.s === p.method)) bad("method のレッスンが無い: " + p.method); }
    for (const d of [x.fig, ...x.ex.map((q) => q.fig), ...ps.map((q) => q.fig).filter(Boolean)]) if (/NaN|undefined/.test(fig(d)[0])) bad("図に NaN か undefined: " + JSON.stringify(d));
    for (const t of [x.g[3], x.solve, x.usual, x.fig.caption, ...x.remember, ...x.watch, ...x.ex.flatMap((q) => [...q.steps, q.tip, q.fig.caption]), ...ps.flatMap((p) => p.steps)]) for (const s of badSums(t || "")) if (!x.usual.includes(s)) bad("計算が合わない: " + s);
  }
  return e;
}

// [URL, HTML, sitemap に載せる画像]
export const pages = (cfg) => [
  ["/math/", shell({ title: `Juku-Style Math: ${total} Japanese word problems with answers`, desc: `${lessons.length} free lessons on the picture methods Japanese students use for word problems, with ${total} practice problems and step-by-step answers. Suggested for ages 8 to 13.`, path: "/math/", main: hub(), cfg, og: "/og/math.png", scripts: ["lesson"], ld: [{ "@context": "https://schema.org", "@type": "ItemList", itemListElement: lessons.map((x, i) => ({ "@type": "ListItem", position: i + 1, url: SITE + url(x), name: x.t })) }, crumbs([["Home", "/"], HUB])] }), ["/og/math.png"]],
  ...lessons.map((x) => [url(x), lessonPage(x, cfg), [`/og/math-${x.s}.png`]]),
];
export const ogJobs = [...lessons.map((x) => ["math-" + x.s, x.t, `Math ${x.no}  Juku-Style Math`, card(x.fig)]), ["math", "Word problems, solved with pictures", `${lessons.length} lessons, ${total} practice problems`, card(lessons[3].fig)]];
