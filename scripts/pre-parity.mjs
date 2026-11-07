// 直前モデルの確率が Python（boatlab/parity.py が書いた期待値）と Worker の計算（worker/ai2/pre.js）で一致するか確かめる
import { readFileSync } from "node:fs";
import { preTri } from "../worker/ai2/pre.js";

const data = JSON.parse(readFileSync(process.argv[2], "utf8"));
if (data.skip) { console.log(`確認を飛ばしました（${data.skip}）`); process.exit(0); }
let worst = 0;
for (const c of data.cases) {
  const got = preTri(data.model, c.jcd, c.row, c.before);
  for (let i = 0; i < got.length; i++) worst = Math.max(worst, Math.abs(got[i] - c.expect[i]));
}
console.log(`${data.cases.length}レースで比べました。いちばん大きい差: ${worst.toExponential(2)}`);
if (!data.cases.length || worst > 1e-6) { console.error("Python と Worker の計算が一致しません"); process.exit(1); }
