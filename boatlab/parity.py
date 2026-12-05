"""直前モデルの計算が Python（学習）と Worker（worker/ai2/pre.js）で同じになるかの確認用データを作る。

    python -m boatlab.parity out/ml/model.json out/ml/races > parity.json
    node scripts/pre-parity.mjs parity.json
"""

import json
import sys
from pathlib import Path

import numpy as np

from . import ml


def main() -> None:
    model = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    pre = model.get("pre") or {}
    if not pre.get("weights"):
        print(json.dumps(dict(skip="直前モデルがありません")))
        return
    rows = []
    for path in sorted(Path(sys.argv[2]).glob("*.jsonl.gz"))[-1:]:
        rows += [r for r in ml.read_rows(path)[1] if r.get("x")][:200]
    cases = []
    for r in rows:
        S = ml.race_scores(pre["weights"], [r], pre=True)
        P, _ = ml.trifecta_probs(S)
        if pre.get("calib"):
            P = ml.calibrate(P, pre["calib"])
        cases.append(dict(jcd=r["j"], row=dict(b=r["b"], st=r["st"], env=r["env"]),
                          before=dict(exh=r["x"], course=r["c"], wind=r["env"].get("wind"), wave=r["env"].get("wave")),
                          expect=[round(float(p), 9) for p in P[0]]))
    print(json.dumps(dict(model=dict(weights=pre["weights"], calib=pre.get("calib")), cases=cases), ensure_ascii=False))


if __name__ == "__main__":
    np.seterr(all="ignore")
    main()
