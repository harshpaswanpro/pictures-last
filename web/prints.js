// Twelve pictures for the lids, drawn in code.
import { canvas } from './stage.js'
const disc = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() }, poly = (g, c, p) => { g.fillStyle = c; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill() }, line = (g, c, w, f) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); for (let x = -10; x <= 266; x += 6) g.lineTo(x, f(x)); g.stroke() }
const star = (g, x, y, r, c) => poly(g, c, Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5 - Math.PI / 2, q = i % 2 ? r * .45 : r; return [x + q * Math.cos(a), y + q * Math.sin(a)] }))
const LIST = [
  ['Stars', '#27408b', g => [[60, 60, 34], [150, 120, 46], [215, 50, 26], [55, 150, 22]].forEach(q => star(g, ...q, '#ffd54a'))],
  ['Waves', '#1c9fc4', g => [40, 85, 130, 175].forEach((y, i) => line(g, i % 2 ? '#fff' : '#0b5c86', 16, x => y + 12 * Math.sin(x / 20)))],
  ['Leaves', '#2f8f4e', g => [[60, 60, .6], [140, 110, -.5], [210, 55, .8], [60, 150, -.7], [215, 155, .3]].forEach(([x, y, a]) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = '#c9ee8f'; g.beginPath(); g.ellipse(0, 0, 40, 17, 0, 0, 7); g.fill(); g.fillStyle = '#2f8f4e'; g.fillRect(-34, -2, 68, 4); g.restore() })],
  ['Dots', '#e2557f', g => { for (let y = 0; y < 4; y++) for (let x = 0; x < 5; x++) disc(g, 25 + x * 55 - (y % 2) * 26, 24 + y * 48, 15, y % 2 ? '#fff' : '#ffe08a') }],
  ['Sunrise', '#ff9a3c', g => { for (let i = 0; i < 9; i++) { const a = Math.PI + i * Math.PI / 8; poly(g, '#ffd27a', [[128, 190], [128 + 260 * Math.cos(a - .09), 190 + 260 * Math.sin(a - .09)], [128 + 260 * Math.cos(a + .09), 190 + 260 * Math.sin(a + .09)]]) } disc(g, 128, 190, 72, '#d93a2b') }],
  ['Clouds', '#79b8ee', g => [[75, 65], [180, 130]].forEach(([x, y]) => [[0, 0, 28], [30, 6, 23], [-30, 6, 23], [12, -16, 23]].forEach(([a, b, r]) => disc(g, x + a, y + b, r, '#fff')))],
  ['Rockets', '#4b2e83', g => { poly(g, '#ff7a3c', [[108, 140], [148, 140], [128, 186]]); poly(g, '#e24b4b', [[92, 142], [164, 142], [128, 90]]); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(128, 86, 27, 64, 0, 0, 7); g.fill(); disc(g, 128, 74, 12, '#3da5d9'); star(g, 45, 50, 15, '#ffd54a'); star(g, 212, 120, 17, '#ffd54a') }],
  ['Fish', '#0f8b8d', g => [[95, 65, 1], [165, 135, -1]].forEach(([x, y, d]) => { g.fillStyle = '#ffb03a'; g.beginPath(); g.ellipse(x, y, 45, 25, 0, 0, 7); g.fill(); poly(g, '#ff7a3c', [[x - 36 * d, y], [x - 74 * d, y - 26], [x - 74 * d, y + 26]]); disc(g, x + 24 * d, y - 6, 5, '#1b2a2c') })],
  ['Flowers', '#f7e7b0', g => [[70, 70, '#d9437e'], [185, 65, '#7b4fc9'], [128, 142, '#e8662b']].forEach(([x, y, c]) => { for (let i = 0; i < 6; i++) disc(g, x + 22 * Math.cos(i * 1.047), y + 22 * Math.sin(i * 1.047), 15, c); disc(g, x, y, 13, '#ffd54a') })],
  ['Mountains', '#bfe0ea', g => { disc(g, 205, 46, 22, '#ffc93c'); poly(g, '#5b7f95', [[-10, 200], [85, 40], [180, 200]]); poly(g, '#fff', [[85, 40], [62, 80], [108, 80]]); poly(g, '#33566b', [[95, 200], [180, 85], [270, 200]]) }],
  ['Planets', '#16223f', g => { disc(g, 105, 100, 46, '#e98f5b'); g.strokeStyle = '#ffd9a0'; g.lineWidth = 9; g.beginPath(); g.ellipse(105, 100, 76, 18, -.35, 0, 7); g.stroke(); disc(g, 210, 45, 18, '#7ad0c4'); disc(g, 205, 155, 9, '#fff'); disc(g, 30, 35, 6, '#fff') }],
  ['Zigzag', '#ffce3a', g => [35, 85, 135, 185].forEach((y, i) => line(g, i % 2 ? '#e2467a' : '#2a7de1', 15, x => y + 26 * (Math.abs((x + 400) / 32 % 2 - 1) - .5)))]
]
export const ART = LIST.map(([name, bg, f]) => ({ name, bg, e: canvas(768, 576, g => { g.scale(3, 3); g.fillStyle = bg; g.fillRect(0, 0, 256, 192); f(g) }) }))
