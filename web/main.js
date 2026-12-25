import D from './data.json'
import { average, run, season } from './model.js'
import { ART } from './prints.js'
import { bay, makeShop } from './shop.js'
import { $, calm, makeSound, makeStage, veil } from './stage.js'

const C0 = D.config, N = C0.prints, W = C0.weeks, sum = a => a.reduce((x, y) => x + y, 0), fmt = v => Math.round(v).toLocaleString('en-IN'), L = v => (v / 1e5).toFixed(0), LOTS = 12
const PLANS = { once: 'Order everything once', again: 'Order boxes twice', lids: 'Print most lids late' }, LATE = [20, 40, 80, 120, 160], LID = [1, 3, 6, 9], BOX = [4, 8, 11, 14], SEEDS = Array.from({ length: 200 }, (_, i) => i + 1)
const K = { late: 1, lid: 1, box: 2 }, conf = () => ({ ...C0, late: LATE[K.late], lid_wait: LID[K.lid], box_wait: BOX[K.box] }), memo = {}, avg = p => memo[[p, p === 'lids' ? [K.late, K.lid] : p === 'again' ? K.box : 0]] ??= average(conf(), p, SEEDS)
let mode = 'intro', plan = 'lids', film, week = 0, until = 0, speed = 0, lots, want, base, mine, k = 7, was = -1, low = 0
const st = makeStage($('gl'), 'shop.jpg'), snd = makeSound($('sound')); let shop = null

const VIEW = { intro: () => st.tall() ? [[-.35, 1.6, 7.8], [-.35, -.1, -2], 60] : [[1.55, 1.62, 4.6], [.62, 1.2, -2], 48], shelf: () => st.tall() ? [[-.35, 1.6, 7.6], [-.35, .75, -2], 60] : [[-.35, 1.5, 2.55], [-.35, 1.2, -2], 52], all: () => st.tall() ? [[-.35, 1.6, 8.2], [-.35, -.75, -2], 62] : [[.62, 1.72, 5.3], [.62, .92, -2], 48], print: () => [[2.1, 1.75, 1.2], [3.5, .9, -1.4], 50] }
const go = (v, s = 1.4) => st.fly(...VIEW[v](), s, .5)
function show(m) { mode = m; $('intro').hidden = m !== 'intro'; $('bar').hidden = !['play', 'choose'].includes(m); $('res').hidden = m !== 'result'; $('plans').hidden = m !== 'compare'; $('keys').hidden = m !== 'choose'; st.pins([]) }
const num = (v, t) => `<div class="num"><b>${v}</b><span>${t}</span></div>`

function paint(force) {
  if (!film) return; const w = Math.min(W - 1, Math.floor(week)), f = Math.min(1, week - w), x = film[w], now = x.start.map((s, i) => s + (x.stock[i] - s) * f), arrive = sum(x.came) && f < .3 && week > 1; if (shop) { if (shop.stock(now)) st.shadows(); shop.plain(film.plain ? x.left : 0); const c = film.again ? (week - (4 + conf().box_wait) + .7) / 2 : -1; shop.cart(c); const busy = film.plain && sum(x.coming) > 0; const which = x.coming.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]).filter(v => v[0]).map(v => v[1]); shop.printer(busy, st.now ?? 0, which) }
  if (force || w !== was) {
    was = w; const upto = film.slice(0, w).reduce((a, q) => a.map((v, i) => v + q.sold[i]), Array(N).fill(0)); if (mode !== "choose") for (let i = 0; i < N; i++) shop?.tag(i, fmt(upto[i]) + " sold"); const left = C0.reopen - w; shop?.board(left > 0 ? `School reopens in ${left} week${left > 1 ? 's' : ''}` : 'School is open', `Week ${w + 1} of ${W}`)
    const out = now.filter(v => v < 1).length; if (out > low) snd.tone([392, 311], 'triangle', .1, .07); low = out; if (mode === 'play') { $('nums').innerHTML = num(fmt(sum(upto)), 'boxes sold') + num(out, out === 1 ? 'picture sold out' : 'pictures sold out') + num(fmt(w ? film[w - 1].lost : 0), 'buyers left') }
  }
}
function play(f, a, b, rate, done, title, text) { film = f; week = a; until = b; speed = rate; was = -1; play.done = done; if (title) { show('play'); $('bt').textContent = title; $('bs').textContent = text; $('acts').innerHTML = '<button id="fast">Skip</button>'; $('fast').onclick = () => { week = until } } paint(true); if (calm) week = until }

function begin() {
  k = 1000 + Math.floor(Math.random() * 1e5); const c = conf(); want = season(c, k); base = run(c, 'again', want); lots = Array(N).fill(0); base.film.again = true; go('shelf'); snd.room(.05, 700)
  play(base.film, 0, 3.999, calm ? 9 : .62, choose, 'The first four weeks', 'You bought the same number of each picture. Watch which ones sell.')
}
function choose() { show('choose'); speed = 0; go('shelf', .8); for (let i = 0; i < N; i++) shop?.tag(i, fmt(sum(base.film.slice(0, 4).map(f => f.sold[i]))) + ' sold'); $('nums').innerHTML = ''; pickers() }
function add(i) { if (mode !== 'choose' || sum(lots) >= LOTS) return; lots[i]++; snd.tone([520 + 30 * lots[i]], 'sine', .1, .1, .18); pickers(i) }
function pickers(at) {
  const left = LOTS - sum(lots), size = (C0.demand - Math.trunc(C0.demand * C0.first_boxes)) / LOTS; $('bt').textContent = left ? 'What should you order now?' : 'Your order is ready'; $('bs').textContent = left ? `Each label shows how many sold. Tap a shelf to add ${fmt(size)} boxes. They arrive in ${conf().box_wait} weeks, and you can order only once.` : `${fmt(size * LOTS)} boxes, in ${conf().box_wait} weeks.`; $('nums').innerHTML = num(left, left === 1 ? 'carton left' : 'cartons left'); $('acts').innerHTML = `<button id="clear">Clear</button><button class="go" id="send" ${left ? 'disabled' : ''}>Send order</button>`; $('clear').onclick = () => { lots.fill(0); pickers() }
  $('send').onclick = () => { const c = conf(); mine = run(c, 'again', want, lots.map(v => v * size)); mine.film.again = true; snd.good(); go('all'); play(mine.film, 4, W, calm ? 9 : 1.15, result, 'Your order is on its way', 'Now the season plays out.') }
  st.pins(lots.map((v, i) => v ? { at: [bay(i).x + .4, bay(i).y + .4, -1.66], html: `+${fmt(v * size)}`, go: () => { lots[i]--; pickers() } } : null).filter(Boolean)); $('keys').innerHTML = ART.map((a, i) => `<button>${a.name}, ${fmt(sum(base.film.slice(0, 4).map(f => f.sold[i])))} sold, ordered ${fmt(lots[i] * size)}</button>`).join(''); [...$('keys').children].forEach((b, i) => { b.onclick = () => { add(i); $('keys').children[i].focus() } })
}
function result() {
  show('result'); speed = 0; go('intro', 1); const lids = run(conf(), 'lids', want), rows = [['Your order', mine.profit, '#d63f2e'], ['Order each picture by its sales so far', base.profit, '#3a6ea8'], ['Print most lids late', lids.profit, '#2f8f7a']], top = Math.max(...rows.map(r => r[1])), d = mine.profit / base.profit; $('res').innerHTML = `<h2>You earned ₹${L(mine.profit)} lakh</h2><p>${d > 1.01 ? 'You beat the simple rule.' : d > .99 ? 'That is as good as the simple rule.' : 'The simple rule did better.'} ${fmt(mine.lost)} buyers left without a box, and ${fmt(mine.over)} boxes are still on the shelf.</p><ul>${rows.map(r => `<li><span>${r[0]}</span><b>₹${L(r[1])} lakh</b><i style="--w:${Math.max(3, 100 * r[1] / top)}%;--c:${r[2]}"></i></li>`).join('')}</ul><div class="row"><button class="go" id="again">New season</button><button id="more">Compare three plans</button></div>`; $('again').onclick = begin; $('more').onclick = () => compare(); d > .99 ? snd.good() : snd.bad()
}
function compare() { show('compare'); go('all'); loopPlan(); table() }
function loopPlan() { const r = run(conf(), plan, season(conf(), k % 1000)); r.film.again = plan === 'again'; r.film.plain = plan === 'lids'; play(r.film, 0, W, calm ? 0 : 1.5, () => { k++; if (mode === 'compare') loopPlan() }); if (calm) { week = 12; until = 99; speed = 0; paint(true) } }
function table() {
  const r = Object.fromEntries(Object.keys(PLANS).map(p => [p, avg(p)])), pc = v => Math.round(100 * v.lost / (v.lost + v.sold)), best = Object.keys(PLANS).reduce((a, b) => r[b].profit > r[a].profit ? b : a), more = Math.round(100 * (r[best].profit / r[plan].profit - 1)), up = Math.round(100 * (r.lids.profit / r.again.profit - 1))
  $('tabs').innerHTML = Object.entries(PLANS).map(([p, n]) => `<button data-p="${p}" aria-pressed="${p === plan}"><b>${n}</b><span>₹${L(r[p].profit)} lakh profit</span><span>${pc(r[p])} of 100 buyers lost</span></button>`).join(''); $('tabs').querySelectorAll('button').forEach(b => b.onclick = () => { plan = b.dataset.p; loopPlan(); table(); $('tabs').querySelector(`[data-p=${plan}]`).focus() })
  $('say').textContent = 'Average of 200 seasons. ' + (plan !== best ? more < 1 ? 'This is about as good as the best plan here.' : `“${PLANS[best]}” earns ${more}% more than this.` : best === 'lids' ? up < 1 ? 'Late lids earn about the same as ordering twice.' : `Late lids earn ${up}% more than ordering twice, and about ${fmt(Math.round(r.lids.plain / 100) * 100)} boxes stay plain for next season.` : best === 'again' ? 'Late lids now cost too much or take too long. A second order is better.' : 'A second order comes too late here.')
  const wk = v => `${v} week${v > 1 ? 's' : ''}`; $('knobs').innerHTML = [['late', 'Extra cost of a late lid', `₹${LATE[K.late]}`, 4], ['lid', 'Time to print lids', wk(LID[K.lid]), 3], ['box', 'Wait for new boxes', wk(BOX[K.box]), 3]].map(([i, n, v, m]) => `<div><span>${n}</span><button data-k="${i}" data-d="-1" aria-label="Less: ${n}" ${K[i] ? '' : 'disabled'}>−</button><b>${v}</b><button data-k="${i}" data-d="1" aria-label="More: ${n}" ${K[i] < m ? '' : 'disabled'}>+</button></div>`).join(''); $('knobs').querySelectorAll('button').forEach(b => b.onclick = () => { const { k: i, d } = b.dataset; K[i] += +d; loopPlan(); table(); ($('knobs').querySelector(`[data-k=${i}][data-d="${d}"]:not(:disabled)`) ?? $('knobs').querySelector(`[data-k=${i}]:not(:disabled)`)).focus() })
}
st.click = ray => { if (mode === 'choose' && shop) { const h = ray.intersectObjects(shop.hits)[0]; if (h) add(h.object.userData.i) } }; let hot = -1; st.hover = ray => { if (mode !== 'choose' || !shop) return; const i = ray.intersectObjects(shop.hits)[0]?.object.userData.i ?? -1; if (i === hot) return; for (const j of [hot, i]) if (j >= 0) shop.tag(j, `${fmt(sum(base.film.slice(0, 4).map(f => f.sold[j])))} sold`, j === i); hot = i; $('gl').style.cursor = i >= 0 ? 'pointer' : '' }
st.frame = (now, dt) => { st.now = now; if (speed && week < until) { week = Math.min(until, week + dt * speed); paint() } else if (speed && week >= until) { speed = 0; paint(true); play.done?.() } else if (film?.plain) paint() }
$('start').onclick = begin; $('skip').onclick = compare; $('about').onclick = () => $('info').showModal(); $('shut').onclick = () => $('info').close(); st.free = .7
document.fonts.load('600 40px Head').then(() => document.fonts.load('500 40px Body')).finally(() => { if (st.gl) { shop = makeShop(); st.scene(shop.scene, { exposure: .88, bloom: .16, threshold: 1.5, vignette: .55 }); shop.stock(Array(N).fill(2000)); shop.cart(-1); shop.plain(14400); shop.printer(false, 0, []); st.bake(shop.scene, shop.room, [-.3, 1.5, 1.2], .8) } ART.forEach((a, i) => shop?.tag(i, '₹1,250')); st.start(); const v = VIEW.intro(); st.fly(...v, 0, .5) })
window.__go = { begin, choose: () => { week = until }, add, get state() { return [mode, week, $('live').textContent] }, compare }
