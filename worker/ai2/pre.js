// 直前モデル：締切5分前に、公式の直前情報（展示タイム・スタート展示の進入・風・波）を入れて確率を計算し直す。
// 重みは毎週の学習（boatlab/train.py の train_pre）で作り、毎朝 admin/ai2/pre_model.json に置かれる。
// 特徴量の作り方は boatlab/ml.py の boat_features() と同じにすること（変えたら両方直す。
// scripts/pre-parity.mjs で Python と同じ確率になるか確かめられる）。

const DIRS = ["北", "北東", "東", "南東", "南", "南西", "西", "北西"];
const TIDE_TRENDS = ["上げ", "下げ"];
const EXH_RANGE = [6.0, 7.6];
const ROW_KEYS = ["waku", "cls", "nat_win", "nat_2r", "loc_win", "loc_2r", "motor_2r", "boat_2r", "age", "weight"];

const mean = (xs) => { const v = xs.filter((x) => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : 0; };

export function liveInfo(exh, course) {
  const c = Array.isArray(course) && course.length === 6 && [...course].map((x) => x || 0).sort((a, b) => a - b).join() === "1,2,3,4,5,6" ? [...course] : null;
  let x = (exh || Array(6).fill(null)).slice(0, 6).map((v) => (v != null && v >= EXH_RANGE[0] && v <= EXH_RANGE[1] ? v : null));
  x = x.length === 6 && x.filter((v) => v != null).length >= 4 ? x : null;
  return [x, c];
}

// boats: 枠番順の {waku, cls, nat_win, …}。stAvg: 今節の平均ST。env: {wind, dir, wave, tide, tide_dev}。live: {exh, course} か null
export function boatFeatures(boats, jcd, stAvg, env, live) {
  const nat = boats.map((b) => b.nat_win || 0), nat2 = boats.map((b) => b.nat_2r || 0);
  const motor = boats.map((b) => b.motor_2r || 0), boat2 = boats.map((b) => b.boat_2r || 0);
  const age = boats.map((b) => b.age || 0), weight = boats.map((b) => b.weight || 0);
  const m = { nat: mean(nat), nat2: mean(nat2), motor: mean(motor), boat: mean(boat2), age: mean(age), weight: mean(weight), st: mean(stAvg) };
  const wind = env.wind || 0;
  const wdir = DIRS.includes(env.dir) ? env.dir : null;
  const wave = env.wave || 0;
  const tide = TIDE_TRENDS.includes(env.tide) ? env.tide : null;
  const tideDev = env.tide_dev;
  const [exh, course] = live ? liveInfo(live.exh, live.course) : [null, null];
  const exhM = exh ? mean(exh) : 0;
  return boats.map((b, i) => {
    const w = course ? course[i] : b.waku;
    const f = {};
    if (live) {
      if (course && course[i] !== b.waku) f.moved = 1;
      if (exh && exh[i] != null) f.exh = (exh[i] - exhM) * 10;
      else f.exh_none = 1;
    }
    if (w > 1) {
      f[`L${w}`] = 1;
      f[`V${jcd}L${w}`] = 1;
      f[`WindL${w}`] = wind / 5;
      f[`WaveL${w}`] = wave / 10;
    }
    f.nat = nat[i] - m.nat;
    f.nat2 = (nat2[i] - m.nat2) / 10;
    if (b.loc_win) {
      f.loc = b.loc_win - nat[i];
      f.loc2 = ((b.loc_2r || 0) - nat2[i]) / 10;
    } else f.loc_none = 1;
    f.motor = (motor[i] - m.motor) / 10;
    f.boat = (boat2[i] - m.boat) / 10;
    f.age = (age[i] - m.age) / 10;
    f.weight = (weight[i] - m.weight) / 10;
    if (["A1", "A2", "B2"].includes(b.cls)) f[b.cls] = 1;
    if (stAvg[i] != null) f.st = (stAvg[i] - m.st) * 10;
    else f.st_none = 1;
    if (wdir && wind) {
      if (w === 1) f[`V${jcd}D${wdir}In`] = wind / 5;
      else if (w >= 4) f[`V${jcd}D${wdir}Out`] = wind / 5;
    }
    if (w === 1 && tide) {
      f[`V${jcd}T${tide}In`] = 1;
      if (tideDev != null) f[`V${jcd}TdevIn`] = tideDev / 100;
    }
    return f;
  });
}

export const scores = (weights, feats) => feats.map((f) => Object.entries(f).reduce((s, [k, v]) => s + (weights[k] || 0) * v, 0));

// 3連単120通り（並びは 1-2-3, 1-2-4, … 6-5-4。ai2.js の TRI_ORDER と同じ）
export function trifecta(S) {
  const mx = Math.max(...S), w = S.map((s) => Math.exp(s - mx)), tot = w.reduce((a, b) => a + b, 0);
  const out = [];
  for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) for (let k = 0; k < 6; k++) {
    if (i === j || j === k || i === k) continue;
    out.push(w[i] / tot * w[j] / (tot - w[i]) * w[k] / (tot - w[i] - w[j]));
  }
  return out;
}

// 確率の補正（boatlab/ml.py の calibrate と同じ。補正表は [[確率, 倍率], …] 確率の小さい順）
export function calibrate(P, calib) {
  if (!calib || !calib.length) return P;
  const xs = calib.map((c) => Math.log(c[0])), rs = calib.map((c) => Math.log(c[1]));
  const interp = (x) => {
    if (x <= xs[0]) return rs[0];
    if (x >= xs[xs.length - 1]) return rs[rs.length - 1];
    let k = 1;
    while (xs[k] < x) k++;
    const t = (x - xs[k - 1]) / (xs[k] - xs[k - 1]);
    return rs[k - 1] + t * (rs[k] - rs[k - 1]);
  };
  const Q = P.map((p) => p * Math.exp(interp(Math.log(Math.max(p, 1e-12)))));
  const tot = Q.reduce((a, b) => a + b, 0);
  return Q.map((q) => q / tot);
}

// 朝の情報（row：学習データと同じ形）＋直前情報（before）から、3連単120通りの確率
export function preTri(model, jcd, row, before) {
  const boats = row.b.map((b) => Object.fromEntries(ROW_KEYS.map((k, i) => [k, b[i]])));
  const env = { ...row.env };
  if (before.wind != null) env.wind = before.wind;
  if (before.wave != null) env.wave = before.wave;
  const feats = boatFeatures(boats, jcd, row.st, env, { exh: before.exh, course: before.course });
  return calibrate(trifecta(scores(model.weights, feats)), model.calib);
}

// 3連単120通り → 3連複20通り（並びは 1=2=3, 1=2=4, … 4=5=6）
export function trioFromTri(tri, TRI_ORDER, TRIO_ORDER) {
  const idx = Object.fromEntries(TRIO_ORDER.map((k, i) => [k, i]));
  const out = Array(TRIO_ORDER.length).fill(0);
  TRI_ORDER.forEach((c, i) => { out[idx[c.split("-").map(Number).sort().join("=")]] += tri[i]; });
  return out;
}

// 各艇の 1着・3着以内の確率（枠番順）
export function placeProbs(tri, TRI_ORDER) {
  const win = Array(6).fill(0), top3 = Array(6).fill(0);
  TRI_ORDER.forEach((c, i) => {
    const [a, b, d] = c.split("-").map(Number);
    win[a - 1] += tri[i];
    top3[a - 1] += tri[i]; top3[b - 1] += tri[i]; top3[d - 1] += tri[i];
  });
  return { win, top3 };
}

// ---- 公式サイトの直前情報ページ（beforeinfo）を読む ----
const cellText = (s) => s.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

export function parseBefore(html) {
  const out = { exh: Array(6).fill(null), tilt: Array(6).fill(null), course: null, st: Array(6).fill(null), wind: null, wave: null, windDir: null };
  // 選手ごとの表：枠番・体重・展示タイム・チルト …（1艇1つの tbody）
  const t0 = html.indexOf("is-w748");
  if (t0 >= 0) {
    const t1 = html.indexOf("</table>", t0);
    for (const tb of html.slice(t0, t1 < 0 ? undefined : t1).split("<tbody").slice(1)) {
      const tds = [...tb.split("</tr>")[0].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((m) => cellText(m[1]));
      const waku = Number(tds[0]);
      if (!(waku >= 1 && waku <= 6)) continue;
      const exh = tds.find((t) => /^\d\.\d\d$/.test(t));
      const tilt = tds.find((t) => /^-?\d\.\d$/.test(t));
      if (exh) out.exh[waku - 1] = Number(exh);
      if (tilt) out.tilt[waku - 1] = Number(tilt);
    }
  }
  // スタート展示：上から1コース、2コース…の順に艇番とST（F.03 はフライング）
  const sts = [...html.matchAll(/table1_boatImage1Number[^>]*>\s*(\d)\s*<\/span>[\s\S]*?table1_boatImage1Time[^>]*>\s*([^<]*?)\s*</g)];
  if (sts.length === 6) {
    const course = Array(6).fill(null);
    sts.forEach((m, i) => {
      const waku = Number(m[1]);
      if (waku < 1 || waku > 6) return;
      course[waku - 1] = i + 1;
      const t = m[2].trim();
      const v = Number(t.replace(/^[FL]/, "0"));
      if (t && Number.isFinite(v)) out.st[waku - 1] = /^F/.test(t) ? -v : v;
    });
    out.course = course;
  }
  const num = (re) => { const m = html.match(re); return m ? Number(m[1]) : null; };
  out.wind = num(/weather1_bodyUnit is-wind"[\s\S]*?weather1_bodyUnitLabelData[^>]*>\s*([\d.]+)\s*m/);
  out.wave = num(/weather1_bodyUnit is-wave"[\s\S]*?weather1_bodyUnitLabelData[^>]*>\s*([\d.]+)\s*cm/);
  out.windDir = num(/weather1_bodyUnitImage is-wind(\d+)/); // 風向きの矢印の番号（そのまま記録だけ）
  out.ok = out.exh.filter((x) => x != null).length >= 4 || !!out.course;
  return out;
}
