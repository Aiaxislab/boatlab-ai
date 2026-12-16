"""23:00（日本時間）の途中の答え合わせ（python -m fx.run --mode evening）。

その日の8:30の判定（R2 の admin/fx/judge/日付.json）を、8:30〜23:00 の値動きで途中採点する。
正式な採点（翌朝のNYクローズまで。grade.py）とは別物で、成績表（scores.csv）には混ぜない。
結果は admin/fx/evening/日付.json（メールの文面つき、1日1回だけ）と admin/fx/evening.csv（1日1銘柄1行）に置く。
「強いトレンド（▲▲▼▼）」「ふつう（▲▼）」「レンジ（◆）」、確信度の星、MR の記号ごとに、どうなったかをまとめる。
"""

from __future__ import annotations

import csv
import datetime as dt
import json
import time
from collections import defaultdict
from pathlib import Path

from . import sources
from .config import SYMBOLS
from .context import JST, jst
from .grade import read_csv

COLS = ["日付", "銘柄", "方向記号", "方向", "強さ", "総合スコア", "確信度", "星", "転換リスク", "MR記号", "MR点数", "MR方向",
        "8:30の価格", "23:00の価格", "値動き（ADR比）", "最大順行（ADR比）", "最大逆行（ADR比）", "途中結果", "0.5ADR先着", "MRゾーン到達"]
DIR_NAME = {1: "上", -1: "下", 0: "レンジ"}
STRENGTH_ORDER = ("強いトレンド", "トレンド", "レンジ")
DISCLAIMER = "※ 23:00時点の途中の答え合わせです。正式な採点は翌朝のNYクローズ（BTCは24時間後）で行います。勝率の保証ではありません。"


def strength(dir_symbol: str, d: int) -> str:
    if not d:
        return "レンジ"
    return "強いトレンド" if len(dir_symbol) >= 2 else "トレンド"


def check(r: dict, path: sources.Bars) -> dict:
    """r は8:30の判定（1銘柄）、path は8:30〜23:00の足"""
    adr, price, d = r["adr20"], r["price"], r["dir"]
    close = float(path.c[-1])
    move = (close - price) / adr
    up, down = (float(path.h.max()) - price) / adr, (price - float(path.l.min())) / adr
    if d:
        fav, adv = (up, down) if d == 1 else (down, up)
        result = "的中" if move * d >= 0.10 else "外れ" if move * d <= -0.10 else "引き分け"
    else:
        fav, adv = max(up, down), max(up, down)
        result = "的中" if (up + down) < 0.8 and abs(move) < 0.25 else "外れ"

    real = "－"
    if d:
        real = "未決着"
        for h, l in zip(path.h, path.l):
            f = (h - price) if d == 1 else (price - l)
            a = (price - l) if d == 1 else (h - price)
            if f >= 0.5 * adr and a >= 0.5 * adr:
                real = "同じ足で両方"
                break
            if f >= 0.5 * adr:
                real = "勝ち"
                break
            if a >= 0.5 * adr:
                real = "負け"
                break

    mr = r.get("mr") or {}
    reached = "－"
    if mr.get("dir") and mr.get("zone_from") is not None:
        z = mr["zone_from"]
        reached = "到達" if ((path.l <= z).any() if mr["dir"] == -1 else (path.h >= z).any()) else "未到達"

    fmt = lambda x: f"{x:+.2f}"
    return {
        "日付": "", "銘柄": r["symbol"], "方向記号": r["dir_symbol"], "方向": DIR_NAME[d], "強さ": strength(r["dir_symbol"], d),
        "総合スコア": r["ds"], "確信度": r["confidence"], "星": r["stars"], "転換リスク": r.get("rc_level", "－"),
        "MR記号": mr.get("symbol", "－"), "MR点数": mr.get("score", 0), "MR方向": DIR_NAME.get(mr.get("dir", 0), "－") if mr.get("dir") else "－",
        "8:30の価格": r["price_text"], "23:00の価格": _price_like(close, r["price_text"]),
        "値動き（ADR比）": fmt(move), "最大順行（ADR比）": fmt(fav) if d else "－", "最大逆行（ADR比）": fmt(-adv) if d else "－",
        "途中結果": result, "0.5ADR先着": real, "MRゾーン到達": reached,
    }


def _price_like(x: float, sample: str) -> str:
    """8:30の価格と同じ桁で書く"""
    digits = len(sample.split(".")[1]) if "." in sample else 0
    return f"{x:,.{digits}f}" if "," in sample else f"{x:.{digits}f}"


def _tally(rows: list[dict]) -> str:
    c = defaultdict(int)
    for r in rows:
        c[r["途中結果"]] += 1
    n = c["的中"] + c["外れ"]
    rate = f"{c['的中'] / n * 100:.0f}%" if n else "－"
    return f"{rate}（的中{c['的中']}・外れ{c['外れ']}・引き分け{c['引き分け']}）"


def summary(rows: list[dict]) -> list[str]:
    """強さ・星・MR ごとの途中結果"""
    out = []
    for s in STRENGTH_ORDER:
        rs = [r for r in rows if r["強さ"] == s]
        if rs:
            out.append(f"  {s:<6} {len(rs):>3}件  {_tally(rs)}")
    for s in ("★★★", "★★", "★"):
        rs = [r for r in rows if r["星"] == s]
        if rs:
            out.append(f"  確信度{s:<4} {len(rs):>3}件  {_tally(rs)}")
    for s in ("◯", "△", "×"):
        rs = [r for r in rows if r["MR記号"] == s]
        if rs:
            reached = sum(1 for r in rs if r["MRゾーン到達"] == "到達")
            out.append(f"  MR {s}  {len(rs):>3}件  ゾーン到達 {reached}件")
    return out


def mail_text(today: str, rows: list[dict], skipped: list[str], history: list[dict]) -> tuple[str, str]:
    c = defaultdict(int)
    for r in rows:
        c[r["途中結果"]] += 1
    subject = f"【FX】{today[5:].replace('-', '/')} 23:00の答え合わせ｜的中{c['的中']}・外れ{c['外れ']}・引き分け{c['引き分け']}"
    lines = [f"今日（{today}）8:30の判定を、23:00 時点の値動きで答え合わせしました。", "",
             "■ 今日のまとめ（強さ・確信度・MR別）"] + summary(rows) + [""]
    since = (dt.date.fromisoformat(today) - dt.timedelta(days=30)).isoformat()
    recent = [r for r in history if r["日付"] >= since]
    if len({r["日付"] for r in recent}) >= 2:
        lines += [f"■ 直近30日（{len({r['日付'] for r in recent})}日・{len(recent)}件）の23:00時点"] + summary(recent) + [""]
    lines += ["■ 銘柄ごと（値動きは ADR＝1日の平均値幅 に対する割合。＋が上）",
              "銘柄     8:30の判定        結果     値動き  最大順行 最大逆行 0.5ADR先着  MR"]
    order = {s: i for i, s in enumerate(STRENGTH_ORDER)}
    for r in sorted(rows, key=lambda r: (order[r["強さ"]], -int(r["確信度"]))):
        call = f"{r['方向記号']}{r['方向']} {r['星']}{r['確信度']}%"
        mr = f"{r['MR記号']}{'' if r['MR記号'] == '－' else str(r['MR点数']) + '% ' + r['MRゾーン到達']}"
        lines.append(f"{r['銘柄']:<8} {call:<16} {r['途中結果']:<5} {r['値動き（ADR比）']:>6}  {r['最大順行（ADR比）']:>6}  {r['最大逆行（ADR比）']:>6}  {r['0.5ADR先着']:<6} {mr}")
    for s in skipped:
        lines.append(f"{s}")
    lines += ["", DISCLAIMER]
    return subject, "\n".join(lines)


def share_text(today: str, rows: list[dict], history: list[dict]) -> str:
    """Claude に読ませる 23:00 の答え合わせの要約（非公開URLの /evening）"""
    out = ["# FX 23:00の答え合わせ（AI Axis Lab）", "",
           "毎朝8:30（日本時間）の判定を、同じ日の23:00時点の値動きで途中採点した記録です。値動きは ADR（直近20日の平均値幅）に対する割合。",
           f"最終更新：{today} 23:00", "", "## 今日のまとめ", ""] + [s.strip() for s in summary(rows)] + [""]
    since = (dt.date.fromisoformat(today) - dt.timedelta(days=30)).isoformat()
    recent = [r for r in history if r["日付"] >= since]
    out += [f"## 直近30日（{len({r['日付'] for r in recent})}日・{len(recent)}件）", ""] + [s.strip() for s in summary(recent)] + [""]
    out += ["## 直近の記録（新しい順・最大120件）", "", " | ".join(COLS), "|".join(["---"] * len(COLS))]
    for r in history[-120:][::-1]:
        out.append(" | ".join(str(r[k]) for k in COLS))
    out += ["", DISCLAIMER]
    return "\n".join(out)


def main(state: Path, fetch) -> None:
    now = time.time()
    today = jst(now).date()
    t = dt.datetime(today.year, today.month, today.day, 23, 0, tzinfo=JST).timestamp()
    if now < t:
        wait = min(t - now + 60, 30 * 60)
        print(f"23:00 になるまで {wait / 60:.0f} 分待ちます")
        time.sleep(wait)
        now = time.time()
    judge_file = state / "judge" / f"{today.isoformat()}.json"
    out_file = state / "evening" / f"{today.isoformat()}.json"
    if not judge_file.exists():
        print("今日の8:30の判定が無いので、答え合わせはしません")
        return
    if out_file.exists():
        print("今日の23:00の答え合わせはもう記録してあります")
        return
    judge = json.loads(judge_file.read_text(encoding="utf-8"))
    t0 = dt.datetime.fromisoformat(judge["time"]).replace(tzinfo=JST).timestamp()
    by_name = {s["name"]: s for s in SYMBOLS}

    rows, skipped = [], []
    for r in judge["symbols"]:
        sym = by_name.get(r["symbol"])
        if not sym or not r.get("adr20"):
            continue
        raw = fetch(sym)
        if raw is None:
            skipped.append(f"{r['symbol']:<8} 足データが取れませんでした")
            continue
        path = raw["base"].since(t0).until(t)
        if not len(path) or path.t[-1] < t - 3 * 3600:
            skipped.append(f"{r['symbol']:<8} 8:30〜23:00 の足が足りません")
            continue
        row = check(r, path)
        row["日付"] = today.isoformat()
        rows.append(row)
        print(f"{r['symbol']}: {row['方向記号']} → {row['途中結果']}（{row['値動き（ADR比）']}）")

    history = [h for h in read_csv(state / "evening.csv") if h["日付"] != today.isoformat()] + rows
    with (state / "evening.csv").open("w", encoding="utf-8-sig", newline="") as f:
        w = csv.DictWriter(f, fieldnames=COLS, extrasaction="ignore")
        w.writeheader()
        w.writerows(history)
    subject, text = mail_text(today.isoformat(), rows, skipped, history)
    out_file.parent.mkdir(parents=True, exist_ok=True)
    out_file.write_text(json.dumps({"date": today.isoformat(), "judge_time": judge["time"], "time": jst(t).strftime("%Y-%m-%d %H:%M"),
                                    "rows": rows, "skipped": skipped, "mail": {"subject": subject, "text": text}}, ensure_ascii=False), encoding="utf-8")
    (state / "evening.md").write_text(share_text(today.isoformat(), rows, history), encoding="utf-8")
    print(f"23:00の答え合わせ {len(rows)}銘柄、取得失敗 {len(skipped)}銘柄")
