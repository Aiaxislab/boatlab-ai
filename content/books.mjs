// 運営者の本の紹介ページ（/books/）。shelves に本を足すと、ページ・メニュー・トップの案内が自動で出る。1冊も無い間は何も出ない
//   asin が空の本は「Amazon link coming soon」と出る。asin（Amazon の URL の /dp/ のあとの10文字）を入れると、画像とボタンが Amazon につながる
//   表紙は site/main/books/<id>.jpg|png|webp に自分で用意した画像を置く（Amazon の画像を直接読み込まない）
//   画像は横長（960×540）。子どもも見るサイトなので、表紙のお酒の場面は切り抜いて外す
//   Amazon アソシエイトは子ども向けサイトでは使えない決まりなので、紹介料の付かないリンクだけにする
import { existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { NAME, esc } from "./page.mjs";

export const shelves = [
  { id: "role-play-languages", title: "Role-play foreign languages", blurb: "Practice speaking a language by playing a part in everyday scenes with a generative AI. AI tools have their own age rules, so a grown-up should check them first.", books: [
    { id: "korean", asin: "", t: "Roleplay Korean with Generative AI: Travel, K-Culture, Life & Work Edition", lang: "Korean", d: "Ready-to-use roleplay prompts for 45 scenes, from Korean barbecue and an idol fan event to neighbors and the office. Paste a prompt into ChatGPT Voice or another generative AI and practice speaking Korean." },
    { id: "italian", asin: "", t: "Roleplay Italian with Generative AI: Travel, Culture, Life & Work Edition", lang: "Italian", d: "Ready-to-use roleplay prompts for 45 scenes, with partners such as a barista in Rome, a pizza maker in Naples and an Italian client. Paste a prompt into ChatGPT Voice or another generative AI and practice speaking Italian." },
    { id: "japanese", asin: "", t: "Roleplay Japanese with Generative AI: Japan Travel & Japanese Media Edition", lang: "Japanese", d: "Ready-to-use roleplay prompts for 43 scenes, from train stations and restaurants to classmates and fantasy worlds. Paste a prompt into ChatGPT Voice or another generative AI and practice speaking Japanese." },
    { id: "spanish", asin: "", t: "Roleplay Spanish with Generative AI: Travel, Culture & Work Edition", lang: "Spanish", d: "Ready-to-use roleplay prompts for 43 scenes, with partners such as a taco cook, a new neighbor and a business client. Paste a prompt into ChatGPT Voice or another generative AI and practice speaking Spanish." },
  ] },
];

const dir = join(dirname(fileURLToPath(import.meta.url)), "../site/main/books");
const covers = existsSync(dir) ? readdirSync(dir) : [];
const cover = (b) => covers.find((f) => f.replace(/\.(jpe?g|png|webp)$/i, "") === b.id);
const open = () => shelves.filter((s) => s.books.length);
export const amazon = (b) => `https://www.amazon.com/dp/${b.asin}`;
export const any = () => open().length > 0;

export function check() {
  const errors = [], seen = new Set();
  for (const b of shelves.flatMap((s) => s.books)) {
    if (!/^[a-z0-9-]+$/.test(b.id || "")) errors.push(`本「${b.t}」: id は英小文字にする`);
    if (b.asin && !/^[A-Z0-9]{10}$/.test(b.asin)) errors.push(`本 ${b.id}: asin は10文字の番号にする`);
    for (const k of [b.id, b.asin].filter(Boolean)) { if (seen.has(k)) errors.push(`本 ${k}: 重複`); seen.add(k); }
    if (!b.t || !b.d) errors.push(`本 ${b.id}: 題名か説明が無い`);
  }
  return errors;
}

const out = (b, cls, html, more = "") => `<a${cls} href="${amazon(b)}" target="_blank" rel="noopener"${more}>${html}</a>`;
const art = (b, alt) => cover(b) ? `<img src="/books/${cover(b)}" alt="${alt}" width="960" height="540" loading="lazy" decoding="async">` : `<div class="nocover" aria-hidden="true">${esc(b.t)}</div>`;
// 画像とボタンの行き先は同じなので、読み上げと Tab 移動ではボタンだけを使う
const card = (b) => `<li class="book" id="${b.id}">${b.asin ? out(b, "", art(b, ""), ' tabindex="-1" aria-hidden="true"') : art(b, `Part of the cover of ${esc(b.t)}`)}
<div>${b.lang ? `<span>${esc(b.lang)}</span>` : ""}<h3>${esc(b.t)}</h3><p>${esc(b.d)}</p>${b.asin ? out(b, ' class="btn"', "See the Kindle book on Amazon") : `<p class="soon">Amazon link coming soon</p>`}</div></li>`;

export const page = () => {
  const linked = open().some((s) => s.books.some((b) => b.asin));
  return `<section class="in wide"><h1>Our books</h1>
<p class="promo"><b>This page is advertising.</b> These are our own books, by the people who run ${NAME}. ${linked ? "The buttons open Amazon.com, where a grown-up can buy them." : "We are adding links to Amazon.com, where a grown-up can look at them."} You never need a book to use this site.</p>
${open().map((s) => `<section id="${s.id}"><h2>${esc(s.title)}</h2><p>${esc(s.blurb)}</p><ul class="books">${s.books.map(card).join("")}</ul></section>`).join("")}
<p class="muted">Amazon and Kindle are trademarks of Amazon.com, Inc. or its affiliates. We earn from sales of our own books, but we do not use affiliate links.</p></section>`;
};

// トップページの本の案内。宣伝だと分かるように囲み、先に /books/ を開く
export const homeSection = () => any() ? `<section class="in wide" id="books"><div class="bookband"><p class="adtag">Advertisement for our own books</p><h2>${esc(open()[0].title)}</h2><p>Books by the makers of this site, for grown-ups to look at.</p>
<div class="bookrow">${open()[0].books.slice(0, 4).map((b) => `<a href="/books/#${b.id}">${art(b, "")}<b>${esc(b.lang || b.t)}</b></a>`).join("")}</div>
<a class="btn" href="/books/">See our books</a></div></section>` : "";
