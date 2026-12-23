// 管理者ダッシュボード（https://aiaxislab.win/<ADMIN_PATH>/）。タブは「サーバー管理」と「FX」の2つ。
// 守りは2重: 1) Cloudflare Access のログイン（許可したメールアドレスだけ）
//            2) Worker 側でも Access の証明書（JWT）を検証し、無ければ普通の404を返す
// ADMIN_PATH・ACCESS_TEAM（・ACCESS_AUD）は公開リポジトリに書かず、GitHub Secrets から公開時に渡す。
// ADMIN_PATH か ACCESS_TEAM が未設定なら、ダッシュボードはどこにも存在しないのと同じ扱いになる。
// ACCESS_AUD は任意。無いときは「自分のチームが発行した証明書か」までを確かめる
// （チームの Access アプリがこれ1つなら守りは同じ。アプリを増やすなら AUD も登録すること）。

import PAGE from "./admin.html";
import { checkUsage, LIMITS, readGuard } from "./guard.js";
import { handleFxAdmin } from "./fx/fx.js";

const NOT_FOUND = () => new Response("ページが見つかりません", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
const PRIVATE = { "cache-control": "no-store", "x-robots-tag": "noindex, nofollow", "referrer-policy": "no-referrer", "x-frame-options": "DENY" };

const b64url = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(s.length / 4) * 4, "=")), (c) => c.charCodeAt(0));
const json = (s) => JSON.parse(new TextDecoder().decode(b64url(s)));

function teamHost(team) {
  const h = team.replace(/^https?:\/\//, "").replace(/\/.*$/, "");
  return h.includes(".") ? h : `${h}.cloudflareaccess.com`;
}

async function accessOk(request, env) {
  const cookie = (request.headers.get("cookie") || "").match(/(?:^|;\s*)CF_Authorization=([^;]+)/);
  const token = request.headers.get("cf-access-jwt-assertion") || (cookie && cookie[1]);
  if (!token) return false;
  try {
    const [h, p, sig] = token.split(".");
    const header = json(h), payload = json(p);
    const host = teamHost(env.ACCESS_TEAM);
    const now = Date.now() / 1000;
    const aud = Array.isArray(payload.aud) ? payload.aud : [payload.aud];
    if (header.alg !== "RS256" || payload.iss !== `https://${host}` || (env.ACCESS_AUD && !aud.includes(env.ACCESS_AUD)) || !(payload.exp > now)) return false;
    const res = await fetch(`https://${host}/cdn-cgi/access/certs`, { cf: { cacheTtl: 3600, cacheEverything: true } });
    const jwk = (await res.json()).keys.find((k) => k.kid === header.kid);
    if (!jwk) return false;
    const key = await crypto.subtle.importKey("jwk", jwk, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["verify"]);
    return await crypto.subtle.verify("RSASSA-PKCS1-v1_5", key, b64url(sig), new TextEncoder().encode(`${h}.${p}`));
  } catch {
    return false;
  }
}

// R2 の容量。FX の記録と、それ以外（停止した競艇の過去データなど）に分けて数える
async function capacity(env) {
  const sum = { fx: 0, other: 0, site: Number(env.SITE_BYTES) || 0 };
  let cursor;
  do {
    const page = await env.BUCKET.list({ cursor, limit: 1000 });
    for (const o of page.objects) sum[o.key.startsWith("admin/fx/") ? "fx" : "other"] += o.size;
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  return { ...sum, total: sum.fx + sum.other, limit: 10 * 1024 ** 3 };
}

export async function handleAdmin(request, env, url) {
  const base = env.ADMIN_PATH && String(env.ADMIN_PATH).replace(/^\/+|\/+$/g, "");
  if (!base || base.length < 16 || !env.ACCESS_TEAM) return null;
  if (url.hostname.startsWith("boat.")) return null;
  const root = `/${base}`;
  if (url.pathname !== root && !url.pathname.startsWith(root + "/")) return null;
  if (!(await accessOk(request, env))) return NOT_FOUND();

  const asJson = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...PRIVATE, "content-type": "application/json; charset=utf-8" } });
  const sub = url.pathname.slice(root.length) || "/";
  if (sub === "/fx" || sub.startsWith("/fx/")) return handleFxAdmin(request, env, url, sub, PRIVATE);
  if (sub === "/" && request.method === "GET") {
    if (!url.pathname.endsWith("/")) return Response.redirect(`${url.origin}${root}/`, 302);
    return new Response(PAGE, { headers: { ...PRIVATE, "content-type": "text/html; charset=utf-8", "content-security-policy": "default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'" } });
  }
  if (sub === "/capacity" && request.method === "GET") return asJson(await capacity(env));
  const usage = async () => ({ ...(await readGuard(env)), limits: LIMITS, analytics: !!(env.CF_ANALYTICS_TOKEN && env.CF_ACCOUNT_ID) });
  if (sub === "/server" && request.method === "GET") return asJson(await usage());
  if (sub === "/server" && request.method === "POST") {
    // 別のサイトから勝手に送らせる攻撃（CSRF）を防ぐため、同じページからの送信だけ受け付ける
    if (request.headers.get("origin") !== url.origin || request.headers.get("x-boatlab-admin") !== "server") return NOT_FOUND();
    await checkUsage(env);
    return asJson(await usage());
  }
  return NOT_FOUND();
}
