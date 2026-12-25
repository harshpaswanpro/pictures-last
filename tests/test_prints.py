import json
import subprocess
from pathlib import Path

import pytest
import yaml

from prints.model import PLANS, average, learn, run, season, share_out

ROOT = Path(__file__).resolve().parents[1]
C = yaml.safe_load((ROOT / "config.yml").read_text())


def test_no_box_is_lost_or_made_twice():
    for s in range(1, 30):
        for p in PLANS:
            r = run(C, p, season(C, s))
            assert r["sold"] + r["over"] + r["plain"] == C["demand"]
            assert min(min(f["stock"]) for f in r["film"]) >= 0


def test_every_customer_is_counted():
    want = season(C, 4)
    for p in PLANS:
        r = run(C, p, want)
        assert r["sold"] + r["lost"] == sum(map(sum, want))


def test_sharing_keeps_the_total():
    assert share_out(10, [1, 1, 1]) == [4, 3, 3] and share_out(5, [0, 0]) == [0, 0]


def test_decisions_do_not_see_the_future():
    a = season(C, 7)
    b = [row[:12] + [x * 3 for x in row[12:]] for row in a]
    for p in PLANS:
        assert run(C, p, a)["film"][:12] == run(C, p, b)["film"][:12]


def test_late_lids_win_until_they_cost_too_much():
    get = lambda c: {p: average(c, p, range(1, 41))["profit"] for p in PLANS}
    a, b = get(C), get({**C, "late": 160})
    assert a["lids"] > a["again"] > a["once"] and b["lids"] < b["again"]


def test_a_learned_line_adds_nothing():
    fit = learn(C, range(1001, 1061))
    a, b = (average(C, "lids", range(1, 41), f)["profit"] for f in ((0, 1), fit))
    assert abs(a / b - 1) < 0.01


def test_web_page_gives_the_same_seasons():
    js = "import{run,season}from'./web/model.js';const c=JSON.parse(process.argv[1]),o=[];for(let s=1;s<60;s++)for(const p of['once','again','lids']){const r=run(c,p,season(c,s));o.push([r.sold,r.lost,r.over,r.plain,r.profit,r.film.map(f=>f.stock)])}console.log(JSON.stringify(o))"
    got = json.loads(subprocess.run(["node", "--input-type=module", "-e", js, json.dumps(C)], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
    want = [run(C, p, season(C, s)) for s in range(1, 60) for p in PLANS]
    for g, w in zip(got, want):
        assert g == [w["sold"], w["lost"], w["over"], w["plain"], pytest.approx(w["profit"]), [f["stock"] for f in w["film"]]]
