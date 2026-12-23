// メール送信（FXのメールで使う）。送り先は Cloudflare Email Routing で確認済みのアドレスだけに届く。

function b64(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin);
}

const recipients = (env) => String(env.MAIL_TO || "").split(/[,\s]+/).filter(Boolean);

// 1通に1人ずつ送る（お互いのアドレスが見えないように）。to・name を渡すと宛先と差出人名を変えられる（FXのメール）
export async function sendMail(env, subject, text, { to = recipients(env), name = "AI Axis Lab" } = {}) {
  for (const addr of to) await sendOne(env, addr, subject, text, name);
}

async function sendOne(env, to, subject, text, name) {
  const { EmailMessage } = await import("cloudflare:email");
  const from = env.MAIL_FROM || "noreply@aiaxislab.win";
  const raw = [
    `From: =?UTF-8?B?${b64(name)}?= <${from}>`,
    `To: <${to}>`,
    `Subject: =?UTF-8?B?${b64(subject)}?=`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@${from.split("@")[1]}>`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "Content-Transfer-Encoding: base64",
    "",
    b64(text).replace(/.{76}/g, "$&\r\n"),
  ].join("\r\n");
  await env.MAIL.send(new EmailMessage(from, to, raw));
}
