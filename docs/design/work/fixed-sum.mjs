// 3 桁への配分。左の桁を行、中央の桁を列に取ると 1 単位の移動が隣の点への矢印になる。
import assert from 'node:assert/strict';
import { b, fixedSum } from '../../../cheatsheat/examples/radix.mjs';
import { page, link, label, svg, MONO, INK, PANEL } from './lib.mjs';

const sum = b - 1n;
const path = fixedSum(sum);
const words = path.map(w => w.join(''));
const distance = (p, q) => p.reduce((n, a, i) => n + Math.abs(Number(a - q[i])), 0);
const expected = [];
for (let i = 0; i < Number(b) ** 3; i++) {
  const word = i.toString(Number(b)).padStart(3, '0');
  if ([...word].reduce((s, a) => s + Number(a), 0) === Number(sum)) expected.push(word);
}
assert.deepEqual([...words].sort(), expected);
assert.equal(words.length, 10);
assert.equal(words[0], '00' + sum);
assert.equal(words.at(-1), sum + '00');
const back = distance(path.at(-1), path[0]);
assert.equal(back, 2 * Number(sum));

const blue = '#18548a', green = '#116652', amber = '#994616';
const span = Number(sum);
// 節点の半径は段の間隔に合わせ、7 進のように詰まる図でも矢印が見える長さを残す
const gap = 516 / span, r = Math.min(26, Math.floor(gap * 0.26));
const points = path.map(([a, c]) => [48 + 516 * (Number(c) + Number(a) / 2) / span, 62 + 432 * Number(a) / span]);
let drawing = '';
for (let i = 1; i < points.length; i++) {
  const delta = path[i].map((a, j) => a - path[i - 1][j]);
  assert.deepEqual(delta.sort(), [-1n, 0n, 1n]);
  drawing += link(points[i - 1], points[i], r + 4, { color: blue, width: 3 });
}
points.forEach(([x, y], i) => {
  const end = i === points.length - 1;
  const color = i === 0 ? green : end ? amber : blue;
  const fill = i === 0 ? '#d9efe6' : end ? '#ffead9' : '#edf4fb';
  drawing += `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${color}" stroke-width="2"/>`;
  drawing += label(words[i], x, y + 6, { fs: r < 26 ? 18 : 20, color, weight: 600, mono: true });
  if (i === 0 || end) drawing += label(end ? '停止' : '開始', x, y + (end ? r + 25 : -r - 12), { color, fs: 18, weight: 700 });
});

function step(title, i, j, color) {
  const delta = path[j].map((a, k) => a - path[i][k]);
  const signs = delta.map(d => d === 0n ? ' 0' : d > 0n ? '+' + d : '−' + (-d));
  return `<div style="padding:22px 26px;background:${PANEL};border-left:5px solid ${color}">
    <b style="font-size:19px;color:${color}">${title}</b>
    <div style="margin:10px 0;font:600 30px ${MONO};color:${INK}">${words[i]} → ${words[j]}</div>
    <div style="font:19px ${MONO};white-space:pre">差  ${signs.join('  ')}    L1 = ${distance(path[i], path[j])}</div>
  </div>`;
}
const html = page({
  title: `${b} 進の 3 桁に ${sum} を配る　1 単位ずつ移す順`,
  sub: `全 ${b ** 3n} 語を反射 Gray 順に並べ、桁和が ${sum} の ${words.length} 語を残す。矢印 ${words.length - 1} 本はどれも 2 桁が +1 と −1。`,
  body: `<div style="display:flex;align-items:center;gap:28px">
    ${svg(612, 552, '桁和を保つ順序', drawing)}
    <div style="width:360px;display:grid;gap:24px;font-size:18px;line-height:1.75">
      <div>下の段へ進むと左の桁が 1 増える。<br>同じ段で右へ進むと中央の桁が 1 増え、<br>右の桁が 1 減る。</div>
      ${step('最初の 1 歩', 0, 1, green)}
      ${step('先頭に戻すと', words.length - 1, 0, amber)}
      <div>戻るには ${back / 2} 単位を移す必要がある。<br>この順では ${words.at(-1)} で止める。</div>
    </div></div>`,
  foot: '差は移動後の桁から移動前の桁を引いた整数。L1 はその絶対値の合計。矢印は開始から停止までを示す。',
}).replaceAll('font-size: 14px', 'font-size: 16px');
export const figures = { QuaditFixedSum: { title: 'QuaditFixedSum', png: 'fixed_sum.png', html } };
