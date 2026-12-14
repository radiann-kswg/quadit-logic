// キャンバス「リポジトリ README 図解」の project/canvas.json に、quadit-logic のページと図の枠を書き足す。
// 使い方: node canvas-index.mjs <読み出した canvas.json> <書き出し先の canvas.json>
// 図の高さは out/quadit/sizes.json（node build.mjs quadit が書く）から取る。ほかのページの枠には触れない。
// すでにある枠の page は書き換えない（キャンバス上で頁を分けたときに、元へ戻さないため）。
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [, , src, dst] = process.argv;
if (!src || !dst) throw new Error('usage: node canvas-index.mjs <in canvas.json> <out canvas.json>');
const here = dirname(fileURLToPath(import.meta.url));
const sizes = JSON.parse(readFileSync(join(here, 'out', 'quadit', 'sizes.json'), 'utf8'));
const index = JSON.parse(readFileSync(src, 'utf8'));

// 枠の名前（キャンバスの枠の上に出る）。1 行に 4 枚ずつ並べる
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
};
const names = Object.keys(titles);
for (const n of names) if (!sizes[n]) throw new Error(`sizes.json に ${n} が無い。先に node build.mjs quadit`);

if (!index.pages.some(p => p.id === 'quadit')) index.pages.push({ id: 'quadit', name: 'quadit-logic' });
const W = 1128, GAP_X = 80, GAP_Y = 120, PER_ROW = 4;
let y = 0;
for (let r = 0; r < names.length; r += PER_ROW) {
  const row = names.slice(r, r + PER_ROW);
  row.forEach((n, i) => {
    const key = `${n}.dc.html`;
    // 人がキャンバス上で動かした枠や、別の頁へ移した枠は、位置と頁を保ち、高さと名前だけ更新する
    const old = index.boards[key];
    index.boards[key] = { ...(old ?? { x: i * (W + GAP_X), y }), w: W, h: sizes[n].h, title: titles[n], page: old?.page ?? 'quadit' };
    if (!index.order.includes(key)) index.order.push(key);
  });
  y += Math.max(...row.map(n => sizes[n].h)) + GAP_Y;
}
writeFileSync(dst, JSON.stringify(index, null, 1));
console.log(`${names.length} boards on page quadit -> ${dst}`);
