# Journey to Why Global（aiaxislab.win）

日常のメカニズムを図で知る科学サイト（英語。大人も読め、小学校高学年〜中学生に推奨）と、自分用のFXアドバイザー（非公開）が入っています。

## 公開サイト

理科100課（12単元）、算数12課（練習問題316問）、お金の数学10課（％・複利・ローンなど）、微分積分6課（大人の学び直しと高校生向け）、遊べるクエスト1本。しくみの説明だけを載せ、**実験の手順も「試してみよう」の呼びかけも載せません**（事故を防ぐため。教材に実験の欄を足すと、公開前の点検で止まります）。main にマージすると「サイトを公開」が動き、ページを作って公開します。

| 場所 | 中身 |
|---|---|
| `content/units/*.mjs` | 教材の中身。1ファイルが1単元 |
| `content/math/` | 算数「Juku-Style Math」。`lessons.mjs` が解説と例題、`problems.mjs` が練習問題、`figs.mjs` が図、`pages.mjs` がページの型と点検（途中式の計算が合わないと公開前に止まる） |
| `content/course.mjs`・`courses.mjs` | 絵で学ぶ数学シリーズ（お金の数学・微分積分）で共通のページの型と点検、シリーズの一覧。動かせるグラフは `site/main/assets/calc.js` |
| `content/money/` | お金の数学「Money Math」。数字はすべて例で、商品の勧めや今の金利は書かない |
| `content/calculus/` | 微分積分「Calculus from Scratch」。`lessons.mjs` が中身、`pages.mjs` が設定。販売予定の本への入口なので、本の文章・図・例題は写さない（KDPセレクトは似た電子版の配布を禁じる）。本が発売されたら `content/books.mjs` の `calculus` の棚に足すと、各課の最後と一覧に「続きは本で」が出る |
| `content/draw.mjs` | 図解（ポンチ絵）の部品 |
| `content/page.mjs`・`pages.mjs` | ページの型（課、トップ、一覧、用語集、規約など） |
| `content/PHOTOS.md` | 写真を生成AIで作るときの指示文とファイル名 |
| `site/main/photos/` | 写真の置き場。`<課の名前>.jpg` を置くと、その課に自動で入る |
| `site/main/og/` | SNS・検索用の画像 |
| `site/main/assets/config.js` | 広告の設定（初期は無効） |

`npm run build` で `dist/` に全ページができます。重複・リンク切れ・Cloudflare の上限も点検し、問題があれば公開を止めます。
教材か単元に手を入れたら、題名や図を変えた課だけ `node content/og.mjs <課の名前>`、写真の指示文を変えたら `node content/photos.mjs` を実行します。
公開する場所（`site/main/`・`content/`）にFXや管理用のものは置きません。

### 費用がかからない理由

全ページが静止ファイルです。Cloudflare Workers の静的ファイルは[アクセス回数が無制限で無料、保存も無料](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/)です。
上限は1回の公開につき2万ファイル、1ファイル25MB（無料プラン）。存在しないURLだけは Worker に届き、無料枠（1日10万回）に数えられます。無料プランなら超えても請求はなく、その日の Worker が止まるだけです。

### 検索に載せるために（最初に1回）

1. [Google Search Console](https://search.google.com/search-console) で `aiaxislab.win` をドメインとして追加し、出てきた文字列を Cloudflare の DNS に TXT で登録する
2. 「サイトマップ」に `https://aiaxislab.win/sitemap.xml` を入れる
3. [Bing Webmaster Tools](https://www.bing.com/webmasters) は Search Console から取り込める
4. Cloudflare の SSL/TLS →「Edge Certificates」で「Always Use HTTPS」を有効にする。`http://` のままでも表示されてしまうのを `https://` にまとめる

題名は「題名 | サイト名」が65文字を超えるとサイト名を自動で外します。`npm run build` は、題名と説明文の重複、h1 の数、canonical、構造化データの形も点検します。
教材に `more: [URL, 題名, 一言]` を足すと、課の終わりに、ほかのコーナーの関係する課への案内が出ます（検索エンジンにもページ同士の関係が伝わります）。
本の画像を足したら `node content/og.mjs books` で共有用の画像を作り直します。
課の確認問題は [Education Q&A](https://developers.google.com/search/docs/appearance/structured-data/education-qa) の形で検索に伝えています。

### 本を紹介するページ

`content/books.mjs` の `books` に本を足すと、`/books/`・上のメニュー・フッター・トップの案内に自動で出ます。別の種類の本は、`shelves` に棚を1つ足すと、同じページの下に別の帯と区画で出ます（本が無い棚は出ません）。`asin` に Amazon の URL の `/dp/` のあとの10文字を入れると、画像とボタンがその本のページにつながります。空の間は、著者名での検索結果につながります。共有用の短い URL（`https://a.co/d/…`）しか分からない本は、`url` に入れます。表紙は自分で用意した横長の画像を `site/main/books/<id>.jpg` に置きます。
[Amazonアソシエイトは子ども向けサイトを認めていない](https://affiliate-program.amazon.com/help/operating/policies)ので、紹介料の付くリンクは使いません。

### 人数を数える

Cloudflare Web Analytics を使います。管理画面で有効にすると、計測タグが自動で付きます。分かるのは訪問数・ページ・国・端末・紹介元の合計だけで、年齢は分かりません。
Google Analytics の年齢は[Google シグナルが必要で、18歳以上の区分だけ](https://support.google.com/analytics/answer/12948931)です。別の解析に替えるときは、先にプライバシーポリシーの「Counting visits」を直します。

### 広告を出すまで

1. 内容を人の目で確かめる。Google は[AIで大量に作っただけのページ](https://developers.google.com/search/docs/fundamentals/using-gen-ai-content)を検索の対象から外すことがある。間違いを直し、日本の暮らしの話や自分の言葉での解説を足すと強くなる
2. Search Console でサイト全体を[子ども向けと指定する](https://support.google.com/webmasters/answer/3221080)（AdSense の個人向け広告が止まる）
3. AdSense に申し込み、もらった番号を `config.js` の `client` に入れてマージする。審査用のタグと `ads.txt` は自動で付く。`enabled` はまだ `false`
4. ヨーロッパ・英国・スイス向けの同意表示が必要か、AdSense の「プライバシーとメッセージ」で確かめる
5. 広告は閲覧者の識別情報を扱うことがある。COPPAの[保護者向けの告知](https://www.law.cornell.edu/cfr/text/16/312.4)には運営者の名前・住所・電話番号・メールが必要とされるので、このサイトに当てはまるかを専門家に確かめる
6. 審査に通ったら、AdSense の管理画面で次を設定する
   - [自動広告](https://support.google.com/adsense/answer/9305577)は、画面に重なる広告（アンカー・全画面・サイドレール）も含めてすべてオフ。学びの途中に勝手に入るのを防ぐ
   - 「ブロックのコントロール」の[デリケートなカテゴリ](https://support.google.com/adsense/answer/164131)を、出てくるものすべてブロック（出会い、性、政治、宗教、減量、薬、もうけ話、カジノ風ゲームなど）。初めからオフの「ギャンブル」と「アルコール」は許可しない
   - 分類は自動なので漏れがありうる。合わない広告を見つけたら「広告レビューセンター」で個別に止める
7. 「ディスプレイ広告」のユニットを1つ作り、番号を `config.js` の `slot` に入れて `enabled: true` にする。プライバシーポリシーの広告の段落は自動で切り替わる。公開前に読み直す

広告は「広告ゾーン」1か所だけです。学びの内容がすべて終わったあと、フッターの前に、色を変えた帯で出ます。クエスト・案内・規約・問い合わせ・本のページには出しません。`npm run build` は、広告が学びの内容の中に入っていないかも点検します。
どの広告にも、子ども向け扱い（`data-tag-for-age-treatment="1"`）と[個人に合わせない指定](https://support.google.com/adsense/answer/7670312)（`requestNonPersonalizedAds=1`）を付けます。それでも Google は、表示回数の制限と集計のために Cookie を使います。

米国の児童プライバシー規則（COPPA）は改正され、[2026年4月22日が対応期限](https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule)でした。個人情報を集めない今の形を保ちます。アクセス解析やコメント欄などを足すときは、先にこの規則を確かめます。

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
