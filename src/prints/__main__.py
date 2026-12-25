"""Compare the plans and write reports/, assets/ and web/data.json."""
import json
from pathlib import Path

import matplotlib
import yaml

from .model import PLANS, average, learn

matplotlib.use("Agg")
import matplotlib.pyplot as plt

ROOT = Path(__file__).resolve().parents[2]
C = yaml.safe_load((ROOT / "config.yml").read_text())
SEEDS = range(1, 201)


def main():
    out = {"base": {p: average(C, p, SEEDS) for p in PLANS}}
    fit = learn(C, range(1001, 1201))
    out["learned_line"] = {"intercept": fit[0], "slope": fit[1], **{p: average(C, p, SEEDS, fit)["profit"] for p in PLANS[1:]}}
    tries = {"first_boxes": [.4, .5, .6, .7, .8], "first_lids": [.2, .3, .4, .5, .6], "late": [0, 40, 80, 100, 110, 120, 160], "lid_wait": [1, 3, 6, 9], "box_wait": [4, 6, 8, 11, 14], "taste": [.2, .5, .8, 1.1], "switch": [0, .3, .6], "demand_spread": [0, .15, .3], "clear": [150, 350, 550], "keep": [.5, .9], "drift": [0, .4, .8]}
    out["changed"] = {k: {v: {p: average({**C, k: v}, p, SEEDS)["profit"] for p in PLANS} for v in vs} for k, vs in tries.items()}
    (ROOT / "reports/results.json").write_text(json.dumps(out, indent=1))
    (ROOT / "web/data.json").write_text(json.dumps({"config": C}))
    fig, ax = plt.subplots(figsize=(8, 3.6), dpi=150)
    r = out["changed"]["late"]
    for p, col, name in (("lids", "#6a3d9a", "Print most lids late"), ("again", "#c9731b", "Order finished boxes twice"), ("once", "#5b6b70", "Order everything once")):
        ax.plot(list(r), [v[p] / 1e5 for v in r.values()], color=col, lw=2.4, marker="o", ms=4, label=name)
    ax.set(ylim=(0, None), xlabel="Extra cost of each lid printed late (rupees)", ylabel="Profit in a season (₹ lakh)")
    ax.legend(frameon=False, loc="lower left")
    ax.spines[["top", "right"]].set_visible(False)
    fig.tight_layout()
    fig.savefig(ROOT / "assets/late.png")
    for p, v in out["base"].items():
        print(p, {k: round(x) for k, x in v.items()})
    print(out["learned_line"])
    for k, d in out["changed"].items():
        print(k, {v: [round(x / 1e5, 1) for x in q.values()] for v, q in d.items()})


if __name__ == "__main__":
    main()
