// aiaxislab.win の子ども向け学習サイト（site/main/ の静的ファイル）と、非公開の管理者ダッシュボードを1つのWorkerで配信する。
// 管理者ダッシュボードは admin.js（公開ページからはリンクしない・Cloudflare Access で守る）。

import { handleAdmin } from "./admin.js";
import { dailyMail } from "./mail.js";
import { FX_CRON, FX_EVENING_CRON, fxEveningScheduled, fxScheduled, handleFxShare } from "./fx/fx.js";
import { AI2_CRON, ai2Scheduled } from "./ai2/ai2.js";
import { checkUsage } from "./guard.js";

// 競艇（BoatLab AI / AI 2）は 2026-12-09 から停止。true の間は競艇の定期処理とメールを動かさない
const BOAT_STOPPED = true;

export default {
  // 30分おき。使用量を見て、無料枠に近づいていたらサイトを一時停止する（guard.js）。
  // 朝 6:00〜8:30（日本時間）は、今日の予想ができていれば高確率のレースをメールする（1日1回。競艇の休止中は送らない）
  // FX_CRON（8:00〜10:55 の5分おき）は FX の毎朝のメールだけ（fx/fx.js）
  // FX_EVENING_CRON（22:00〜23:55 の5分おき）は FX の23:00の答え合わせのメールだけ（fx/fx.js）
  // AI2_CRON（8:00〜23:59 の1分おき）は BoatLab AI 2 の締切5分前の判定と答え合わせだけ（ai2/ai2.js）
  async scheduled(event, env, ctx) {
    if (event.cron === AI2_CRON) {
      if (BOAT_STOPPED) return;
      ctx.waitUntil(ai2Scheduled(event, env).then((r) => console.log("ai2", JSON.stringify(r))));
      return;
    }
    if (event.cron === FX_EVENING_CRON) {
      ctx.waitUntil(fxEveningScheduled(event, env).then((r) => console.log("fx-evening", JSON.stringify(r))));
      return;
    }
    if (event.cron === FX_CRON) {
      ctx.waitUntil(fxScheduled(event, env).then((r) => console.log("fx", JSON.stringify(r))));
      return;
    }
    ctx.waitUntil(checkUsage(env).then((r) => console.log("guard", JSON.stringify(r))));
    const h = new Date(event.scheduledTime).getUTCHours();
    if (!BOAT_STOPPED && h >= 21 && h <= 23) ctx.waitUntil(dailyMail(env).then((r) => console.log("mail", JSON.stringify(r))));
  },

  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    // 管理者ダッシュボードは一時停止中でも開ける（再開ボタンを押すため）
    const admin = await handleAdmin(request, env, url);
    if (admin) return admin;

    // FXの要約（Claude に読ませる非公開URL）。自分用なので、サイトの一時停止中でも開ける
    const fxShare = await handleFxShare(request, env, url);
    if (fxShare) return fxShare;

    // 公開サイト（site/main/）のファイルは Worker を通さずに配信される。ここに来るのは、ファイルが無いURLだけ。
    // 旧競艇サイト（boat.）のURLは、新しいトップへ送る
    if (url.hostname.startsWith("boat.")) return Response.redirect("https://aiaxislab.win/", 301);

    const notFound = await env.ASSETS.fetch(new URL("/404", url.origin));
    return new Response(notFound.body, { status: 404, headers: notFound.headers });
  },
};
