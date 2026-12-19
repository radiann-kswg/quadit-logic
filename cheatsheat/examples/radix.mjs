// 桁列は上位から格納する。値の演算には BigInt を使う。
export const b = 4n, digits = 2, y = 5n, x = 13n, k = 3, W = 4;
export const N = b ** BigInt(digits) - 1n;

// 教材の定数を差し替えても、商だけが合う設定で直接余りを返さない。
const scale = b ** BigInt(k);
if (b < 2n || b > 7n || y < 1n || k < 1 || W <= k || N * x >= b ** BigInt(W)
    || x !== (scale + y - 1n) / y || N * (x * y - scale) >= scale) {
  throw new RangeError('fixed division');
}

function checkDigit(a) {
  if (typeof a !== 'bigint' || a < 0n || a >= b) throw new RangeError('digit');
  return a;
}

// 桁列は配列だけを受け取り、穴（疎配列）も不正な桁として拒否する。
// 穴を通すと map・reduce が飛ばしてレーンがずれる。
function checkWord(word) {
  if (!Array.isArray(word)) throw new RangeError('word');
  return Array.from(word, checkDigit);
}

// 整数の入力は 0〜N の BigInt に限る。
function checkInput(n) {
  if (typeof n !== 'bigint' || n < 0n || n > N) throw new RangeError('input');
  return n;
}

export function high(n) {
  checkInput(n);
  const product = (n * x).toString(Number(b)).padStart(W, '0');
  if (product.length !== W) throw new RangeError('product');
  const top = product.slice(0, -k);
  const q = [...top].reduce((z, a) => z * b + BigInt(a), 0n);
  return { top, low: product.slice(-k), q, r: n - y * q };
}

// 低位から余りだけを得る。商だけの正しさでは保証できない。
export function direct(n) {
  checkInput(n);
  return ((n * x) % scale) * y / scale;
}

// 11 (b進) 倍と、最も近い整数への丸め（ちょうど半分は上）。
export const shiftAdd = n => checkInput(n) * b + n;
export function nearest(n) {
  const { q, r } = high(n);
  return q + (2n * r >= y ? 1n : 0n);
}

export const total = counts => checkWord(counts).reduce((sum, a) => sum + a, 0n);

// 同じ要素についての個数 a, c を比較する。上限は b−1。
export function bag(a, c) {
  checkDigit(a);
  checkDigit(c);
  const common = a < c ? a : c;
  return { common, left: a - common, complement: b - 1n - a };
}

// 左端が上位レーン。各レーンの最上位1ビットを借り止めに使う。
export const bits = BigInt((b - 1n).toString(2).length);
const stride = 1n << (bits + 1n);
const pack = list => list.reduce((word, a) => word * stride + a, 0n);

export function compare(A, C) {
  checkWord(A);
  checkWord(C);
  if (A.length !== C.length) throw new RangeError('length');
  const guard = pack(A.map(() => 1n << bits));
  const X = pack(A), Y = pack(C);
  return (((X | guard) - Y) & guard) >> bits;
}

export function nonzero(A) {
  let flags = compare(A, Array.from(checkWord(A), () => 1n));
  let count = 0;
  while (flags) {
    flags &= flags - 1n;
    count++;
  }
  return count;
}

// 3 桁だけの教材。全順位を反射順に変換し、整数の桁和で絞る。
export function fixedSum(sum) {
  if (typeof sum !== 'bigint') throw new RangeError('sum');
  const path = [];
  for (let i = 0n; i < b ** 3n; i++) {
    const word = gray([i / (b * b), i / b % b, i % b]);
    if (total(word) === sum) path.push(word);
  }
  return path;
}

// 反射方向は、それまでの Gray 桁の和の偶奇で決まる。
export function gray(word, inverse = false) {
  checkWord(word);
  if (typeof inverse !== 'boolean') throw new RangeError('inverse');
  let sum = 0n;
  return word.map(a => {
    const v = sum % 2n ? b - 1n - a : a;
    sum += inverse ? a : v;
    return v;
  });
}

// 下から x0, y0, x1, y1, ... の順に配置。
export function morton(X, Y) {
  checkWord(X);
  checkWord(Y);
  if (X.length !== Y.length) throw new RangeError('length');
  return X.flatMap((a, i) => [Y[i], a]);
}

export function split(word) {
  if (checkWord(word).length % 2) throw new RangeError('length');
  const axes = [[], []];
  word.forEach((a, i) => axes[1 - i % 2].push(a));
  return axes;
}

// 各軸 2 桁。閉長方形に含まれるキーを、昇順の連続区間 [先頭, 末尾] にまとめる。
export function mortonRanges(x0, y0, x1, y1) {
  const side = b * b;
  for (const v of [x0, y0, x1, y1]) {
    if (checkInput(v) >= side) throw new RangeError('coordinate');
  }
  if (x0 > x1 || y0 > y1) throw new RangeError('rectangle');

  const ranges = [];
  function visit(x, y, size, first) {
    if (x0 <= x && x + size - 1n <= x1 && y0 <= y && y + size - 1n <= y1) {
      const last = first + size * size - 1n;
      const prev = ranges.at(-1);
      if (prev && prev[1] + 1n === first) prev[1] = last;
      else ranges.push([first, last]);
      return;
    }
    // 交わる子区画だけを、次の桁対 (j, i) の順にたどる。
    const step = size / b;
    const i0 = x0 > x ? (x0 - x) / step : 0n;
    const j0 = y0 > y ? (y0 - y) / step : 0n;
    for (let j = j0; j < b && y + j * step <= y1; j++) {
      for (let i = i0; i < b && x + i * step <= x1; i++) {
        visit(x + i * step, y + j * step, step, first + (j * b + i) * step * step);
      }
    }
  }
  visit(0n, 0n, side, 0n);
  return ranges;
}

// 記号ごとに出現位置だけを持つ。i は半開区間の終端、k は 0 始まり。
// 位置 i・k は配列の添字なので、桁と違って Number で受ける。
export function index(word) {
  const lists = Array.from({ length: Number(b) }, () => []);
  checkWord(word).forEach((a, i) => lists[a].push(i));
  return {
    rank(a, i) {
      if (!Number.isInteger(i) || i < 0 || i > word.length) throw new RangeError('i');
      const positions = lists[checkDigit(a)];
      let lo = 0, hi = positions.length;
      while (lo < hi) {
        const mid = lo + Math.floor((hi - lo) / 2);
        if (positions[mid] < i) lo = mid + 1;
        else hi = mid;
      }
      return lo;
    },
    select(a, k) {
      if (!Number.isInteger(k) || k < 0) throw new RangeError('k');
      return lists[checkDigit(a)][k] ?? -1;
    },
  };
}

// 各節点では通過した語を重複込みで数え、必要な枝だけ作る。
export function trie(words) {
  const node = () => ({ count: 0, children: [] });
  const root = node();
  for (const word of words) {
    checkWord(word);
    let current = root;
    current.count++;
    for (const digit of word) {
      current = current.children[digit] ??= node();
      current.count++;
    }
  }
  return prefix => {
    let current = root;
    for (const digit of checkWord(prefix)) {
      current = current?.children[digit];
    }
    return current?.count ?? 0;
  };
}

// 下位から区間長を倍増し、同じ段では前段の値だけを読む。
export function prefix(A, C, cin) {
  checkWord(A);
  checkWord(C);
  if (A.length !== C.length || (cin !== 0n && cin !== 1n)) throw new RangeError('adder');
  const sums = A.map((a, i) => a + C[i]).reverse();
  let stage = sums.map(s => ({ g: s >= b, p: s === b - 1n }));
  for (let step = 1; step < stage.length; step *= 2) {
    stage = stage.map((hi, i) => {
      if (i < step) return hi;
      const lo = stage[i - step];
      return { g: hi.g || (hi.p && lo.g), p: hi.p && lo.p };
    });
  }
  const carries = [cin, ...stage.map(({ g, p }) => BigInt(g || (p && cin === 1n)))];
  const result = sums.map((s, i) => (s + carries[i]) % b);
  return [carries.at(-1), ...result.reverse()];
}
