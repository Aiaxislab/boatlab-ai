// 運営者の本の紹介ページ（/books/）。shelves に本を足すと、ページ・メニュー・トップの案内が自動で出る。1冊も無い間は何も出ない
//   asin（Amazon の URL の /dp/ のあとの10文字）を入れると、画像とボタンがその本のページにつながる。空の間は、著者名での検索結果につながる
//   Amazon の共有用の短い URL（https://a.co/d/…）しか分からない本は、url に入れる
//   表紙は site/main/books/<id>.jpg|png|webp に自分で用意した画像を置く（Amazon の画像を直接読み込まない）
//   画像は横長（960×540）。子どもも見るサイトなので、表紙のお酒の場面は切り抜いて外す
//   Amazon アソシエイトは子ども向けサイトでは使えない決まりなので、紹介料の付かないリンクだけにする
import { existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { NAME, SITE, ORG, esc } from "./page.mjs";

// 1つの棚が1つのカテゴリー。ページでは「帯（カテゴリー名・シリーズ名・宣伝文）＋本」の区画が上から順に並ぶ
//   別の種類の本を出すときは、下の配列に棚を1つ足す。本が無い棚は出ない
//   id, title（カテゴリー名）, blurb, books は必須。series, hook, steps, note, color（帯の色）は無くてもよい
export const shelves = [
  { id: "foreign-languages", title: "Foreign Languages", series: "Role-play with generative AI series", hook: "Role-play with AI, speak a new language, and make a textbook that is all your own.",
    blurb: "Order coffee in Rome. Meet an idol in Seoul. Paste a prompt from the book, and a generative AI plays the other part while you talk.",
    steps: [["Paste", "Pick a scene and paste its prompt into a generative AI."], ["Talk", "Play your part and learn the language as the conversation goes on."], ["Keep", "Ask the AI to sum up what you learned. Save it as a PDF, and it becomes your own original textbook."]],
    note: "What you can do, including saving a PDF, depends on the AI app and plan you use. AI apps have their own age rules, so a grown-up should check them first.",
    books: [
    { id: "japanese", asin: "", url: "https://a.co/d/0clnYQzS", t: "Roleplay Japanese with Generative AI: Japan Travel & Japanese Media Edition", sub: "Just Paste the Prompt and Speak Japanese with AI in 43 Scenes", lang: "Japanese", d: "Ready-to-use roleplay prompts for 43 scenes, from train stations and restaurants to classmates and fantasy worlds. Paste a prompt into ChatGPT Voice or another generative AI and practice speaking Japanese." },
    { id: "spanish", asin: "", url: "https://a.co/d/0hDH6gUZ", t: "Roleplay Spanish with Generative AI: Travel, Culture & Work Edition", sub: "Just Paste the Prompt and Speak Spanish with AI in 43 Scenes", lang: "Spanish", d: "Ready-to-use roleplay prompts for 43 scenes, with partners such as a taco cook, a new neighbor and a business client. Paste a prompt into ChatGPT Voice or another generative AI and practice speaking Spanish." },
    { id: "korean", asin: "", url: "https://a.co/d/04TV7i3z", t: "Roleplay Korean with Generative AI: Travel, K-Culture, Life & Work Edition", sub: "Just Paste the Prompt and Speak Korean with AI in 45 Scenes", lang: "Korean", d: "Ready-to-use roleplay prompts for 45 scenes, from Korean barbecue and an idol fan event to neighbors and the office. Paste a prompt into ChatGPT Voice or another generative AI and practice speaking Korean." },
    { id: "italian", asin: "", url: "https://a.co/d/0izbmVKA", t: "Roleplay Italian with Generative AI: Travel, Culture, Life & Work Edition", sub: "Just Paste the Prompt and Speak Italian with AI in 45 Scenes", lang: "Italian", d: "Ready-to-use roleplay prompts for 45 scenes, with partners such as a barista in Rome, a pizza maker in Naples and an Italian client. Paste a prompt into ChatGPT Voice or another generative AI and practice speaking Italian." },
    { id: "french", asin: "", url: "https://a.co/d/0eGFOPvb", t: "Roleplay French with Generative AI: Travel, Culture, Life & Work Edition", sub: "Just Paste the Prompt and Speak French with AI in 45 Scenes in France and Quebec", lang: "French", d: "Ready-to-use roleplay prompts for 45 scenes in France and Quebec, about travel, culture, daily life and work. Paste a prompt into ChatGPT Voice or another generative AI and practice speaking French." },
  ] },
  // 微分積分の本。発売したら books に1冊足す（id, url か asin, t, d）。この棚と、微分積分の課と一覧の「続きは本で」が自動で出る
  { id: "calculus", title: "Math for Grown-Ups", blurb: "The full path through calculus for adults who are starting again, step by step.", color: "#5b4a86", books: [] },
];

const dir = join(dirname(fileURLToPath(import.meta.url)), "../site/main/books");
const covers = existsSync(dir) ? readdirSync(dir) : [];
const cover = (b) => covers.find((f) => f.replace(/\.(jpe?g|png|webp)$/i, "") === b.id);
const open = () => shelves.filter((s) => s.books.length);
export const amazon = (b) => b.asin ? `https://www.amazon.com/dp/${b.asin}` : b.url || "https://www.amazon.com/s?k=Jitsuyo+Learning+Institute&i=digital-text";
export const any = () => open().length > 0;

export function check() {
  const errors = [], seen = new Set();
  for (const b of shelves.flatMap((s) => s.books)) {
    if (!/^[a-z0-9-]+$/.test(b.id || "")) errors.push(`本「${b.t}」: id は英小文字にする`);
    if (b.asin && !/^[A-Z0-9]{10}$/.test(b.asin)) errors.push(`本 ${b.id}: asin は10文字の番号にする`);
    if (b.url && !/^https:\/\/a\.co\/d\/\w+$/.test(b.url)) errors.push(`本 ${b.id}: url は https://a.co/d/… の形にする`);
    for (const k of [b.id, b.asin, b.url].filter(Boolean)) { if (seen.has(k)) errors.push(`本 ${k}: 重複`); seen.add(k); }
    if (!b.t || !b.d) errors.push(`本 ${b.id}: 題名か説明が無い`);
  }
  return errors;
}

const out = (b, cls, html, more = "") => `<a${cls} href="${esc(amazon(b))}" target="_blank" rel="noopener"${more}>${html}</a>`;
const art = (b, alt) => cover(b) ? `<img src="/books/${cover(b)}" alt="${alt}" width="960" height="540" loading="lazy" decoding="async">` : `<div class="nocover" aria-hidden="true">${esc(b.t)}</div>`;
// 画像とボタンの行き先は同じなので、読み上げと Tab 移動ではボタンだけを使う
const card = (b) => `<li class="book" id="${b.id}">${out(b, "", art(b, `Picture from the cover of ${esc(b.t)}`), ' tabindex="-1" aria-hidden="true"')}
<div>${b.lang ? `<span>${esc(b.lang)}</span>` : ""}<h3>${esc(b.t)}</h3>${b.sub ? `<p class="bsub">${esc(b.sub)}</p>` : ""}<p>${esc(b.d)}</p>${out(b, ' class="btn"', b.asin || b.url ? "See the Kindle book on Amazon" : "Look for it on Amazon")}</div></li>`;

// 検索向け：本の一覧と画像
export const languages = () => new Intl.ListFormat("en-US").format(shelves[0].books.map((b) => b.lang));
export const images = () => open().flatMap((s) => s.books).filter(cover).map((b) => `/books/${cover(b)}`);
export const ld = () => ({ "@context": "https://schema.org", "@type": "ItemList", itemListElement: open().flatMap((s) => s.books).map((b, i) => ({ "@type": "ListItem", position: i + 1, item: { "@type": "Book", name: b.t, url: `${SITE}/books/#${b.id}`, ...(cover(b) ? { image: `${SITE}/books/${cover(b)}` } : {}), description: b.d, inLanguage: "en", ...(b.lang ? { about: `Learning ${b.lang}` } : {}), bookFormat: "https://schema.org/EBook", author: ORG, publisher: ORG } })) });

// 区画の一番上の帯
const band = (s) => `<div class="band"><h2>${esc(s.title)}</h2>${s.series ? `<p class="series">${esc(s.series)}</p>` : ""}${s.hook ? `<p class="hook">${esc(s.hook)}</p>` : ""}<p>${esc(s.blurb)}</p>
${s.steps ? `<ol>${s.steps.map(([h, t]) => `<li><b>${esc(h)}</b>${esc(t)}</li>`).join("")}</ol>` : ""}${s.note ? `<p class="fine">${esc(s.note)}</p>` : ""}</div>`;

export const page = () => `<section class="in wide"><h1>Our Books</h1>
<p class="promo"><b>This page is advertising.</b> These are our own books, by the people who run ${NAME}. The pictures and buttons open Amazon.com, so please ask a grown-up first. You never need a book to use this site.</p>
${open().length > 1 ? `<nav class="shelfnav" aria-label="Book categories">${open().map((s) => `<a href="#${s.id}">${esc(s.title)}</a>`).join("")}</nav>` : ""}
${open().map((s) => `<section class="shelf" id="${s.id}"${s.color ? ` style="--band:${s.color}"` : ""}>${band(s)}<ul class="books">${s.books.map(card).join("")}</ul></section>`).join("")}
<p class="muted">Amazon and Kindle are trademarks of Amazon.com, Inc. or its affiliates. We earn from sales of our own books, but we do not use affiliate links.</p></section>`;

// 課の最後に出す「続きは本で」。その棚に、Amazon のページが決まった本が入るまでは何も出ない
export const nextBook = (shelf) => { const b = shelves.find((s) => s.id === shelf).books.find((b) => b.asin || b.url); return b ? `<aside class="bookband"><p class="adtag">Advertisement for our own book</p><h2>Ready for the next step?</h2><p>These free lessons are a first look. The book goes further, in order and in more detail: <b>${esc(b.t)}</b>.</p>
${out(b, ' class="btn"', "See the book on Amazon")}<p><a href="/books/#${shelf}">More about our books</a></p></aside>` : ""; };

// トップページの本の案内。宣伝だと分かるように囲み、先に /books/ を開く
export const homeSection = () => any() ? `<section class="in wide" id="books"><div class="bookband"><p class="adtag">Advertisement for our own books</p><h2>${esc(open()[0].title)}: ${esc(open()[0].series || "our books")}</h2><p><b>${esc(open()[0].hook || open()[0].blurb)}</b></p><p>Books by the makers of this site, for grown-ups to look at.</p>
<div class="bookrow">${open()[0].books.map((b) => `<a href="/books/#${b.id}">${art(b, "")}<b>${esc(b.lang || b.t)}</b></a>`).join("")}</div>
<a class="btn" href="/books/">See Our Books</a></div></section>` : "";
