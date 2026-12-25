"""One school season of lunch boxes that differ only in the picture on the lid. All data is simulated."""
from math import cos, exp, log, pi, sqrt

M = 0xFFFFFFFF
PLANS = ("once", "again", "lids")


def rng(a):
    a &= M

    def r():
        nonlocal a
        a = (a + 0x6D2B79F5) & M
        t = ((a ^ (a >> 15)) * (a | 1)) & M
        t ^= (t + (((t ^ (t >> 7)) * (t | 61)) & M)) & M
        return ((t ^ (t >> 14)) & M) / 4294967296
    return r


def shape(c):
    """How the season's demand is spread over the weeks. Its average is 1."""
    s = [1 + c["peak_height"] * exp(-((w - c["peak"]) / c["peak_width"]) ** 2) for w in range(c["weeks"])]
    return [x * len(s) / sum(s) for x in s]


def season(c, seed):
    """What customers want: a list for each print, week by week. The same for every plan."""
    r = rng(seed * 7919 + 13)

    def z():
        return sqrt(-2 * log(1 - r())) * cos(2 * pi * r())
    n, s = c["prints"], shape(c)
    level = c["demand"] * max(0.4, 1 + c["demand_spread"] * z()) / n / c["weeks"]
    pop = [exp(c["taste"] * z()) for _ in range(n)]
    pop = [p * n / sum(pop) for p in pop]
    move = [c["drift"] * z() for _ in range(n)]
    out = []
    for i in range(n):
        row = []
        for w in range(c["weeks"]):
            m = level * pop[i] * s[w] * exp(move[i] * w / c["weeks"])
            row.append(max(0, int(m + 1.3 * sqrt(m) * z() + 0.5)))
        out.append(row)
    return out


def share_out(total, need):
    """Split a whole number by need, giving the parts lost in rounding to the largest."""
    s = sum(need)
    if total <= 0 or s <= 0:
        return [0] * len(need)
    raw = [total * x / s for x in need]
    out = [int(x) for x in raw]
    for i in sorted(range(len(need)), key=lambda i: (out[i] - raw[i], i))[: total - sum(out)]:
        out[i] += 1
    return out


def guess(c, sold, open_, w, fit):
    """Popularity of each print in the last few weeks it was in stock, then the learned line on a log scale."""
    s, out = shape(c), []
    base = c["demand"] / c["prints"] / c["weeks"]
    for i in range(c["prints"]):
        ks = [k for k in range(w) if open_[i][k]][-c["look"]:]
        p = (sum(sold[i][k] for k in ks) + 0.5) / (base * sum(s[k] for k in ks) + 0.5) if ks else 1
        out.append(exp(fit[0] + fit[1] * log(p)))
    return out


def run(c, plan, want, fit=(0, 1), pick=None):
    """Play one season. 'pick' replaces the split of the second order (used by the game)."""
    n, s, W, total = c["prints"], shape(c), c["weeks"], c["demand"]
    base = total / n / W
    first = total if plan == "once" else int(total * c["first_boxes" if plan == "again" else "first_lids"])
    stock = share_out(first, [1] * n)
    left = 0 if plan == "once" else total - first
    late, due, sold, open_, film = 0, {}, [[0] * W for _ in range(n)], [[False] * W for _ in range(n)], []
    lost = 0
    for w in range(W):
        for i, q in enumerate(due.pop(w, [])):
            stock[i] += q
        look = w == c["look"] if plan == "again" else plan == "lids" and w >= c["look"] and (w - c["look"]) % c["again"] == 0
        if look and left > 0:
            wait = c["box_wait"] if plan == "again" else c["lid_wait"]
            p = guess(c, sold, open_, w, fit)
            # finished boxes must last to the end; lids only until the next lids arrive
            end = W if plan == "again" or w + c["again"] + c["lid_wait"] >= W - 2 else w + c["again"] + wait + 1
            coming = [sum(q[i] for q in due.values()) for i in range(n)]
            need = [max(0, p[i] * base * sum(s[w:end]) - stock[i] - coming[i]) for i in range(n)]
            q = left if plan == "again" else min(left, int(sum(need) + 0.5))
            q = share_out(q, need)
            if pick:
                q = pick
            if w + wait < W:
                due[w + wait] = [a + b for a, b in zip(q, due.get(w + wait, [0] * n))]
                left -= sum(q)
                late += sum(q)
        want_w = [want[i][w] for i in range(n)]
        got = [min(stock[i], want_w[i]) for i in range(n)]
        miss = sum(want_w) - sum(got)
        for i in range(n):
            stock[i] -= got[i]
        other = share_out(int(miss * c["switch"]), [want_w[i] if stock[i] > 0 else 0 for i in range(n)])
        for i in range(n):
            o = min(stock[i], other[i])
            stock[i] -= o
            got[i] += o
            open_[i][w] = stock[i] > 0
            sold[i][w] = got[i]
        lost += sum(want_w) - sum(got)
        film.append({"stock": stock[:], "left": left, "sold": got, "coming": [sum(q[i] for q in due.values()) for i in range(n)]})
    n_sold, over = sum(map(sum, sold)), sum(stock) + sum(sum(q) for q in due.values())
    lids = n_sold + over
    money = n_sold * c["price"] - total * c["body"] - lids * c["lid"] - (late * c["late"] if plan == "lids" else 0)
    money += over * c["clear"] + (left * c["body"] * c["keep"] if plan == "lids" else 0)
    return {"sold": n_sold, "lost": lost, "over": over, "plain": left if plan == "lids" else 0, "profit": money, "film": film}


def learn(c, seeds):
    """Simple linear regression on past seasons: popularity in the first weeks against popularity later."""
    x, y, s = [], [], shape(c)
    base, k = c["demand"] / c["prints"] / c["weeks"], c["look"]
    for seed in seeds:
        for row in season(c, seed):
            x.append(log((sum(row[:k]) + 0.5) / (base * sum(s[:k]) + 0.5)))
            y.append(log((sum(row[k + c["lid_wait"]:]) + 0.5) / (base * sum(s[k + c["lid_wait"]:]) + 0.5)))
    mx, my = sum(x) / len(x), sum(y) / len(y)
    b = sum((a - mx) * (d - my) for a, d in zip(x, y)) / sum((a - mx) ** 2 for a in x)
    return my - b * mx, b


def average(c, plan, seeds, fit=(0, 1)):
    r = [run(c, plan, season(c, s), fit) for s in seeds]
    return {k: sum(x[k] for x in r) / len(r) for k in ("sold", "lost", "over", "plain", "profit")}
