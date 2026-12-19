// キャンバス「quadit-logic README 図解」の project/canvas.json に、図の枠を書き足す。
// 使い方: node canvas-index.mjs <読み出した canvas.json> <書き出し先の canvas.json>
// 図の高さは out/quadit/sizes.json（node build.mjs quadit が書く）から取る。索引にない枠には触れない。
// すでにある枠は頁と位置を保ち、高さと名前だけ更新する（キャンバス上で頁を分けたり動かしたりしたのを、元へ戻さないため）。
// 新しい枠だけを、pageOf の頁に 1 行 4 枚ずつ並べる。頁が索引になければ足す。すでにある頁の名前は書き換えない。
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [, , src, dst] = process.argv;
if (!src || !dst) throw new Error('usage: node canvas-index.mjs <in canvas.json> <out canvas.json>');
const here = dirname(fileURLToPath(import.meta.url));
const sizes = JSON.parse(readFileSync(join(here, 'out', 'quadit', 'sizes.json'), 'utf8'));
const index = JSON.parse(readFileSync(src, 'utf8'));

// 枠の名前（キャンバスの枠の上に出る）
const titles = {
  QuaditPairs: '4 つの値は、2 つの桁でできている',
  QuaditViews: '同じ 4 つの値の、5 つの見方と 1 つの読み方',
  QuaditBoolean: 'and・or は桁ごと、min・max は一列',
  QuaditBelnap: 'Belnap の四値論理: 2 つの順序',
  QuaditArithmetic: '足し算が 2 つ、掛け算が 2 つある',
  QuaditOnlyFour: '4 つの値だからこそ',
  QuaditQuaternion: '論理の外の読み方（1）四元数の基底',
  QuaditElements: '論理の外の読み方（2）四元素',
  QuaditNames: '値と名前の早見表',
  QuaditPrior: '先行する四値論理との対応',
  QuaditDivision: '応用例（1）積の上位 1 桁が、5 で割った商になる',
  QuaditApplications: '応用例（2）同じ 0〜3 の桁を、6 通りに使う',
  QuaditFixedSum: '桁和 3 を保つ順',
  QuaditGrayMorton: '応用例（3）1 歩ずつ巡る順と、区画ごとに巡る順',
  QuaditPrefixAdd: '応用例（4）桁上げを 2 段で決める先読み加算',
  QuaditExpression: '式評価で式を読む',
  QuaditReadings: '論理の外の読み方（3）四句分別と DNA の塩基',
  QuaditMap: '2 つの実装を 4 つの場所で使い、表で確かめる',
};
const names = Object.keys(titles);
for (const n of names) if (!sizes[n]) throw new Error(`sizes.json に ${n} が無い。先に node build.mjs quadit`);

// 新しい枠を置く頁。書いていない図は 'quadit'
const pages = { quadit: 'quadit-logic', 'quadit-readings': 'quadit-logic：論理の外の読み方', 'quadit-apps': 'quadit-logic：応用例', 'quadit-usage': 'quadit-logic：使い方と確かめ方' };
const pageOf = { QuaditDivision: 'quadit-apps', QuaditApplications: 'quadit-apps', QuaditFixedSum: 'quadit-apps', QuaditGrayMorton: 'quadit-apps', QuaditPrefixAdd: 'quadit-apps', QuaditReadings: 'quadit-readings', QuaditMap: 'quadit-usage' };
const W = 1128, GAP_X = 80, GAP_Y = 120, PER_ROW = 4;
const fresh = names.filter(n => !index.boards[`${n}.dc.html`]);
for (const id of new Set(fresh.map(n => pageOf[n] ?? 'quadit'))) {
  if (!index.pages.some(p => p.id === id)) index.pages.push({ id, name: pages[id] });
  // その頁にすでにある枠の下から並べ始める（重ねない）
  const taken = Object.values(index.boards).filter(e => (e.page ?? index.pages[0]?.id) === id);
  let y = taken.length ? Math.max(...taken.map(e => e.y + e.h)) + GAP_Y : 0;
  const row = fresh.filter(n => (pageOf[n] ?? 'quadit') === id);
  for (let r = 0; r < row.length; r += PER_ROW) {
    const part = row.slice(r, r + PER_ROW);
    part.forEach((n, i) => {
      index.boards[`${n}.dc.html`] = { x: i * (W + GAP_X), y, w: W, h: sizes[n].h, page: id };
    });
    y += Math.max(...part.map(n => sizes[n].h)) + GAP_Y;
  }
}
for (const n of names) {
  const key = `${n}.dc.html`;
  index.boards[key] = { ...index.boards[key], w: W, h: sizes[n].h, title: titles[n] };
  if (!index.order.includes(key)) index.order.push(key);
}
writeFileSync(dst, JSON.stringify(index, null, 1));
console.log(`${names.length} boards (${fresh.length} new) -> ${dst}`);
