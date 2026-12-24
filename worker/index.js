// aiaxislab.win の子ども向け学習サイト（content/ と site/main/ から作る dist/ の静的ファイル）と、非公開の管理者ダッシュボードを1つのWorkerで配信する。
// 管理者ダッシュボードは admin.js（公開ページからはリンクしない・Cloudflare Access で守る）。

import { handleAdmin } from "./admin.js";
import { FX_CRON, FX_EVENING_CRON, fxEveningScheduled, fxScheduled, handleFxShare } from "./fx/fx.js";
import { checkUsage } from "./guard.js";

export default {
  // */30：サーバーの使用量チェック（guard.js）
  // FX_CRON（8:00〜10:55 の5分おき）は FX の毎朝のメール、FX_EVENING_CRON（22:00〜23:55）は23:00の答え合わせのメール（fx/fx.js）
  async scheduled(event, env, ctx) {
    if (event.cron === FX_EVENING_CRON) {
      ctx.waitUntil(fxEveningScheduled(event, env).then((r) => console.log("fx-evening", JSON.stringify(r))));
      return;
    }
    if (event.cron === FX_CRON) {
      ctx.waitUntil(fxScheduled(event, env).then((r) => console.log("fx", JSON.stringify(r))));
      return;
    }
    ctx.waitUntil(checkUsage(env).then((r) => console.log("server", JSON.stringify(r))));
  },

  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const admin = await handleAdmin(request, env, url);
    if (admin) return admin;

    // FXの要約（Claude に読ませる非公開URL）
    const fxShare = await handleFxShare(request, env, url);
    if (fxShare) return fxShare;

    // 公開サイト（dist/）のファイルは Worker を通さずに配信される。ここに来るのは、ファイルが無いURLだけ。
    // 旧競艇サイト（boat.）のURLは、新しいトップへ送る
    if (url.hostname.startsWith("boat.")) return Response.redirect("https://aiaxislab.win/", 301);

    const notFound = await env.ASSETS.fetch(new URL("/404", url.origin));
    return new Response(notFound.body, { status: 404, headers: notFound.headers });
  },
};
