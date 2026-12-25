// サイトを dist/ に作る： node content/build.mjs
//   content/units/*.mjs … 教材（1ファイル=1単元）   site/main/ … そのまま配る部品
//   site/main/photos/<課の名前>.jpg|png|webp を置くと、その課に自動で入る
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, readdirSync, existsSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import { join, dirname } from "node:path";
import { NAME, SITE, ORG, shell, crumbs, lessonPage, esc, plain } from "./page.mjs";
import * as pages from "./pages.mjs";
import * as math from "./math/pages.mjs";
import courses from "./courses.mjs";
import * as books from "./books.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), ".."), src = join(root, "site/main"), out = join(root, "dist"), udir = join(root, "content/units");
const errors = [];

// ---- 教材を読む ----
const units = [];
for (const f of readdirSync(udir).filter((f) => f.endsWith(".mjs")).sort()) units.push((await import(pathToFileURL(join(udir, f)))).default);
const all = [];
units.forEach((u, i) => { u.no = i + 1; u.lessons.forEach((x, k) => { x.no = `${i + 1}-${k + 1}`; x.u = u; all.push(x); }); });

// ---- 中身の点検 ----
const seen = new Set();
for (const x of all) {
  const bad = (m) => errors.push(`${x.s}: ${m}`);
  if (seen.has(x.s)) bad("名前が重複"); seen.add(x.s);
  if (!/^[a-z0-9-]+$/.test(x.s)) bad("名前に使えない文字");
  for (const k of ["t", "d", "g", "big", "fig", "cap", "st", "mix", "q", "k", "l"]) if (!x[k]) bad(k + " が無い");
  if (x.d.length > 170) bad(`説明文が長い (${x.d.length})`);
  if (x.g[1].length !== 3 || !(x.g[2] in x.g[1])) bad("予想の選択肢がおかしい");
  if (x.st.length !== 4 || x.q.length !== 3) bad("しくみ4つ・問題3つになっていない");
  if (x.tr) bad("実験の手順（tr）は載せない決まり");
  const said = [x.t, x.d, x.big, x.cap, ...x.g.flat(), ...x.st.flat(), ...(x.n || []), ...x.mix, x.jp || "", ...x.q.flat()].join(" ");
  const invite = said.match(/\b(try (it|this|these)\b|try at home|you will need|do it yourself|make your own|build your own|experiment with)/i);
  if (invite) bad(`「試してみよう」と読める言い方は載せない決まり: ${invite[0]}`);
  if (/NaN|undefined/.test(x.fig())) bad("図に NaN か undefined");
}

errors.push(...math.check(), ...courses.flatMap((c) => c.check()), ...books.check());

// ---- 設定 ----
const conf = readFileSync(join(src, "assets/config.js"), "utf8");
const adsClient = (conf.match(/^\s*client:\s*"([^"]*)"/m) || [])[1] || "", adsOn = /^\s*enabled:\s*true/m.test(conf);
if (adsClient && !/^ca-pub-\d{10,20}$/.test(adsClient)) errors.push("config.js の client は ca-pub- で始まる番号にする");
const hash = createHash("sha256");
for (const f of readdirSync(join(src, "assets")).sort()) hash.update(readFileSync(join(src, "assets", f)));
const cfg = { v: hash.digest("hex").slice(0, 8), adsClient, adsOn, books: books.any(), date: "2026-12-24" };

// ---- 書き出し ----
rmSync(out, { recursive: true, force: true });
cpSync(src, out, { recursive: true, filter: (p) => !p.startsWith(join(src, "photos")) });
const paths = [];
const put = (path, html, { index = true, images = [], date } = {}) => {
  const file = path.endsWith("/") ? join(out, path, "index.html") : join(out, path + ".html");
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, html);
  if (index) paths.push([path, images, date]);
};

// 写真（あれば）。sharp が使えるときは幅1200の webp に縮める
let sharp = null;
try { sharp = (await import("sharp")).default; } catch { /* 無くても元の画像のまま動く */ }
const photos = {}, pdir = join(src, "photos");
for (const f of existsSync(pdir) ? readdirSync(pdir) : []) {
  const m = f.match(/^([a-z0-9-]+)\.(jpe?g|png|webp)$/i);
  if (!m) continue;
  const x = all.find((x) => x.s === m[1].toLowerCase());
  if (!x) { errors.push(`photos/${f}: この名前の課が無い`); continue; }
  mkdirSync(join(out, "photos"), { recursive: true });
  let name = `${x.s}.${m[2].toLowerCase()}`, size = "";
  if (sharp) {
    name = `${x.s}.webp`;
    const r = await sharp(join(pdir, f)).rotate().resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 78 }).toFile(join(out, "photos", name));
    size = ` width="${r.width}" height="${r.height}"`;
  } else cpSync(join(pdir, f), join(out, "photos", name));
  const alt = (x.ph || x.t).replace(/,? ?(clean product photo|realistic (photo|image|astrophotography)|realistic).*$/i, "");
  photos[x.s] = { name, html: `<img src="/photos/${name}" alt="${esc(alt)}"${size} loading="lazy" decoding="async">` };
}

// 一覧で使う図（SVG）
mkdirSync(join(out, "thumbs"), { recursive: true });
for (const x of all) writeFileSync(join(out, "thumbs", x.s + ".svg"), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 280" width="480" height="280" font-family="system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif"><rect width="480" height="280" fill="#fff"/>${x.fig()}</svg>`);

for (const x of math.lessons) writeFileSync(join(out, "thumbs", `math-${x.s}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 280" width="480" height="280" font-family="system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif"><rect width="480" height="280" fill="#fff"/>${math.card(x.fig)}</svg>`);
for (const c of courses) for (const x of c.lessons) writeFileSync(join(out, "thumbs", `${c.id}-${x.s}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 280" width="480" height="280" font-family="system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif"><rect width="480" height="280" fill="#fff"/>${x.fig()}</svg>`);

const org = { "@context": "https://schema.org", "@type": "WebSite", name: NAME, alternateName: ["Journey to Why", "aiaxislab.win"], url: SITE + "/", inLanguage: "en", description: "Free picture lessons: everyday science, Japanese juku-style word problems, money math and calculus.", publisher: ORG };
const list = (xs) => ({ "@context": "https://schema.org", "@type": "ItemList", itemListElement: xs.map((x, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}/learn/${x.s}/`, name: x.t })) });
put("/", shell({ title: `Everyday Science & Japanese Math | ${NAME}`, desc: `Guess first, then see how it works. ${all.length} free science lessons in pictures, plus Japanese juku-style word problems, money math and calculus. No sign-up.`, path: "/", main: pages.home(units, all), cfg, ld: [org], scripts: ["lesson"] }));
put("/lessons/", shell({ title: `${all.length} free science lessons with diagrams and quizzes`, desc: `Electricity, magnets, heat, forces, light, sound, chemistry, Earth, space and the body: every free ${NAME} lesson in one list.`, path: "/lessons/", main: pages.lessonsIndex(units, all), cfg, ld: [list(all), crumbs([["Home", "/"], ["All lessons", "/lessons/"]])], scripts: ["lesson"] }));
for (const u of units) put(`/units/${u.id}/`, shell({ title: `${u.title} explained: ${u.lessons.length} free lessons with diagrams`, desc: `${u.blurb} ${u.lessons.length} free lessons with diagrams, key words and quizzes.`, path: `/units/${u.id}/`, main: pages.unitPage(u, units), cfg, ld: [list(u.lessons), crumbs([["Home", "/"], ["All lessons", "/lessons/"], [u.title, `/units/${u.id}/`]])], og: `/og/${u.lessons[0].s}.png`, scripts: ["lesson"] }));
for (const x of all) put(`/learn/${x.s}/`, lessonPage(x, x.u, all, cfg, photos[x.s]?.html), { images: [`/og/${x.s}.png`, ...(photos[x.s] ? [`/photos/${photos[x.s].name}`] : [])], date: x.date || cfg.date });
for (const [path, html, images] of math.pages(cfg)) put(path, html, { images, date: cfg.date });
for (const [path, html, images, date] of courses.flatMap((c) => c.pages(cfg))) put(path, html, { images, date });
if (cfg.books) put("/books/", shell({ title: "Our Books: learn a foreign language by role-playing with AI", desc: "Kindle books by the makers of this site, with links to Amazon.com. Role-play everyday scenes with a generative AI in Japanese, Spanish, Korean and Italian.", path: "/books/", main: books.page(), cfg, og: "/og/books.png", ld: [books.ld(), crumbs([["Home", "/"], ["Our Books", "/books/"]])] }), { images: ["/og/books.png", ...books.images()] });
const words = pages.wordsPage(all);
put("/words/", shell({ title: `${words.n} science words in plain English`, desc: `${words.n} science words explained in one short sentence each, with a link to a picture lesson.`, path: "/words/", main: words.html, cfg, ld: [crumbs([["Home", "/"], ["Key words", "/words/"]])] }));
const quest = ["Why does splashing water cool a street?", "A 5-minute interactive science story about uchimizu, the Japanese summer custom of sprinkling water, and how evaporation cools.", "/quests/why-uchimizu/"];
put(quest[2], shell({ title: quest[0], desc: quest[1], path: quest[2], main: pages.quest, cfg, og: "/og/why-sweat-cools-you.png", ld: pages.questLd(...quest, cfg.date), scripts: ["quest-engine", "uchimizu"] }));
for (const [k, [t, d, html]] of Object.entries(pages.simple(units, all, cfg))) put("/" + k, shell({ title: t, desc: d, path: "/" + k, main: `<section class="in doc">${html}</section>`, cfg, noindex: k === "404" }), { index: k !== "404" });

writeFileSync(join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${paths.map(([p, imgs, d]) => `<url><loc>${SITE}${p}</loc>${d ? `<lastmod>${d}</lastmod>` : ""}${imgs.map((i) => `<image:image><image:loc>${SITE}${i}</image:loc></image:image>`).join("")}</url>`).join("\n")}
</urlset>
`);
if (adsClient) writeFileSync(join(out, "ads.txt"), `google.com, ${adsClient.replace("ca-", "")}, DIRECT, f08c47fec0942fa0\n`);

// ---- 検索向けの点検 ----
const heads = new Map();
for (const [p] of paths) {
  const s = readFileSync(p.endsWith("/") ? join(out, p, "index.html") : join(out, p + ".html"), "utf8"), bad = (m) => errors.push(`${p}: ${m}`);
  const title = (s.match(/<title>(.*?)<\/title>/) || [])[1] || "", desc = (s.match(/name="description" content="([^"]*)"/) || [])[1] || "";
  if (!title || title.length > 80) bad(`題名が無いか長い (${title.length})`);
  if (!desc || desc.length > 175) bad(`説明文が無いか長い (${desc.length})`);
  for (const v of [title, desc]) { if (heads.has(v)) bad(`題名か説明文が ${heads.get(v)} と同じ`); heads.set(v, p); }
  if ((s.match(/<h1[ >]/g) || []).length !== 1) bad("h1 は1ページに1つにする");
  if ((s.match(/class="ad-zone"/g) || []).length > 1 || /ad-zone|adsbygoogle/.test(s.slice(s.indexOf("<main"), s.indexOf("</main>")))) bad("広告ゾーンは main の外に1つだけにする");
  if (!s.includes(`<link rel="canonical" href="${SITE}${p}">`)) bad("canonical が無いか違う");
  for (const m of s.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)) try { JSON.parse(m[1]); } catch { bad("構造化データが壊れている"); }
}

// ---- リンク切れの点検 ----
const has = (p) => { const q = p.split(/[?#]/)[0]; return existsSync(join(out, q)) && (statSync(join(out, q)).isFile() || existsSync(join(out, q, "index.html"))) || existsSync(join(out, q + ".html")); };
let n = 0, bytes = 0;
(function walk(d) { for (const f of readdirSync(d, { withFileTypes: true })) { const p = join(d, f.name); if (f.isDirectory()) { walk(p); continue; } n++; const s = statSync(p).size; bytes += s; if (s > 25 * 1024 * 1024) errors.push(`${p}: 25MB を超えている（Cloudflare の上限）`); if (p.endsWith(".html")) for (const m of readFileSync(p, "utf8").matchAll(/(?:href|src|content)="(?:https:\/\/aiaxislab\.win)?(\/[^"]*)"/g)) if (!has(m[1])) errors.push(`${p.slice(out.length)}: リンク切れ ${m[1]}`); } })(out);
if (n > 20000) errors.push(`ファイルが ${n} 個（Cloudflare 無料枠の上限は 20,000）`);

if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log(`${units.length}単元 ${all.length}課、算数 ${math.lessons.length}課、${courses.map((c) => `${c.id} ${c.lessons.length}課`).join("、")}、写真 ${Object.keys(photos).length}枚、${n}ファイル ${(bytes / 1048576).toFixed(1)}MB → dist/`);
