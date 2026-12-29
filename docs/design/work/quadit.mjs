// node build.mjs quadit [図の名前...]
// 図のマスと計算例は js/quadit.js を実行して作る。図に書く文は下の assert で確かめる。
import assert from 'node:assert/strict';
import { figures as fixedSumFigures } from './fixed-sum.mjs';
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as Q from '../../../js/quadit.js';
import { valueTable, parse, evaluate, QuaditSyntaxError, label as evalLabel } from '../../../skills/quadit-logic/scripts/quadit-eval.mjs';
import { code, h2, note, small, col, row, panel, card, page, serifH, svg, arrow, link, label, ngon, MONO, SERIF, SANS, SUB, INK, PANEL, RULE } from './lib.mjs';

const V = [0, 1, 2, 3], N = 'WXYZ';
const { W, X, Y, Z } = Q;
// 色は上の桁（WX の組は緑、YZ の組は紫）、塗りは下の桁（0 は白抜き、1 は塗り）
const GREEN = '#2f7d5a', PURPLE = '#6b4aa0';
const C = [
  { dot: GREEN, fill: '#ffffff', bg: '#edf5f0', fg: '#256a4b' },
  { dot: GREEN, fill: GREEN, bg: '#cbe4d6', fg: '#1b563b' },
  { dot: PURPLE, fill: '#ffffff', bg: '#f1edf8', fg: '#553a85' },
  { dot: PURPLE, fill: PURPLE, bg: '#d9cdee', fg: '#40276b' },
];

// ---- 図に書く文の確認 ----
const quarterNot = x => Q.conjugate(Q.turn(Q.conjugate(x))), quarterPartner = x => Q.conflate(Q.turn(Q.conflate(x)));
const differ = (f, g) => V.flatMap(a => V.filter(b => f(a, b) !== g(a, b)).map(b => [a, b]));
for (const a of V) {
  assert.equal(Q.partner(a), Q.xor(a, X)); assert.equal(Q.opposite(a), Q.xor(a, Y)); assert.equal(Q.not(a), Q.xor(a, Z));
  assert.equal(Q.or(a, Q.not(a)), Z); assert.equal(Q.and(a, Q.not(a)), W); assert.notEqual(Q.not(a), a);
  assert.equal(Q.turn(Q.turn(a)), Q.opposite(a)); assert.equal(quarterNot(quarterNot(a)), Q.not(a)); assert.equal(quarterPartner(quarterPartner(a)), Q.partner(a));
  assert.equal(Q.not(a), Q.notBelnap(Q.conflate(a))); assert.equal(Q.conflate(a), Q.not(Q.notBelnap(a))); assert.equal(Q.notBelnap(a), Q.conflate(Q.not(a)));
  assert.equal(Q.xor(a, a), W);
  if (a) assert.equal(Q.multiplyGalois(a, Q.inverseGalois(a)), X);
  for (const b of V) {
    assert.equal(Q.add(a, b), Q.xor(Q.xor(a, b), Q.multiply(Y, Q.and(Q.low(a), Q.low(b)))));
    if (b) assert.equal(Q.multiplyGalois(Q.divideGalois(a, b), b), a);
  }
}
assert.deepEqual(differ(Q.and, Q.min), [[X, Y], [Y, X]]); assert.deepEqual(differ(Q.or, Q.max), [[X, Y], [Y, X]]);
assert.deepEqual([Q.and(X, Y), Q.min(X, Y), Q.or(X, Y), Q.max(X, Y)], [W, X, Z, Y]);
assert.deepEqual(differ(Q.add, Q.xor), [[X, X], [X, Z], [Z, X], [Z, Z]]);
assert.deepEqual([Q.multiply(Y, Y), Q.multiplyGalois(Y, Y)], [W, Z]);
assert.deepEqual([X, Y, Z].map(x => Q.multiplyGalois(Y, x)), [Y, Z, X]);
assert.deepEqual([Q.consensus(W, Z), Q.gullibility(W, Z), Q.and(X, Y), Q.or(X, Y)], [X, Y, W, Z]);
// Verilog の配線の解決（0 と 1 で x、z は譲る、x は x）。0=W、1=Z、x=Y、z=X
{ const [v0, v1, vx, vz] = [W, Z, Y, X]; const res = (a, b) => (a === vz ? b : b === vz ? a : a === b ? a : vx);
  for (const a of V) for (const b of V) assert.equal(Q.gullibility(a, b), res(a, b)); }
// 四元数: Hamilton の積と照合
{ const mul = (p, q) => [p[0] * q[0] - p[1] * q[1] - p[2] * q[2] - p[3] * q[3], p[0] * q[1] + p[1] * q[0] + p[2] * q[3] - p[3] * q[2], p[0] * q[2] - p[1] * q[3] + p[2] * q[0] + p[3] * q[1], p[0] * q[3] + p[1] * q[2] - p[2] * q[1] + p[3] * q[0]];
  const e = i => V.map(j => +(i === j));
  for (const a of V) for (const b of V) assert.deepEqual(mul(e(a), e(b)), V.map(k => (k === Q.xor(a, b) ? Q.quaternionSign(a, b) : 0))); }
// 1 入力の関数（恒等と定数から始めて、演算で閉じる）の数
function closure(unary, binary, consts = []) {
  const seen = new Map([[V.join(''), V], ...consts.map(c => [String(c).repeat(4), V.map(() => c)])]);
  for (let grew = true; grew;) {
    grew = false;
    const fs = [...seen.values()];
    const add = g => { const k = g.join(''); if (!seen.has(k)) { seen.set(k, g); grew = true; } };
    for (const f of fs) { for (const u of unary) add(f.map(u)); for (const g of fs) for (const b of binary) add(f.map((x, i) => b(x, g[i]))); }
  }
  return seen.size;
}
const counts = [
  ['turn と max', 'Post の定理', closure([Q.turn], [Q.max])],
  ['Belnap の 6 つ', 'and・or・consensus・gullibility・notBelnap・conflate', closure([Q.notBelnap, Q.conflate], [Q.and, Q.or, Q.consensus, Q.gullibility])],
  ['xor と multiplyGalois と X・Y', '体の和と積と定数', closure([], [Q.xor, Q.multiplyGalois], [X, Y])],
  ['turn と and', '下の桁が同じ値を、下の桁が同じ値へ写す関数だけ', closure([Q.turn], [Q.and])],
  ['xor と multiplyGalois と X', '定数 Y（ω）が無いと届かない', closure([], [Q.xor, Q.multiplyGalois], [X])],
  ['not と and', '二値と同じ形のまま', closure([Q.not], [Q.and])],
];
assert.deepEqual(counts.map(c => c[2]), [256, 256, 256, 64, 16, 4]);

// ---- 部品 ----
const f1 = n => Math.round(n * 10) / 10;
const dot = v => `<span aria-hidden="true" style="display: inline-block; flex: none; width: 12px; height: 12px; box-sizing: border-box; border-radius: 50%; border: 2px solid ${C[v].dot}; background: ${C[v].fill}"></span>`;
const chip = (v, { fs = 16, num = false } = {}) => `<span style="display: inline-flex; align-items: center; gap: 5px; font-family: ${MONO}; font-size: ${fs}px; font-weight: 700; color: ${INK}">${dot(v)}${N[v]}${num ? `<span style="font-size: ${Math.max(16, fs - 2)}px; font-weight: 400; color: ${SUB}">${v}</span>` : ''}</span>`;
const cell = (inner, bg, h, ring) => `<div style="height: ${h}px; display: flex; align-items: center; justify-content: center; background: ${bg}${ring ? `; box-shadow: inset 0 0 0 2px ${INK}` : ''}">${inner}</div>`;
const headText = s => `<span style="font-size: 16px; color: ${SUB}">${s}</span>`;
const mono = (s, fs = 16, color = INK, weight = 600) => `<span style="font-family: ${MONO}; font-size: ${fs}px; font-weight: ${weight}; color: ${color}">${s}</span>`;
const res = v => mono(N[v], 16, C[v].fg, 700);
const dash = cell(`<span style="font-size: 16px; color: ${SUB}">—</span>`, '#ffffff', 40);
const attempt = (f, ...xs) => { try { return f(...xs); } catch { return null; } };
// fn(a, b) の 4×4 の表。show(r, a, b) は { inner, bg } を返す
function table(fn, { w = 56, h = 40, ring = [], heads = v => chip(v), show = r => ({ inner: res(r), bg: C[r].bg }) } = {}) {
  const marked = (a, b) => ring.some(([p, q]) => p === a && q === b);
  let s = `<div style="display: grid; grid-template-columns: repeat(5, ${w}px); gap: 2px; border-radius: 8px; overflow: hidden">`;
  s += cell(headText('a＼b'), PANEL, h) + V.map(b => cell(heads(b), PANEL, h)).join('');
  for (const a of V) {
    s += cell(heads(a), PANEL, h);
    for (const b of V) { const r = attempt(fn, a, b); if (r === null) { s += dash; continue; } const c = show(r, a, b); s += cell(c.inner, c.bg, h, marked(a, b)); }
  }
  return s + '</div>';
}
// 1 入力の表（横に x、下に結果）
function strip(rows, { w = 56, h = 40, lw = 132 } = {}) {
  let s = `<div style="display: grid; grid-template-columns: ${lw}px repeat(4, ${w}px); gap: 2px; border-radius: 8px; overflow: hidden">`;
  s += cell(headText('x'), PANEL, h) + V.map(v => cell(chip(v), PANEL, h)).join('');
  for (const [name, f] of rows) s += cell(mono(name), PANEL, h) + V.map(x => { const r = attempt(f, x); return r === null ? dash : cell(res(r), C[r].bg, h); }).join('');
  return s + '</div>';
}
const unit = (name, lab, fn, cap, opts = {}) => col(12, h2(name, lab), table(fn, opts), note(cap, 5 * (opts.w ?? 56) + 8));
const node = (v, x, y, r = 20) => `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r - 1.5}" fill="${C[v].fill}" stroke="${C[v].dot}" stroke-width="3"></circle><text x="${f1(x)}" y="${f1(y)}" dy="0.36em" text-anchor="middle" style="font-family: ${MONO}; font-size: ${Math.max(16, Math.round(r * 0.9))}px; font-weight: 700; fill: ${v & 1 ? '#ffffff' : C[v].fg}">${N[v]}</text>`;
const swap = (p, q, r, opts) => link(p, q, r, opts) + link(q, p, r, opts);
const line = (p, q, r, color = INK) => link(p, q, r, { head: false, color });
const rowS = (gap, ...xs) => `<div style="display: flex; gap: ${gap}px; align-items: stretch">${xs.join('')}</div>`;
const wrap = (...names) => `<div style="display: flex; flex-wrap: wrap; gap: 4px 10px">${names.map(n => mono(n, 16, INK, 600)).join('')}</div>`;
// 2×2 の置き方（左上 W、右上 X、左下 Y、右下 Z）
const square = (x0, y0, dx, dy) => [[x0, y0], [x0 + dx, y0], [x0, y0 + dy], [x0 + dx, y0 + dy]];

// ---- 図1 2 つの桁 ----
function pairsSvg() {
  const P = square(220, 100, 180, 140), r = 26;
  let s = '';
  for (const [y, name, bit] of [[100, 'WX の組', '上の桁 0'], [240, 'YZ の組', '上の桁 1']]) {
    s += `<rect x="170" y="${y - 40}" width="280" height="80" rx="40" fill="${PANEL}"></rect>`;
    s += label(name, 150, y - 2, { anchor: 'end', fs: 16, color: INK, weight: 600 }) + label(bit, 150, y + 18, { anchor: 'end' });
  }
  s += label('下の桁 0', 220, 40) + label('下の桁 1', 400, 40);
  s += swap(P[W], P[Z], r, { dash: true, color: '#7d858d' }) + swap(P[X], P[Y], r, { dash: true, color: '#7d858d' });
  s += swap(P[W], P[X], r) + swap(P[Y], P[Z], r) + swap(P[W], P[Y], r) + swap(P[X], P[Z], r);
  s += `<rect x="286" y="157" width="48" height="26" rx="6" fill="#ffffff"></rect>` + label('not', 310, 175, { mono: true, color: INK, weight: 600 });
  s += label('partner', 310, 90, { mono: true, color: INK, weight: 600 }) + label('partner', 310, 262, { mono: true, color: INK, weight: 600 });
  s += label('opposite', 210, 175, { anchor: 'end', mono: true, color: INK, weight: 600 }) + label('opposite', 410, 175, { anchor: 'start', mono: true, color: INK, weight: 600 });
  for (const v of V) s += node(v, ...P[v], r);
  return svg(500, 300, '4 つの値を 2 行 2 列に置いた図。行が上の桁、列が下の桁。横の矢印が partner、縦の矢印が opposite、斜めの破線が not', s);
}
function bitsTable() {
  const rows = [['偽', 'FALSE'], ['どちらでもない', 'NEITHER'], ['両方', 'BOTH'], ['真', 'TRUE']];
  let s = `<div style="display: grid; grid-template-columns: 72px 58px 64px 64px 198px; gap: 2px; border-radius: 8px; overflow: hidden">`;
  s += ['値', '2 桁', 'high', 'low', 'Belnap の名前（別名）'].map(t => cell(headText(t), PANEL, 36)).join('');
  for (const v of V) s += cell(chip(v, { num: true }), PANEL, 44) + cell(`<span style="font-family: ${MONO}; font-size: 16px"><b style="color: ${C[v].dot}">${v >> 1}</b>${v & 1}</span>`, C[v].bg, 44)
    + cell(res(Q.high(v)), '#ffffff', 44) + cell(res(Q.low(v)), '#ffffff', 44)
    + cell(`<span style="font-size: 16px">${rows[v][0]}</span><span style="margin-left: 8px; font-family: ${MONO}; font-size: 16px; color: ${SUB}">${rows[v][1]}</span>`, C[v].bg, 44);
  return s + '</div>';
}
const bitcalc = (a, b, op, sym) => { const r = op(a, b); return `${N[a]} ${sym} ${N[b]} = ${(a >> 1)}${a & 1} ${sym} ${(b >> 1)}${b & 1} = ${(r >> 1)}${r & 1} = ${N[r]}`; };
const pairs = page({
  title: '4 つの値は、2 つの桁でできている',
  sub: 'W 00・X 01・Y 10・Z 11。上の桁が「どちらの組か（WX か YZ か）」、下の桁が「組の中のどちらか」',
  body: row(36, pairsSvg(), col(20, bitsTable(),
    card(col(8, serifH('二値論理を 2 つ並べたものとして計算できる', 16), `<div style="font-family: ${MONO}; font-size: 16px; line-height: 28px">${[[X, Y, Q.and, '&amp;'], [X, Y, Q.or, '|'], [Y, Z, Q.xor, '^']].map(([a, b, f, s]) => bitcalc(a, b, f, s)).join('<br>')}</div>`, small(`上の桁どうし、下の桁どうしで二値の演算をする。${code('not', 16)} は両方の桁を反転（${code('3 − x', 16)}）`)), 464))),
  foot: `${code('partner')}・${code('opposite')}・${code('not')} は、それぞれ X・Y・Z との ${code('xor')}。4 つの値を 2 つずつに分ける 3 通りの組分け（WX｜YZ、WY｜XZ、WZ｜XY）の、それぞれの相手を返す。Belnap の名前は同じ値の別名で、割り当ては解釈の一例。`,
});

// ---- 図2 6 つの見方 ----
const VW = 278, VH = 150;
const diamond = (cx, cy, dx, dy) => [[cx, cy + dy], [cx - dx, cy], [cx + dx, cy], [cx, cy - dy]];
function viewSvgs() {
  const D = diamond(139, 75, 70, 52), r = 17;
  const hasse = line(D[W], D[X], r) + line(D[W], D[Y], r) + line(D[X], D[Z], r) + line(D[Y], D[Z], r) + V.map(v => node(v, ...D[v], r)).join('');
  const L = V.map(i => [40 + 66 * i, 75]);
  const chain = [0, 1, 2].map(i => label('&lt;', (L[i][0] + L[i + 1][0]) / 2, 80, { fs: 16, color: INK })).join('') + V.map(v => node(v, ...L[v], r)).join('') + label('小', 40, 118) + label('大', 238, 118);
  const R = ngon(4, 139, 75, 54);
  const ring = V.map(i => link(R[i], R[(i + 1) % 4], r + 3)).join('') + V.map(v => node(v, ...R[v], r)).join('') + label('+1', 196, 40, { mono: true });
  const B = diamond(129, 68, 62, 46);
  const belnap = line(B[W], B[X], r, '#7d858d') + line(B[W], B[Y], r, '#7d858d') + line(B[X], B[Z], r, '#7d858d') + line(B[Y], B[Z], r, '#7d858d') + V.map(v => node(v, ...B[v], r)).join('')
    + label('真', 154, 27, { anchor: 'start' }) + label('偽', 154, 119, { anchor: 'start' })
    + arrow(258, 122, 258, 20) + label('真理', 258, 142) + arrow(40, 142, 196, 142) + label('情報', 204, 147, { anchor: 'start' });
  const T = [[44, 75], [128, 34], [226, 75], [128, 116]];
  const tri = c => link(T[X], T[Y], r + 3, { color: c }) + link(T[Y], T[Z], r + 3, { color: c }) + link(T[Z], T[X], r + 3, { color: c }) + V.map(v => node(v, ...T[v], r)).join('');
  const names = ns => label(ns[0], 44, 112, { mono: true, color: INK }) + label(ns[1], 102, 26, { anchor: 'end', mono: true, color: INK }) + label(ns[2], 252, 80, { anchor: 'start', mono: true, color: INK }) + label(ns[3], 102, 132, { anchor: 'end', mono: true, color: INK });
  const field = tri(INK) + names(['0', '1', 'ω', 'ω²']) + label('×ω', 160, 80, { mono: true });
  const quat = tri(INK) + names(['1', 'i', 'j', 'k']) + label('ij = k', 162, 80, { mono: true });
  return { hasse, chain, ring, belnap, field, quat };
}
function views() {
  const g = viewSvgs();
  const one = (title, key, aria, drawing, ops, extra = '') => card(col(10, `<div style="display: flex; align-items: baseline; justify-content: space-between">${serifH(title, 18)}<span style="font-size: 16px; color: ${SUB}">${key}</span></div>`, svg(VW, VH, aria, drawing), wrap(...ops), extra ? small(extra) : ''), 320);
  return page({
    title: '同じ 4 つの値の、5 つの見方と 1 つの読み方',
    sub: '並べ方を変えると、その上で決まる演算が変わる。最後の四元数の基底は、論理の外の読み方（解釈の一例）',
    body: rowS(20,
      one('2×2', '桁ごとの二値', 'W を下、Z を上、X と Y を左右に置いた菱形', g.hasse, ['not', 'and', 'or', 'xor', 'nand', 'nor', 'xnor', 'implies', 'high', 'low', 'partner', 'opposite'], 'X と Y は比べられない'),
      one('一列', '大小', 'W、X、Y、Z を小さい順に一列に並べた図', g.chain, ['min', 'max', 'nmin', 'nmax', 'median', 'impliesLukasiewicz', 'andLukasiewicz', 'orLukasiewicz', 'impliesGodel', 'impliesSugihara'], '否定は not（3 − x）'),
      one('輪', '4 で割った余り', 'W、X、Y、Z を輪に並べ、1 つ先へ進む矢印を描いた図', g.ring, ['turn', 'turnBack', 'add', 'subtract', 'negate', 'multiply'], '半回転は opposite'))
      + rowS(20,
      one('Belnap', '2 つの順序', '縦が真理の順序、横が情報の順序の菱形', g.belnap, ['notBelnap', 'conflate', 'consensus', 'gullibility'], '∧・∨ は and・or'),
      one('体', 'GF(4) の四則', 'W が 0。X、Y、Z が 1、ω、ω の 2 乗で、ω を掛けると巡る', g.field, ['multiplyGalois', 'inverseGalois', 'divideGalois', 'conjugate'], '和と差は xor'),
      one('四元数の基底', '読み方の一例', 'W が 1。X、Y、Z が i、j、k で、ij = k の向きに巡る', g.quat, ['quaternionSign'], '積の軸は xor')),
    foot: `見方は重なっている。${code('not')} は 2×2 では両方の桁の反転、一列では並びの反転。${code('xor')} は 2×2 の排他的論理和で、体の和で、四元数の基底の積の軸。${code('opposite')} は上の桁の反転で、輪の半回転。`,
  });
}

// ---- 図3 and・or と min・max ----
const xy = [[X, Y], [Y, X]];
// 否定付きの nand・nor と nmin・nmax も、違うのは X と Y の組だけ
for (const a of V) for (const b of V) {
  assert.equal(Q.nmin(a, b), Q.not(Q.min(a, b))); assert.equal(Q.nmax(a, b), Q.not(Q.max(a, b)));
  const xyPair = xy.some(([p, q]) => p === a && q === b);
  assert.equal(Q.nmin(a, b) !== Q.nand(a, b), xyPair); assert.equal(Q.nmax(a, b) !== Q.nor(a, b), xyPair);
}
assert.deepEqual([Q.nand(X, Y), Q.nmin(X, Y), Q.nor(X, Y), Q.nmax(X, Y)], [Z, Y, W, X]);
const boolean = page({
  title: 'and・or は桁ごと、min・max は一列',
  sub: '2 つの桁をそれぞれ二値として計算するのが and・or・xor。W &lt; X &lt; Y &lt; Z の大小で選ぶのが min・max',
  body: row(36, col(12, h2('1 つの値を取る演算', '2×2'), strip([['partner', Q.partner], ['opposite', Q.opposite], ['not', Q.not], ['high', Q.high], ['low', Q.low]])),
      card(col(10, serifH('否定で動かない値が無い', 17), note(`${code('not')} は両方の桁を反転する。${code('or(a, not(a))')} はいつも Z、${code('and(a, not(a))')} はいつも W で、排中律と矛盾律が成り立つ。三値の ${code('null')} や五値の土のような、否定で動かない真ん中の値は無い。`)), 598))
    + row(36, unit('and(a, b)', '桁ごとの論理積', Q.and, `${code('and(X, Y)')} は 01 と 10 の論理積で W`, { ring: xy }), unit('or(a, b)', '桁ごとの論理和', Q.or, `${code('or(X, Y)')} は Z`, { ring: xy }), unit('xor(a, b)', '桁ごとの排他的論理和', Q.xor, '同じ値どうしは W。体の和、四元数の積の軸でもある'))
    + row(36, unit('min(a, b)', '一列の小さい方', Q.min, `${code('min(X, Y)')} は X`, { ring: xy }), unit('max(a, b)', '一列の大きい方', Q.max, `${code('max(X, Y)')} は Y`, { ring: xy }),
      card(col(10, serifH('違うのは X と Y の組だけ', 17), note(`太い輪郭のマスが、${code('and')} と ${code('min')}、${code('or')} と ${code('max')} で結果の違うところ。2×2 では X と Y を比べられないので、下限は W、上限は Z になる。一列では X が小さい方、Y が大きい方。`), small('trit-logic・quint-logic の and・or は一列のもの（ここでの min・max）')), 288))
    + row(36, unit('nand(a, b)', '桁ごとの否定付き論理積', Q.nand, `${code('nand(X, Y)')} は Z`, { ring: xy }), unit('nmin(a, b)', '一列の小さい方の否定', Q.nmin, `${code('nmin(X, Y)')} は Y`, { ring: xy }),
      card(col(10, serifH('否定付きも X と Y の組だけ', 17), note(`${code('nmin')}・${code('nmax')} は ${code('not(min)')}・${code('not(max)')}。${code('nor(X, Y)')} は W、${code('nmax(X, Y)')} は X。一列の否定付き論理積・論理和（回路の NMIN・NMAX など）と照らすときは ${code('nmin')}・${code('nmax')} を使う。`)), 288)),
  foot: `表は行が a、列が b。${code('nand')}・${code('nor')}・${code('xnor')} は ${code('not(and)')}・${code('not(or)')}・${code('not(xor)')}、${code('nmax')} は ${code('not(max)')}、${code('implies(a, b)')} は ${code('or(not(a), b)')}。`,
});

// ---- 図4 Belnap ----
function belnapSvg() {
  const D = diamond(236, 172, 130, 112), r = 26, g = '#7d858d';
  let s = line(D[W], D[X], r, g) + line(D[W], D[Y], r, g) + line(D[X], D[Z], r, g) + line(D[Y], D[Z], r, g);
  for (const v of V) s += node(v, ...D[v], r);
  const name = (v, ja, en, x, y, anchor) => label(ja, x, y, { anchor, fs: 16, color: INK, weight: 600 }) + label(en, x, y + 18, { anchor, mono: true, fs: 16 });
  s += name(Z, '真', 'TRUE', 274, 58, 'start') + name(W, '偽', 'FALSE', 274, 282, 'start') + name(X, 'どちらでもない', 'NEITHER', 106, 118, 'middle') + name(Y, '両方', 'BOTH', 366, 118, 'middle');
  s += arrow(36, 300, 36, 44) + `<text x="20" y="172" text-anchor="middle" transform="rotate(-90 20 172)" style="font-family: ${SANS}; font-size: 16px; fill: ${SUB}">真理の順序（下限 and、上限 or）</text>`;
  s += arrow(96, 330, 376, 330) + label('情報の順序（下限 consensus、上限 gullibility）', 236, 354);
  return svg(440, 366, 'Belnap の四値の菱形。縦が真理の順序で W が下、Z が上。横が情報の順序で X が左、Y が右', s);
}
function verilog() {
  const pairsV = [['0', W], ['1', Z], ['x', Y], ['z', X]];
  return `<div style="display: grid; grid-template-columns: 124px repeat(4, 64px); gap: 2px; border-radius: 8px; overflow: hidden">`
    + cell(headText('Verilog'), PANEL, 36) + pairsV.map(([s]) => cell(mono(s, 16, INK, 700), '#ffffff', 36)).join('')
    + cell(headText('quadit-logic'), PANEL, 40) + pairsV.map(([, v]) => cell(chip(v), C[v].bg, 40)).join('') + '</div>';
}
const belnap = page({
  title: 'Belnap の四値論理: 2 つの順序',
  sub: '解釈の一例。W を偽、X をどちらでもない、Y を両方、Z を真に当てると、Belnap の ∧・∨ が and・or と同じ表になる',
  body: row(36, belnapSvg(), col(24,
      col(12, h2('3 つの否定'), strip([['notBelnap', Q.notBelnap], ['conflate', Q.conflate], ['not', Q.not]]), note(`${code('notBelnap')} は真と偽、${code('conflate')} は X と Y を入れ替える。続けると ${code('not')}`, 364)),
      row(28, unit('consensus(a, b)', '', Q.consensus, '一致している分だけ残す', { w: 46 }), unit('gullibility(a, b)', '', Q.gullibility, '告げられたことをすべて受け入れる', { w: 46 }))))
    + rowS(20,
      card(col(10, serifH('Verilog の 4 つの値（解釈の一例）', 17), verilog(), note(`1 本の配線に複数の出力をつないだときの値は ${code('gullibility')} と同じ表（0 と 1 がぶつかると x、z は相手に譲る）。ゲートは z を x と読んで ${code('and')}・${code('or')}・${code('notBelnap')}。`), small('Verilog の x・z は、このパッケージの X・Z とは別の値。表は IEEE 1364 の本文ではなく講義資料で確かめた')), 490),
      card(col(10, serifH('三値論理が 2 通りに入る', 17), note(`偽・X・真 の 3 つでも、偽・Y・真 の 3 つでも、${code('and')}・${code('or')}・${code('notBelnap')} は trit-logic の ${code('false')}・${code('null')}・${code('true')} と同じ表になる。X と Y を混ぜたときだけ四値らしくなる。`), `<div style="font-family: ${MONO}; font-size: 16px; line-height: 24px">and(NEITHER, BOTH) = ${N[Q.and(X, Y)]}（FALSE）<br>or(NEITHER, BOTH) = ${N[Q.or(X, Y)]}（TRUE）<br>consensus(FALSE, TRUE) = ${N[Q.consensus(W, Z)]}（NEITHER）<br>gullibility(FALSE, TRUE) = ${N[Q.gullibility(W, Z)]}（BOTH）</div>`), 490)),
  foot: `上の桁は「真だと告げられた」、下の桁は「偽だと告げられていない」にあたる。${code('not')}（${code('3 − x')}）は Belnap の否定ではなく、真と偽に加えて X と Y も入れ替える。`,
});

// ---- 図5 足し算 2 つ、掛け算 2 つ ----
const numbered = { heads: v => chip(v, { num: true, fs: 16 }), show: r => ({ inner: `<span style="display: inline-flex; align-items: baseline; gap: 4px; color: ${C[r].fg}"><span style="font-family: ${MONO}; font-size: 16px; font-weight: 700">${r}</span><span style="font-family: ${MONO}; font-size: 16px; font-weight: 600">${N[r]}</span></span>`, bg: C[r].bg }) };
const arithmetic = page({
  title: '足し算が 2 つ、掛け算が 2 つある',
  sub: '4 で割った余りの計算（輪）と、体 GF(4) の計算。4 は素数ではないが、2 の 2 乗なので、どちらも成り立つ',
  body: row(36, unit('add(a, b)', '輪の和', Q.add, '3 を越えると 0 に戻る。繰り上がりのある 2 桁の足し算', { ...numbered, ring: differ(Q.add, Q.xor) }), unit('xor(a, b)', '体の和', Q.xor, '繰り上がりの無い足し算。どの値も自分と足すと 0', { ...numbered, ring: differ(Q.add, Q.xor) }),
      card(col(10, serifH('違いは繰り上がりだけ', 17), note(`太い輪郭のマスが、2 つの和で結果の違うところ。下の桁がどちらも 1 のとき、${code('add')} は上の桁へ 1 繰り上げる。`), small('add(a, b) = xor(xor(a, b), multiply(Y, and(low(a), low(b))))')), 288))
    + row(36, unit('multiply(a, b)', '輪の積', Q.multiply, `${code('2·2')} が 0 になるので、2 に逆数が無い。割り算は作れない`, { ...numbered, ring: [[Y, Y]] }), unit('multiplyGalois(a, b)', '体の積', Q.multiplyGalois, 'W = 0、X = 1、Y = ω、Z = ω²（= ω + 1）。0 以外には逆数がある', { ...numbered, ring: [[Y, Y]] }), unit('divideGalois(a, b)', '体の商', Q.divideGalois, '0（W）では割れない。逆数は 1→1、ω→ω²、ω²→ω', numbered)),
  foot: `体では、Y（ω）を掛けると X→Y→Z→X と巡る。${code('conjugate')} は 2 乗で、Y と Z を入れ替え、W と X を動かさない。W と X だけなら二値の体で、Y と Z は ω を付け加えて増えた 2 つ（実数に i を付け加えて複素数を作るのと同じ作り方）。`,
});

// ---- 図6 四元数 ----
const BASIS = ['1', 'i', 'j', 'k'];
const basisHead = v => `<span style="display: inline-flex; align-items: center; gap: 5px">${dot(v)}<span style="font-family: ${SERIF}; font-size: 16px; font-weight: 600; font-style: ${v ? 'italic' : 'normal'}">${BASIS[v]}</span></span>`;
function pairingSvg(pairsOf, aria) {
  const P = square(44, 30, 92, 76), r = 15;
  return svg(180, 136, aria, pairsOf.map(([a, b]) => swap(P[a], P[b], r)).join('') + V.map(v => node(v, ...P[v], r)).join(''));
}
function timesCard(b, name, pairsOf, pairingName) {
  const lines = V.map(a => `${BASIS[a]}·${BASIS[b]} = ${Q.quaternionSign(a, b) < 0 ? '−' : ''}${BASIS[Q.xor(a, b)]}`);
  return card(col(8, serifH(`${BASIS[b]} を掛ける`, 17), row(12, pairingSvg(pairsOf, `${pairingName} の組で入れ替わる`), `<div style="padding-top: 14px; font-family: ${MONO}; font-size: 16px; line-height: 26px">${lines.join('<br>')}</div>`), small(`成分は ${pairingName} の組で入れ替わる（符号を除けば ${name}）`)), 320);
}
const quaternion = page({
  title: '論理の外の読み方（1）四元数の基底',
  sub: '解釈の一例。W・X・Y・Z を基底 1・i・j・k と読むと、積の軸は xor、符号は quaternionSign',
  body: row(36, unit('xor(a, b)', '積の軸', Q.xor, 'どの基底になるか', {}), unit('quaternionSign(a, b)', '積の符号', Q.quaternionSign, '+1 か −1。4 つの値のどれでもない', { show: r => ({ inner: mono(r > 0 ? '+1' : '−1', 16, r > 0 ? SUB : INK, r > 0 ? 400 : 700), bg: r > 0 ? '#ffffff' : '#e4e7ea' }) }),
      unit('a · b', '基底の積', Q.xor, '左が a、上が b。ij = k、ji = −k', { heads: basisHead, show: (r, a, b) => ({ inner: `<span style="font-family: ${SERIF}; font-size: 17px; font-weight: 600; color: ${C[r].fg}">${Q.quaternionSign(a, b) < 0 ? '−' : ''}<span style="font-style: ${r ? 'italic' : 'normal'}">${BASIS[r]}</span></span>`, bg: C[r].bg }) }))
    + rowS(20, timesCard(X, 'partner', [[W, X], [Y, Z]], 'WX｜YZ'), timesCard(Y, 'opposite', [[W, Y], [X, Z]], 'WY｜XZ'), timesCard(Z, 'not', [[W, Z], [X, Y]], 'WZ｜XY')),
  foot: `w + xi + yj + zk = (w + xi) + (y + zi)j と書くと、上の桁が「どちらの複素数か」、下の桁が「実部か虚部か」にあたる。四元数 p・q の積は、16 通りの a・b について ${code('quaternionSign(a, b) · p[a] · q[b]')} を成分 ${code('xor(a, b)')} へ足し込めば求まる（Hamilton の積の式と照合済み）。`,
});

// ---- 図 四元素 ----
// 形はアリストテレスの四元素でいう土。五行の土と区別して形と書く
const ELEM = ['火', '風', '水', '形'], QUAL = ['熱・乾', '熱・湿', '冷・湿', '冷・乾'];
const HOT = [W, X], MOIST = [X, Y];
const sharedQ = (a, b) => +(HOT.includes(a) === HOT.includes(b)) + +(MOIST.includes(a) === MOIST.includes(b));
for (const a of V) {
  assert.equal(Q.high(a), +!HOT.includes(a));                     // 上の桁が冷
  assert.equal(Q.xor(Q.high(a), Q.low(a)), +MOIST.includes(a));   // 2 つの桁が違えば湿
  assert.equal(sharedQ(a, Q.turn(a)), 1);                         // 輪の 1 歩は性質を 1 つだけ変える
  assert.equal(sharedQ(a, Q.opposite(a)), 0);                     // 2 歩先は対極
}
function elementsSvg() {
  // 行が熱と冷、列が乾と湿。W から時計回りに輪の順（左上 W、右上 X、右下 Y、左下 Z）
  const [tl, tr, bl, br] = square(170, 96, 190, 150), P = [tl, tr, br, bl], r = 28;
  let s = `<rect x="104" y="52" width="322" height="88" rx="44" fill="${PANEL}"></rect><rect x="104" y="202" width="322" height="88" rx="44" fill="${PANEL}"></rect>`;
  s += label('熱', 84, 101, { anchor: 'end', fs: 16, color: INK, weight: 600 }) + label('上の桁 0', 84, 120, { anchor: 'end' });
  s += label('冷', 84, 251, { anchor: 'end', fs: 16, color: INK, weight: 600 }) + label('上の桁 1', 84, 270, { anchor: 'end' });
  s += label('乾（2 つの桁が同じ）', 170, 34, { fs: 16, color: INK }) + label('湿（2 つの桁が違う）', 360, 34, { fs: 16, color: INK });
  s += swap(P[W], P[Y], r, { dash: true, color: '#7d858d' }) + swap(P[X], P[Z], r, { dash: true, color: '#7d858d' });
  for (const v of V) s += link(P[v], P[Q.turn(v)], r + 4);
  s += label('turn', 265, 86, { mono: true });
  s += `<rect x="241" y="158" width="48" height="26" rx="6" fill="#ffffff"></rect>` + label('対極', 265, 176, { color: INK, weight: 600 });
  for (const v of V) {
    s += node(v, ...P[v], r);
    const [x, y] = P[v], right = v === X || v === Y;
    s += label(ELEM[v], x + (right ? 40 : -40), y - 4, { anchor: right ? 'start' : 'end', fs: 20, color: C[v].fg, weight: 700 }) + label(QUAL[v], x + (right ? 40 : -40), y + 16, { anchor: right ? 'start' : 'end', fs: 16 });
  }
  return svg(470, 320, '四元素を 2 行 2 列に置いた図。行が熱と冷、列が乾と湿。外周の矢印が turn の巡回 火→風→水→形→火、斜めの破線が対極', s);
}
function elemTable() {
  const names = ['FIRE', 'AIR', 'WATER', 'BRICK'];
  let s = `<div style="display: grid; grid-template-columns: 66px 56px 76px 96px 200px; gap: 2px; border-radius: 8px; overflow: hidden">`;
  s += ['値', '元素', '性質', 'JavaScript', 'C#'].map(t => cell(headText(t), PANEL, 36)).join('');
  for (const v of V) s += cell(chip(v, { num: true }), PANEL, 42) + cell(`<span style="font-family: ${SERIF}; font-size: 17px; font-weight: 700; color: ${C[v].fg}">${ELEM[v]}</span>`, C[v].bg, 42) + cell(`<span style="font-size: 16px">${QUAL[v]}</span>`, C[v].bg, 42) + cell(mono(names[v], 16, INK, 600), '#ffffff', 42) + cell(mono(`QuaditElement.${names[v][0]}${names[v].slice(1).toLowerCase()}`, 16, INK, 400), '#ffffff', 42);
  return s + '</div>';
}
const elements = page({
  title: '論理の外の読み方（2）四元素',
  sub: '解釈の一例。アリストテレスが挙げる元素の巡回の順に W・X・Y・Z を当てると、輪の 1 歩が性質 1 つの移り変わりになる',
  body: row(28, elementsSvg(), col(18, elemTable(),
    card(col(8, note(`${code('turn')} は性質を 1 つずつ変える巡回 火→風→水→形→火。${code('opposite')}（2 歩先）は対極で、共通の性質が無い（火↔水、風↔形）。`), note(`${code('partner')} は熱冷を保って乾湿を、${code('not')} は乾湿を保って熱冷を入れ替える。WX（火・風）は外へ、YZ（水・形）は中心へ向かう組で、一列 W &lt; X &lt; Y &lt; Z は外から中心への順。`), note(`形は、アリストテレスの四元素でいう土。五行の土と区別して形と書く。定数名の ${code('BRICK')}（煉瓦）は、土を型で成形して焼き固めたもので、形・乾・土を兼ねる。`)), 498))),
  foot: '出典: アリストテレス『生成消滅論』第 2 巻（元素と性質、反対の組、両端と中間、巡回）。上の桁が熱と冷で、乾と湿は 2 つの桁が同じか違うかで決まる。並びは選び方の一つ。五行（quint-logic）とは別の体系で、対応は付けていない。占術上の意味は主張しない。',
});

// ---- 図7 4 つの値だからこそ ----
function cycleSvg(f, aria) {
  const P = square(48, 34, 104, 84), r = 16;
  return svg(200, 152, aria, V.map(v => link(P[v], P[f(v)], r + 3)).join('') + V.map(v => node(v, ...P[v], r)).join(''));
}
const order = f => { const o = [W]; while (o.length < 4) o.push(f(o.at(-1))); return o.map(v => N[v]).join('→') + '→W'; };
const quarterCard = (f, expr, twice) => col(8, cycleSvg(f, `${order(f)} と巡る四半回転`), mono(expr, 16), small(`${order(f)}`), note(`2 回で ${code(twice)}`));
function countBars() {
  const bar = n => `<div style="height: 14px; width: ${Math.log2(n) * 20}px; border-radius: 7px; background: ${n === 256 ? INK : '#9aa1a8'}"></div>`;
  return `<div style="display: grid; grid-template-columns: 300px 170px 44px; gap: 10px 14px; align-items: center">${counts.map(([name, why, n]) => `<div><div style="font-family: ${MONO}; font-size: 16px; font-weight: 600">${name}</div><div style="font-size: 16px; line-height: 24px; color: ${SUB}">${why}</div></div>${bar(n)}<div style="font-family: ${MONO}; font-size: 16px; font-weight: 700; text-align: right">${n}</div>`).join('')}</div>`;
}
const onlyFour = page({
  title: '4 つの値だからこそ',
  sub: '4 は 2×2 で、2 の 2 乗。3 つや 5 つの値には無い形が、いくつも重なっている',
  body: panel(col(16, serifH('組分けが 3 通りあり、それぞれに四半回転がある', 18), row(48,
        quarterCard(Q.turn, 'turn(x)', 'opposite'),
        quarterCard(quarterNot, 'conjugate(turn(conjugate(x)))', 'not'),
        quarterCard(quarterPartner, 'conflate(turn(conflate(x)))', 'partner')),
      note(`${code('partner')}・${code('opposite')}・${code('not')} はどれも 2 回で元に戻る入れ替え。そのそれぞれに、2 回行うとその入れ替えになる巡回がある。`)), 1000)
    + rowS(20,
      card(col(12, serifH('否定が 3 つあり、合わせて 1 つの群になる', 17), strip([['notBelnap', Q.notBelnap], ['conflate', Q.conflate], ['not', Q.not]], { w: 50, lw: 110 }), note(`どの 2 つを続けても、残りの 1 つになる。「そのまま」を加えた 4 つは、${code('xor')} と同じ形の群。`)), 380),
      card(col(12, serifH('どの演算の組で、すべての関数が作れるか', 17), small('1 入力の関数は 4⁴ = 256 個。恒等から始めて、演算を組み合わせて作れる数（総当たり）'), countBars()), 600)),
  foot: `ほかにも: 2 つの桁に分かれてブール代数になる（有限のブール代数の大きさは 2 のべき）。足し算が 2 種類ある（${code('add')} と ${code('xor')}）。4 で割った余りでは割り算ができないが、体はある。三値論理が 2 通りに入る。四元数の積が軸と符号に分かれる。`,
});

// ---- 図 値と名前の早見表 ----
// 名前は実装（JavaScript・C#）と式評価スクリプトから確かめる
const TRUTH = ['FALSE', 'NEITHER', 'BOTH', 'TRUE'], TRUTH_JA = ['偽', 'どちらでもない', '両方', '真'], ELEMENT = ['FIRE', 'AIR', 'WATER', 'BRICK'];
const pascal = s => s[0].toUpperCase() + s.slice(1).toLowerCase();
const evalWords = v => [String(v), N[v].toLowerCase(), TRUTH[v].toLowerCase(), ELEMENT[v].toLowerCase(), ELEM[v]];
const results = src => valueTable(src).rows.map(r => r.result);
const INFIX = [['~a', 'not(a)'], ['a & b', 'and(a, b)'], ['a ^ b', 'xor(a, b)'], ['a | b', 'or(a, b)'], ['a + b', 'add(a, b)'], ['a - b', 'subtract(a, b)'], ['a * b', 'multiply(a, b)']];
const JA_FN = [['否定', 'not'], ['論理積', 'and'], ['論理和', 'or'], ['排他的論理和', 'xor'], ['含意', 'implies'], ['相手', 'partner'], ['向かい', 'opposite'], ['小', 'min'], ['大', 'max'], ['中央値', 'median'], ['和', 'add'], ['差', 'subtract'], ['積', 'multiply'], ['反数', 'negate'], ['共役', 'conjugate']];
{ const cs = readFileSync(new URL('../../../unity/Runtime/QuaditLogic.cs', import.meta.url), 'utf8');
  for (const v of V) {
    assert.equal(Q[N[v]], v); assert.equal(Q[TRUTH[v]], v); assert.equal(Q[ELEMENT[v]], v);
    for (const w of evalWords(v)) assert.deepEqual(results(w), [v]);
    for (const name of [TRUTH[v], ELEMENT[v]]) assert.ok(cs.includes(`${pascal(name)} = Quadit.${N[v]};`), name);
  }
  // C# のメソッドは、JavaScript の関数名の先頭を大文字にしたもの
  for (const [name, f] of Object.entries(Q)) if (typeof f === 'function') assert.ok(cs.includes(` ${name[0].toUpperCase()}${name.slice(1)}(this Quadit `), name);
  for (const [a, b] of INFIX) assert.deepEqual(results(a), results(b));
  for (const [ja, fn] of JA_FN) { const args = ['a', 'b', 'c'].slice(0, Q[fn].length).join(', '); assert.deepEqual(results(`${ja}(${args})`), results(`${fn}(${args})`)); }
  assert.deepEqual(results('AND(X, y)'), [Q.and(X, Y)]); // 式評価は大文字と小文字を区別しない
}
const esc = s => s.replaceAll('&', '&amp;');
function namesTable() {
  const two = (top, bottom, bg, h = 60) => `<div style="height: ${h}px; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 4px; background: ${bg}">${top}${bottom}</div>`;
  const head = (t, s) => two(`<span style="font-size: 16px; font-weight: 600; color: ${INK}">${t}</span>`, s ? headText(s) : '', PANEL, 52);
  const js = (name, ja = '') => `<span style="display: inline-flex; align-items: baseline; gap: 8px">${mono(name, 16, INK, 700)}${ja ? `<span style="font-size: 16px; color: ${SUB}">${ja}</span>` : ''}</span>`;
  let s = `<div style="display: grid; grid-template-columns: 84px 64px 190px 226px 226px 200px; gap: 2px; border-radius: 8px; overflow: hidden">`;
  s += head('値') + head('2 桁') + head('基本の名前', 'JavaScript ／ C#') + head('Belnap の名前', 'JavaScript ／ C#') + head('四元素の名前', 'JavaScript ／ C#') + head('式評価で書ける語', '大文字でも小文字でも');
  for (const v of V) s += cell(chip(v, { num: true, fs: 17 }), PANEL, 60)
    + cell(`<span style="font-family: ${MONO}; font-size: 16px"><b style="color: ${C[v].dot}">${v >> 1}</b>${v & 1}</span>`, C[v].bg, 60)
    + two(js(N[v]), mono(`Quadit.${N[v]}`, 16, SUB, 400), C[v].bg)
    + two(js(TRUTH[v], TRUTH_JA[v]), mono(`QuaditTruth.${pascal(TRUTH[v])}`, 16, SUB, 400), '#ffffff')
    + two(js(ELEMENT[v], ELEM[v]), mono(`QuaditElement.${pascal(ELEMENT[v])}`, 16, SUB, 400), '#ffffff')
    + cell(`<span style="display: inline-flex; gap: 10px">${evalWords(v).map(w => mono(w, 16, INK, 600)).join('')}</span>`, '#ffffff', 60);
  return s + '</div>';
}
function threeWays() {
  const r = Q.and(X, Y), rowOf = (lang, expr, result, h = 44) => cell(headText(lang), PANEL, h) + `<div style="height: ${h}px; display: flex; align-items: center; padding-left: 14px; line-height: 26px; background: #ffffff">${mono(expr, 16, INK, 600)}</div>` + cell(mono(result, 16, C[r].fg, 700), C[r].bg, h);
  return `<div style="display: grid; grid-template-columns: 96px 1fr 92px; gap: 2px; border-radius: 8px; overflow: hidden">`
    + rowOf('JavaScript', 'and(X, Y)', String(r)) + rowOf('C#', 'Quadit.X.And(Quadit.Y)', `Quadit.${N[r]}`) + rowOf('式評価', `${esc('and(x, y)　x & y')}<br>論理積(x, y)`, evalLabel(results('x & y')[0]), 64) + '</div>';
}
const pairList = (pairs, gap = '6px 18px') => `<div style="display: flex; flex-wrap: wrap; gap: ${gap}">${pairs.map(([a, b]) => `<span style="white-space: nowrap">${mono(esc(a), 16, INK, 700)}<span style="margin-left: 6px; font-family: ${MONO}; font-size: 16px; color: ${SUB}">${b}</span></span>`).join('')}</div>`;
const namesFig = page({
  title: '値と名前の早見表',
  sub: 'どの名前も同じ 0〜3 の整数で、混ぜて書ける。Belnap と四元素の名前は別名（解釈の一例）',
  body: namesTable()
    + rowS(20,
      card(col(12, serifH('同じ演算の 3 つの書き方', 17), threeWays(), note(`C# のメソッドは、JavaScript の関数名の先頭を大文字にしたもの（${code('impliesGodel', 16)} → ${code('ImpliesGodel', 16)}）。式評価は関数名も値も、大文字と小文字を区別しない。`)), 490),
      card(col(12, serifH('式評価だけの記号と日本語名', 17), pairList(INFIX.map(([a, b]) => [a, b.replace(/\(.*/, '')])), pairList(JA_FN, '6px 16px'), small('記号は * が最も強く、+ −、&amp;、^、| の順に弱くなる')), 490)),
  foot: `値は整数そのもので、独自の型は足していない（C# は ${code('enum Quadit')}）。式評価では w・x・y・z を値として読むので、変数の名前には a・b・c などを使う。Verilog の x・z はこのパッケージの X・Z と別の値なので、名前にしていない。`,
});

// ---- 図10 先行する四値論理との対応 ----
// 体系ごとの、否定・連言と選言・含意・ほかの演算。README「先行する四値論理との対応」の表と同じ割り当て
const PRIOR = [
  ['Belnap・Dunn', 'FOUR、FDE', ['notBelnap'], ['and', 'or'], [], []],
  ['双束 FOUR', 'Ginsberg、Fitting', ['notBelnap', 'conflate'], ['and', 'or'], [], ['consensus', 'gullibility']],
  ['ブール代数', '2²', ['not'], ['and', 'or'], ['implies'], ['xor']],
  ['Łukasiewicz', 'Ł₄', ['not'], ['min', 'max'], ['impliesLukasiewicz'], ['andLukasiewicz', 'orLukasiewicz']],
  ['Gödel', 'G₄', ['impliesGodel(a, W)'], ['min', 'max'], ['impliesGodel'], []],
  ['Sugihara', '4 要素の鎖', ['not'], ['min', 'max'], ['impliesSugihara'], []],
  ['Post', 'P₄', ['turnBack'], ['max'], [], []],
  ['Verilog', '0・1・x・z', ['notBelnap'], ['and', 'or'], [], ['gullibility']],
];
// 値ごとの、ほかの体系での書き方。添え字は値（W・X・Y・Z の順）
const LUK4 = ['0', '⅓', '⅔', '1'], VERILOG = ['0', 'z', 'x', '1'];
const impliesAll = [Q.implies, Q.impliesLukasiewicz, Q.impliesGodel];
// 左の 3 つの含意（2²・Ł₄・G₄）の結果がそろわないマス。impliesSugihara は別に扱う（a ≤ b でも Z とは限らないため）
const impliesSplit = V.flatMap(a => V.filter(b => new Set(impliesAll.map(f => f(a, b))).size > 1).map(b => [a, b]));
{
  for (const [, , ...cols] of PRIOR) for (const name of cols.flat()) assert.equal(typeof Q[name.replace(/\(.*/, '')], 'function', name);
  assert.deepEqual([Q.FALSE, Q.NEITHER, Q.BOTH, Q.TRUE], V);
  assert.deepEqual(V.map(Q.not), [Z, Y, X, W]);
  assert.deepEqual(V.map(Q.notBelnap), [Z, X, Y, W]);
  assert.deepEqual(V.map(x => Q.impliesGodel(x, W)), [Z, W, W, W]);
  assert.deepEqual(V.map(Q.turnBack), [Z, W, X, Y]);
  // Verilog: 0 と 1 がぶつかると x、z は相手に譲る
  assert.equal(VERILOG[Q.gullibility(VERILOG.indexOf('0'), VERILOG.indexOf('1'))], 'x');
  for (const a of V) assert.equal(Q.gullibility(VERILOG.indexOf('z'), a), a);
  // 3 つの含意は、a が b 以下のところ（a ≤ b）ではどれも Z。そろわないのは、a が X か Y の 4 マス
  for (const a of V) for (const b of V) if (a <= b && Q.and(a, b) === a) for (const f of impliesAll) assert.equal(f(a, b), Z);
  assert.deepEqual(impliesSplit, [[X, W], [X, Y], [Y, W], [Y, X]]);
  // Sugihara の 4 要素の鎖: a ≤ b なら max(not(a), b)、ほかは min(not(a), b)。Y 以上になるのは a ≤ b のときだけ
  for (const a of V) for (const b of V) {
    assert.equal(Q.impliesSugihara(a, b), a <= b ? Q.max(Q.not(a), b) : Q.min(Q.not(a), b));
    assert.equal(Q.impliesSugihara(a, b) >= Y, a <= b);
  }
  assert.deepEqual([Q.impliesSugihara(X, X), Q.impliesSugihara(Y, Y)], [Y, Y]);
}
function priorTable() {
  const head = s => cell(headText(s), PANEL, 40);
  const fns = xs => `<div style="min-height: 46px; display: flex; flex-wrap: wrap; align-items: center; align-content: center; padding: 6px 12px; box-sizing: border-box; background: #ffffff">${xs.length ? xs.map((x, i) => `<span style="white-space: nowrap">${mono(x, 16)}${i < xs.length - 1 ? `<span style="margin: 0 8px; color: ${SUB}">・</span>` : ''}</span>`).join('') : `<span style="font-size: 16px; color: ${SUB}">—</span>`}</div>`;
  let s = `<div style="display: grid; grid-template-columns: 184px 236px 132px 204px 1fr; gap: 2px; border-radius: 8px; overflow: hidden; background: ${RULE}; border: 1px solid ${RULE}">`;
  s += head('体系') + head('否定') + head('連言・選言') + head('含意') + head('ほかの演算');
  for (const [name, tag, ...cols] of PRIOR) s += `<div style="min-height: 46px; display: flex; flex-direction: column; justify-content: center; padding: 6px 12px; line-height: 22px; background: ${PANEL}; white-space: nowrap"><b style="font-size: 16px">${name}</b><span style="font-size: 16px; color: ${SUB}">${tag}</span></div>` + cols.map(fns).join('');
  return s + '</div>';
}
function readStrip() {
  const lab = s => cell(`<span style="font-size: 16px; font-weight: 600">${s}</span>`, PANEL, 44);
  let s = `<div style="display: grid; grid-template-columns: 158px repeat(4, 76px); gap: 2px; border-radius: 8px; overflow: hidden">`;
  s += lab('このパッケージ') + V.map(v => cell(chip(v, { num: true }), C[v].bg, 44)).join('');
  s += lab('Belnap') + V.map(v => cell(mono(TRUTH[v], 16), '#ffffff', 44)).join('');
  s += lab('Łukasiewicz（Ł₄）') + LUK4.map(f => cell(`<span style="font-size: 17px; font-weight: 600">${f}</span>`, '#ffffff', 44)).join('');
  s += lab('Verilog') + VERILOG.map(f => cell(mono(f, 16, INK, 700), '#ffffff', 44)).join('');
  return s + '</div>';
}
const prior = page({
  title: '先行する四値論理との対応',
  sub: '先行する体系の演算が、このパッケージのどの関数にあたるか。値は、どの体系でも同じ W・X・Y・Z（0〜3）に読み替える。',
  body: priorTable()
    + row(60,
      col(12, serifH('値の読み替え', 17), readStrip(), note(`Ł₄ の 0・⅓・⅔・1 は、3 倍して 0〜3 と数える。<br>Verilog の x・z は、このパッケージの ${code('X', 16)}・${code('Z', 16)} とは別の値。`, 470)),
      col(12, serifH('否定は 4 通り', 17), strip([['not(x)', Q.not], ['notBelnap(x)', Q.notBelnap], ['impliesGodel(x, W)', x => Q.impliesGodel(x, W)], ['turnBack(x)', Q.turnBack]], { w: 68, h: 44, lw: 190 }), note(`<b>並びを裏返す、W と Z だけ入れ替える、W だけを Z にする、1 つ戻す。</b><br>2²・Ł₄・Sugihara の鎖は ${code('not', 16)}、Belnap・Verilog は ${code('notBelnap', 16)}。<br>G₄ は W への含意、P₄ は巡回否定。`, 470)),
    )
    + row(16,
      unit('implies', 'ブール代数 2²', Q.implies, `<b>or(not(a), b)。</b>桁ごとの含意。<br>X と Y は比べられないので、<br>X → Y は Y。`, { ring: impliesSplit, w: 46 }),
      unit('impliesLukasiewicz', 'Ł₄', Q.impliesLukasiewicz, `<b>a が b 以下なら Z。</b><br>足りない分だけ、<br>Z から 1 段ずつ下がる。`, { ring: impliesSplit, w: 46 }),
      unit('impliesGodel', 'G₄', Q.impliesGodel, `<b>a が b 以下なら Z。</b><br>そうでなければ、<br>b をそのまま返す。`, { ring: impliesSplit, w: 46 }),
      unit('impliesSugihara', '4 要素の鎖', Q.impliesSugihara, `<b>a が b 以下のときだけ Y 以上。</b><br>a ≤ b なら max(not(a), b)、<br>ほかは min(not(a), b)。`, { w: 46 }),
    ),
  foot: `太枠は、左の 3 つの含意の結果がそろわない 4 マス。${code('impliesSugihara')} は、X → X と Y → Y が Z ではなく Y になる。<br>Belnap の値の名前（${code('FALSE')}〜${code('TRUE')}）と Verilog の割り当ては解釈の一例。Belnap の ∧・∨ の表とは、テストで 1 マスずつ照合している。<br>「—」は、対応する関数が無いところ。`,
});

// ---- 図11・12 応用例（cheatsheat/） ----
// 表のマスと計算例は cheatsheat/examples/radix.mjs を実行して作る。図に書く文は assert で確かめる。
const A = await import('../../../cheatsheat/examples/radix.mjs');
// 範囲検索 x・y が 3〜4（図12 の札と図13 の枠）。全点の選択との照合は図13 の前で行う
const MR = A.mortonRanges(3n, 3n, 4n, 4n).map(([p, q]) => [Number(p), Number(q)]);
const MR_ALL = MR.at(-1)[1] - MR[0][0] + 1, MR_OUT = MR_ALL - MR.length;
assert.deepEqual([MR_ALL, MR_OUT], [66, 62]);
const q4 = (n, w = 0) => n.toString(4).padStart(w, '0');
// 4 進の桁。色は本体の W・X・Y・Z と同じ（桁の値 0〜3 が W〜Z）
const dg = (s, fs = 16) => `<span style="display: inline-flex; gap: 2px">${[...s].map(d => `<span style="display: inline-block; min-width: ${fs - 3}px; padding: 1px 3px; border-radius: 4px; background: ${C[+d].bg}; color: ${C[+d].fg}; font-family: ${MONO}; font-size: ${fs}px; font-weight: 700; text-align: center; line-height: ${fs + 6}px">${d}</span>`).join('')}</span>`;
const bar = `<span style="margin: 0 4px; color: ${SUB}; font-family: ${MONO}; font-size: 16px">│</span>`;
{
  const { b, y, x, k, N } = A, B = b ** BigInt(k);
  assert.deepEqual([b, y, x, k, N, B], [4n, 5n, 13n, 3, 15n, 64n]);
  assert.equal(x, (B + y - 1n) / y); assert.equal(x * y - B, 1n); assert.ok(N * (x * y - B) < B);
  for (let n = 0n; n <= N; n++) { const h = A.high(n); assert.deepEqual([h.q, h.r, A.direct(n)], [n / y, n % y, n % y]); }
  // 範囲を変えたときの崩れ方（README「範囲を変えるとき」「商の条件と余りの条件の違い」と同じ数）
  assert.deepEqual([64n * x / B, 64n / y], [13n, 12n]);
  assert.deepEqual([q4(64n), q4(63n)], ['1000', '333']); // 64 は 4 桁の入力。3 桁の上限は 63
  assert.deepEqual([4n * 4n / 16n, 4n / y], [1n, 0n]); assert.equal((16n + y - 1n) / y, 4n);
  assert.ok(15n * (7n * 10n - B) >= B); assert.equal(7n, (B + 9n) / 10n);
  for (let n = 0n; n <= 15n; n++) assert.equal(n * 7n / B, n / 10n);
  assert.deepEqual([(11n * 7n % B) * 10n / B, 11n % 10n], [2n, 1n]);
}
// 固定除算の二度掛け。色の役割は 6 リポジトリの除算の図で共通: 商＝紺、余りの材料 L＝淡い琥珀、余り＝濃い琥珀、使わない桁＝白
const DV = {
  q: { bg: '#1f4e8c', fg: '#ffffff', bd: '#1f4e8c', ink: '#1f4e8c' },
  l: { bg: '#fbe6c8', fg: '#7a4210', bd: '#e8bf86', ink: '#8a4b14' },
  r: { bg: '#e0973a', fg: '#2b1700', bd: '#c27a1f', ink: '#8a4b14' },
  x: { bg: '#ffffff', fg: '#9aa0a6', bd: RULE, ink: SUB },
};
const dvCell = (d, role) => `<span style="display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 30px; box-sizing: border-box; border-radius: 5px; border: 1px solid ${DV[role].bd}; background: ${DV[role].bg}; color: ${DV[role].fg}; font-family: ${MONO}; font-size: 16px; font-weight: 700">${d}</span>`;
const dvGroup = (s, role) => `<span style="display: inline-flex; gap: 3px">${[...s].map(d => dvCell(d, role)).join('')}</span>`;
// 二度掛けの 2 行。各行は [見出し, 左の桁, 右の桁, 左の役, 右の役, 結果]。縦線の位置を揃える
const twoStep = rows => `<div style="display: grid; grid-template-columns: auto auto 2px auto auto; justify-content: start; align-items: center; gap: 8px 6px">${rows.map(([lab, l, r, lr, rr, res]) => `<span style="font-family: ${MONO}; font-size: 16px; color: ${SUB}; white-space: nowrap">${lab}</span><span style="justify-self: end">${dvGroup(l, lr)}</span><span style="width: 2px; height: 34px; background: ${INK}"></span>${dvGroup(r, rr)}<span style="margin-left: 8px; font-size: 16px; font-weight: 700; color: ${DV[lr].ink}; white-space: nowrap">${res}</span>`).join('')}</div>`;
// 二度掛けの例は d + 1 の行（n = 6）。二度目の積は全域で 5 桁要る
{
  const h6 = A.high(6n), L6 = BigInt(parseInt(h6.low, 4));
  assert.deepEqual([h6.top, h6.low, h6.q, h6.r, L6], ['1', '032', 1n, 1n, 14n]);
  assert.equal(q4(L6 * A.y, 5), '01012'); assert.equal(L6 * A.y / 64n, A.direct(6n)); assert.equal(A.direct(6n), 1n);
  let maxLy = 0n;
  for (let n = 0n; n <= A.N; n++) { const L = BigInt(parseInt(A.high(n).low, 4)); if (L * A.y > maxLy) maxLy = L * A.y; assert.equal(L * A.y / 64n, n % A.y); }
  assert.deepEqual([maxLy, q4(maxLy)], [270n, '10032']);
}
function divTable() {
  const { y, N, high } = A, h = 30;
  const head = t => cell(headText(t), PANEL, 36);
  let s = `<div style="display: grid; grid-template-columns: 74px 74px 210px 64px 64px; gap: 2px; border-radius: 8px; overflow: hidden">`;
  s += ['n（十進）', 'n（4 進）', 'n × 31（上位│下位）', '商', '余り'].map(head).join('');
  for (let n = 0n; n <= N; n++) {
    const { top, low, q, r } = high(n), first = r === 0n, bg = q % 2n ? '#ffffff' : '#f7f8f9';
    const ring = first && n > 0n;
    const c = (inner, back = bg) => `<div style="height: ${h}px; display: flex; align-items: center; justify-content: center; background: ${back}${ring ? `; box-shadow: inset 0 2px 0 ${INK}` : ''}">${inner}</div>`;
    s += c(mono(String(n), 16, SUB, 400)) + c(dg(q4(n, 2), 16)) + c(`${dg(top, 16)}${bar}${dg(low, 16)}`) + c(mono(String(q), 16, INK, 700), C[Number(q)].bg) + c(mono(String(r), 16, SUB, 400));
  }
  return s + '</div>';
}
const division = page({
  title: '積の上位 1 桁が、5 で割った商になる',
  sub: '4 進 2 桁の n（0〜15）に 13（4 進 31）を掛けて 4 桁にし、下位 3 桁を落とす。割り算も補正も使わない',
  body: row(36,
    col(12, h2('n ÷ 5', '16 入力すべて'), divTable(), small(`太線は商が 1 つ増える行（n = 5・10・15）。桁の色は本体の W〜Z と同じ`)),
    col(20,
      card(col(8, serifH('なぜ補正なしで合うか', 16), note(`${code('B = 4³ = 64', 16)}、${code('x = ⌈B / 5⌉ = 13', 16)}。<br>${code('e = 5x − B = 1', 16)} で、${code('15 × e = 15 &lt; 64', 16)}。<br>この条件なら、切り捨ての誤差が次の整数まで届かない。`), small('Lemire ほか（2021）§4.1–4.2 の条件を 4 進に当てはめた')), 470),
      card(col(8, serifH('余りは下位 3 桁 L を 5 倍して', 16), note(`${code('L × 5 = r × 64 + n × e', 16)} なので、<br>上の条件のもとで ${code('⌊5L / 64⌋ = r', 16)}。例は n = 6:`), twoStep([['一度目 n × 13 =', '1', '032', 'q', 'l', '商 1'], ['二度目 L × 5 =', '01', '012', 'r', 'x', '余り 1']]), small('紺が商、淡い琥珀が余りの材料 L、濃い琥珀が余り。二度目の積は全域で 5 桁要る（最大 270 = 10032₄）')), 470),
      card(col(8, serifH('範囲を変えると崩れる', 16), note(`入力と積の幅を広げると、n = 64 で商 13（正解 12）。<br>下位 2 桁だけ落とす（x = 4）と、n = 4 で商 1（正解 0）。<br>10 で割る（x = 7）と ${code('15 × 6 = 90 ≥ 64', 16)} で条件を外れる。<br>商は全件合うが、n = 11 の下位からの余りは 2（正解 1）。`), small('条件は十分条件。崩れる例もテストで確かめている')), 470),
    )),
  foot: `二値 CPU 上の JavaScript（BigInt）で全入力を照合した計算例。4 値の物理信号で動く回路や、処理速度は確かめていない。式と照合は ${code('cheatsheat/examples/radix.mjs')} と ${code('cheatsheat/tests/radix.test.mjs')}。`,
});

// 6 系統。区分は bit-logic-cheatsheet の docs/radix.md（4 進の行、2026-12-14 確認）
{
  const Aw = [3n, 0n, 1n], Cw = [1n, 1n, 1n], s = w => w.join('');
  assert.equal(A.high(15n).top, '3'); assert.equal(A.high(15n).low, '003');
  assert.deepEqual(A.bag(3n, 1n), { common: 1n, left: 2n, complement: 0n }); assert.equal(A.total(Aw), 4n);
  assert.equal(A.compare(Aw, Cw), 0b1000001n); assert.equal(A.nonzero(Aw), 2);
  assert.equal(s(A.gray(Aw)), '331'); assert.equal(s(A.gray([3n, 3n, 1n], true)), '301'); assert.equal(s(A.morton([0n, 1n], [1n, 0n])), '1001');
  assert.deepEqual([A.index(Aw).rank(1n, 3), A.index(Aw).select(1n, 0)], [1, 2]);
  assert.equal(A.trie([[0n, 1n], [0n, 2n], [1n, 0n]])([0n]), 2);
  assert.equal(s(A.prefix([3n, 3n, 3n], [0n, 0n, 0n], 1n)), '1000'); assert.equal(s(A.prefix(Aw, Cw, 1n)), '1013');
}
const KIND = {
  実装: { fg: '#1f5f8b', bg: '#e3eef6', text: '公開されたコード' },
  報告: { fg: '#2f6b3f', bg: '#e4f0e7', text: '著者による実験' },
  案: { fg: '#8a5a12', bg: '#f6ecd9', text: '設計・シミュレーション' },
  式: { fg: '#555c63', bg: '#eceef0', text: '一般の定義を当てはめた' },
};
const tag = k => `<span style="flex: none; white-space: nowrap; display: inline-block; padding: 2px 8px; border-radius: 999px; background: ${KIND[k].bg}; color: ${KIND[k].fg}; font-size: 16px; font-weight: 700; line-height: 22px">${k}</span>`;
const eq = (...xs) => `<div style="font-family: ${MONO}; font-size: 16px; line-height: 26px; display: flex; align-items: center; gap: 6px; flex-wrap: wrap">${xs.join('')}</div>`;
const t = s => `<span style="font-family: ${SANS}; font-size: 16px; color: ${SUB}">${s}</span>`;
function system(no, title, what, ex, checked, kind, src) {
  return card(col(10,
    `<div style="display: flex; align-items: baseline; gap: 10px"><span style="font-family: ${MONO}; font-size: 16px; color: ${SUB}">${no}</span>${serifH(title, 17)}</div>`,
    small(what), ex,
    `<div style="margin-top: 2px; padding-top: 10px; border-top: 1px solid ${RULE}; display: flex; flex-direction: column; gap: 6px">${note(`<b>照合</b>　${checked}`)}<div style="display: flex; gap: 8px; align-items: baseline">${tag(kind)}${note(src)}</div></div>`), 320);
}
const applications = page({
  title: '同じ 0〜3 の桁を、6 通りに使う',
  sub: '桁を数・個数・ビット欄・座標・記号・加算の桁として読む。計算例は 3 桁の語 301 から（桁の色は本体の W〜Z と同じ）',
  body: rowS(20,
      system('1', '整数の乗除算', '定数を掛けて、上位の桁を読む', eq(dg('33'), '×', dg('31'), '=', dg('3'), bar, dg('003'), t('15 ÷ 5 = 3')), '16 入力の商と余り', '案', 'Etiemble §III-A（四値 CNTFET 乗算器。表 II に積と合わない行）'),
      system('2', '多重集合', '桁を「上限 3 の個数」として読む', eq(t('個数'), dg('3'), t('と'), dg('1'), t('→ 共通 1・差 2・補 0')) + eq(t('計数列'), dg('301'), t('の総数 4')), '16 対（コピーを並べて数えた結果と）', '式', 'Girish・John §2（上限付き多重集合）'),
      system('3', 'ワード内並列', '1 桁＝2 ビット＋借り止め 1 ビット', eq(dg('301'), '≥', dg('111'), t('→ 真・偽・真')), '3 レーンの 4096 対', '実装', `BWA v0.7.17 の ${code('__occ_aux', 16)}（2 ビット記号の数え上げ）`))
    + rowS(20,
      system('4', 'Gray 符号・Morton 順', '1 つずつ ±1 で巡る並べ方と、2 軸の桁の交互配置', eq(dg('301'), '→', dg('331'), t('Gray')) + eq(t('(x, y) = ('), dg('01'), t(','), dg('10'), t(') →'), dg('1001')) + eq(t(`範囲 x・y = 3〜4 の 4 点 → 番号 ${MR[0][0]}〜${MR.at(-1)[1]} の ${MR_ALL} 個中 ${MR_OUT} 個は範囲外`)), '3 桁 64 語、2 桁座標 256 点。範囲検索は 100 長方形と 2×2 の全位置', '式', 'Bouyuklieva ほか 表 2、Dick §2.3'),
      system('5', '記号列とトライ', '4 種の記号の出現位置と、4 分岐の木', eq(dg('301'), t('rank(1, 3) = 1・select(1, 0) = 2')) + eq(dg('01'), t('・'), dg('02'), t('・'), dg('10'), t('のうち先頭が 0 は 2 語')), '65 列（空を含む）と全接頭辞', '報告', 'Gottlieb・Reinert 表 2（4 記号の rank の実測）'),
      system('6', '先読み加算', '桁の和 4 以上で生成 G、3 で伝播 P', eq(dg('333'), '+', dg('000'), '+ 1 =', dg('1000')), '3 桁 × 桁上げ 2 通りの 8192 件', '案', 'Borgström ほか §4.1（Kogge–Stone 型の機能モデル）'))
    + `<div style="display: flex; gap: 18px; flex-wrap: wrap; align-items: center">${Object.entries(KIND).map(([k, v]) => `<span style="display: inline-flex; gap: 8px; align-items: center">${tag(k)}<span style="font-size: 16px; color: ${SUB}">${v.text}</span></span>`).join('')}</div>`,
  foot: `区分は、関連する先行例がどこまで進んでいるか（bit-logic-cheatsheet の docs/radix.md、2026-12-14 確認）。このデモがそのまま製品に使われているという意味ではない。<br>デモはすべて二値 CPU 上の JavaScript。4 値の物理信号で動く回路と、処理速度は確かめていない。`,
});

// ---- 図13・14 応用例（cheatsheat/）の続き ----
// 図13: Gray 符号と Morton 順。並べ方は A.gray・A.morton を実行して作る
const ACC = '#c2410c'; // 例と飛び越しの強調
const sq = (x, y, s, fill, extra = '') => `<rect x="${f1(x)}" y="${f1(y)}" width="${s}" height="${s}" rx="6" fill="${fill}"${extra}></rect>`;
// SVG の中の 4 進の桁（色は本体の W〜Z と同じ）
const sdg = (s, cx, cy, fs = 16) => {
  const w = fs - 1, gap = 2, x0 = cx - (s.length * (w + gap) - gap) / 2;
  return [...s].map((d, i) => `<rect x="${f1(x0 + i * (w + gap))}" y="${f1(cy - fs * 0.72)}" width="${w}" height="${f1(fs * 1.44)}" rx="3" fill="${C[+d].bg}"></rect>`
    + label(d, x0 + i * (w + gap) + w / 2, cy + fs * 0.36, { fs, mono: true, weight: 700, color: C[+d].fg })).join('');
};
const two = n => [BigInt(n >> 2), BigInt(n & 3)];
const codes16 = Array.from({ length: 16 }, (_, k) => A.gray(two(k)).map(Number));
{
  // 隣り合う語は 1 桁だけ ±1。最後から最初へは 1 桁が 3 変わる（偶数基数の反射 Gray は閉路にならない）
  codes16.forEach((g, k) => { if (k) assert.equal(Math.abs(g[0] - codes16[k - 1][0]) + Math.abs(g[1] - codes16[k - 1][1]), 1); });
  assert.deepEqual(codes16[15], [3, 0]);
  assert.equal(A.gray([3n, 0n, 1n]).join(''), '331');
  for (let k = 0; k < 16; k++) assert.deepEqual(A.gray(A.gray(two(k)), true), two(k));
}
function graySvg() {
  const s = 80, g = 10, ox = 36, oy = 30, at = (r, c) => [ox + c * (s + g) + s / 2, oy + r * (s + g) + s / 2];
  let inner = '';
  for (let r = 0; r < 4; r++) inner += label(String(r), ox - 16, at(r, 0)[1] + 5, { fs: 16, mono: true }) + label(String(r), at(0, r)[0], oy - 12, { fs: 16, mono: true });
  const pos = codes16.map(([a, c]) => at(a, c));
  for (let k = 0; k < 16; k++) { const [a, c] = codes16[k]; inner += sq(pos[k][0] - s / 2, pos[k][1] - s / 2, s, k % 2 ? '#f7f8f9' : '#ffffff', ` stroke="${RULE}"`); }
  for (let k = 1; k < 16; k++) inner += link(pos[k - 1], pos[k], 15, { color: SUB, width: 1.5 });
  codes16.forEach(([a, c], k) => {
    inner += sdg(`${a}${c}`, pos[k][0], pos[k][1] + 10, 16);
    inner += label(`#${k}`, pos[k][0] - s / 2 + 5, pos[k][1] - s / 2 + 18, { fs: 16, color: SUB, mono: true, anchor: 'start' });
  });
  return svg(ox + 4 * (s + g), oy + 4 * (s + g), '2 桁の Gray 符号 16 語を、上の桁を行、下の桁を列にして置いたマス目。0 番から 15 番まで、隣のマスへ 1 つずつ進む蛇行の道になる', inner);
}
// Morton: 座標 (x, y) は 4 進 2 桁ずつ。番号は上位から y₁ x₁ y₀ x₀ の 4 桁（添字 1 が上の桁）
const mval = (x, y) => Number(A.morton(two(x), two(y)).reduce((n, a) => n * 4n + a, 0n));
const morder = [];
const MORTON_KEY = 'y₁ x₁ y₀ x₀';
for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) morder[mval(x, y)] = [x, y];
{
  assert.equal(morder.filter(Boolean).length, 256);
  assert.equal(A.morton([0n, 1n], [2n, 3n]).map(k => ['x₁', 'x₀', 'y₁', 'y₀'][k]).join(' '), MORTON_KEY);
  assert.equal(A.morton([0n, 1n], [1n, 0n]).join(''), '1001'); assert.equal(mval(1, 4), 65);
  assert.deepEqual([morder[3], morder[4], morder[15], morder[16]], [[3, 0], [0, 1], [3, 3], [4, 0]]);
  for (let x = 0; x < 16; x++) for (let y = 0; y < 16; y++) assert.deepEqual(A.split(A.morton(two(x), two(y))).map(w => Number(w[0] * 4n + w[1])), [x, y]);
}
// 範囲検索: x・y が 3〜4 の 4 点（区画の角をまたぐ）。mortonRanges の結果を全点の選択と照合する
{
  const want = morder.map(([x, y], k) => x >= 3 && x <= 4 && y >= 3 && y <= 4 ? k : -1).filter(k => k >= 0);
  assert.deepEqual(MR, want.map(k => [k, k]));
  assert.deepEqual(want, [15, 28, 67, 80]);
}
function mortonSvg() {
  const s = 22, ox = 44, oy = 30, at = ([x, y]) => [ox + x * s + s / 2, oy + y * s + s / 2];
  let inner = '';
  for (let Y = 0; Y < 4; Y++) for (let X = 0; X < 4; X++) inner += `<rect x="${ox + X * 4 * s}" y="${oy + Y * 4 * s}" width="${4 * s}" height="${4 * s}" fill="${(X + Y) % 2 ? '#f3f4f6' : '#ffffff'}" stroke="${RULE}"></rect>`;
  for (let v = 0; v < 4; v++) {
    inner += label(`${v}0`, ox + v * 4 * s + 2 * s, oy - 12, { fs: 16, mono: true }) + label(`${v}0`, ox - 22, oy + v * 4 * s + 2 * s + 4, { fs: 16, mono: true });
  }
  inner += label('x →', ox + 16 * s + 6, oy - 12, { fs: 16, anchor: 'start' }) + label('y ↓', ox - 22, oy + 16 * s + 20, { fs: 16 });
  inner += `<path d="${morder.map((p, i) => `${i ? 'L' : 'M'} ${at(p).map(f1).join(' ')}`).join(' ')}" fill="none" stroke="${SUB}" stroke-width="1.2" stroke-linejoin="round"></path>`;
  inner += morder.map(p => `<circle cx="${f1(at(p)[0])}" cy="${f1(at(p)[1])}" r="2.2" fill="${INK}"></circle>`).join('');
  inner += line(at(morder[3]), at(morder[4]), 0, ACC).replace('stroke-width="2"', 'stroke-width="3"');
  inner += arrow(...at(morder[15]), ...at(morder[16]), { color: ACC, width: 2.5, dash: true });
  inner += `<rect x="${ox + 3 * s - 2}" y="${oy + 3 * s - 2}" width="${2 * s + 4}" height="${2 * s + 4}" rx="4" fill="none" stroke="${INK}" stroke-width="2.5"></rect>`;
  const e = at([1, 4]);
  inner += `<circle cx="${f1(e[0])}" cy="${f1(e[1])}" r="7" fill="none" stroke="${ACC}" stroke-width="2.5"></circle>`;
  return svg(ox + 16 * s + 34, oy + 16 * s + 30, '座標 0〜15 の 16 × 16 の点を Morton 順に結んだ折れ線。4 × 4 の区画を 1 つ回り切ってから次の区画へ進み、区画の中も同じ形で回る', inner);
}
const grayMorton = page({
  title: '1 歩ずつ巡る順と、区画ごとに巡る順',
  sub: '反射 Gray 符号は 1 桁だけを ±1 して全語を巡る。Morton 順は 2 軸の桁を交互に並べ、4 × 4 の区画を入れ子に巡る',
  body: row(40,
    col(12, h2('Gray 符号', '2 桁 16 語'), graySvg(), note(`上の桁を行、下の桁を列に置くと、通り道は隣のマスにしか進まない。<br>#k は元の番号 k。#4 は ${code('10', 16)} → ${code('13', 16)}（上の桁が奇数なので下の桁を逆に読む）。`, 420),
      small(`3 桁の例: ${code('301', 16)} → ${code('331', 16)}。最後の #15 ${code('30', 16)} から #0 へは 1 桁が 3 変わるので、閉じた輪にはならない`)),
    col(12, h2('Morton 順', '座標 (x, y) は 4 進 2 桁ずつ'), mortonSvg(),
      note(`番号は上位から ${code(MORTON_KEY, 20)}。上の 2 桁で区画を、下の 2 桁で区画の中の点を選ぶ。`, 440),
      small(`太線: 区画の中の (3, 0) → (0, 1)。破線: 区画の境目 (3, 3) → (4, 0)。<br>丸: (x, y) = (${code('01', 16)}, ${code('10', 16)}) の番号は ${code('1001', 16)}（十進 65）<br>四角の枠: x・y が 3〜4 の 4 点。番号は ${MR.map(r => r[0]).join('・')} で、${MR[0][0]}〜${MR.at(-1)[1]} の ${MR_ALL} 個のうち ${MR_OUT} 個は範囲外（${code('mortonRanges', 16)} は 4 区間を返す）`)),
  ),
  foot: `並べ方は ${code('cheatsheat/examples/radix.mjs')} の ${code('gray')}・${code('morton')} を実行して作り、隣接と往復をこの図を作るときに確かめている。全数の照合は ${code('cheatsheat/tests/radix.test.mjs')}。二値 CPU 上の計算例で、4 値の物理信号では確かめていない。`,
});

// 図14: 先読み加算（Kogge–Stone）。例は 123 + 213 + 0 = 1002（十進 27 + 39 = 66）
const Pa = [1n, 2n, 3n], Pc = [2n, 1n, 3n];
const ks = (() => {
  const sums = Pa.map((a, i) => Number(a + Pc[i])).reverse(); // 下位から
  const stages = [sums.map(s => ({ g: s >= 4, p: s === 3 }))];
  for (let step = 1; step < sums.length; step *= 2) {
    const prev = stages.at(-1);
    stages.push(prev.map((hi, i) => i < step ? hi : { g: hi.g || (hi.p && prev[i - step].g), p: hi.p && prev[i - step].p }));
  }
  return { sums, stages };
})();
{
  assert.equal(A.prefix(Pa, Pc, 0n).join(''), '1002');
  assert.deepEqual(ks.sums, [6, 3, 3]);
  const gp = st => st.map(({ g, p }) => g ? 'G' : p ? 'P' : '-').join('');
  assert.deepEqual(ks.stages.map(gp), ['GPP', 'GGP', 'GGG']);
  assert.equal(27 + 39, 66); assert.equal(parseInt('1002', 4), 66);
}
function prefixSvg() {
  const n = 3, cw = 96, ox = 190, colX = i => ox + (n - 1 - i) * cw + cw / 2; // i は下位からの桁番号。左が上位
  const rows = { a: 30, c: 70, s: 122, st0: 176, st1: 246, st2: 316, carry: 386, out: 440 };
  const W2 = ox + n * cw + 20;
  let inner = '';
  const rowLabel = (t, y, sub = '') => label(t, 8, y + 5, { anchor: 'start', fs: 16, color: INK }) + (sub ? label(sub, 8, y + 22, { anchor: 'start', fs: 16 }) : '');
  inner += rowLabel('a', rows.a) + rowLabel('b', rows.c) + rowLabel('桁ごとの和', rows.s) + rowLabel('G・P', rows.st0, '1 桁ずつ') + rowLabel('段 1', rows.st1, '2 桁ぶん') + rowLabel('段 2', rows.st2, '4 桁ぶん') + rowLabel('入る桁上げ', rows.carry) + rowLabel('答え', rows.out);
  for (let i = 0; i < n; i++) {
    const x = colX(i);
    inner += sdg(String(Pa[n - 1 - i]), x, rows.a, 16) + sdg(String(Pc[n - 1 - i]), x, rows.c, 16);
    inner += label(String(ks.sums[i]), x, rows.s + 6, { fs: 16, mono: true, weight: 700, color: INK });
  }
  inner += label('+', colX(n - 1) - cw / 2 - 6, rows.c + 6, { fs: 16, mono: true, color: SUB });
  inner += `<path d="M ${ox + 10} ${rows.c + 22} H ${ox + n * cw - 10}" stroke="${RULE}" stroke-width="1.5"></path>`;
  const badge = ({ g, p }, x, y) => {
    const t = g ? 'G' : p ? 'P' : '–', fill = g ? GREEN : p ? PURPLE : '#e6e8eb', fg = g || p ? '#ffffff' : SUB;
    return `<circle cx="${x}" cy="${y}" r="17" fill="${fill}"></circle>` + label(t, x, y + 6, { fs: 16, mono: true, weight: 700, color: fg });
  };
  [rows.st0, rows.st1, rows.st2].forEach((y, s) => {
    const st = ks.stages[s], step = s ? 2 ** (s - 1) : 0;
    for (let i = 0; i < n; i++) {
      if (s) {
        const yy = [rows.st0, rows.st1, rows.st2][s - 1];
        inner += line([colX(i), yy + 18], [colX(i), y - 18], 0, RULE);
        if (i >= step) inner += arrow(colX(i - step) - 12, yy + 14, colX(i) + 12, y - 14, { color: ACC, width: 2 });
      }
      inner += badge(st[i], colX(i), y);
    }
  });
  // 入る桁上げ: 下位から cin=0、各桁の G（最後の段）
  const carries = [0, ...ks.stages.at(-1).map(({ g }) => +g)];
  for (let i = 0; i <= n; i++) inner += label(String(carries[i]), i < n ? colX(i) : colX(n - 1) - cw, rows.carry + 6, { fs: 16, mono: true, weight: 700, color: i ? GREEN : SUB });
  inner += sdg('1', colX(n - 1) - cw, rows.out, 16) + sdg('0', colX(2), rows.out, 16) + sdg('0', colX(1), rows.out, 16) + sdg('2', colX(0), rows.out, 16);
  inner += label('上位 ←', ox + 4, rows.a - 18, { anchor: 'start', fs: 16 }) + label('→ 下位', ox + n * cw - 4, rows.a - 18, { anchor: 'end', fs: 16 });
  return svg(W2, rows.out + 24, '123 + 213 を先読み加算で求める図。桁ごとの和 3・3・6 から P・P・G を作り、1 桁先、2 桁先と合成すると 2 段で全桁の桁上げが決まり、答えは 1002', inner);
}
const prefixAdd = page({
  title: '桁上げを 2 段で決める先読み加算',
  sub: '桁ごとの和が 4 以上なら生成 G、ちょうど 3 なら伝播 P。下位の (G, P) を倍々の距離から合成して、全桁の桁上げを同時に出す',
  body: row(36,
    col(12, h2('123 + 213 + 0', '4 進 3 桁（十進 27 + 39 = 66）'), prefixSvg(), small('橙の矢印は、その段で読む下位の値（段 1 は 1 桁先、段 2 は 2 桁先）。灰の線は、上の段の値をそのまま受け継ぐ')),
    col(20,
      card(col(8, serifH('(G, P) の合成', 16), note(`上位 (G₁, P₁) と下位 (G₀, P₀) を合わせると<br>${code('G = G₁ ∨ (P₁ ∧ G₀)', 16)}、${code('P = P₁ ∧ P₀', 16)}。<br>この合成は結合的なので、区間を倍々に伸ばせる。`)), 440),
      card(col(8, serifH('段数は桁数の対数', 16), note(`n 桁なら ${code('⌈log₂ n⌉', 16)} 段。3 桁は 2 段、16 桁でも 4 段。<br>リップル加算は、桁上げが下位から 1 桁ずつ順に伝わる。`)), 440),
      card(col(8, serifH('桁上げから答えへ', 16), note(`入る桁上げは、下位から 0・1・1。最上位から出る 1 が答えの先頭。<br>各桁は ${code('(和 + 入る桁上げ) mod 4', 16)} で ${dg('1002')}。`), small('入る桁上げが 1 のときは、P の区間も桁上げを通す')), 440),
    )),
  foot: `計算は ${code('cheatsheat/examples/radix.mjs')} の ${code('prefix')} と同じ手順で、3 桁 × 入る桁上げ 2 通りの 8192 件をリップル加算と整数の和に照合している（${code('cheatsheat/tests/radix.test.mjs')}）。二値 CPU 上の機能モデルで、4 値回路の遅延や速度は確かめていない。`,
});

// ---- 図15 式評価で式を読む ----
// 結び付きの強さと例の木は、skills/quadit-logic/scripts/quadit-eval.mjs の parse・evaluate を実行して作る
const LADDER = [['~a', 'not', '否定'], ['a * b', 'multiply', '積'], ['a + b　a - b', 'add・subtract', '和・差'], ['a & b', 'and', '論理積'], ['a ^ b', 'xor', '排他的論理和'], ['a | b', 'or', '論理和']];
const SYM = ['*', '+', '&', '^', '|'];
{ const same = (p, q) => assert.deepEqual(results(p), results(q), `${p} = ${q}`);
  // 強い記号ほど先に結び付き、括弧の位置で結果が変わる組がある
  for (let i = 0; i < SYM.length; i++) for (let j = i + 1; j < SYM.length; j++) {
    const [s, t] = [SYM[i], SYM[j]];
    same(`a ${t} b ${s} c`, `a ${t} (b ${s} c)`); same(`a ${s} b ${t} c`, `(a ${s} b) ${t} c`);
    assert.notDeepEqual(results(`a ${t} b ${s} c`), results(`(a ${t} b) ${s} c`), `${s} ${t}`);
  }
  for (const s of SYM) same(`~a ${s} b`, `(~a) ${s} b`);
  same('a - b + c', '(a - b) + c'); same('a - b - c', '(a - b) - c'); // 同じ強さは左から
  for (const [a, fn] of [['~a', 'not'], ['a * b', 'multiply'], ['a & b', 'and'], ['a ^ b', 'xor'], ['a | b', 'or']]) same(a, `${fn}(${a.includes('b') ? 'a, b' : 'a'})`);
}
const EXPR = 'y ^ x & z + x', LEFT = '((y ^ x) & z) + x';
const exprTree = parse(EXPR);
const SIGN = { xor: '^', and: '&', or: '|', add: '+', subtract: '-', multiply: '*', not: '~' };
assert.equal(evaluate(exprTree), Q.xor(Y, Q.and(X, Q.add(Z, X))));
assert.notEqual(evaluate(exprTree), results(LEFT)[0]);
function treeSvg(tree) {
  const nodes = []; let leaf = 0;
  const walk = (t, d) => {
    const k = { t, d, v: evaluate(t) };
    if (t.args) { k.kids = t.args.map(a => walk(a, d + 1)); k.x = k.kids.reduce((s, c) => s + c.x, 0) / k.kids.length; } else k.x = leaf++;
    nodes.push(k); return k;
  };
  walk(tree, 0);
  const X0 = 52, DX = 112, Y0 = 34, DY = 84, at = n => [X0 + n.x * DX, Y0 + n.d * DY];
  let s = '';
  for (const n of nodes) if (n.kids) for (const c of n.kids) { const [x1, y1] = at(n), [x2, y2] = at(c); s += `<path d="M ${f1(x1)} ${f1(y1 + 17)} L ${f1(x2)} ${f1(y2 - (c.kids ? 17 : 19))}" stroke="${RULE}" stroke-width="2" fill="none"></path>`; }
  for (const n of nodes) {
    const [x, y] = at(n);
    if (!n.kids) { s += node(n.v, x, y, 19); continue; }
    s += `<rect x="${f1(x - 40)}" y="${f1(y - 17)}" width="80" height="34" rx="17" fill="#ffffff" stroke="${INK}" stroke-width="1.5"></rect>`;
    s += label(SIGN[n.t.fn.name], x - 22, y + 6, { mono: true, fs: 17, color: INK, weight: 700 }) + label(n.t.fn.name, x + 8, y + 5, { mono: true, fs: 16 });
    s += label('=', x + 52, y + 5, { fs: 16 }) + node(n.v, x + 74, y, 14);
  }
  const w = X0 + Math.max(...nodes.map(n => n.x)) * DX + 60, h = Y0 + Math.max(...nodes.map(n => n.d)) * DY + 28;
  return svg(f1(w), h, `${EXPR} を読んだ木。z + x が W、x & W が W、y ^ W が Y で、答えは Y`, s);
}
function treeSteps(tree) {
  const steps = [];
  const walk = t => { if (!t.args) return evaluate(t); const vs = t.args.map(walk); const v = evaluate(t); steps.push(`${vs.length === 1 ? `${SIGN[t.fn.name]}${N[vs[0]]}` : `${N[vs[0]]} ${SIGN[t.fn.name]} ${N[vs[1]]}`} = ${N[v]}`); return v; };
  walk(tree);
  return `<div style="font-family: ${MONO}; font-size: 16px; line-height: 28px">${steps.map((t, i) => `<span style="color: ${SUB}">${i + 1}.</span> ${esc(t)}`).join('<br>')}</div>`;
}
function ladder() {
  const bar = i => `<div style="height: 10px; width: ${96 - i * 16}px; border-radius: 5px; background: ${i ? '#9aa1a8' : INK}"></div>`;
  return `<div style="display: grid; grid-template-columns: 96px 124px 136px 104px; gap: 10px 12px; align-items: center">${LADDER.map(([sym, fn, ja], i) => `${bar(i)}${mono(esc(sym), 16, INK, 700)}${mono(fn, 16, INK, 400)}<span style="font-size: 16px">${ja}</span>`).join('')}</div>`;
}
{ const cs = readFileSync(new URL('../../../unity/Runtime/QuaditLogic.cs', import.meta.url), 'utf8');
  assert.ok(cs.includes('ArgumentOutOfRangeException') && cs.includes('DivideByZeroException'));
  assert.throws(() => Q.and(X, 4), RangeError); assert.throws(() => Q.divideGalois(Y, W), RangeError);
  assert.throws(() => valueTable('and(x, 4)'), QuaditSyntaxError);
  assert.equal(valueTable('divideGalois(y, b)').rows[0].result, null);
}
function noValue() {
  const c = (s, bg = '#ffffff') => `<div style="min-height: 44px; display: flex; align-items: center; padding: 6px 12px; line-height: 24px; background: ${bg}">${s}</div>`;
  const head = s => c(headText(s), PANEL);
  return `<div style="display: grid; grid-template-columns: 200px 132px 296px 236px; gap: 2px; border-radius: 8px; overflow: hidden">`
    + head('場合') + head('JavaScript') + head('C#') + head('式評価')
    + c(`<span style="font-size: 16px">0〜3 以外の値<br>${code('and(X, 4)', 16)}</span>`, PANEL) + c(mono('RangeError')) + c(mono('ArgumentOutOfRangeException', 16)) + c('<span style="font-size: 16px">エラー（値ではない）</span>')
    + c(`<span style="font-size: 16px">W での割り算<br>${code('divideGalois(Y, W)', 16)}</span>`, PANEL) + c(mono('RangeError')) + c(mono('DivideByZeroException', 16)) + c(`<span style="font-size: 16px">表のマスが「—」</span>`)
    + '</div>';
}
const expression = page({
  title: '式評価で式を読む',
  sub: '記号は強いものから先に結び付き、同じ強さは左から読む。値の無い計算は、言語ごとに決まった形で知らせる',
  body: row(36,
      col(14, h2('記号の結び付き', '上ほど強い'), ladder(), note(`強い記号が先に計算される。迷ったら括弧を書く。関数の形（${code('and(a, b)', 16)} など）は、どこに書いても同じ意味になる。`, 488),
        `<div style="height: 8px"></div>`, h2('木を下から計算する', '右の木の順'), treeSteps(exprTree), small(`左から順に ${code(esc(LEFT), 16)} と読むと ${N[results(LEFT)[0]]}。読み方で答えが変わる`)),
      col(10, h2(esc(EXPR), `答えは ${N[evaluate(exprTree)]}`), treeSvg(exprTree)))
    + card(col(12, serifH('値が無いとき', 17), noValue(), row(20, strip([['divideGalois(Y, x)', x => Q.divideGalois(Y, x)]], { w: 48, lw: 170 }), note('W の逆数は無い。JavaScript と C# は例外を投げ、式評価はそのマスだけ「—」にして表の残りを出す。', 420))), 1000),
  foot: `記号と日本語名は式評価（${code('skills/quadit-logic/scripts/quadit-eval.mjs')}）だけのもので、JavaScript と C# では関数で書く。結び付きの強さは、作図時に 3 つの変数の 64 通りすべてで、括弧を付けた式と照合している。`,
});

// ---- 図16 四句分別と DNA の塩基 ----
const BASE = ['A', 'C', 'G', 'T'], COMP = { A: 'T', T: 'A', C: 'G', G: 'C' };
const PURINE = ['A', 'G'], AMINO = ['A', 'C'], WEAK = ['A', 'T']; // WEAK: 水素結合 2 本（A・T）。C・G は 3 本
for (const v of V) {
  assert.equal(Q.partner(v), Q.xor(v, X)); assert.equal(Q.opposite(v), Q.xor(v, Y)); assert.equal(Q.not(v), Q.xor(v, Z));
  assert.equal(BASE[Q.not(v)], COMP[BASE[v]]);                                     // not は相補
  assert.equal(Q.low(v), +!PURINE.includes(BASE[v]));                               // 下の桁: プリン 0・ピリミジン 1
  assert.equal(Q.high(v), +!AMINO.includes(BASE[v]));                               // 上の桁: アミノ 0・ケト 1
  assert.equal(PURINE.includes(BASE[Q.opposite(v)]), PURINE.includes(BASE[v]));    // opposite はトランジション
  assert.notEqual(PURINE.includes(BASE[Q.partner(v)]), PURINE.includes(BASE[v]));  // partner はトランスバージョン
  assert.notEqual(BASE[Q.partner(v)], COMP[BASE[v]]);                                // そのうち相補でない方
  assert.equal(AMINO.includes(BASE[Q.partner(v)]), AMINO.includes(BASE[v]));        // partner はアミノ・ケトを保つ
  assert.equal(WEAK.includes(BASE[Q.not(v)]), WEAK.includes(BASE[v]));              // not は結合の本数を保つ
}
const CATU = ['無', '非有非無', '亦有亦無', '有'], FDE = ['f', 'n', 'b', 't'];
for (const v of V) {
  assert.equal(Q.high(v), +(v === Y || v === Z));   // 上の桁 1: 有を含む（亦有亦無・有）
  assert.equal(Q.low(v), +!(v === W || v === Y));   // 下の桁 0: 無を含む（無・亦有亦無）
  assert.equal(Q.notBelnap(v), [Z, X, Y, W][v]);    // 否定は有と無を入れ替え、亦有亦無と非有非無は動かさない
  assert.equal(Q[TRUTH[v]], v);
}
function readingSquare(names, sub, edges, aria) {
  const P = square(146, 60, 156, 150), r = 22;
  let s = [60, 210].map(y => `<rect x="104" y="${y - 38}" width="240" height="76" rx="38" fill="${PANEL}"></rect>`).join('') + edges(P, r);
  for (const v of V) {
    s += node(v, ...P[v], r);
    const [x, y] = P[v], right = v & 1, lx = x + (right ? 32 : -32), anchor = right ? 'start' : 'end';
    s += label(names[v], lx, y + 2, { anchor, fs: 19, color: C[v].fg, weight: 700 }) + label(sub[v], lx, y + 20, { anchor, fs: 16 });
  }
  return svg(450, 270, aria, s);
}
const tag2 = (t, x, y, w) => `<rect x="${x - w / 2}" y="${y - 16}" width="${w}" height="24" rx="6" fill="#ffffff"></rect>` + label(t, x, y + 1, { mono: true, fs: 16, color: INK, weight: 600 });
const catuSvg = readingSquare(CATU, TRUTH.map((t, v) => `${FDE[v]}　${t}`),
  (P, r) => swap(P[W], P[Z], r) + tag2('notBelnap', 224, 141, 92),
  '四句分別を 2 行 2 列に置いた図。左上 無、右上 非有非無、左下 亦有亦無、右下 有。斜めの矢印が否定 notBelnap で、無と有を入れ替える');
const dnaSvg = readingSquare(BASE, ['アデニン', 'シトシン', 'グアニン', 'チミン'],
  (P, r) => swap(P[W], P[X], r) + swap(P[Y], P[Z], r) + swap(P[W], P[Y], r) + swap(P[X], P[Z], r) + swap(P[W], P[Z], r, { dash: true, color: '#7d858d' }) + swap(P[X], P[Y], r, { dash: true, color: '#7d858d' })
    + label('partner', 224, 48, { mono: true, color: INK, weight: 600 }) + label('partner', 224, 198, { mono: true, color: INK, weight: 600 })
    + label('opposite', 136, 140, { anchor: 'end', mono: true, color: INK, weight: 600 }) + label('opposite', 312, 140, { anchor: 'start', mono: true, color: INK, weight: 600 })
    + tag2('not', 224, 141, 44),
  'DNA の塩基を 2 行 2 列に置いた図。左上 A、右上 C、左下 G、右下 T。横の矢印 partner が相補でないトランスバージョン、縦の矢印 opposite がトランジション、斜めの破線 not が相補');
const SUBST = ['そのまま', 'partner', 'opposite', 'not'];
const substHead = v => `<span style="display: inline-flex; flex-direction: column; align-items: center; gap: 2px">${chip(v, { fs: 16 })}<span style="font-family: ${MONO}; font-size: 16px; color: ${SUB}">${SUBST[v]}</span></span>`;
const readings = page({
  title: '論理の外の読み方（3）四句分別と DNA の塩基',
  sub: '解釈の一例。同じ 2 つの桁が、四句分別では「有を含むか・無を含むか」、塩基では「アミノかケトか・プリンかピリミジンか」になる',
  body: rowS(20,
      card(col(10, serifH('四句分別（有・無・亦有亦無・非有非無）', 17), catuSvg, small('上の桁: 1 なら「有」を含む（亦有亦無・有）<br>下の桁: 0 なら「無」を含む（無・亦有亦無）'), note(`Belnap の読み方と同じ割り当てで、G. Priest は FDE の t・f・b・n で扱う。否定 ${code('notBelnap')} は有と無を入れ替え、亦有亦無と非有非無は否定しても変わらない。`, 450)), 490),
      card(col(10, serifH('DNA の塩基（A・C・G・T）', 17), dnaSvg, small('上の桁: アミノ（A・C）が 0、ケト（G・T）が 1<br>下の桁: プリン（A・G）が 0、ピリミジン（C・T）が 1'), note(`${code('not')} は相補（A↔T、C↔G。水素結合の本数を保つ）、${code('opposite')} はトランジション（A↔G、C↔T）、${code('partner')} は相補でないトランスバージョン（A↔C、G↔T）。`, 450)), 490))
    + card(row(28, col(8, h2('置換を続けると xor', '行の置換のあとに列の置換'), table(Q.xor, { w: 86, h: 46, heads: substHead, show: r => ({ inner: substHead(r), bg: C[r].bg }) })),
        col(10, serifH('木村の 3 置換型モデル（K3ST）', 17), note(`塩基の置換を「そのまま・トランジション・2 種類のトランスバージョン」の 4 つに分けると、2 つを続けた結果は ${code('xor')} の表になる。K3ST はこの群（ℤ/2 × ℤ/2）を使う。`, 460), note(`${code('partner')}・${code('opposite')}・${code('not')} は X・Y・Z との ${code('xor')} なので、どの塩基から始めても同じ表になる。`, 460))), 1000),
  foot: '出典: G. Priest, "The Logic of the Catuskoti"（2010）、M. Casanellas・J. Fernández-Sánchez, "Geometry of the Kimura 3-parameter model"。アミノ（A・C）とケト（G・T）、プリン（A・G）とピリミジン（C・T）は塩基の化学的な分類。どれも読み方の一例で、論理の値と演算は変わらない。',
});

// ---- 図17 ファイルの地図 ----
// パッケージの置き場所と確かめ方。書いた関係は下の assert でリポジトリのファイルから確かめる
const repo = rel => new URL(`../../../${rel}`, import.meta.url);
const pkg = JSON.parse(readFileSync(repo('package.json'), 'utf8'));
const TESTS = ['tests/quadit.test.js', 'tests/quadit-eval.test.js', 'tests/readme.test.js', 'cheatsheat/tests/radix.test.mjs'];
{ for (const t of TESTS) assert.ok(pkg.scripts.test.includes(t), t);
  assert.equal(pkg.exports, './js/quadit.js');
  assert.ok(readFileSync(repo('skills/quadit-logic/scripts/quadit-eval.mjs'), 'utf8').includes("from '../../../js/quadit.js'"));
  assert.ok(readFileSync(repo('dotnet/RadianN.QuaditLogic.csproj'), 'utf8').includes('../unity/Runtime/QuaditLogic.cs'));
  assert.ok(readFileSync(repo('tests/Test-QuaditLogic.ps1'), 'utf8').includes('Test-QuaditRadix.ps1'));
  assert.ok(readFileSync(repo('docs/design/work/operations.mjs'), 'utf8').includes("'../../../js/quadit.js'"));
  const readme = readFileSync(repo('README.md'), 'utf8');
  for (const s of [`quadit-logic.git#v${pkg.version}`, `quadit-logic.git?path=/unity#v${pkg.version}`, '/plugin install quadit-logic@quadit-logic', 'python -m pip install .', 'import quadit_logic']) assert.ok(readme.includes(s), s);
  const py = readFileSync(repo('pyproject.toml'), 'utf8');
  assert.ok(py.includes(`version = "${pkg.version}"`) && py.includes('py-modules = ["quadit_logic"]') && py.includes('requires-python = ">=3.10"'));
}
// Python の実装を実際に呼んで、図に書く値（X・Y のビット積と一列の小）を JavaScript と突き合わせる
const PY_TESTS = ['tests/test_quadit.py', 'tests/test_radix.py'];
const pyOut = spawnSync('python', ['-c', 'import sys; sys.path.insert(0, "python"); import quadit_logic as L; print(L.and_(L.X, L.Y), L.min(L.X, L.Y))'], { cwd: fileURLToPath(repo('')), encoding: 'utf8' });
assert.equal(pyOut.status, 0, pyOut.stderr);
assert.deepEqual(pyOut.stdout.trim().split(' ').map(Number), [Q.and(Q.X, Q.Y), Q.min(Q.X, Q.Y)]);
for (const t of PY_TESTS) readFileSync(repo(t));
const BLUE = '#1e4f8f';
const nw = s => `<span style="white-space: nowrap; font-family: ${MONO}; font-size: 16px">${s}</span>`;
const fileBox = (path, what, accent = INK) => `<div style="padding: 10px 12px; border-radius: 8px; background: #ffffff; border-left: 3px solid ${accent}">${path.split('/').map((p, i, a) => `<span style="white-space: nowrap">${mono(p + (i < a.length - 1 ? '/' : ''), 16, INK, 700)}</span>`).join('<wbr>')}<div style="margin-top: 3px; font-size: 16px; line-height: 24px; color: ${SUB}">${what}</div></div>`;
const colBox = (title, w, ...xs) => `<div style="box-sizing: border-box; width: ${w}px; padding: 16px; border-radius: 12px; background: ${PANEL}; display: flex; flex-direction: column; gap: 10px">${serifH(title, 16)}${xs.join('')}</div>`;
const arrowCol = `<div style="align-self: center; font-size: 22px; color: ${SUB}">→</div>`;
const use = (where, how, call) => `<div style="padding: 10px 12px; border-radius: 8px; background: #ffffff"><div style="display: flex; justify-content: space-between; gap: 8px"><b style="font-size: 16px">${where}</b>${mono(esc(call), 16, C[Q.and(X, Y)].fg, 700)}</div><div style="margin-top: 4px; font-size: 16px; line-height: 24px; color: ${SUB}">${how}</div></div>`;
const map = page({
  title: '3 つの実装を 5 つの場所で使い、表で確かめる',
  sub: `JavaScript・Python・C# の実装は 1 本ずつ。どこで使っても同じ表になり、それをテストと作図の assert が確かめる（v${pkg.version}）`,
  body: `<div style="display: flex; gap: 10px; align-items: stretch">`
    + colBox('実装と正本', 280,
      fileBox('js/quadit.js', 'JavaScript の実装。依存なし', GREEN),
      fileBox('python/quadit_logic.py', 'Python の実装。標準ライブラリのみ', BLUE),
      fileBox('unity/Runtime/QuaditLogic.cs', 'C# の実装。Unity と .NET で同じファイルをビルドする', PURPLE),
      fileBox('docs/OPERATIONS.md', '演算表の正本。operations.mjs が js/quadit.js の実行結果から組み立てる'))
    + arrowCol
    + colBox('使う場所', 330,
      use('JavaScript', `npm の git URL（${nw('#v' + pkg.version)}）で入れる`, 'and(X, Y) → 0'),
      use('Python', `リポジトリ直下で ${nw('pip install .')}（Python 3.10 以上）`, `and_(X, Y) → ${Q.and(Q.X, Q.Y)}`),
      use('Unity', `Package Manager の git URL（${nw('?path=/unity')}）`, 'Quadit.X.And(Quadit.Y)'),
      use('.NET', `${nw('dotnet/')}<wbr>${nw('RadianN.QuaditLogic.csproj')}<br>.NET Standard 2.0。.cs は Unity と共通`, 'Quadit.X.And(Quadit.Y)'),
      use('Claude Code', `プラグインのスキル。式評価 ${code('quadit-eval.mjs', 16)} が js/quadit.js を読む`, 'x & y → 0 W'))
    + arrowCol
    + colBox('確かめ', 300,
      fileBox('npm test', `${TESTS.map(t => t.split('/').pop()).join('・')}。定義から作った表との照合、式評価、README の例とリンク、応用例`),
      fileBox('python -m unittest', `${PY_TESTS.map(t => t.split('/').pop()).join('・')}。Node.js があれば JavaScript の全公開関数と値の全組み合わせで照合`),
      fileBox('tests/Test-QuaditLogic.ps1', `Windows。C# の実装を表と照合し、続けて応用例の C# 版（${nw('Test-QuaditRadix.ps1')}）`),
      fileBox('docs/design/work/', '図は quadit.mjs の assert を通ったものだけ書き出す。pdf.mjs で Markdown を PDF に'))
    + '</div>',
  foot: `矢印は「この実装を、ここで使う」。Unity と .NET は同じ ${code('QuaditLogic.cs')} をビルドするので API は同じ。C# のメソッド名は JavaScript の関数名の先頭を大文字に、Python は snake_case にしたもの（予約語は and_・or_・not_）。図の中の関係（テストの一覧、読み込むファイル、README の入れ方）は作図時にリポジトリのファイルから確かめている。`,
});

export const figures = {
  ...fixedSumFigures,
  QuaditPairs: { title: 'QuaditPairs', png: 'two_bits.png', html: pairs },
  QuaditViews: { title: 'QuaditViews', png: 'six_views.png', html: views() },
  QuaditBoolean: { title: 'QuaditBoolean', png: 'and_or.png', html: boolean },
  QuaditBelnap: { title: 'QuaditBelnap', png: 'belnap.png', html: belnap },
  QuaditArithmetic: { title: 'QuaditArithmetic', png: 'arithmetic.png', html: arithmetic },
  QuaditOnlyFour: { title: 'QuaditOnlyFour', png: 'only_four.png', html: onlyFour },
  QuaditQuaternion: { title: 'QuaditQuaternion', png: 'quaternion.png', html: quaternion },
  QuaditElements: { title: 'QuaditElements', png: 'elements.png', html: elements },
  QuaditNames: { title: 'QuaditNames', png: 'names.png', html: namesFig },
  QuaditPrior: { title: 'QuaditPrior', png: 'prior.png', html: prior },
  QuaditDivision: { title: 'QuaditDivision', png: 'cheatsheet_division.png', html: division },
  QuaditApplications: { title: 'QuaditApplications', png: 'cheatsheet_applications.png', html: applications },
  QuaditGrayMorton: { title: 'QuaditGrayMorton', png: 'cheatsheet_gray_morton.png', html: grayMorton },
  QuaditPrefixAdd: { title: 'QuaditPrefixAdd', png: 'cheatsheet_prefix_add.png', html: prefixAdd },
  QuaditExpression: { title: 'QuaditExpression', png: 'expression.png', html: expression },
  QuaditReadings: { title: 'QuaditReadings', png: 'catuskoti_dna.png', html: readings },
  QuaditMap: { title: 'QuaditMap', png: 'file_map.png', html: map },
};
