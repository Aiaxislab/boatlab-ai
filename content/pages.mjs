// 課のほかのページの中身
import { NAME, SITE, ORG, crumbs, esc, icon, lcard, guessBox } from "./page.mjs";
import * as math from "./math/pages.mjs";
import courses from "./courses.mjs";
import * as books from "./books.mjs";

// トップの問いに付ける絵（引き出しの中の金属と木のスプーン。答えは見せない）
const spoons = `<svg viewBox="0 0 480 130" role="img" aria-label="A metal spoon and a wooden spoon side by side in a drawer"><rect x="4" y="4" width="472" height="122" rx="12" fill="#f3e4c3" stroke="#1c2433" stroke-width="3"/>${[[42, "#cfd6de", "metal"], [92, "#c98f52", "wood"]].map(([y, c, t]) => `<g stroke="#1c2433" stroke-width="3" fill="${c}"><rect x="140" y="${y - 6}" width="230" height="12" rx="6"/><ellipse cx="112" cy="${y}" rx="42" ry="20"/></g><text x="386" y="${y + 6}" font-size="19" font-weight="700" fill="#1c2433">${t}</text>`).join("")}</svg>`;

export function home(units, all) {
  const get = (s) => { const x = all.find((x) => x.s === s); if (!x) throw new Error("トップに出す課が無い: " + s); return x; };
  const cards = (...s) => `<div class="lcards duo">${s.map((s) => lcard(get(s))).join("")}</div>`;
  const hero = get("why-metal-feels-cold");
  return `<section class="hero"><div class="in wide two">
  <div><p class="eyebrow">Free for families, classrooms and curious adults</p>
  <h1>Everyday science and Japanese-style math, in pictures</h1>
  <p class="lead"><b>Let&rsquo;s explore how things work, understand why, and enjoy learning.</b></p>
  <p class="lead">Why does metal feel cold? What makes lightning? Small questions from daily life grow into curiosity and real understanding. For math, enjoy the brain-teaser word problems that students in Japan meet in after-school classes.</p>
  <a class="btn" href="/lessons/">Explore science</a><a class="btn ghost" href="/math/">Try juku math</a>
  <p class="sub">Suggested for ages 9 to 14, and for grown-ups who like to learn along. No sign-up.</p></div>
  ${guessBox(hero.g, { art: spoons, more: `<p><a href="/learn/${hero.s}/">See why, in one diagram</a></p>` })}
</div></section>
<section class="in wide"><h2>For parents and teachers: what this site is for</h2>
<div class="ways aims"><div><h3>Science: from &ldquo;why?&rdquo; to &ldquo;I get it&rdquo;</h3><p>Every lesson begins with something kids already see around them, like a bus that stops or a straw in a glass. We want that small question to grow into real understanding, and then into the next question.</p><p><a href="/lessons/">${all.length} science lessons</a></p></div>
<div><h3>Math: juku-style problems from Japan</h3><p>These are the word problems students in Japan meet in after-school classes called juku. They feel like brain teasers, and you solve them by drawing a picture.</p><p><a href="/math/">${math.lessons.length} math lessons</a>${courses.map((c) => ` &middot; <a href="/${c.id}/">${c.name}</a>`).join("")}</p></div></div>
<p>The lessons cover common school topics, with quiz answers on the page. See <a href="/parents">how to use them at home or in class</a>.</p></section>
<section class="in wide" id="science"><h2>Everyday questions, explained</h2>${cards("why-the-sky-is-blue", "what-causes-lightning", "why-you-stay-in-a-roller-coaster-loop", "why-you-lurch-when-a-bus-stops", "why-leaves-change-color", "why-salt-melts-ice", "how-hurricanes-get-power", "do-heavy-things-fall-faster")}
<p><a class="btn" href="/lessons/">See all ${all.length} science lessons</a></p></section>
${math.homeSection()}
${courses.map((c) => c.homeSection()).join("\n")}
${books.homeSection()}
<section class="in wide"><h2>How a lesson works</h2>
  <ol class="how"><li><b>Guess</b>Pick an answer before you know it. A wrong guess is a fine start.</li><li><b>See</b>Study the diagram and the key point.</li><li><b>Explain</b>Hide the key words with the red sheet, a trick from Japanese study guides, and say it yourself.</li></ol>
</section>
<section class="in wide" id="units"><h2>Science by topic</h2><div class="units">${units.map((u) => `<a href="/units/${u.id}/" style="--u:${u.color}">${icon(u.icon)}<div><h3>${u.no}. ${esc(u.title)}</h3><p>${esc(u.blurb)}</p><small>${u.lessons.length} lessons</small></div></a>`).join("")}</div></section>
<section class="in wide" id="quests"><h2>A little science from Japan</h2><p>How do you stay warm at a table, or cool down a whole street? Some answers from daily life in Japan.</p>${cards("how-a-kotatsu-keeps-you-warm", "why-pagodas-survive-earthquakes", "how-maglev-trains-float", "how-a-furoshiki-carries-a-bottle")}
<a class="quest-banner" href="/quests/why-uchimizu/"><b>Play a quest: why does splashing water cool a street?</b><span>A 5-minute interactive story about uchimizu, a summer custom in Japan.</span></a></section>`;
}

export const lessonsIndex = (units, all) => `<section class="in wide">
<h1>All ${all.length} science lessons</h1>
<p class="lead">Every lesson starts with a question about how something works. Read them in order like a book, or jump to whatever makes you curious.</p>
<div class="filter" hidden><label for="q">Find a lesson</label><input id="q" type="search" placeholder="magnet, rainbow, heart..." autocomplete="off"><label for="g">Ages</label><select id="g"><option value="">All</option><option value="9-11">9&ndash;11</option><option value="11-14">11&ndash;14</option></select><p id="count" role="status"></p></div>
${units.map((u) => `<section class="ublock" style="--u:${u.color}"><h2>${icon(u.icon)}<a href="/units/${u.id}/">${u.no}. ${esc(u.title)}</a></h2><ol class="toc">${u.lessons.map((x) => `<li data-id="${x.s}" data-g="${x.l}" data-w="${esc((x.t + " " + x.k.map((k) => k[0]).join(" ") + " " + u.title).toLowerCase())}"><span>${x.no}</span><a href="/learn/${x.s}/">${esc(x.t)}</a></li>`).join("")}</ol></section>`).join("")}
</section>`;

export const unitPage = (u, units) => { const i = units.indexOf(u), p = units[i - 1], n = units[i + 1]; return `<section class="in wide" style="--u:${u.color}">
<nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a> &rsaquo; <a href="/lessons/">All lessons</a></nav>
<h1 class="uh">${icon(u.icon)}Unit ${u.no}: ${esc(u.title)}</h1><p class="lead">${esc(u.blurb)}</p>
<div class="lcards">${u.lessons.map(lcard).join("")}</div>
<h2>What you will be able to explain</h2><ul class="can">${u.lessons.map((x) => `<li>${esc(x.big)}</li>`).join("")}</ul>
<nav class="pn" aria-label="Previous and next unit">${p ? `<a href="/units/${p.id}/"><small>Previous unit</small>${esc(p.title)}</a>` : "<span></span>"}${n ? `<a href="/units/${n.id}/"><small>Next unit</small>${esc(n.title)}</a>` : "<span></span>"}</nav>
</section>`; };

export function wordsPage(all) {
  const m = new Map();
  for (const x of all) for (const [w, d] of x.k) { const k = w.toLowerCase(); if (!m.has(k)) m.set(k, { w, d, x: [] }); m.get(k).x.push(x); }
  const list = [...m.values()].sort((a, b) => a.w.localeCompare(b.w, "en", { sensitivity: "base" }));
  return { n: list.length, html: `<section class="in"><h1>Key words</h1><p class="lead">${list.length} science words in plain English. Each one links to the lesson that explains it.</p><dl class="words big">${list.map((e) => `<div><dt>${esc(e.w)}</dt><dd>${esc(e.d)}. ${e.x.map((x) => `<a href="/learn/${x.s}/">${esc(x.t)}</a>`).join(" &middot; ")}</dd></div>`).join("")}</dl></section>` };
}

// 打ち水のクエスト。検索向けの構造化データつき
export const questLd = (title, desc, path, date) => [{ "@context": "https://schema.org", "@type": "LearningResource", name: title, description: desc, url: SITE + path, image: `${SITE}/og/why-sweat-cools-you.png`, inLanguage: "en", isAccessibleForFree: true, learningResourceType: "Interactive story", typicalAgeRange: "9-14", about: "Evaporation", publisher: ORG, datePublished: date }, crumbs([["Home", "/"], [title, path]])];

export const quest = `<section class="in quest">
  <nav class="crumb" aria-label="Breadcrumb"><a href="/">Home</a></nav>
  <p class="eyebrow">Interactive quest &middot; Water &amp; heat &middot; about 5 minutes</p>
  <h1>Why does splashing water cool a street?</h1>
  <p class="lead">In Japan, people sprinkle water outside their doors on hot summer days. It is called <b>uchimizu</b>. Does it really work?</p>
  <ol class="steps" aria-label="Quest steps"><li>Guess</li><li>Play</li><li>Explain</li></ol>
  <div id="quest" class="panel"><noscript>This quest needs JavaScript. You can also read the lesson <a href="/learn/why-sweat-cools-you/">Why does sweat cool you down?</a></noscript></div>
  <details class="parents"><summary>Notes for grown-ups</summary>
    <p><b>The idea:</b> liquid water needs energy to turn into vapor. It takes much of that heat from whatever it is sitting on, so the surface cools.</p>
    <p><b>Limits:</b> under strong midday sun the water dries quickly, so the effect is short, and the air can feel muggy. Morning, evening and shade usually work better.</p>
    <p><b>Ask your child:</b> &ldquo;Why do you feel chilly when you get out of a pool?&rdquo;</p>
  </details>
  <p>Read next: <a href="/learn/why-sweat-cools-you/">Why does sweat cool you down?</a></p>
</section>`;

export const simple = (units, all, cfg) => ({
  about: ["About", `Who makes ${NAME}, and how the lessons are made.`, `<h1>About</h1>
<p>${NAME} is a free collection of picture lessons about how everyday things work. There is math as well: Japanese-style word problems, the math of money, and a first look at calculus. The idea is simple: explore, understand why, and enjoy learning. It is for anyone who is curious, adults included, and we suggest it for students of about 9 to 14, wherever they go to school. The layout is inspired by Japanese study guides: one question per lesson, a labeled diagram, a key point, and key words you can hide with a red sheet.</p>
<h2>Who makes it</h2><p>It is run by <b>Jitsuyo Learning Institute</b> (実用学習研究所), a small independent project in Japan.</p>
<h2>Made for readers around the world</h2><p>The lessons use metric units and plain English, and they are not tied to one country's school system. Things that differ from place to place, such as the voltage at home, are described as examples. The Japan notebook adds a small story from where the site is made.</p>
<h2>How the lessons are made</h2><p>The text and diagrams are created with the help of AI, and the operator looks them over. Pictures that look like photos are AI-generated and labeled. Diagrams are simplified and usually not to scale. No outside expert has checked the lessons, so treat them as general reference: they may contain mistakes.</p>
<h2>Corrections</h2><p>We review the lessons from time to time and correct what we find. We do not run a question or feedback service. For privacy and legal matters, see <a href="/contact">Contact</a>.</p>`],
  parents: ["For parents and teachers", `How to use ${NAME} at home or in class, what kind of information it is, and the school topics each unit covers.`, `<h1>For parents and teachers</h1>
<p>${NAME} is built around one habit: <b>make a prediction before you look up the answer.</b> A wrong guess is a good start, because it gives the explanation something to correct.</p>
<h2>How to use one lesson</h2><ol><li>Read the question together and let your child choose A, B or C. Ask why.</li><li>Cover the text and let them explain the diagram.</li><li>Read the steps, then switch on the red sheet to hide key words and say them aloud.</li><li>Finish with the three questions.</li></ol>
<h2>What this site is</h2><p>The lessons explain how things work, with words and diagrams only. They are general reference and may contain mistakes, so please check important facts in a textbook or another source.</p>
<h2>Where it fits at school</h2><p>Countries teach these topics in different years and under different names, so match a unit by its topic, not by a school year. The ages on each lesson are only a suggestion.</p>
<div class="scroll"><table><thead><tr><th>Unit</th><th>Subject and topics</th></tr></thead><tbody>${units.map((u) => `<tr><td><a href="/units/${u.id}/">${esc(u.title)}</a></td><td>${esc(u.topics)}</td></tr>`).join("")}</tbody></table></div>
${math.parentsSection()}
${courses.map((c) => c.parentsSection()).join("\n")}
<h2>Privacy</h2><p>No accounts and no names. Stamps are saved only in your own browser. See the <a href="/privacy">privacy policy</a>.</p>`],
  privacy: ["Privacy policy", `What ${NAME} does and does not collect.`, `<h1>Privacy policy</h1>
<p>This site is run by Jitsuyo Learning Institute (実用学習研究所). Adults and children read it, and we treat the whole site as directed to children. It has no accounts, and it does not ask for names, ages, photos or addresses.</p>
<h2>Saved in your browser</h2><p>Which lessons and quests you finished is stored in your own browser (local storage). It is not sent to us. Clearing your browser data removes it.</p>
<h2>Server logs</h2><p>Our hosting provider, Cloudflare, processes technical data such as IP address, browser type and access time. This data is used only to deliver the pages, to keep the site secure and working, and to count visits as described below. We do not use it to contact anyone, to build a profile of a person or to aim ads at a person, and we do not combine it with other information. Cloudflare may process it in other countries.</p>
<h2>Email</h2><p>There are no forms or comments on this site. The <a href="/contact">contact address</a> is only for grown-ups with a privacy or legal request. Mail arrives in a Gmail inbox, a service of Google. We use it only to handle the request. We do not add you to any mailing list. We delete a message when we no longer need it for that purpose. If we notice that a message came from a child, we delete it.</p><p>Parents and guardians can ask us to show or delete personal information about their child. See "Questions from parents" below.</p>
<h2>Counting visits</h2><p>We want to know how many visits the site gets and which topics people like, so that we can decide what to write next. For this we use Cloudflare Web Analytics. It gives us totals only, such as visits per page, country, type of device and browser, and the site a visit came from.</p>
<ul><li>We look at readers as a whole, never at one person. We do not try to find out who you are.</li><li>We do not build profiles of your interests or follow you on other sites.</li><li>We do not ask for your age or guess it.</li><li>Cloudflare states that it does not use cookies or browser storage for these counts and does not track people over time by IP address. Read <a href="https://blog.cloudflare.com/privacy-first-web-analytics">how Cloudflare describes it</a>.</li></ul>
<h2>Ads</h2>${cfg.adsOn ? `<p>This site shows ads from Google AdSense, which help keep it free. They appear in one separate area marked &ldquo;Advertisements&rdquo;, below the end of a page and never inside a lesson. We ask Google to treat every ad request as child-directed and to send only non-personalized ads. Google states that personalized advertising and remarketing are then turned off.</p><p>To show and measure ads, Google may still use cookies or similar identifiers, for example to limit how often an ad appears, to count ads in total and to prevent fraud. Google explains this at <a href="https://policies.google.com/technologies/partner-sites">How Google uses information from sites that use its services</a>. A grown-up can block or delete cookies in the browser settings.</p>` : `<p>This site currently shows no ads from other companies. If that changes, we will update this page first. Any ads would be requested as child-directed, without interest-based targeting, and kept in one marked area below the end of a page.</p>`}
${cfg.books ? `<p>The page <a href="/books/">Our Books</a> advertises books by the makers of this site. Its links open Amazon.com, which has its own privacy policy. We do not receive information about who clicks or buys.</p>` : ""}
<h2>Questions from parents</h2><p>Write to <a href="mailto:ohmizuao.artemis@gmail.com">ohmizuao.artemis@gmail.com</a> with "Privacy" in the subject line. We respond to requests about a child's personal information. Depending on where you live, the law may give you further rights, such as the right to complain to your data protection authority.</p>
<p class="muted">Updated: December 2026</p>`],
  terms: ["Terms of use", `Terms of use for ${NAME}.`, `<h1>Terms of use</h1>
<p>By using this site you agree to these terms.</p>
<h2>For reading and learning</h2><p>The lessons explain ideas. They are general reference. They are not instructions for doing, repairing or building anything, and they are not professional, financial, safety or medical advice. In an emergency, or for safety rules, follow your local authorities and emergency services. How you use the information is your own choice and responsibility. For children, that choice belongs to a parent or guardian.</p>
<h2>No guarantees</h2><p>The content is made with the help of AI. We try to be accurate, but it may contain mistakes. The site is provided as it is, and we make no promise that it is correct, complete, up to date or suitable for a particular purpose. Please check anything important with another source. Diagrams and interactive models are simplified models, not real measurements. To the extent the law allows, we are not liable for loss, injury or damage that comes from using the site or relying on it. Nothing here limits liability that the law does not allow us to limit.</p>
<h2>Links and names</h2><p>Some pages link to other websites. We do not control them and are not responsible for them. Product, company and place names belong to their owners. We mention them only to explain something, and they do not mean that the owners support this site.</p>
<h2>Content</h2><p>You may use and print the lessons at home and in your own classroom. Please do not republish or sell them without permission. If you think something here uses your work without permission, please <a href="/contact">tell us</a> and we will look into it.</p>
<h2>Law</h2><p>The laws of Japan apply to these terms. This does not take away any protection that the law of your own country gives you as a consumer.</p>
<h2>Changes</h2><p>We may change the site or these terms at any time.</p>
<p class="muted">Updated: December 2026</p>`],
  contact: ["Contact", `Contact address for privacy and legal requests about ${NAME}.`, `<h1>Contact</h1>
<p>Thank you for visiting. This site is made to be read freely, with no sign-up, no forms and no comments.</p>
<h2>Privacy and legal requests</h2><p>If you are a parent or guardian asking about your child's personal information, or you have a legal or copyright notice, please write to <a href="mailto:ohmizuao.artemis@gmail.com">ohmizuao.artemis@gmail.com</a> with "Privacy" or "Legal" in the subject line. We will respond to these. Please include only the details we need to handle your request.</p>
<h2>Other messages</h2><p>We are a very small team, so we are sorry that we cannot answer questions, comments, requests or offers. Thank you for understanding.</p>
<p class="muted">This address is for grown-ups. Children: please do not email us.</p>`],
  404: ["Page not found", "Page not found.", `<h1>Page not found</h1><p>Guess where it went? Try the <a href="/">home page</a> or <a href="/lessons/">all lessons</a>.</p>`],
});
