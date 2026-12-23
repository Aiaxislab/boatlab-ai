// 写真の指示文の一覧 content/PHOTOS.md を作り直す： node content/photos.mjs
import { readdirSync, writeFileSync } from "node:fs";
const dir = new URL("./units/", import.meta.url);
let md = `# 写真の作り方（生成AI用の指示文）

1. 下の指示文を画像生成AIに貼り、横長（16:9）で1枚作る。
2. ファイル名を表のとおりにする（拡張子は jpg・png・webp のどれでもよい）。
3. [ここにアップロード](https://github.com/Aiaxislab/boatlab-ai/upload/main/site/main/photos)して「Commit changes」を押す。数分でその課のページに自動で入る。

子どもが実験している写真や、まねをすると危ない写真は載せない。
大きい画像は公開時に自動で縮む。写真が無い課もそのまま公開できる。
顔・手・道具の形、文字、本数などに間違いがないかを見てから入れる。事実と違う絵は載せない。

`;
for (const f of readdirSync(dir).sort()) {
  const u = (await import(new URL(f, dir))).default, xs = u.lessons.filter((x) => x.ph);
  md += `## ${u.title}\n\n` + xs.map((x) => `**${x.s}.jpg** — ${x.t}\n\n\`\`\`text\n${x.ph}, no text, no logos, landscape 16:9\n\`\`\`\n`).join("\n") + "\n";
}
writeFileSync(new URL("./PHOTOS.md", import.meta.url), md.trimEnd() + "\n");
