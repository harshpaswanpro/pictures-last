// The same model as src/prints/model.py. tests/test_prints.py checks that both agree.
const { exp, log, sqrt, cos, PI, max, min, trunc } = Math, sum = a => a.reduce((x, y) => x + y, 0), fill = (n, f) => Array.from({ length: n }, (_, i) => f(i))
const rng = a => () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, a | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296 }
export const shape = c => { const s = fill(c.weeks, w => 1 + c.peak_height * exp(-(((w - c.peak) / c.peak_width) ** 2))), q = sum(s); return s.map(x => x * s.length / q) }
export function season(c, seed) {
  const r = rng(seed * 7919 + 13 | 0), z = () => sqrt(-2 * log(1 - r())) * cos(2 * PI * r()), n = c.prints, s = shape(c), level = c.demand * max(.4, 1 + c.demand_spread * z()) / n / c.weeks
  let pop = fill(n, () => exp(c.taste * z())); const q = sum(pop); pop = pop.map(p => p * n / q); const move = fill(n, () => c.drift * z())
  return fill(n, i => fill(c.weeks, w => { const m = level * pop[i] * s[w] * exp(move[i] * w / c.weeks); return max(0, trunc(m + 1.3 * sqrt(m) * z() + .5)) }))
}
export function shareOut(total, need) {
  const s = sum(need); if (total <= 0 || s <= 0) return need.map(() => 0)
  const raw = need.map(x => total * x / s), out = raw.map(trunc)
  need.map((_, i) => i).sort((a, b) => (out[a] - raw[a]) - (out[b] - raw[b]) || a - b).slice(0, total - sum(out)).forEach(i => out[i]++); return out
}
function guess(c, sold, open, w) {
  const s = shape(c), base = c.demand / c.prints / c.weeks
  return fill(c.prints, i => { const ks = []; for (let k = 0; k < w; k++) if (open[i][k]) ks.push(k); const q = ks.slice(-c.look); return q.length ? (sum(q.map(k => sold[i][k])) + .5) / (base * sum(q.map(k => s[k])) + .5) : 1 })
}
export function run(c, plan, want, pick = null) {
  const n = c.prints, s = shape(c), W = c.weeks, total = c.demand, base = total / n / W, first = plan === 'once' ? total : trunc(total * c[plan === 'again' ? 'first_boxes' : 'first_lids'])
  let stock = shareOut(first, fill(n, () => 1)), left = plan === 'once' ? 0 : total - first, late = 0, lost = 0; const due = {}, sold = fill(n, () => []), open = fill(n, () => []), film = [], coming = i => sum(Object.values(due).map(q => q[i]))
  for (let w = 0; w < W; w++) {
    const came = due[w] ?? fill(n, () => 0); stock = stock.map((q, i) => q + came[i]); delete due[w]; let asked = 0
    if (left > 0 && (plan === 'again' ? w === c.look : plan === 'lids' && w >= c.look && (w - c.look) % c.again === 0)) {
      const wait = plan === 'again' ? c.box_wait : c.lid_wait, p = guess(c, sold, open, w), end = plan === 'again' || w + c.again + c.lid_wait >= W - 2 ? W : w + c.again + wait + 1
      const need = fill(n, i => max(0, p[i] * base * sum(s.slice(w, end)) - stock[i] - coming(i))); let q = pick ?? shareOut(plan === 'again' ? left : min(left, trunc(sum(need) + .5)), need)
      if (w + wait < W) { due[w + wait] = q.map((a, i) => a + (due[w + wait]?.[i] ?? 0)); asked = sum(q); left -= asked; late += asked }
    }
    const start = stock.slice(), wants = want.map(r => r[w]), got = wants.map((x, i) => min(stock[i], x)), miss = sum(wants) - sum(got); stock = stock.map((q, i) => q - got[i])
    const other = shareOut(trunc(miss * c.switch), wants.map((x, i) => stock[i] > 0 ? x : 0))
    for (let i = 0; i < n; i++) { const o = min(stock[i], other[i]); stock[i] -= o; got[i] += o; open[i].push(stock[i] > 0); sold[i].push(got[i]) }
    lost += sum(wants) - sum(got); film.push({ start, stock: stock.slice(), left, sold: got, wants, came, asked, lost, coming: fill(n, coming) })
  }
  const done = sum(sold.map(sum)), over = sum(stock) + sum(Object.values(due).map(sum)), lids = plan === 'lids'
  const profit = done * c.price - total * c.body - (done + over) * c.lid - (lids ? late * c.late : 0) + (over * c.clear + (lids ? left * c.body * c.keep : 0))
  return { sold: done, lost, over, plain: lids ? left : 0, profit, film }
}
export const average = (c, plan, seeds) => { const r = seeds.map(s => run(c, plan, season(c, s))); return Object.fromEntries(['sold', 'lost', 'over', 'plain', 'profit'].map(k => [k, sum(r.map(x => x[k])) / r.length])) }
