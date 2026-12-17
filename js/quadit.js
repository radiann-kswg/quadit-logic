// 4 つの値は W 0・X 1・Y 2・Z 3。2 桁の二進数では W 00・X 01・Y 10・Z 11 で、
// 上の桁が組（WX か YZ か）、下の桁が組の中の位置。表の正本は docs/OPERATIONS.md。
export const W = 0, X = 1, Y = 2, Z = 3;
// Belnap の四値論理での呼び名（解釈の一例）: 偽・どちらでもない・両方・真
export const FALSE = 0, NEITHER = 1, BOTH = 2, TRUE = 3;
// 四元素での呼び名（解釈の一例）: 火（熱・乾）・風（熱・湿）・水（冷・湿）・形（冷・乾）。
// 形はアリストテレスの四元素でいう土。五行の土と区別して形と書く。
// 定数名の BRICK（煉瓦）は、土を型で成形して焼き固めたもので、形・乾・土を兼ねる。
// 上の桁が冷。隣どうし（輪の 1 歩）は性質を 1 つ共有し、向かいどうし（2 歩）は対極
export const FIRE = 0, AIR = 1, WATER = 2, BRICK = 3;

function quadit(value) {
  if (!Number.isInteger(value) || value < 0 || value > 3) {
    throw new RangeError('Expected an integer from 0 (W) to 3 (Z)');
  }
  return value + 0; // -0 を 0 にそろえる
}

// 2×2: 2 つの桁をそれぞれ二値として計算する（ブール代数 2²。Belnap の真理の順序の ∧・∨ と同じ表）
// 上の桁（組）と下の桁（組の中の位置）。どちらも W（0）か X（1）を返す
export function high(x) { return quadit(x) >> 1; }
export function low(x) { return quadit(x) & 1; }
// 組の中の相手: W↔X、Y↔Z
export function partner(x) { return quadit(x) ^ 1; }
// 向かいの組の同じ位置: W↔Y、X↔Z。輪では半回転
export function opposite(x) { return quadit(x) ^ 2; }
// 否定: W↔Z、X↔Y。2 つの桁を両方とも反転する。一列では並びの反転
export function not(x) { return 3 - quadit(x); }
export function and(a, b) { return quadit(a) & quadit(b); }
export function or(a, b) { return quadit(a) | quadit(b); }
// xor は体 GF(4) の和で、四元数の基底 1・i・j・k の積がどの軸に乗るかでもある
export function xor(a, b) { return quadit(a) ^ quadit(b); }
export function nand(a, b) { return 3 - and(a, b); }
export function nor(a, b) { return 3 - or(a, b); }
export function xnor(a, b) { return 3 - xor(a, b); }
export function implies(a, b) { return or(not(a), b); }

// 一列: 数の並び W<X<Y<Z を偽から真への段階として読む。否定は not と共通
export function min(a, b) { return Math.min(quadit(a), quadit(b)); }
export function max(a, b) { return Math.max(quadit(a), quadit(b)); }
// 一列の否定付き: not(min)・not(max)。nand・nor（桁ごと）とは X と Y の組だけ違う
export function nmin(a, b) { return 3 - min(a, b); }
export function nmax(a, b) { return 3 - max(a, b); }
// Łukasiewicz (Ł4): 含意、強い連言 ⊗、強い選言 ⊕。⊕ は 3 で止まる足し算
export function impliesLukasiewicz(a, b) { return Math.min(3, 3 - quadit(a) + quadit(b)); }
export function andLukasiewicz(a, b) { return Math.max(0, quadit(a) + quadit(b) - 3); }
export function orLukasiewicz(a, b) { return Math.min(3, quadit(a) + quadit(b)); }
// Gödel (G4)
export function impliesGodel(a, b) {
  const x = quadit(a), y = quadit(b);
  return x <= y ? 3 : y;
}
// Sugihara の 4 要素の鎖（−2・−1・1・2 を 0〜3 と数える。0 を含まない）。RM の含意
export function impliesSugihara(a, b) {
  const x = quadit(a), y = quadit(b);
  return x <= y ? Math.max(3 - x, y) : Math.min(3 - x, y);
}
// 3 つの値の真ん中
export function median(a, b, c) { return [quadit(a), quadit(b), quadit(c)].sort()[1]; }

// 輪: 4 で割った余りの計算。W→X→Y→Z→W と巡る。半回転は opposite
export function turn(x) { return (quadit(x) + 1) % 4; }
export function turnBack(x) { return (quadit(x) + 3) % 4; }
export function add(a, b) { return (quadit(a) + quadit(b)) % 4; }
export function subtract(a, b) { return (quadit(a) - quadit(b) + 4) % 4; }
export function negate(x) { return (4 - quadit(x)) % 4; }
export function multiply(a, b) { return (quadit(a) * quadit(b)) % 4; }

// Belnap の四値論理: W 偽・X どちらでもない・Y 両方・Z 真。∧・∨ は and・or
// 否定: 真と偽を入れ替え、X と Y は動かさない
export function notBelnap(x) { return [3, 1, 2, 0][quadit(x)]; }
// conflation: X と Y を入れ替え、W と Z は動かさない
export function conflate(x) { return [0, 2, 1, 3][quadit(x)]; }
// 情報の順序 X < W, Z < Y の下限（一致している分）と上限（すべて受け入れる）
export function consensus(a, b) {
  const x = quadit(a), y = quadit(b);
  return (x & y & 2) | ((x | y) & 1);
}
export function gullibility(a, b) {
  const x = quadit(a), y = quadit(b);
  return ((x | y) & 2) | (x & y & 1);
}

// 体 GF(4): W が 0、X が 1、Y が ω、Z が ω²＝ω+1。和は xor。W 以外の値に逆数がある
export function multiplyGalois(a, b) {
  const x = quadit(a), y = quadit(b);
  return x && y ? (x + y - 2) % 3 + 1 : 0;
}
export function inverseGalois(x) {
  if (quadit(x) === 0) throw new RangeError('0 (W) has no inverse');
  return [0, 1, 3, 2][x];
}
export function divideGalois(a, b) { return multiplyGalois(a, inverseGalois(b)); }
// 共役（2 乗）: Y と Z を入れ替え、W と X は動かさない
export function conjugate(x) { return [0, 1, 3, 2][quadit(x)]; }

// 四元数の基底 W=1・X=i・Y=j・Z=k の積の符号（+1 か −1）。積が乗る軸は xor(a, b)
export function quaternionSign(a, b) {
  return [[1, 1, 1, 1], [1, -1, 1, -1], [1, -1, -1, 1], [1, 1, -1, -1]][quadit(a)][quadit(b)];
}
