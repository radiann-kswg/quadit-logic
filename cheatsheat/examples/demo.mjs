import { b, y, x, N, high, bag, total, trie, compare, nonzero, gray, morton, mortonRanges, index, prefix,
         nearest, shiftAdd } from './radix.mjs';

const show = n => n.toString(Number(b));
console.log('基数', Number(b), '除数', show(y), '乗数', show(x));
console.log('n(十進)  積(上位│下位)  商・余り・最近整数(十進)');
for (let n = 0n; n <= N; n++) {
  if (n === N || n % y === 0n || n % y === y - 1n) {
    const { top, low, q, r } = high(n);
    console.log(`${n}  ${top}│${low}  ${q}  ${r}  ${nearest(n)}`);
  }
}
const A = [b - 1n, 0n, 1n], C = [1n, 1n, 1n];
console.log('11 (基数内表記) 倍', show(shiftAdd(y)), '多重集合', bag(A[0], C[0]));
console.log('総数', total(A), '先頭が0の語数', trie([[0n, 1n], [0n, 2n], [1n, 0n]])([0n]));
console.log('各桁 A≥C (二進)', compare(A, C).toString(2), '非ゼロ数', nonzero(A));
console.log('Gray', gray(A).join(''), 'Morton', morton(A, C).join(''));
// 各軸で 0(b−1) → 10 と繰り上がる 2×2 マス。区間の両端を含めて数える。
const ranges = mortonRanges(b - 1n, b - 1n, b, b);
const span = ranges.at(-1)[1] - ranges[0][0] + 1n;
const count = ranges.reduce((n, [lo, hi]) => n + hi - lo + 1n, 0n);
console.log('Morton 2×2', ranges.map(([lo]) => show(lo).padStart(4, '0')).join(' → '));
console.log(`十進 ${ranges.map(([lo]) => lo).join(' → ')}　両端込み ${span} 個、範囲内 ${count} 個、範囲外 ${span - count} 個`);
console.log('rank(1,3)', index(A).rank(1n, 3), 'select(1,0)', index(A).select(1n, 0));
console.log('A+C+1', prefix(A, C, 1n).join(''));
