import { b, y, x, k, W, N, high, bag, total, trie, compare, nonzero, gray, fixedSum, morton, mortonRanges, index, prefix,
         nearest, shiftAdd } from './radix.mjs';

const show = n => n.toString(Number(b));
const scale = b ** BigInt(k);
const width = Math.max(W, show((scale - 1n) * y).length);
const ink = (color, text) => process.stdout.isTTY && !process.env.NO_COLOR ? `\x1b[${color}m${text}\x1b[0m` : text;
console.log(`基数 ${b}　除数 ${y}　乗数 ${x}（十進）　右 ${k} 桁で区切る`);
console.log('最初の左が商、右の L を除数倍した積の左が余り。差は n−商×除数、丸めは最近整数。');
console.log(` n  ${'n×x'.padEnd(W + 1)}  ${'L×y'.padEnd(width + 1)}  商  余り  差  丸め`);
for (let n = 0n; n <= N; n++) {
  if (n === N || n === y + 1n || n % y === 0n || n % y === y - 1n) {
    const { top, low, q, r } = high(n);
    const L = [...low].reduce((v, a) => v * b + BigInt(a), 0n);
    const second = L * y;
    const digits = show(second).padStart(width, '0');
    const first = `${ink(36, top)}│${ink(33, low)}`;
    const next = `${ink(33, digits.slice(0, -k))}│${digits.slice(-k)}`;
    console.log(`${String(n).padStart(2)}  ${first}  ${next}  ${String(q).padStart(2)}  ${second / scale}     ${r}   ${nearest(n)}`);
  }
}
const A = [b - 1n, 0n, 1n], C = [1n, 1n, 1n];
console.log('11 (基数内表記) 倍', show(shiftAdd(y)), '多重集合', bag(A[0], C[0]));
console.log('総数', total(A), '先頭が0の語数', trie([[0n, 1n], [0n, 2n], [1n, 0n]])([0n]));
console.log('各桁 A≥C (二進)', compare(A, C).toString(2), '非ゼロ数', nonzero(A));
console.log('Gray', gray(A).join(''), 'Morton', morton(A, C).join(''));
const path = fixedSum(b - 1n);
console.log(`桁和 ${b - 1n}　全 ${b ** 3n} 語のうち ${path.length} 語（${path.length - 1} 回の ±1 移動）`);
console.log(path.map(word => word.join('')).join(' → '), 'で停止');
const back = path[0].map((a, i) => a - path.at(-1)[i]);
console.log(`折返しは差 [${back}]、L1 = ${back.reduce((s, a) => s + (a < 0n ? -a : a), 0n)}`);
// 各軸で 0(b−1) → 10 と繰り上がる 2×2 マス。区間の両端を含めて数える。
const ranges = mortonRanges(b - 1n, b - 1n, b, b);
const span = ranges.at(-1)[1] - ranges[0][0] + 1n;
const count = ranges.reduce((n, [lo, hi]) => n + hi - lo + 1n, 0n);
console.log('Morton 2×2', ranges.map(([lo]) => show(lo).padStart(4, '0')).join(' → '));
console.log(`十進 ${ranges.map(([lo]) => lo).join(' → ')}　両端込み ${span} 個、範囲内 ${count} 個、範囲外 ${span - count} 個`);
console.log('rank(1,3)', index(A).rank(1n, 3), 'select(1,0)', index(A).select(1n, 0));
console.log('A+C+1', prefix(A, C, 1n).join(''));
