// 運営者の本の紹介ページ（/books/）。shelves に本を足すと、ページ・メニュー・トップの案内が自動で出る。1冊も無い間は何も出ない
//   表紙は site/main/books/<asin>.jpg|png|webp に自分で用意した画像を置く（Amazon の画像を直接読み込まない）
//   画像は横長（960×540）。子どもも見るサイトなので、表紙のお酒の場面は切り抜いて外す
//   Amazon アソシエイトは子ども向けサイトでは使えない決まりなので、紹介料の付かないリンクだけにする
import { existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { NAME, esc } from "./page.mjs";

export const shelves = [
  { id: "role-play-languages", title: "Role-play foreign languages", blurb: "Learn a language by playing a part in short, everyday scenes.", books: [
    // { asin: "B0XXXXXXXX", t: "Title exactly as on Amazon", lang: "Spanish", d: "One or two sentences about the book." },
  ] },
];

const dir = join(dirname(fileURLToPath(import.meta.url)), "../site/main/books");
const covers = existsSync(dir) ? readdirSync(dir) : [];
const cover = (b) => covers.find((f) => f.replace(/\.(jpe?g|png|webp)$/i, "") === b.asin);
const open = () => shelves.filter((s) => s.books.length);
export const amazon = (b) => `https://www.amazon.com/dp/${b.asin}`;
export const any = () => open().length > 0;

export function check() {
  const errors = [], seen = new Set();
  for (const b of shelves.flatMap((s) => s.books)) {
    if (!/^[A-Z0-9]{10}$/.test(b.asin || "")) errors.push(`本「${b.t}」: asin は10文字の番号にする`);
    if (seen.has(b.asin)) errors.push(`本 ${b.asin}: 重複`); seen.add(b.asin);
    if (!b.t || !b.d) errors.push(`本 ${b.asin}: 題名か説明が無い`);
  }
  return errors;
}

const card = (b) => `<li class="book">${cover(b) ? `<img src="/books/${cover(b)}" alt="Part of the cover of ${esc(b.t)}" width="960" height="540" loading="lazy" decoding="async">` : `<div class="nocover" aria-hidden="true">${esc(b.t)}</div>`}
<div>${b.lang ? `<span>${esc(b.lang)}</span>` : ""}<h3>${esc(b.t)}</h3><p>${esc(b.d)}</p><a class="btn" href="${amazon(b)}" target="_blank" rel="noopener">See the Kindle book on Amazon</a></div></li>`;

export const page = () => `<section class="in wide"><h1>Our books</h1>
<p class="promo"><b>This page is advertising.</b> These books are written and sold by the people who run ${NAME}. The buttons open Amazon.com, where a grown-up can buy them. You never need a book to use this site.</p>
${open().map((s) => `<section id="${s.id}"><h2>${esc(s.title)}</h2><p>${esc(s.blurb)}</p><ul class="books">${s.books.map(card).join("")}</ul></section>`).join("")}
<p class="muted">Amazon and Kindle are trademarks of Amazon.com, Inc. or its affiliates. We earn from sales of our own books, but these links are not affiliate links.</p></section>`;

export const homeSection = () => any() ? `<section class="in wide" id="books"><h2>Our books</h2><a class="quest-banner" href="/books/"><b>${esc(open()[0].title)}</b><span>Our own advertisement: Kindle books by the makers of this site, for grown-ups to look at.</span></a></section>` : "";
