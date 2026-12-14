// 図の共通部品。マスの値は呼び出し側が実装を実行して渡す。
export const SANS = "'BIZ UDPGothic', 'Noto Sans JP', 'Yu Gothic', 'Hiragino Sans', sans-serif";
export const SERIF = "'Noto Serif JP', 'BIZ UDPMincho', 'Yu Mincho', 'Hiragino Mincho ProN', serif";
export const MONO = "'Cascadia Mono', Consolas, 'BIZ UDGothic', monospace";
export const INK = '#222222', SUB = '#5c6166', PANEL = '#f3f4f6', RULE = '#d5d8dc';

export const code = (s, fs = 16) => `<span style="font-family: ${MONO}; font-size: ${fs}px">${s}</span>`;
export const h2 = (s, sub = '') => `<div style="white-space: nowrap; line-height: 24px"><b style="font-family: ${MONO}; font-size: 16px">${s}</b>${sub ? `<span style="margin-left: 12px; font-size: 16px; color: ${SUB}">${sub}</span>` : ''}</div>`;
export const serifH = (s, fs = 18) => `<div style="font-family: ${SERIF}; font-size: ${fs}px; line-height: ${fs + 10}px; font-weight: 600">${s}</div>`;
export const note = (s, w = '') => `<div style="${w ? `width: ${w}px; ` : ''}font-size: 16px; line-height: 25px; color: ${INK}">${s}</div>`;
export const small = s => `<div style="font-size: 16px; line-height: 24px; color: ${SUB}">${s}</div>`;
export const col = (gap, ...xs) => `<div style="display: flex; flex-direction: column; gap: ${gap}px">${xs.join('')}</div>`;
export const row = (gap, ...xs) => `<div style="display: flex; gap: ${gap}px; align-items: flex-start">${xs.join('')}</div>`;
export const panel = (inner, w, extra = '') => `<div style="box-sizing: border-box; ${w ? `width: ${w}px; ` : ''}padding: 24px; border-radius: 16px; background: ${PANEL}; ${extra}">${inner}</div>`;
export const card = (inner, w) => `<div style="box-sizing: border-box; ${w ? `width: ${w}px; ` : ''}padding: 18px 20px; border-radius: 12px; border: 1px solid ${RULE}; background: #ffffff">${inner}</div>`;

export function page({ title, sub, body, foot }) {
  return `<div style="position: relative; width: 1128px; height: {{H}}; box-sizing: border-box; padding: 52px 64px 56px; background: #ffffff; color: ${INK}; font-family: ${SANS}">
<h1 style="margin: 0; white-space: nowrap; font-family: ${SERIF}; font-size: 26px; line-height: 36px; font-weight: 600">${title}</h1>
<p style="margin: 4px 0 0; white-space: nowrap; font-size: 16px; line-height: 24px; color: ${SUB}">${sub}</p>
<div style="margin-top: 36px; display: flex; flex-direction: column; gap: 36px">
${body}
</div>${foot ? `
<div style="margin-top: 36px; padding-top: 22px; border-top: 1px solid ${RULE}; font-size: 16px; line-height: 25px; color: ${SUB}">${foot}</div>` : ''}
</div>`;
}

// ---- 三値 ----
export const TV = [true, null, false];
const TC = new Map([
  [true, { fg: '#1e4f8f', bd: '2px solid #1e4f8f', fill: '#1e4f8f', bg: '#e1e9f4' }],
  [null, { fg: '#5c6166', bd: '2px dotted #7d858d', fill: '#ffffff', bg: '#eceef0' }],
  [false, { fg: '#a52f25', bd: '2px solid #c43a2f', fill: '#ffffff', bg: '#f8e4e1' }],
]);
export function tchip(v, fs = 16) {
  const c = TC.get(v);
  return `<span style="display: inline-flex; align-items: center; vertical-align: -2px; gap: 6px; font-family: ${MONO}; font-size: ${fs}px; font-weight: 600; color: ${c.fg}"><span aria-hidden="true" style="display: inline-block; flex: none; width: 12px; height: 12px; box-sizing: border-box; border-radius: 50%; border: ${c.bd}; background: ${c.fill}"></span>${String(v)}</span>`;
}
const cell = (inner, bg, h, ring) => `<div style="height: ${h}px; display: flex; align-items: center; justify-content: center; background: ${bg}${ring ? `; box-shadow: inset 0 0 0 2px ${INK}` : ''}">${inner}</div>`;
const headText = s => `<span style="font-size: 16px; color: ${SUB}">${s}</span>`;
// fn(a, b) の 3×3 の表。ring は [a, b] の組の配列（輪郭で示すマス）
export function ttable(fn, { w = 76, ring = [] } = {}) {
  const marked = (a, b) => ring.some(([x, y]) => x === a && y === b);
  let s = `<div style="display: grid; grid-template-columns: repeat(4, ${w}px); gap: 2px; border-radius: 8px; overflow: hidden">`;
  s += cell(headText('a ＼ b'), PANEL, 40) + TV.map(b => cell(tchip(b, 16), PANEL, 40)).join('');
  for (const a of TV) s += cell(tchip(a, 16), PANEL, 48) + TV.map(b => { const r = fn(a, b); return cell(tchip(r, 16), TC.get(r).bg, 48, marked(a, b)); }).join('');
  return s + '</div>';
}
// 1 入力の関数を横に並べた表
export function tunary(fns, w = 108) {
  let s = `<div style="display: grid; grid-template-columns: 84px repeat(${fns.length}, ${w}px); gap: 2px; border-radius: 8px; overflow: hidden">`;
  s += cell(headText('a'), PANEL, 40) + fns.map(([name]) => cell(`<span style="font-family: ${MONO}; font-size: 16px; font-weight: 600; color: ${INK}">${name}</span>`, PANEL, 40)).join('');
  for (const a of TV) s += cell(tchip(a, 16), PANEL, 48) + fns.map(([, f]) => { const r = f(a); return cell(tchip(r, 16), TC.get(r).bg, 48); }).join('');
  return s + '</div>';
}

// ---- 五値 ----
export const QN = ['木', '火', '土', '金', '水'];
export const QC = [
  { dot: '#2f7d5a', bg: '#e2efe8', fg: '#256a4b' },
  { dot: '#c43a2f', bg: '#f8e4e1', fg: '#a52f25' },
  { dot: '#b98a12', bg: '#f5ecd2', fg: '#7a5a08' },
  { dot: '#7d858d', bg: '#e4e7ea', fg: '#555c63' },
  { dot: '#1e4f8f', bg: '#e1e9f4', fg: '#1e4f8f' },
];
export const qdot = v => `<span aria-hidden="true" style="display: inline-block; flex: none; width: 12px; height: 12px; border-radius: 50%; background: ${QC[v].dot}"></span>`;
// 印と漢字（必要なら数字も）
export function qchip(v, { fs = 16, num = false } = {}) {
  return `<span style="display: inline-flex; align-items: center; gap: 5px; font-family: ${SERIF}; font-size: ${fs}px; font-weight: 600; color: ${INK}">${qdot(v)}${QN[v]}${num ? `<span style="font-family: ${MONO}; font-size: ${Math.max(16, fs - 2)}px; font-weight: 400; color: ${SUB}">${v}</span>` : ''}</span>`;
}
const qres = (v, num) => num
  ? `<span style="display: inline-flex; align-items: baseline; gap: 4px; color: ${QC[v].fg}"><span style="font-family: ${MONO}; font-size: 16px; font-weight: 600">${v}</span><span style="font-family: ${SERIF}; font-size: 16px; font-weight: 600">${QN[v]}</span></span>`
  : `<span style="font-family: ${SERIF}; font-size: 18px; font-weight: 600; color: ${QC[v].fg}">${QN[v]}</span>`;
// fn(a, b) の 5×5 の表。値が無いマス（例外）は「—」
export function qtable(fn, { w = 48, h = 40, ring = [], num = false } = {}) {
  const marked = (a, b) => ring.some(([x, y]) => x === a && y === b);
  const head = v => num ? `<span style="display: inline-flex; align-items: baseline; gap: 4px; color: ${INK}"><span style="font-family: ${MONO}; font-size: 16px; font-weight: 600">${v}</span><span style="font-family: ${SERIF}; font-size: 16px; font-weight: 600">${QN[v]}</span></span>` : qchip(v, { fs: 16 });
  let s = `<div style="display: grid; grid-template-columns: repeat(6, ${w}px); gap: 2px; border-radius: 8px; overflow: hidden">`;
  s += cell(headText('a＼b'), PANEL, h) + [0, 1, 2, 3, 4].map(b => cell(head(b), PANEL, h)).join('');
  for (let a = 0; a < 5; a++) {
    s += cell(head(a), PANEL, h);
    for (let b = 0; b < 5; b++) {
      let r; try { r = fn(a, b); } catch { r = null; }
      s += r === null ? cell(`<span style="font-size: 16px; color: ${SUB}">—</span>`, '#ffffff', h) : cell(qres(r, num), QC[r].bg, h, marked(a, b));
    }
  }
  return s + '</div>';
}
// 1 入力の表（横に x、下に結果）
export function qstrip(rows, { w = 48, h = 40, lw = 120 } = {}) {
  let s = `<div style="display: grid; grid-template-columns: ${lw}px repeat(5, ${w}px); gap: 2px; border-radius: 8px; overflow: hidden">`;
  s += cell(headText('x'), PANEL, h) + [0, 1, 2, 3, 4].map(v => cell(qchip(v, { fs: 16 }), PANEL, h)).join('');
  for (const [name, f] of rows) s += cell(`<span style="font-family: ${MONO}; font-size: 16px; font-weight: 600">${name}</span>`, PANEL, h) + [0, 1, 2, 3, 4].map(x => { let r; try { r = f(x); } catch { r = null; } return r === null ? cell(`<span style="font-size: 16px; color: ${SUB}">—</span>`, '#ffffff', h) : cell(qres(r), QC[r].bg, h); }).join('');
  return s + '</div>';
}

// ---- SVG ----
const f1 = n => Math.round(n * 10) / 10;
// 矢印（頭は三角形で描く。marker を使わないので id がぶつからない）
export function arrow(x1, y1, x2, y2, { dash = false, color = INK, head = true, width = 2 } = {}) {
  const L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L;
  const hx = head ? x2 - ux * 9 : x2, hy = head ? y2 - uy * 9 : y2;
  let s = `<path d="M ${f1(x1)} ${f1(y1)} L ${f1(hx)} ${f1(hy)}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"${dash ? ' stroke-dasharray="6 6"' : ''}></path>`;
  if (head) s += `<path d="M ${f1(x2)} ${f1(y2)} L ${f1(x2 - ux * 11 - uy * 5)} ${f1(y2 - uy * 11 + ux * 5)} L ${f1(x2 - ux * 11 + uy * 5)} ${f1(y2 - uy * 11 - ux * 5)} Z" fill="${color}" stroke="none"></path>`;
  return s;
}
// 2 点の間を、両端の円の半径ぶん縮めた矢印
export function link(p, q, r, opts) {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L;
  return arrow(p[0] + ux * r, p[1] + uy * r, q[0] - ux * r, q[1] - uy * r, opts);
}
export function qnode(v, x, y, r = 22) {
  return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${r}" fill="${QC[v].dot}"></circle><text x="${f1(x)}" y="${f1(y)}" dy="0.36em" text-anchor="middle" style="font-family: ${SERIF}; font-size: ${Math.max(16, Math.round(r * 0.95))}px; font-weight: 600; fill: #ffffff">${QN[v]}</text>`;
}
export const label = (s, x, y, { anchor = 'middle', fs = 16, color = SUB, mono = false, weight = 400 } = {}) => `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}" style="font-family: ${mono ? MONO : SANS}; font-size: ${fs}px; font-weight: ${weight}; fill: ${color}">${s}</text>`;
export const svg = (w, h, aria, inner) => `<svg role="img" aria-label="${aria}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="display: block; flex: none">${inner}</svg>`;
// 正 n 角形の頂点（0 番が真上、時計回り）
export const ngon = (n, cx, cy, R) => Array.from({ length: n }, (_, i) => { const t = -Math.PI / 2 + 2 * Math.PI * i / n; return [cx + R * Math.cos(t), cy + R * Math.sin(t)]; });
