import * as logic from '../../js/quadit.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { b, digits, y, x, k, W, N, high, direct, shiftAdd, nearest, bag, total, trie, bits,
         compare, nonzero, gray, fixedSum, morton, split, mortonRanges, index, prefix } from '../examples/radix.mjs';

const symbols = Array.from({ length: Number(b) }, (_, i) => BigInt(i));
const value = word => word.reduce((n, a) => n * b + a, 0n);
function words(width) {
  if (!width) return [[]];
  const tails = words(width - 1);
  return symbols.flatMap(a => tails.map(t => [a, ...t]));
}
const triples = words(3);

test('上位桁・余り・丸め・11倍を全数照合し、桁不足と範囲外を区別する', () => {
  assert.deepEqual([b, digits, y, x, k, W, N], [4n, 2, 5n, 13n, 3, 4, 15n]);
  const B = b ** BigInt(k);
  assert.equal(x, (B + y - 1n) / y);
  assert.ok(N * (x * y - B) < B);
  const boundary = ['0│310', '1│001', '1│032'];
  for (let n = 0n; n <= N; n++) {
    const { top, low, q, r } = high(n);
    assert.equal(q, n / y);
    assert.equal(r, n % y);
    assert.equal(direct(n), n % y);
    const second = value([...low].map(BigInt)) * y;
    assert.ok(second < b ** 5n);
    assert.equal(second / B, n % y);
    if (n >= y - 1n && n <= y + 1n) assert.equal(top + '│' + low, boundary[Number(n - y + 1n)]);
    assert.equal(nearest(n), (2n * n + y) / (2n * y));
    assert.equal(shiftAdd(n), (b + 1n) * n);
    // 右から割り出し、文字列で切り出した積の全桁と独立に比較。
    let p = n * x, expected = '';
    for (let i = 0; i < W; i++) {
      expected = String(p % b) + expected;
      p /= b;
    }
    assert.equal(p, 0n);
    assert.equal(top.length, W - k);
    assert.equal(low.length, k);
    assert.equal(top + low, expected);
  }
  for (const bad of [-1n, N + 1n, 1]) assert.throws(() => high(bad), RangeError);
  for (const [scale, first] of [[B, 64n], [B / b, 4n]]) {
    const m = (scale + y - 1n) / y;
    for (let n = 0n; n < first; n++) assert.equal(n * m / scale, n / y);
    assert.notEqual(first * m / scale, first / y);
  }
});

test('共通の除数5で小さい k から順に全数探索', () => {
  for (let j = 0; j <= 3; j++) {
    const scale = b ** BigInt(j), m = (scale + 4n) / 5n;
    let ok = true;
    for (let n = 0n; n <= N; n++) if (n * m / scale !== n / 5n) ok = false;
    assert.equal(ok, j === 3);
    if (ok) {
      assert.equal(m, 13n);
      assert.equal((N * m).toString(Number(b)).length, 4);
    }
  }
});

test('多重集合の上限付きコピーを列挙し、共通・差・補を検査', () => {
  const slots = symbols.slice(1);
  for (const counts of triples) {
    const copies = counts.flatMap((a, i) => Array(Number(a)).fill(i));
    assert.equal(total(counts), BigInt(copies.length));
  }
  for (const a of symbols) for (const c of symbols) {
    const A = slots.filter(i => i <= a), C = slots.filter(i => i <= c);
    assert.deepEqual(bag(a, c), {
      common: BigInt(A.filter(i => C.includes(i)).length),
      left: BigInt(A.filter(i => !C.includes(i)).length),
      complement: BigInt(slots.filter(i => !A.includes(i)).length),
    });
  }
});

test('3レーンの全対を独立比較。未使用符号・不正桁は拒否', () => {
  for (const A of triples) {
    assert.equal(nonzero(A), A.filter(a => a !== 0n).length);
    for (const C of triples) {
      let expected = 0n;
      for (let i = 0; i < 3; i++) if (A[i] >= C[i]) expected |= 1n << (BigInt(2 - i) * (bits + 1n));
      assert.equal(compare(A, C), expected);
    }
  }
  for (let bad = b; bad <= (1n << bits); bad++) {
    assert.throws(() => compare([bad], [0n]), RangeError);
    assert.throws(() => compare([0n], [bad]), RangeError);
  }
  assert.throws(() => compare([0n], []), RangeError);
  assert.throws(() => nonzero([-1n]), RangeError);
});

function reflected(d) {
  if (!d) return [[]];
  const tails = reflected(d - 1);
  return symbols.flatMap(a => (a % 2n ? [...tails].reverse() : tails).map(t => [a, ...t]));
}
function distance(A, C) {
  const steps = A.map((a, i) => a >= C[i] ? a - C[i] : C[i] - a);
  return [steps.filter(Boolean).length, steps.reduce((s, v) => s + v, 0n)];
}

test('反射 Gray の順序・復号・隣接性と桁和を固定したときの移動・端を照合', () => {
  const codes = triples.map(t => gray(t));
  assert.deepEqual(codes, reflected(3));
  codes.forEach((word, i) => {
    assert.deepEqual(gray(word, true), triples[i]);
    if (i) assert.deepEqual(distance(codes[i - 1], word), [1, 1n]);
  });
  const changes = b % 2n ? 3 : 1;
  assert.deepEqual(distance(codes.at(-1), codes[0]), [changes, BigInt(changes) * (b - 1n)]);
  checkFixedSum();
});

function checkFixedSum() {
  const target = b - 1n;
  const order = reflected(3);
  for (let sum = -1n; sum <= 3n * target + 1n; sum++) {
    const matches = ([a, c, d]) => a + c + d === sum;
    const path = fixedSum(sum);
    assert.deepEqual(path, order.filter(matches));
    const keys = new Set(path.map(value));
    assert.equal(keys.size, path.length);
    assert.deepEqual(keys, new Set(triples.filter(matches).map(value)));
    for (let i = 1; i < path.length; i++) {
      const delta = path[i].map((a, j) => a - path[i - 1][j]);
      assert.deepEqual(delta.sort(), [-1n, 0n, 1n]);
      assert.deepEqual(distance(path[i - 1], path[i]), [2, 2n]);
    }
  }
  const path = fixedSum(target);
  assert.equal(BigInt(path.length), b * (b + 1n) / 2n);
  assert.equal(path.slice(0, 6).map(w => w.join('')).join(' '), '003 012 021 030 120 111');
  assert.deepEqual(path.at(-1), [target, 0n, 0n]);
  assert.deepEqual(distance(path.at(-1), path[0]), [2, 2n * target]);
  const pop = word => word.map(d => d.toString(2)).join('').replaceAll('0', '').length;
  assert.deepEqual(path.slice(4, 6).map(pop), [2, 3]);
  assert.deepEqual(fixedSum(0n), [[0n, 0n, 0n]]);
  assert.deepEqual(fixedSum(3n * target), [[target, target, target]]);
  for (const bad of [1, true, '1', null]) assert.throws(() => fixedSum(bad), RangeError);
}

test('Morton は各階層で x+b*y の区画を選び、長方形を連続区間に分ける', () => {
  const grid = words(2);
  for (const X of grid) for (const Y of grid) {
    const code = morton(X, Y);
    assert.deepEqual(split(code), [X, Y]);
    assert.equal(value(code), (X[0] + b * Y[0]) * b ** 2n + X[1] + b * Y[1]);
  }
  assert.throws(() => split([0n]), RangeError);

  // キー順に全点を復号し、範囲内が連続する部分を照合する。
  const points = words(4).map(w => split(w).map(value));
  function check(x0, y0, x1, y1) {
    const hits = points.map(([x, y]) => x0 <= x && x <= x1 && y0 <= y && y <= y1);
    const expected = [];
    for (let z = 0; z < hits.length; z++) {
      if (!hits[z]) continue;
      const first = z;
      while (hits[z + 1]) z++;
      expected.push([BigInt(first), BigInt(z)]);
    }
    assert.deepEqual(mortonRanges(x0, y0, x1, y1), expected);
  }
  const end = b * b - 1n;
  const ends = b === 3n ? grid.map(value) : [0n, b - 1n, b, end];
  for (const x0 of ends) for (const x1 of ends) if (x0 <= x1) {
    for (const y0 of ends) for (const y1 of ends) if (y0 <= y1) check(x0, y0, x1, y1);
  }
  for (let i = 0n; i < end; i++) for (let j = 0n; j < end; j++) check(i, j, i + 1n, j + 1n);
  for (const args of [[-1n, 0n, 0n, 0n], [0n, 0, 1n, 1n], [0n, 0n, end + 1n, 0n],
                      [0n, 0n, 0n, end + 1n], [1n, 0n, 0n, 0n], [0n, 1n, 0n, 0n]]) {
    assert.throws(() => mortonRanges(...args), RangeError);
  }
});

test('各記号・全区間端・全出現番号を線形走査と比較', () => {
  for (const t of [[], ...triples]) {
    const data = index(t);
    for (const a of symbols) {
      const found = [];
      for (let i = 0; i <= t.length; i++) {
        assert.equal(data.rank(a, i), found.length);
        if (t[i] === a) found.push(i);
      }
      for (let j = 0; j <= t.length; j++) assert.equal(data.select(a, j), found[j] ?? -1);
    }
    assert.throws(() => data.rank(0n, t.length + 1), RangeError);
    assert.throws(() => data.select(0n, -1), RangeError);
  }
});

test('トライで空接頭辞・重複・存在しない枝も全走査と照合', () => {
  const sample = [[0n, 1n], [0n, 1n], [0n, 2n], [1n, 0n]];
  for (const data of [sample, triples]) {
    const count = trie(data);
    for (let length = 0; length <= 3; length++) for (const pre of words(length)) {
      const expected = data.filter(t => pre.every((a, i) => a === t[i])).length;
      assert.equal(count(pre), expected);
    }
    assert.throws(() => count([b]), RangeError);
  }
});

function ripple(A, C, carry) {
  const result = [];
  for (let i = A.length - 1; i >= 0; i--) {
    const sum = A[i] + C[i] + carry;
    result.unshift(sum % b);
    carry = sum / b;
  }
  return [carry, ...result];
}

test('3桁全対 × 入力キャリー2通りをリップルと整数和に照合', () => {
  for (const A of triples) for (const C of triples) for (const cin of [0n, 1n]) {
    const sum = prefix(A, C, cin);
    assert.deepEqual(sum, ripple(A, C, cin));
    assert.equal(value(sum), value(A) + value(C) + cin);
  }
});

test('Ne < B を満たさなくても商が合い、直接余りだけが破れる例', () => {
  const max = 15n, divisor = 10n, scale = b ** 3n, m = 7n;
  assert.equal(m, (scale + divisor - 1n) / divisor);
  assert.ok(max * (m * divisor - scale) >= scale);
  for (let n = 0n; n <= max; n++) assert.equal(n * m / scale, n / divisor);
  const n = 11n;
  const wrong = (n * m % scale) * divisor / scale;
  assert.equal(wrong, 2n);
  assert.equal(n % divisor, 1n);
  assert.notEqual(wrong, n % divisor);
});

test('入力検査: 範囲外・BigInt 以外・疎配列・配列以外を拒否する', () => {
  for (const f of [high, direct, shiftAdd, nearest]) {
    for (const bad of [-1n, N + 1n, 1, '1', undefined]) assert.throws(() => f(bad), RangeError);
  }
  const hole = [3n, , 1n], one = [1n, 1n, 1n];
  for (const f of [
    () => total(hole), () => compare(hole, one), () => compare(one, hole), () => nonzero(hole),
    () => gray(hole), () => morton(hole, one), () => morton(one, hole), () => split([0n, , 1n, 2n]),
    () => index(hole), () => trie([hole]), () => trie([one])(hole), () => prefix(hole, one, 0n), () => prefix(one, hole, 0n),
  ]) assert.throws(f, RangeError);
  for (const notWord of ['301', 301n, null, new Set([0n])]) {
    assert.throws(() => total(notWord), RangeError);
    assert.throws(() => gray(notWord), RangeError);
  }
  assert.throws(() => total([1]), RangeError);
  for (const bad of [1, 'true', null]) assert.throws(() => gray(one, bad), RangeError);
  assert.deepEqual(gray(one, false), gray(one));
  // 位置 i・k は Number。BigInt や小数は記号と取り違えないよう拒否する
  const data = index([1n, 0n, 1n]);
  for (const bad of [1n, 1.5, NaN]) {
    assert.throws(() => data.rank(1n, bad), RangeError);
    assert.throws(() => data.select(1n, bad), RangeError);
  }
  assert.throws(() => data.rank(1, 1), RangeError);
});

test('本体の演算と位取り演算の区別', () => {
  assert.equal(logic.and(1, 2), 0);
  assert.equal(logic.min(1, 2), 1);
  assert.equal(logic.multiply(2, 2), 0);
  assert.notEqual(logic.multiplyGalois(2, 2), 0);
});
