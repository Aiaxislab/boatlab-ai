# Guess First Global（aiaxislab.win）

子ども向けの科学クエストサイト（英語）と、自分用のFXアドバイザー（非公開）が入っています。

## 子ども向けサイト

| 場所 | 中身 |
|---|---|
| `site/main/` | 公開ページ。ここにあるファイルは誰でも見られます（FXや管理用のものは置かない） |
| `site/main/assets/quests.js` | トップに並ぶクエスト一覧 |
| `site/main/assets/quest-engine.js` | 予想→画面の中の動く図→説明→スタンプの共通部品 |
| `site/main/assets/uchimizu.js` | クエスト1の中身 |
| `site/main/assets/config.js` | 広告の設定（初期は無効） |

クエストを足す：`quests/<名前>/index.html` とそのクエストのJSを作り、`quests.js` に1件、`sitemap.xml` に1行足します。

公開ページは Worker を通さないので、無料枠の回数（1日10万回）に数えられません。

### 広告を出す前にやること

1. 広告サービスの審査に通す
2. `privacy.html` を実際の内容に直す（Cookie などの扱い）
3. Google の Search Console でサイトを子ども向けと指定し、ヨーロッパ向けの同意表示が必要か確認する
4. `ads.txt` を `site/main/` に置き、`config.js` に番号を入れて `enabled: true` にする

## 管理者ダッシュボード（自分だけが見るページ）

`https://aiaxislab.win/<ADMIN_PATH>/`。タブは「サーバー管理」（使用量と保存容量）と「FX」の2つです。
Cloudflare Access のログインと Worker の確認の二重で守ります。URLの文字列はこのリポジトリに書かず、GitHub Secrets の `ADMIN_PATH` に置きます。
ほかに `ACCESS_TEAM`・`ACCESS_AUD`・`MAIL_TO`・`CF_ANALYTICS_TOKEN`・`CLOUDFLARE_API_TOKEN`・`CLOUDFLARE_ACCOUNT_ID` を使います。

競艇の管理画面は削除しました（以前のコードは Git の履歴にあります。R2 の過去データは残っています）。

## FX（自分用のFXアドバイザー）

管理者ダッシュボードの「FX」タブ（`https://aiaxislab.win/<ADMIN_PATH>/fx/`）。

### 動き

1. 毎朝8:15（日本時間）に GitHub Actions の「FXの判定」が起動し、8:30 まで待ってから12銘柄（主要7ペア・EURJPY・GBPJPY・AUDJPY・XAUUSD・BTCUSD）を判定します。
2. 1分足〜日足の7つの時間足で指標を計算し、`fx/knowledge/interpretation_table.json` のルール表に当てて説明文を集め、`composite_rules.json` の決まりで「方向（▲▲〜▼▼）・確信度・時間で流れが変わるリスク・マジョリティリバース（◯/△/×と％）」を出します。AIは使いません。
3. 判定は R2 の `admin/fx/judge/日付.json` に1日1回だけ置き、後から書き換えません。Worker が 8:00〜10:55 に5分おきに見て、できていればメールを1回送ります。
4. 翌朝のNYクローズ（BTCは24時間後）を過ぎたら答え合わせをして `admin/fx/scores.csv` に足し、的中率を `admin/fx/stats.json` にまとめます。「前日と同じ方向」「日足20EMAの向き」という単純な予想とも比べます。
5. 日中は10:00〜24:00に2時間おきに途中経過を作ります（ダッシュボード用。採点はしません）。
6. 毎晩23:00に、その日の8:30の判定を 8:30〜23:00 の値動きで途中の答え合わせをします（`fx/evening.py`）。Worker が 22:50 に起動し、できたら「23:00の答え合わせ」メールを1回送ります。強いトレンド（▲▲▼▼）・ふつう（▲▼）・レンジ（◆）、確信度の星、MR の記号ごとに的中・外れと、最大順行・最大逆行（ADR比）をまとめます。記録は `admin/fx/evening.csv`（正式な成績表 `scores.csv` には混ぜません）。8:30の判定が無い日（土曜の為替など）は何もしません。

使うデータ：Twelve Data（為替・金、無料枠1日800回）、Coinbase の公開データ（BTC）、Myfxbook のコミュニティアウトルック（大衆の比率、無料枠1日100回）、Forex Factory の指標カレンダー。どれも自分だけが見る前提の使い方です（ダッシュボードはログイン必須、要約URLも人に教えない）。

### Claude に読ませる

GitHub Secrets に `FX_SHARE_PATH` を登録すると、`https://aiaxislab.win/<FX_SHARE_PATH>` に判定と答え合わせの要約（テキスト）が出ます。ログイン不要・検索には載りません。このURLを Claude のプロジェクトに貼って「分析して」と頼めば、API を使わずに読んで解説できます。`/scores.csv`・`/stats.json`、23:00の答え合わせの `/evening`（要約）・`/evening.csv` も同じURLの下にあります。取得した足データそのものは載せません。

### GitHub Secrets に登録するもの（FX）

| 名前 | 中身 |
|---|---|
| `TWELVEDATA_API_KEY` | Twelve Data の APIキー（無料の Basic プラン）。無いと為替と金は判定できない |
| `MYFXBOOK_EMAIL`, `MYFXBOOK_PASSWORD` | Myfxbook のログイン情報（大衆の比率）。無くても判定はするが、マジョリティリバースは「－」になる |
| `FX_SHARE_PATH` | Claude に読ませる要約のURLの文字列（16文字以上のでたらめな英数字。ADMIN_PATH とは別にする） |
| `FX_MAIL_TO` | 任意。FXのメールの送り先（カンマ区切り）。無ければ `MAIL_TO` に送る。Email Routing で確認済みのアドレスだけに届く |
| `GH_DISPATCH_TOKEN` | 任意。GitHub の fine-grained トークン（このリポジトリの Actions を Read and write だけ）。あると毎朝 8:15 に Worker から判定を起動して時刻が正確になり（GitHub の時刻指定だけだと半日遅れることがあり、メールが届かなくなる）、ダッシュボードの「最新のデータで判定しなおす」も使える |

登録・変更したら Actions →「サイトを公開」→ Run workflow で Worker に反映します。初回は Actions →「FXの判定」→ Run workflow（mode: intraday）で動作を確かめてください。

### 判定の中身を変えるとき

説明文や点数は `fx/knowledge/` の JSON を直すだけで変わります（`interpretation_table.json` の `text`・`bias`、`composite_rules.json` の閾値）。PR を出すと `python -m fx.selftest`（作り物のデータで最後まで動くかの確認）が動きます。
