// ポンチ絵（図解）の部品。どれも SVG の文字列を返すだけ。画面の大きさは 480×280 が基本。
// 色は C の中から選ぶ。文字は 14 以上（スマホで読める大きさ）。"|" で改行。

export const C = {
  ink: "#1c2433", mut: "#566074", line: "#c9c2b2", white: "#ffffff", paper: "#fbf7ee",
  red: "#c4432b", blue: "#1479a8", yel: "#f2b632", grn: "#3d8b55", org: "#e07b2c", pur: "#7a5ea8", gry: "#98a1ae",
  sky: "#dff1fa", ice: "#c4e5f4", sand: "#f3e4c3", soil: "#c49a6c", pink: "#fbe3dc", leaf: "#d9efdc", cream: "#fff3cf", lil: "#ebe4f5", fog: "#eceef1", night: "#18233f",
};
const n = (v) => Math.round(v * 10) / 10;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// ---- 基本の形 ----
export function T(x, y, text, o = {}) {
  const s = o.s || 15, lines = String(text).split("|");
  const attrs = `font-size="${s}" text-anchor="${o.a || "middle"}" fill="${o.c || C.ink}"${o.b ? ' font-weight="800"' : ""}${o.halo ? ` stroke="${o.halo === true ? "#fff" : o.halo}" stroke-width="4" paint-order="stroke" stroke-linejoin="round"` : ""}`;
  return `<text x="${n(x)}" y="${n(y)}" ${attrs}>` + (lines.length === 1 ? esc(lines[0]) : lines.map((l, i) => `<tspan x="${n(x)}" dy="${i ? n(s * 1.2) : 0}">${esc(l)}</tspan>`).join("")) + "</text>";
}
export const TL = (x, y, t, o = {}) => T(x, y, t, { a: "start", ...o });
export const TR = (x, y, t, o = {}) => T(x, y, t, { a: "end", ...o });
const st = (stroke, w, dash) => (stroke ? ` stroke="${stroke}" stroke-width="${w || 2.5}"${dash ? ` stroke-dasharray="${dash === true ? "6 5" : dash}"` : ""}` : "");
export const R = (x, y, w, h, fill = "none", stroke, rx = 0, sw, dash) => `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${rx}" fill="${fill}"${st(stroke, sw, dash)}/>`;
export const O = (x, y, r, fill = "none", stroke, sw, dash) => `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}"${st(stroke, sw, dash)}/>`;
export const E = (x, y, rx, ry, fill = "none", stroke, sw, dash) => `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${st(stroke, sw, dash)}/>`;
export const P = (d, fill = "none", stroke, sw, dash) => `<path d="${d}" fill="${fill}"${st(stroke, sw, dash)} stroke-linejoin="round" stroke-linecap="round"/>`;
export const L = (x1, y1, x2, y2, c = C.ink, w = 2.5, dash) => `<line x1="${n(x1)}" y1="${n(y1)}" x2="${n(x2)}" y2="${n(y2)}"${st(c, w, dash)} stroke-linecap="round"/>`;
export const G = (x, y, inner, { r = 0, s = 1, cx = 0, cy = 0 } = {}) => `<g transform="translate(${n(x)} ${n(y)})${r ? ` rotate(${r} ${cx} ${cy})` : ""}${s !== 1 ? ` scale(${s})` : ""}">${inner}</g>`;

// ---- 矢印 ----
function head(x, y, ang, c, w) {
  const s = 5 + w * 2, a = ang, p = (d, t) => `${n(x - Math.cos(a + t) * d)},${n(y - Math.sin(a + t) * d)}`;
  return `<polygon points="${n(x)},${n(y)} ${p(s * 1.5, 0.45)} ${p(s * 1.5, -0.45)}" fill="${c}"/>`;
}
export function A(x1, y1, x2, y2, c = C.red, w = 3.5, o = {}) {
  const a = Math.atan2(y2 - y1, x2 - x1), b = 6 + w;
  return L(x1 + (o.two ? Math.cos(a) * b : 0), y1 + (o.two ? Math.sin(a) * b : 0), x2 - Math.cos(a) * b, y2 - Math.sin(a) * b, c, w, o.dash) + head(x2, y2, a, c, w) + (o.two ? head(x1, y1, a + Math.PI, c, w) : "");
}
// 曲がった矢印（2次ベジェ）
export function AQ(x1, y1, qx, qy, x2, y2, c = C.red, w = 3.5, dash) {
  const a = Math.atan2(y2 - qy, x2 - qx), b = 6 + w;
  return P(`M${n(x1)} ${n(y1)}Q${n(qx)} ${n(qy)} ${n(x2 - Math.cos(a) * b)} ${n(y2 - Math.sin(a) * b)}`, "none", c, w, dash) + head(x2, y2, a, c, w);
}
// 引き出し線つきラベル
export const tag = (x, y, tx, ty, text, o = {}) => L(x, y, tx, ty, C.mut, 1.5) + O(x, y, 2.5, C.mut) + T(tx + (o.dx || 0), ty + (o.dy === undefined ? (ty > y ? 14 : -5) : o.dy), text, { s: 14, halo: true, ...o });
// 2〜3枚を並べる枠。items = [[見出し, 中身(幅,高さ)=>svg, 背景色], ...]
export function panels(items, h = 280) {
  const g = 10, w = (480 - g * (items.length - 1)) / items.length;
  return items.map(([title, body, bg], i) => G(i * (w + g), 0, R(1, 1, w - 2, h - 2, bg || C.white, C.line, 12, 1.5) + T(w / 2, 24, title, { b: 1 }) + body(w, h))).join("");
}
// 横に流れる「原因→結果」
export function flow(y, items, o = {}) {
  const k = items.length, g = 22, w = (480 - g * (k - 1) - 8) / k, h = o.h || 64;
  return items.map((t, i) => {
    const x = 4 + i * (w + g), l = t.split("|").length;
    return R(x, y, w, h, (o.fills || [C.cream, C.pink, C.sky, C.leaf, C.lil])[i % 5], C.ink, 10, 1.8) + T(x + w / 2, y + h / 2 + 5 - (l - 1) * 8.5, t, { s: 14 }) + (i ? A(x - g + 1, y + h / 2, x - 1, y + h / 2, C.red, 3) : "");
  }).join("");
}

// ---- 部品 ----
export const sun = (x, y, r = 24) => Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return L(x + Math.cos(a) * (r + 5), y + Math.sin(a) * (r + 5), x + Math.cos(a) * (r + 12), y + Math.sin(a) * (r + 12), C.org, 3); }).join("") + O(x, y, r, C.yel, C.org);
export const cloud = (x, y, s = 1, f = C.white) => G(x, y, P("M-40 18a18 18 0 0 1 2-36 24 24 0 0 1 44-8 20 20 0 0 1 32 16 15 15 0 0 1-2 28z", f, C.ink, 2.2), { s });
export const drop = (x, y, s = 1, f = C.blue) => G(x, y, P("M0-14C0-14-10-1-10 6a10 10 0 0 0 20 0C10-1 0-14 0-14z", f), { s });
export const flame = (x, y, s = 1) => G(x, y, P("M0-34C4-20 18-14 16 4a16 16 0 0 1-32 0C-17-8-6-12 0-34z", C.org, C.red, 2) + P("M0-10C3-4 8 0 7 8a7 7 0 0 1-14 0C-7 2-2-2 0-10z", C.yel), { s });
export const battery = (x, y, w = 70, o = {}) => G(x, y, R(0, -14, w, 28, C.fog, C.ink, 4) + R(w * 0.7, -14, w * 0.3, 28, C.yel, C.ink, 4) + R(w, -6, 6, 12, C.ink) + T(14, 6, "−", { b: 1, s: 18 }) + T(w * 0.85, 6, "+", { b: 1, s: 18 }), o);
export const bulb = (x, y, on = 1, s = 1) => G(x, y, (on ? Array.from({ length: 7 }, (_, i) => { const a = Math.PI + i * Math.PI / 6; return L(Math.cos(a) * 27, Math.sin(a) * 27 - 8, Math.cos(a) * (30 + on * 8), Math.sin(a) * (30 + on * 8) - 8, C.org, 2.5); }).join("") : "") + P("M-9 14C-9 6-20 2-20-9a20 20 0 0 1 40 0C20 2 9 6 9 14z", on ? C.yel : C.fog, C.ink) + P("M-5 12L-7-4L-2-9L2-4L6-9L5 12", "none", C.ink, 1.6) + R(-9, 14, 18, 13, C.gry, C.ink, 2, 2), { s });
export const magnet = (x, y, w = 100, h = 34, flip) => { const a = [C.red, "N"], b = [C.blue, "S"], [l, r] = flip ? [b, a] : [a, b]; return R(x, y, w / 2, h, l[0], C.ink) + R(x + w / 2, y, w / 2, h, r[0], C.ink) + T(x + w / 4, y + h / 2 + 7, l[1], { c: "#fff", b: 1, s: 20 }) + T(x + w * 0.75, y + h / 2 + 7, r[1], { c: "#fff", b: 1, s: 20 }); };
export const coil = (x, y, w = 120, k = 8, c = C.org, h = 22) => Array.from({ length: k }, (_, i) => P(`M${n(x + (i * w) / k)} ${y + h}C${n(x + (i * w) / k - 6)} ${y - h * 1.3} ${n(x + ((i + 0.6) * w) / k)} ${y - h * 1.3} ${n(x + ((i + 0.6) * w) / k)} ${y + h}`, "none", c, 4)).join("");
export function wave(x1, x2, y, amp, len, c = C.blue, w = 3) { let d = ""; for (let x = x1; x <= x2; x += 2) d += `${d ? "L" : "M"}${n(x)} ${n(y - amp * Math.sin(((x - x1) / len) * 2 * Math.PI))}`; return P(d, "none", c, w); }
// 粒（決まった乱れ方なので毎回同じ絵になる）。j = 乱れ 0〜1
export function dots(x, y, w, h, cols, rows, r = 5, c = C.blue, j = 0) { let s = "", q = 7; const rnd = () => ((q = (q * 73 + 41) % 997) / 997 - 0.5) * 2; for (let a = 0; a < rows; a++) for (let b = 0; b < cols; b++) s += O(x + ((b + 0.5) * w) / cols + rnd() * j * (w / cols / 2), y + ((a + 0.5) * h) / rows + rnd() * j * (h / rows / 2), r, c); return s; }
export const thermo = (x, y, h, level, c = C.red) => R(x - 6, y, 12, h, C.white, C.ink, 6, 2) + R(x - 3, y + h * (1 - level), 6, h * level + 4, c, null, 3) + O(x, y + h + 6, 11, c, C.ink, 2);
export const beaker = (x, y, w, h, level, c = C.ice) => R(x + 2, y + h * (1 - level), w - 4, h * level - 2, c) + P(`M${x} ${y}V${y + h}H${x + w}V${y}`, "none", C.ink);
export const person = (x, y, s = 1, c = C.blue) => G(x, y, O(0, -48, 13, C.sand, C.ink, 2.2) + P("M-13-48a13 13 0 0 1 26 0C6-54-6-54-13-48z", C.ink) + P("M-13-6V-24a13 10 0 0 1 26 0V-6z", c, C.ink, 2.2) + L(-6, -6, -6, 12, C.ink, 5) + L(6, -6, 6, 12, C.ink, 5), { s });
export const tree = (x, y, s = 1) => G(x, y, R(-5, -24, 10, 26, C.soil, C.ink, 0, 2) + O(0, -44, 26, C.grn, C.ink, 2.2), { s });
export const house = (x, y, s = 1, f = C.white) => G(x, y, R(-34, -44, 68, 44, f, C.ink) + P("M-44-42L0-78L44-42z", C.red, C.ink) + R(-8, -24, 16, 24, C.soil, C.ink, 0, 2), { s });
export const earth = (x, y, r) => O(x, y, r, "#7cc4e4", C.ink) + G(x, y, P("M-14-16c8-6 18-2 14 6s-14 6-12 14-10 2-10-6 2-10 8-14zM8 0c8-4 14 2 10 10S6 16 6 10s-2-8 2-10z", C.grn), { s: r / 26 });
export const moon = (x, y, r) => O(x, y, r, "#e6e2d4", C.ink, 2) + O(x - r * 0.3, y - r * 0.2, r * 0.2, "#c9c4b2") + O(x + r * 0.3, y + r * 0.3, r * 0.15, "#c9c4b2");
export const eye = (x, y, s = 1, flip) => G(x, y, `<g transform="scale(${flip ? -1 : 1} 1)">` + P("M-24 0Q0-22 24 0Q0 22-24 0z", C.white, C.ink) + O(6, 0, 9, C.blue) + O(8, 0, 4, C.ink) + "</g>", { s });
export const spring = (x, y1, y2, w = 16, k = 7, c = C.ink) => P(`M${x} ${n(y1)}` + Array.from({ length: k }, (_, i) => `L${n(x + (i % 2 ? w : -w))} ${n(y1 + ((i + 0.5) * (y2 - y1)) / k)}`).join("") + `L${x} ${n(y2)}`, "none", c, 2.5);
export const ground = (y, c = C.sand, h = 280) => R(0, y, 480, h - y, c) + L(0, y, 480, y, C.ink, 2);
export const bg = (c, h = 280) => R(0, 0, 480, h, c, null, 12);
export const car = (x, y, s = 1, c = C.red) => G(x, y, P("M-40-10V-22H-24L-14-38H14L26-22H40V-10z", c, C.ink) + O(-22, -8, 8, C.ink) + O(22, -8, 8, C.ink) + O(-22, -8, 3, C.white) + O(22, -8, 3, C.white), { s });

// ---- グラフ ----
// 横棒。rows = [[名前, 値, 表示]]、1系列なので色は1色
export function bars(rows, o = {}) {
  const x = o.x || 130, w = (o.w || 480) - x - 80, max = o.max || Math.max(...rows.map((r) => r[1])), top = o.y || 40, hh = Math.min(46, (270 - top) / rows.length);
  return (o.title ? T(240, 22, o.title, { b: 1 }) : "") + rows.map(([k, v, t], i) => { const y = top + i * hh, bw = Math.max(2, (v / max) * w), q = Math.min(4, bw); return TR(x - 8, y + hh / 2 + 5, k, { s: 14 }) + P(`M${x} ${n(y + 5)}H${n(x + bw - q)}Q${n(x + bw)} ${n(y + 5)} ${n(x + bw)} ${n(y + 5 + q)}V${n(y + hh - 5 - q)}Q${n(x + bw)} ${n(y + hh - 5)} ${n(x + bw - q)} ${n(y + hh - 5)}H${x}z`, o.c || C.blue) + TL(x + bw + 7, y + hh / 2 + 5, t === undefined ? v : t, { s: 14, b: 1 }); }).join("") + L(x, top, x, top + hh * rows.length, C.mut, 1.5);
}
// 折れ線。f は 0〜1 を 0〜1 に写す関数か点の並び [[x,y],...]（どちらも0〜1）
export function graph(o) {
  const x = o.x || 60, y = o.y || 36, w = o.w || 390, h = o.h || 190;
  const px = (a) => x + a * w, py = (b) => y + h - b * h;
  const curve = (s) => { const pts = typeof s.f === "function" ? Array.from({ length: 61 }, (_, i) => [i / 60, s.f(i / 60)]) : s.f; return P(pts.map((p, i) => (i ? "L" : "M") + n(px(p[0])) + " " + n(py(p[1]))).join(""), "none", s.c || C.blue, 3, s.dash) + (s.t ? T(px(s.at[0]), py(s.at[1]), s.t, { s: 14, a: s.a || "middle", halo: true }) : ""); };
  return (o.title ? T(240, 20, o.title, { b: 1 }) : "") + [0.25, 0.5, 0.75, 1].map((v) => L(x, py(v), x + w, py(v), "#e8e3d6", 1)).join("") + L(x, y + h, x + w, y + h, C.mut, 1.8) + L(x, y, x, y + h, C.mut, 1.8) + (o.xt || []).map(([a, t]) => T(px(a), y + h + 18, t, { s: 14 })).join("") + (o.yt || []).map(([b, t]) => TR(x - 6, py(b) + 5, t, { s: 14 })).join("") + (o.xl ? T(x + w / 2, y + h + (o.xt ? 38 : 22), o.xl, { s: 14, c: C.mut }) : "") + (o.yl ? TL(x + 4, y - 4 + (o.title ? 6 : 0), o.yl, { s: 14, c: C.mut }) : "") + o.s.map(curve).join("") + (o.pts || []).map(([a, b, t, q = {}]) => O(px(a), py(b), 5, C.red, "#fff", 2) + T(px(a) + (q.dx || 0), py(b) - 10 + (q.dy || 0), t, { s: 14, halo: true, ...q })).join("");
}
