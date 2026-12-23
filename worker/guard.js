// サーバーの使用量チェック。30分ごとに Cloudflare の使用量を読み、管理者ダッシュボードの「サーバー管理」に出す。
// 使用量を見るには、GitHub Secrets の CF_ANALYTICS_TOKEN（Account Analytics の読み取り権限）が要る。

export const GUARD_KEY = "admin/guard.json";

// Cloudflare R2 の無料枠（月あたりの回数）
export const LIMITS = { classB: { free: 10_000_000 }, classA: { free: 1_000_000 } };

export async function readGuard(env) {
  const obj = await env.BUCKET.get(GUARD_KEY);
  return obj ? await obj.json() : {};
}

const writeGuard = (env, state) => env.BUCKET.put(GUARD_KEY, JSON.stringify(state), { httpMetadata: { contentType: "application/json" } });

// ---- 使用量のチェック（30分ごと） ----

const GQL = `query($acc: String!, $start: Time!, $end: Time!, $since: Time!) {
  viewer { accounts(filter: { accountTag: $acc }) {
    month: r2OperationsAdaptiveGroups(limit: 100, filter: { datetime_geq: $start, datetime_leq: $end }) { sum { requests } dimensions { actionType } }
    recent: r2OperationsAdaptiveGroups(limit: 100, filter: { datetime_geq: $since, datetime_leq: $end }) { sum { requests } dimensions { actionType } }
    workers: workersInvocationsAdaptive(limit: 100, filter: { datetime_geq: $since, datetime_leq: $end }) { sum { requests } }
  } }
}`;

// R2 の操作の種類 → Class A（書き込み・一覧）か Class B（読み出し）か。無料の操作（削除など）は数えない
const CLASS_A = /^(ListBuckets|PutBucket|ListObjects|PutObject|CopyObject|CompleteMultipartUpload|CreateMultipartUpload|LifecycleStorageTierTransition|ListMultipartUploads|UploadPart|UploadPartCopy|ListParts|PutBucketEncryption|PutBucketCors|PutBucketLifecycleConfiguration)$/;
const CLASS_B = /^(HeadBucket|HeadObject|GetObject|UsageSummary|GetBucketEncryption|GetBucketLocation|GetBucketCors|GetBucketLifecycleConfiguration)$/;

function classify(groups) {
  let a = 0, b = 0;
  for (const g of groups || []) {
    const t = g.dimensions.actionType, n = g.sum.requests;
    if (CLASS_A.test(t)) a += n;
    else if (CLASS_B.test(t)) b += n;
  }
  return { a, b };
}

export async function fetchUsage(env, now = new Date()) {
  const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)); // R2 は毎月1日（UTC）に数え直し
  const since = new Date(now.getTime() - 30 * 60_000);
  const res = await fetch("https://api.cloudflare.com/client/v4/graphql", {
    method: "POST",
    headers: { authorization: `Bearer ${env.CF_ANALYTICS_TOKEN}`, "content-type": "application/json" },
    body: JSON.stringify({ query: GQL, variables: { acc: env.CF_ACCOUNT_ID, start: start.toISOString(), end: now.toISOString(), since: since.toISOString() } }),
  });
  const body = await res.json();
  if (body.errors && body.errors.length) throw new Error(body.errors.map((e) => e.message).join(" / "));
  const acc = body.data.viewer.accounts[0];
  const month = classify(acc.month), recent = classify(acc.recent);
  return {
    checked_at: now.toISOString(),
    month_classA: month.a, month_classB: month.b, recent_classB: recent.b,
    recent_requests: (acc.workers || []).reduce((s, g) => s + g.sum.requests, 0),
  };
}

export async function checkUsage(env) {
  if (!env.CF_ANALYTICS_TOKEN || !env.CF_ACCOUNT_ID) return { ok: false, reason: "CF_ANALYTICS_TOKEN が未設定です" };
  const state = await readGuard(env);
  try {
    await writeGuard(env, { usage: await fetchUsage(env), error: null });
    return { ok: true };
  } catch (e) {
    await writeGuard(env, { ...state, error: String(e.message || e).slice(0, 300) });
    return { ok: false, reason: e.message };
  }
}
