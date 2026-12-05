"""機械学習モデル（AI学習モデル）。

model.py の簡易モデルは重みを手で決めている。ここでは同じ考え方（各艇の強さの点数 → プラケット＝ルースで
3連単の確率）のまま、点数の重みを過去のレース結果から学習する。手の重みに加えて、
場ごとのコースの有利さ、風・波・潮でコースの有利さがどう変わるか、も学習する。

学習データ（1レース1行）は train.py が作る。毎朝の予想と学習で同じ boat_features() を使うので、
学習した重みをそのまま毎朝の予想に使える。
"""

import gzip
import json
from pathlib import Path

import numpy as np

DIRS = ["北", "北東", "東", "南東", "南", "南西", "西", "北西"]
TIDE_TRENDS = ["上げ", "下げ"]


def _mean(xs):
    xs = [x for x in xs if x is not None]
    return sum(xs) / len(xs) if xs else 0.0


EXH_RANGE = (6.0, 7.6)  # 展示タイムとしてありえる範囲（秒）。外れた値は無いものとして扱う


def live_info(exh: list | None, course: list | None) -> tuple[list | None, list | None]:
    """直前情報（展示タイム・進入コース）を、使える形にそろえる。使えないものは None。
    進入は6艇が1〜6コースに1艇ずつ入っているときだけ使う。展示タイムは4艇以上そろっているときだけ使う。"""
    c = list(course) if course and len(course) == 6 and sorted(x or 0 for x in course) == [1, 2, 3, 4, 5, 6] else None
    x = [v if v is not None and EXH_RANGE[0] <= v <= EXH_RANGE[1] else None for v in (exh or [None] * 6)][:6]
    x = x if len(x) == 6 and sum(v is not None for v in x) >= 4 else None
    return x, c


def boat_features(boats: list[dict], jcd: str, st_avg: list, env: dict, live: dict | None = None) -> list[dict]:
    """6艇それぞれの特徴量 {名前: 値}。boats は枠番順。env は風・波・潮（無いものは None）。

    1号艇の項目を付けないもの（L2〜L6 など）は、1号艇を基準にした差として学習される。
    live（直前モデルだけ）: {"exh": 展示タイム6艇分, "course": 進入コース6艇分}。
    進入が分かればコースの有利さ（L2〜L6・風・潮など）を枠番ではなく実際のコースで見る。
    worker/ai2/pre.js の boatFeatures() と同じ計算にすること（変えたら両方直す）。
    """
    nat = [b["nat_win"] or 0 for b in boats]
    nat2 = [b["nat_2r"] or 0 for b in boats]
    motor = [b["motor_2r"] or 0 for b in boats]
    boat2 = [b["boat_2r"] or 0 for b in boats]
    age = [b["age"] or 0 for b in boats]
    weight = [b["weight"] or 0 for b in boats]
    m = dict(nat=_mean(nat), nat2=_mean(nat2), motor=_mean(motor), boat=_mean(boat2),
             age=_mean(age), weight=_mean(weight), st=_mean(st_avg))
    wind = env.get("wind") or 0
    wdir = env.get("dir") if env.get("dir") in DIRS else None
    wave = env.get("wave") or 0
    tide = env.get("tide") if env.get("tide") in TIDE_TRENDS else None
    tide_dev = env.get("tide_dev")
    exh, course = live_info(live.get("exh"), live.get("course")) if live is not None else (None, None)
    exh_m = _mean(exh) if exh else 0.0
    out = []
    for i, b in enumerate(boats):
        w = course[i] if course else b["waku"]
        f = {}
        if live is not None:
            if course and course[i] != b["waku"]:
                f["moved"] = 1.0             # 枠なりでない（前付け・コースを譲った）
            if exh and exh[i] is not None:
                f["exh"] = (exh[i] - exh_m) * 10  # 展示タイムが平均より速いか（小さいほど速い）
            else:
                f["exh_none"] = 1.0
        if w > 1:
            f[f"L{w}"] = 1.0                 # コースの有利さ（全国）
            f[f"V{jcd}L{w}"] = 1.0           # その場だけの差
            f[f"WindL{w}"] = wind / 5        # 風が強いとコースの有利さがどう変わるか
            f[f"WaveL{w}"] = wave / 10
        f["nat"] = nat[i] - m["nat"]
        f["nat2"] = (nat2[i] - m["nat2"]) / 10
        if b["loc_win"]:
            f["loc"] = b["loc_win"] - nat[i]
            f["loc2"] = ((b["loc_2r"] or 0) - nat2[i]) / 10
        else:
            f["loc_none"] = 1.0              # 当地初出走
        f["motor"] = (motor[i] - m["motor"]) / 10
        f["boat"] = (boat2[i] - m["boat"]) / 10
        f["age"] = (age[i] - m["age"]) / 10
        f["weight"] = (weight[i] - m["weight"]) / 10
        if b["cls"] in ("A1", "A2", "B2"):
            f[b["cls"]] = 1.0
        if st_avg[i] is not None:
            f["st"] = (st_avg[i] - m["st"]) * 10
        else:
            f["st_none"] = 1.0               # 今節初戦
        # 風向き：場ごとに、その向きの風がイン（1コース）と外（4〜6コース）にどう効くか
        if wdir and wind:
            if w == 1:
                f[f"V{jcd}D{wdir}In"] = wind / 5
            elif w >= 4:
                f[f"V{jcd}D{wdir}Out"] = wind / 5
        # 潮：場ごとに、上げ潮・下げ潮と潮位の高さがインにどう効くか
        if w == 1 and tide:
            f[f"V{jcd}T{tide}In"] = 1.0
            if tide_dev is not None:
                f[f"V{jcd}TdevIn"] = tide_dev / 100
        out.append(f)
    return out


def scores(model: dict, feats: list[dict]) -> list[float]:
    w = model["weights"]
    return [sum(w.get(k, 0.0) * v for k, v in f.items()) for f in feats]


# ---- 学習 ----

def _design(rows: list[dict], vocab: dict | None = None, pre: bool = False):
    """学習用の行列。X は (レース数×6, 特徴量数) の疎行列、order は各レースの1〜3着の枠番（0始まり、無ければ -1）。"""
    from scipy import sparse
    build = vocab is None
    vocab = {} if build else vocab
    data, idx, ptr = [], [], [0]
    orders = []
    for r in rows:
        for f in features_of(r, pre):
            for k, v in f.items():
                if k not in vocab:
                    if not build:
                        continue
                    vocab[k] = len(vocab)
                if v:
                    data.append(v)
                    idx.append(vocab[k])
            ptr.append(len(data))
        o = [w - 1 for w in r["o"][:3]]
        orders.append(o + [-1] * (3 - len(o)))
    X = sparse.csr_matrix((np.array(data), np.array(idx), np.array(ptr)), shape=(len(rows) * 6, len(vocab)))
    return X, np.array(orders, dtype=int), vocab


ROW_KEYS = ["waku", "cls", "nat_win", "nat_2r", "loc_win", "loc_2r", "motor_2r", "boat_2r", "age", "weight"]


def features_of(row: dict, pre: bool = False) -> list[dict]:
    """学習データの1行（train.py の build_day）から特徴量。pre=True は直前モデル（x＝展示タイム、c＝進入）。"""
    boats = [dict(zip(ROW_KEYS, b)) for b in row["b"]]
    live = dict(exh=row.get("x"), course=row.get("c")) if pre else None
    return boat_features(boats, row["j"], row["st"], row["env"], live)


def race_scores(weights: dict, rows: list[dict], pre: bool = False) -> np.ndarray:
    """学習した重みで、各レースの6艇の点数 (レース数, 6)。"""
    X, _, _ = _design(rows, vocab={k: i for i, k in enumerate(weights)}, pre=pre)
    return (X @ np.array(list(weights.values()))).reshape(len(rows), 6)


def _pl(S: np.ndarray, order: np.ndarray, need_grad: bool = True):
    """プラケット＝ルースの対数尤度（1〜3着の順）と、点数についての勾配。"""
    n = len(S)
    alive = np.ones_like(S, dtype=bool)
    ll = np.zeros(n)
    G = np.zeros_like(S) if need_grad else None
    rows = np.arange(n)
    for s in range(3):
        o = order[:, s]
        ok = o >= 0
        z = np.where(alive, S, -np.inf)
        zmax = z.max(axis=1, keepdims=True)
        e = np.where(alive, np.exp(z - zmax), 0.0)
        tot = e.sum(axis=1, keepdims=True)
        p = e / tot
        lse = np.log(tot[:, 0]) + zmax[:, 0]
        ll[ok] += S[rows[ok], o[ok]] - lse[ok]
        if need_grad:
            G[ok] -= p[ok]
            G[rows[ok], o[ok]] += 1.0
        alive[rows[ok], o[ok]] = False
    return ll, G


def fit(rows: list[dict], lam: float = 5.0, pre: bool = False) -> dict:
    from scipy.optimize import minimize
    X, order, vocab = _design(rows, pre=pre)
    n = len(rows)

    def loss(w):
        S = (X @ w).reshape(n, 6)
        ll, G = _pl(S, order)
        g = X.T @ G.ravel()
        return -ll.sum() + lam * w @ w, -g + 2 * lam * w

    res = minimize(loss, np.zeros(len(vocab)), jac=True, method="L-BFGS-B", options=dict(maxiter=500))
    names = sorted(vocab, key=vocab.get)
    return dict(weights={k: round(float(res.x[vocab[k]]), 5) for k in names},
                fit=dict(races=n, iterations=int(res.nit), converged=bool(res.success)))


# ---- 比べるための指標 ----

def trifecta_probs(S: np.ndarray) -> tuple[np.ndarray, list]:
    """各レースの3連単120通りの確率 (レース数, 120)。"""
    import itertools
    perms = list(itertools.permutations(range(6), 3))
    W = np.exp(S - S.max(axis=1, keepdims=True))
    tot = W.sum(axis=1)
    P = np.empty((len(S), len(perms)))
    for c, (i, j, k) in enumerate(perms):
        P[:, c] = W[:, i] / tot * W[:, j] / (tot - W[:, i]) * W[:, k] / (tot - W[:, i] - W[:, j])
    return P, perms


def actual_index(rows: list[dict]) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """各レースの1〜3着（0始まり、無ければ -1）、3着までそろったか、実際の3連単が120通りの何番目か。"""
    import itertools
    lookup = {c: i for i, c in enumerate(itertools.permutations(range(6), 3))}
    order = np.array([[w - 1 for w in r["o"][:3]] + [-1] * (3 - len(r["o"][:3])) for r in rows])
    full = (order >= 0).all(axis=1)
    actual = np.array([lookup[tuple(o)] if ok else 0 for o, ok in zip(order, full)])
    return order, full, actual


def evaluate(S: np.ndarray, rows: list[dict], n_buy: int = 6, calib: list | None = None) -> dict:
    """検証期間の成績。数字が大きいほど良い（対数尤度）・当たる。calib を渡すと補正した確率で数える。"""
    order, full, actual = actual_index(rows)
    P, perms = trifecta_probs(S)
    if calib:
        P = calibrate(P, calib)
    p_act = P[np.arange(len(P)), actual]
    top = np.argsort(-P, axis=1)[:, :n_buy]
    hit = (top == actual[:, None]).any(axis=1) & full
    buy_prob = np.take_along_axis(P, top, axis=1).sum(axis=1)
    win_p = np.exp(S - S.max(axis=1, keepdims=True))
    win_p /= win_p.sum(axis=1, keepdims=True)
    winner = order[:, 0]
    ok1 = winner >= 0
    pay = np.array([r.get("pay") or 0 for r in rows])
    # 確率帯ごとに「言った確率」と「実際の的中率」を比べる（確率が当てになるか）
    bands = []
    for lo in range(0, 100, 10):
        sel = full & (buy_prob * 100 >= lo) & (buy_prob * 100 < lo + 10)
        if sel.sum():
            bands.append(dict(band=lo, races=int(sel.sum()), said=round(float(buy_prob[sel].mean()), 4),
                              hit=round(float(hit[sel].mean()), 4)))
    return dict(
        races=int(full.sum()),
        tri_logp=round(float(np.log(np.maximum(p_act[full], 1e-12)).mean()), 4),
        win_logp=round(float(np.log(win_p[ok1, winner[ok1]]).mean()), 4),
        honmei_win=round(float((win_p.argmax(axis=1)[ok1] == winner[ok1]).mean()), 4),
        buy_hit=round(float(hit[full].mean()), 4),
        buy_roi=round(float(np.where(hit, pay, 0)[full].sum() / (100 * n_buy * full.sum())), 4) if full.sum() else 0,
        bands=bands,
    )


# ---- 確率の補正（B） ----
# AIの確率は、帯によって言いすぎ・控えめがある（例：買い目6点の的中確率 50%台と言ったレースが実際は43%）。
# 学習に使っていない検証期間で「この確率と言った組番は、実際どれくらい来たか」を数え、
# 確率ごとの倍率（実際÷予想）を作る。毎朝・締切5分前の確率はこの倍率をかけてから、合計1に直して使う。

def fit_calibration(P: np.ndarray, actual: np.ndarray, ok: np.ndarray, bins: int = 40, prior: float = 100) -> list:
    """3連単120通りの確率 P (レース数, 120) と実際の組番から、補正表 [[確率, 倍率], ...]（確率の小さい順）。"""
    P = P[ok]
    y = np.zeros_like(P)
    y[np.arange(len(P)), actual[ok]] = 1.0
    p, y = P.ravel(), y.ravel()
    idx = np.argsort(p)
    groups = []
    for part in np.array_split(idx, bins):
        if len(part):
            mp, hits = float(p[part].mean()), float(y[part].sum())
            # 数が少ない帯は「予想どおり」に寄せる（たまたまの偏りで大きく動かさない）
            groups.append([mp, (hits + prior * mp) / (len(part) + prior), len(part)])
    # 確率が大きいほど実際の率も大きい（逆転しない）ようにならす（隣どうしを平均する）
    merged = []
    for g in groups:
        merged.append(list(g))
        while len(merged) > 1 and merged[-2][1] > merged[-1][1]:
            b, a = merged.pop(), merged.pop()
            n = a[2] + b[2]
            merged.append([(a[0] * a[2] + b[0] * b[2]) / n, (a[1] * a[2] + b[1] * b[2]) / n, n])
    return [[round(mp, 7), round(rate / mp, 4)] for mp, rate, _ in merged if mp > 0]


def calibrate(P: np.ndarray, calib: list) -> np.ndarray:
    """補正表で確率を直し、レースごとに合計1にする。worker/ai2/pre.js の calibrate() と同じ計算。"""
    xs = np.log([c[0] for c in calib])
    rs = np.log([c[1] for c in calib])
    Q = P * np.exp(np.interp(np.log(np.maximum(P, 1e-12)), xs, rs))
    return Q / Q.sum(axis=1, keepdims=True)


def calibrate_dict(tri: dict, calib: list | None) -> dict:
    """{組番: 確率} の120通りを補正する（毎朝の予想用）。"""
    if not calib:
        return tri
    keys = list(tri)
    Q = calibrate(np.array([[tri[k] for k in keys]]), calib)[0]
    return {k: float(q) for k, q in zip(keys, Q)}


def choose_calibration(S: np.ndarray, rows: list[dict]) -> tuple[list | None, dict]:
    """検証期間の前半で補正表を作り、後半で「補正したほうが当てになるか」を確かめる。
    良くなるときだけ、検証期間全体で作り直した補正表を返す（悪くなるなら None ＝補正しない）。"""
    _, full, actual = actual_index(rows)
    P, _ = trifecta_probs(S)
    days = sorted({r["d"] for r in rows})
    mid = days[len(days) // 2]
    first = np.array([r["d"] < mid for r in rows])
    second = ~first & full
    if (first & full).sum() < 50 or second.sum() < 50:
        return None, dict(used=False, reason="検証のレースが少ないので補正しません")
    c = fit_calibration(P, actual, first & full)
    Q = calibrate(P, c)
    ll_raw = float(np.log(P[second, actual[second]]).mean())
    ll_cal = float(np.log(Q[second, actual[second]]).mean())
    used = ll_cal > ll_raw
    info = dict(used=used, logp_raw=round(ll_raw, 4), logp_cal=round(ll_cal, 4), check_since=mid)
    return (fit_calibration(P, actual, full) if used else None), info


# ---- 保存・読み込み ----

def load(path: Path) -> dict | None:
    """採用されたモデルだけを返す（無い・不採用なら None ＝ 簡易モデルを使う）。"""
    try:
        m = json.loads(Path(path).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None
    return m if m.get("adopted") and m.get("weights") else None


def load_pre(path: Path) -> dict | None:
    """直前モデル（採用されたものだけ）。無い・不採用なら None。"""
    try:
        m = json.loads(Path(path).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return None
    pre = m.get("pre") or {}
    return pre if pre.get("adopted") and pre.get("weights") else None


def read_rows(path: Path) -> tuple[dict, list[dict]]:
    """月ごとの学習データ（1行目はメタ情報）。"""
    with gzip.open(path, "rt", encoding="utf-8") as f:
        lines = f.read().splitlines()
    meta = json.loads(lines[0]) if lines else {}
    return meta, [json.loads(l) for l in lines[1:]]


def write_rows(path: Path, meta: dict, rows: list[dict]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with gzip.open(path, "wt", encoding="utf-8") as f:
        f.write(json.dumps(meta, ensure_ascii=False) + "\n")
        for r in rows:
            f.write(json.dumps(r, ensure_ascii=False, separators=(",", ":")) + "\n")


def wind_from_forecast(text: str) -> tuple[float | None, str | None]:
    """気象庁の風の文章（例「北西の風 やや強く 海上では 北西の風 強く」）から、陸上の風向と風速の目安(m)。"""
    if not text:
        return None, None
    land = text.split("海上")[0]
    d = next((x for x in sorted(DIRS, key=len, reverse=True) if land.startswith(x)), None)
    if "非常に強く" in land:
        speed = 12.0
    elif "やや強く" in land:
        speed = 6.0
    elif "強く" in land:
        speed = 9.0
    else:
        speed = 3.0
    return speed, d
