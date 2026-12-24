// 算数の図（植木図・線分図・面積図・道のり・時計・表・ブロック・天びん・水そう）。
// どれも幅480。[SVGの中身, 高さ] を返す。説明（caption）は図の下に文字で出すので、ここには描かない
import { C, T, TL, TR, R, O, P, L, A, tree } from "../draw.mjs";

const fit = (t, w, s = 15) => Math.max(10, Math.min(s, w / (String(t).length * 0.56)));
const lab = (x, y, t, w, o = {}) => T(x, y, t, { ...o, s: fit(t, w, o.s || 15) });
// 上に付ける「全体」の線
const span = (x1, x2, y, t) => L(x1, y, x2, y, C.red, 2) + L(x1, y - 6, x1, y + 6, C.red, 2) + L(x2, y - 6, x2, y + 6, C.red, 2) + T((x1 + x2) / 2, y - 10, t, { c: C.red, b: 1, halo: true });

const draw = {
  posts(d) {
    const n = Math.min(d.n, 8), more = d.n > 8, y = 120, at = (i) => 40 + (400 * i) / (n - 1);
    let s = L(28, y, 452, y, C.ink, 3) + span(at(0), at(n - 1), 42, d.total) + A(at(0), y + 20, at(1), y + 20, C.red, 1.8, { two: 1 }) + T((at(0) + at(1)) / 2, y + 44, d.gap, { c: C.red, b: 1 });
    for (let i = 0; i < n; i++) {
      if (more && i === n - 2) { s += T(at(i), y - 12, "• • •", { c: C.mut }); continue; }
      if (d.ends === "none" && (i === 0 || i === n - 1)) { s += L(at(i), y - 10, at(i), y + 10, C.mut, 3); continue; }
      s += d.tree ? tree(at(i), y, 0.72) : L(at(i), y - 42, at(i), y, C.ink, 5) + O(at(i), y - 46, 6, C.yel, C.ink, 2);
      if (d.flowers && i < n - 1 && !(more && i >= n - 3)) for (let k = 0; k < 4; k++) s += O(at(i) + 57 * (0.29 + k * 0.14), y - 6, 3.4, C.red);
    }
    return [s, 176];
  },
  loop(d) {
    let s = O(240, 105, 72, C.ice, C.ink, 3);
    for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; s += O(240 + 72 * Math.sin(a), 105 - 72 * Math.cos(a), 8, C.yel, C.ink, 2); }
    return [s + T(240, 102, d.total, { b: 1, c: C.red }) + T(240, 124, d.gap, { s: 14 }), 200];
  },
  bars(d) {
    const x0 = 92, tot = Math.max(...d.rows.map((r) => r.segs.reduce((a, g) => a + g.w, 0))), u = 372 / tot, h = 40, top = d.top ? 46 : 16;
    const row = d.rows[0].segs, sum = (k) => x0 + row.slice(0, k).reduce((a, g) => a + g.w, 0) * u;
    let s = d.top ? span(d.topOver ? sum(d.topOver[0]) : x0, d.topOver ? sum(d.topOver[1] + 1) : sum(row.length), 30, d.top) : "";
    let below = 0; // 細くて字が入らない区切りは、名前を棒の下に出す
    d.rows.forEach((r, i) => {
      const y = top + i * (h + 14); let x = x0;
      s += TR(x0 - 8, y + 26, r.label, { b: 1, s: fit(r.label, 82) });
      for (const g of r.segs) {
        const w = g.w * u, red = g.kind === "extra" || g.kind === "short";
        s += R(x, y, w, h, g.kind === "extra" ? C.pink : g.kind === "short" ? C.white : C.sky, red ? C.red : C.blue, 0, 2, g.kind === "short") + (!g.t ? "" : d.rows.length === 1 && fit(g.t, w - 6) < 12 ? ((below = 20), T(Math.max(x + w / 2, x0 + 30), y + h + 18, g.t, { b: red, c: red ? "#a5341f" : C.ink })) : lab(x + w / 2, y + 26, g.t, w - 6, { b: red, c: red ? "#a5341f" : C.ink }));
        x += w;
      }
      if (d.cuts) for (let k = 1; k < r.segs.length; k++) s += L(sum(k), y - 8, sum(k), y + h + 8, C.red, 2.5, "5 4");
    });
    return [s, top + d.rows.length * (h + 14) + 4 + below];
  },
  blocks(d) {
    const b = Math.min(42, 372 / Math.max(...d.rows.map((r) => r.n)));
    return [d.rows.map((r, i) => TR(84, 40 + i * 56, r.label, { b: 1, s: fit(r.label, 78) }) + Array.from({ length: r.n }, (_, k) => { const red = r.kind === "extra" || (r.hi && k >= r.hi[0] && k < r.hi[1]); return R(92 + k * b, 14 + i * 56, b, 40, red ? C.pink : C.sky, red ? C.red : C.blue, 0, 2); }).join("")).join(""), 14 + d.rows.length * 56];
  },
  area(d) {
    // 幅は個数、高さは1つ分の大きさに比例させる
    const v = (t) => parseFloat(t.replace(/^\$/, "")), a = v(d.w1), b = v(d.w2), x = 76, w = 300, w1 = w * (a && b ? a / (a + b) : d.r || 0.5), y = 170, top = 120, h = (top * v(d.h1)) / v(d.h2);
    return [R(x, y - h, w, h, C.sky, C.blue, 0, 2.5) + R(x + w1, y - top, w - w1, top - h, C.pink, C.red, 0, 2.5, true) + L(x + w1, y - h, x + w1, y, C.blue, 2.5)
      + lab(x + w1 + (w - w1) / 2, y - (top + h) / 2 + 5, d.extra, w - w1 - 10, { c: "#a5341f", b: 1 }) + T(x + w1 / 2, y + 22, d.w1, { b: 1, s: 15 }) + T(x + w1 + (w - w1) / 2, y + 22, d.w2, { b: 1, s: 15 })
      + TR(x - 8, y - h / 2 + 5, d.h1) + TL(x + w + 14, y - top / 2 + 5, d.h2) + L(x + w + 6, y - top, x + w + 6, y, C.mut, 1.5) + T(x + w1 + (w - w1) / 2, y - top - 12, d.top, { c: C.red, b: 1 }), 206];
  },
  road(d) {
    const walker = (x, y, c) => O(x, y - 38, 9, C.sand, C.ink, 2) + R(x - 8, y - 28, 16, 28, c, C.ink, 6, 2);
    if (d.mode === "loop") return [`<ellipse cx="240" cy="98" rx="170" ry="66" fill="${C.leaf}" stroke="${C.ink}" stroke-width="3"/>` + T(240, 103, d.dist, { b: 1 }) + O(240, 164, 8, C.ink) + T(240, 192, "start", { s: 14 }) + A(226, 178, 130, 166, C.red, 3) + A(254, 178, 350, 166, C.blue, 3) + T(76, 190, d.a, { c: C.red, b: 1, s: 14 }) + T(404, 190, d.b, { c: C.blue, b: 1, s: 14 }), 204];
    const y = 104, b = d.mode === "toward" ? 440 : 250, t = d.mode === "toward";
    return [L(24, y, 456, y, C.ink, 3) + walker(40, y, C.red) + walker(b, y, C.blue) + A(62, y - 16, 130, y - 16, C.red, 3) + (t ? A(b - 22, y - 16, b - 90, y - 16, C.blue, 3) : A(b + 22, y - 16, b + 78, y - 16, C.blue, 3))
      + TL(24, 34, d.a, { c: C.red, b: 1 }) + (t ? TR(456, 34, d.b, { c: C.blue, b: 1 }) : T(b + 20, 34, d.b, { c: C.blue, b: 1 })) + A(40, y + 22, b, y + 22, C.red, 1.8, { two: 1 }) + T((40 + b) / 2, y + 46, d.dist, { c: C.red, b: 1 }), 162];
  },
  clock(d) {
    const x = 130, y = 118, r = 100, pt = (deg, k) => [x + r * k * Math.sin((deg * Math.PI) / 180), y - r * k * Math.cos((deg * Math.PI) / 180)];
    const m = d.m * 6, h = (d.h % 12) * 30 + d.m / 2, df = (((m - h) % 360) + 360) % 360, from = df <= 180 ? h : m, to = from + Math.min(df, 360 - df);
    let s = O(x, y, r, C.white, C.ink, 4);
    if (to - from > 0) s += P(`M${x} ${y}L${pt(from, 0.3).map((v) => v.toFixed(1)).join(" ")}A${r * 0.3} ${r * 0.3} 0 0 1 ${pt(to, 0.3).map((v) => v.toFixed(1)).join(" ")}z`, C.cream, C.org, 1.5);
    s += O(x, y, 95, "none", C.ink, 5, `1 ${((2 * Math.PI * 95) / 60 - 1).toFixed(3)}`); // 1分の目もり
    for (let i = 0; i < 12; i++) s += L(...pt(i * 30, 0.89), ...pt(i * 30, 0.98), C.ink, 2.5);
    for (let i = 1; i <= 12; i++) { const [a, b] = pt(i * 30, 0.75); s += T(a, b + 5, i, { b: 1 }); }
    s += L(x, y, ...pt(m, 0.63), C.blue, 4) + L(x, y, ...pt(h, 0.42), C.red, 6) + O(x, y, 5, C.ink);
    return [s + TL(262, 74, `${d.h}:${String(d.m).padStart(2, "0")}`, { b: 1, s: 34 }) + TL(262, 110, "Minute hand: 6° a minute", { c: C.blue, b: 1 }) + TL(262, 136, "Hour hand: 0.5° a minute", { c: "#a5341f", b: 1 }) + TL(262, 162, "Number to number: 30°"), 236];
  },
  table(d) {
    const rows = [d.head, ...d.rows], w = 440 / d.head.length, h = 36;
    return [rows.map((r, i) => r.map((t, k) => R(20 + k * w, 12 + i * h, w, h, i === 0 ? C.sky : k === 0 ? C.fog : C.white, C.blue, 0, 1.5) + lab(20 + (k + 0.5) * w, 35 + i * h, t, w - 8, { b: i === 0 || k === 0 })).join("")).join(""), 24 + rows.length * h];
  },
  balance(d) {
    const v = parseFloat, a = v(d.left), b = v(d.right), xm = 60 + (360 * (v(d.mid) - a)) / (b - a), y = 78;
    return [L(60, y, 420, y, C.ink, 5) + P(`M${xm} ${y + 3}l-16 28h32z`, C.yel, C.ink, 2) + [[60, d.left, d.lw, C.sky, C.blue], [420, d.right, d.rw, C.pink, C.red]].map(([x, p, t, f, c]) => T(x, y - 14, p, { b: 1, s: 17 }) + L(x, y, x, y + 16, C.ink, 2) + R(x - 42, y + 16, 84, 40, f, c, 6, 2) + T(x, y + 42, t, { b: 1 })).join("")
      + T(xm, y + 54, d.mid, { b: 1, c: C.red, s: 17 }) + T((60 + xm) / 2, y - 14, (xm > 180 ? "distance " : "") + d.d1, { s: 14, c: C.mut }) + T((420 + xm) / 2, y - 14, (xm < 300 ? "distance " : "") + d.d2, { s: 14, c: C.mut }), 146];
  },
  tank(d) {
    return [R(165, 70, 150, 76, C.ice) + P("M165 24V146H315V24", "none", C.ink, 3.5) + T(240, 98, "start", { s: 14, c: C.mut }) + lab(240, 122, d.start, 140, { b: 1, s: 18 }) + A(30, 52, 158, 52, C.blue, 4) + lab(90, 36, d.inn, 140, { c: C.blue, b: 1 }) + A(322, 128, 450, 128, C.red, 4) + lab(394, 112, d.out, 145, { c: C.red, b: 1 }) + T(90, 76, "in", { s: 14, c: C.mut }) + T(394, 152, "out", { s: 14, c: C.mut }), 164];
  },
};

export const fig = (d) => draw[d.type](d);
// 一覧と共有画像用に 480×280 の中央へ置く
export function card(d) { const [s, h] = fig(d), k = Math.min(1, 270 / h); return `<g transform="translate(${240 - 240 * k} ${140 - (h * k) / 2}) scale(${k})">${s}</g>`; }
