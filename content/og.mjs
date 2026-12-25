// 共有用の画像（1200×630）を site/main/og/ に作る： node content/og.mjs [課の名前 ...]
// 教材を足したり図や題名を変えたときに実行してコミットする。playwright の Chromium を使う
import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright";
import sharp from "sharp";
import { NAME, TAGLINE } from "./page.mjs";
import { ogJobs } from "./math/pages.mjs";
import { images } from "./books.mjs";
import courses from "./courses.mjs";
const here = dirname(fileURLToPath(import.meta.url)), out = join(here, "../site/main/og"), only = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const units = [];
for (const f of readdirSync(join(here, "units")).sort()) units.push((await import(pathToFileURL(join(here, "units", f)))).default);
const jobs = units.flatMap((u, i) => u.lessons.map((x, k) => [x.s, x.t, `Lesson ${i + 1}-${k + 1}  ${u.title}`, x.fig()]));
jobs.push(["home", "Everyday science and Japanese-style math, in pictures", TAGLINE, units[2].lessons.find((x) => x.s === "why-metal-feels-cold").fig()]);
jobs.push(...ogJobs, ...courses.flatMap((c) => c.ogJobs));
// 本のページは、棚の先頭の4冊の画像を並べる（960×540 の画像を 2×2）
const pics = images().slice(0, 4).map((f, i) => `<image x="${(i % 2) * 242}" y="${i < 2 ? 2 : 142}" width="238" height="134" href="data:image/${f.endsWith("jpg") ? "jpeg" : f.split(".").pop()};base64,${readFileSync(join(here, "../site/main", f)).toString("base64")}"/>`).join("");
if (pics) jobs.push(["books", "Role-play with AI, speak a new language", "Our Books", pics]);
const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {});
const p = await b.newPage({ viewport: { width: 1200, height: 630 } });
for (const [s, t, sub, fig] of jobs) {
  if (only.length && !only.includes(s)) continue;
  await p.setContent(`<style>*{box-sizing:border-box}body{margin:0;width:1200px;height:630px;background:#1f3a68;color:#fff;font-family:Inter,Roboto,Arial,sans-serif;display:grid;grid-template-columns:430px 1fr;gap:36px;align-items:center;padding:36px;border-bottom:16px solid #c4432b}h1{font-size:${t.length > 48 ? 42 : 50}px;line-height:1.14;margin:14px 0 26px;font-weight:700}p{margin:0;font-size:22px;color:#9fdcf7}b{font-size:26px}svg{width:100%;background:#fff;border-radius:18px;padding:10px;display:block}</style><div><p>${esc(sub)}</p><h1>${esc(t)}</h1><b>${NAME}</b></div><svg viewBox="0 0 480 280">${fig}</svg>`);
  await sharp(await p.screenshot()).png({ palette: true, colours: s === "books" ? 256 : 64, effort: 7 }).toFile(join(out, s + ".png"));
}
await b.close();
