import { deepEqual, equal, notEqual, throws } from 'node:assert/strict';
import { test } from 'node:test';
import {
  W, X, Y, Z, FALSE, NEITHER, BOTH, TRUE, BRICK, WATER, FIRE, AIR,
  high, low, partner, opposite, not, and, or, xor, nand, nor, xnor, implies,
  min, max, nmin, nmax, impliesLukasiewicz, andLukasiewicz, orLukasiewicz, impliesGodel, impliesSugihara, median,
  turn, turnBack, add, subtract, negate, multiply,
  notBelnap, conflate, consensus, gullibility,
  multiplyGalois, inverseGalois, divideGalois, conjugate, quaternionSign,
} from '@radiann-kswg/quadit-logic';

const states = [0, 1, 2, 3];
const table = op => states.map(a => states.map(b => op(a, b)));

test('names', () => {
  deepEqual([W, X, Y, Z], states);
  deepEqual([FALSE, NEITHER, BOTH, TRUE], states);
  deepEqual([FIRE, AIR, WATER, BRICK], states);
});

// 四元素（解釈の一例）。Aristotle『生成消滅論』第 2 巻: 火は熱・乾、空気は熱・湿、水は冷・湿、土は冷・乾。
// このパッケージでは土を形（BRICK）と書き、五行の土と区別する
test('four elements: the ring changes one quality per step', () => {
  const hot = [FIRE, AIR], moist = [AIR, WATER];
  const shared = (a, b) => +(hot.includes(a) === hot.includes(b)) + +(moist.includes(a) === moist.includes(b));
  for (const a of states) {
    equal(high(a), +!hot.includes(a));                 // 上の桁が冷
    equal(xor(high(a), low(a)), +moist.includes(a));   // 2 つの桁が違えば湿、同じなら乾
    equal(shared(a, turn(a)), 1);                      // 輪の 1 歩は性質を 1 つだけ変える
    equal(shared(a, opposite(a)), 0);                  // 2 歩先は対極（共通の性質が無い）
    equal(hot.includes(partner(a)), hot.includes(a));  // partner は熱冷を保ち、乾湿を入れ替える
    equal(moist.includes(partner(a)), !moist.includes(a));
    equal(moist.includes(not(a)), moist.includes(a));  // not は乾湿を保ち、熱冷を入れ替える
    equal(hot.includes(not(a)), !hot.includes(a));
  }
  // Aristotle の挙げる巡回 火→空気→水→形→火 は turn。逆回りの 形→水→風→火 は中心から外への順
  deepEqual([FIRE, AIR, WATER, BRICK].map(turn), [AIR, WATER, BRICK, FIRE]);
  deepEqual([BRICK, WATER, AIR, FIRE].map(turnBack), [WATER, AIR, FIRE, BRICK]);
  deepEqual([opposite(FIRE), opposite(AIR)], [WATER, BRICK]);   // 対極: 火と水、空気と形
  deepEqual([partner(FIRE), partner(WATER)], [AIR, BRICK]);
  deepEqual([not(FIRE), not(AIR)], [BRICK, WATER]);
  // 一列では両端が火と形、間が空気と水（外から中心への順）
  deepEqual([min(FIRE, BRICK), max(AIR, WATER)], [FIRE, WATER]);
});

// 以下の表は docs/OPERATIONS.md の表と同じもの（行が a、列が b）。実装とは別に定義から作った
const unaryTables = {
  high: [high, [0, 0, 1, 1]],
  low: [low, [0, 1, 0, 1]],
  partner: [partner, [1, 0, 3, 2]],
  opposite: [opposite, [2, 3, 0, 1]],
  not: [not, [3, 2, 1, 0]],
  turn: [turn, [1, 2, 3, 0]],
  turnBack: [turnBack, [3, 0, 1, 2]],
  negate: [negate, [0, 3, 2, 1]],
  notBelnap: [notBelnap, [3, 1, 2, 0]],
  conflate: [conflate, [0, 2, 1, 3]],
  conjugate: [conjugate, [0, 1, 3, 2]],
};
const binaryTables = {
  and: [and, [[0, 0, 0, 0], [0, 1, 0, 1], [0, 0, 2, 2], [0, 1, 2, 3]]],
  or: [or, [[0, 1, 2, 3], [1, 1, 3, 3], [2, 3, 2, 3], [3, 3, 3, 3]]],
  xor: [xor, [[0, 1, 2, 3], [1, 0, 3, 2], [2, 3, 0, 1], [3, 2, 1, 0]]],
  nand: [nand, [[3, 3, 3, 3], [3, 2, 3, 2], [3, 3, 1, 1], [3, 2, 1, 0]]],
  nor: [nor, [[3, 2, 1, 0], [2, 2, 0, 0], [1, 0, 1, 0], [0, 0, 0, 0]]],
  xnor: [xnor, [[3, 2, 1, 0], [2, 3, 0, 1], [1, 0, 3, 2], [0, 1, 2, 3]]],
  implies: [implies, [[3, 3, 3, 3], [2, 3, 2, 3], [1, 1, 3, 3], [0, 1, 2, 3]]],
  min: [min, [[0, 0, 0, 0], [0, 1, 1, 1], [0, 1, 2, 2], [0, 1, 2, 3]]],
  max: [max, [[0, 1, 2, 3], [1, 1, 2, 3], [2, 2, 2, 3], [3, 3, 3, 3]]],
  nmin: [nmin, [[3, 3, 3, 3], [3, 2, 2, 2], [3, 2, 1, 1], [3, 2, 1, 0]]],
  nmax: [nmax, [[3, 2, 1, 0], [2, 2, 1, 0], [1, 1, 1, 0], [0, 0, 0, 0]]],
  impliesLukasiewicz: [impliesLukasiewicz, [[3, 3, 3, 3], [2, 3, 3, 3], [1, 2, 3, 3], [0, 1, 2, 3]]],
  andLukasiewicz: [andLukasiewicz, [[0, 0, 0, 0], [0, 0, 0, 1], [0, 0, 1, 2], [0, 1, 2, 3]]],
  orLukasiewicz: [orLukasiewicz, [[0, 1, 2, 3], [1, 2, 3, 3], [2, 3, 3, 3], [3, 3, 3, 3]]],
  impliesGodel: [impliesGodel, [[3, 3, 3, 3], [0, 3, 3, 3], [0, 1, 3, 3], [0, 1, 2, 3]]],
  impliesSugihara: [impliesSugihara, [[3, 3, 3, 3], [0, 2, 2, 3], [0, 1, 2, 3], [0, 0, 0, 3]]],
  add: [add, [[0, 1, 2, 3], [1, 2, 3, 0], [2, 3, 0, 1], [3, 0, 1, 2]]],
  subtract: [subtract, [[0, 3, 2, 1], [1, 0, 3, 2], [2, 1, 0, 3], [3, 2, 1, 0]]],
  multiply: [multiply, [[0, 0, 0, 0], [0, 1, 2, 3], [0, 2, 0, 2], [0, 3, 2, 1]]],
  consensus: [consensus, [[0, 1, 0, 1], [1, 1, 1, 1], [0, 1, 2, 3], [1, 1, 3, 3]]],
  gullibility: [gullibility, [[0, 0, 2, 2], [0, 1, 2, 3], [2, 2, 2, 2], [2, 3, 2, 3]]],
  multiplyGalois: [multiplyGalois, [[0, 0, 0, 0], [0, 1, 2, 3], [0, 2, 3, 1], [0, 3, 1, 2]]],
};

test('unary tables (44 cases)', () => {
  for (const [name, [op, expected]] of Object.entries(unaryTables)) deepEqual(states.map(op), expected, name);
});

test('binary tables (320 cases)', () => {
  for (const [name, [op, expected]] of Object.entries(binaryTables)) deepEqual(table(op), expected, name);
});

test('two by two: every value is a pair of bits', () => {
  for (const a of states) {
    equal(add(multiply(Y, high(a)), low(a)), a);            // a = 2·上の桁 + 下の桁
    equal(multiply(Y, high(a)), and(a, Y));
    equal(low(a), and(a, X));
    deepEqual([partner(a), opposite(a), not(a)], [xor(a, X), xor(a, Y), xor(a, Z)]);
    equal(opposite(a), add(a, Y));                          // 半回転
    equal(not(a), partner(opposite(a)));
    for (const b of states) {
      for (const [op, bit] of [[and, (p, q) => p & q], [or, (p, q) => p | q], [xor, (p, q) => p ^ q]]) {
        equal(high(op(a, b)), bit(high(a), high(b)));       // 桁ごとの二値の演算
        equal(low(op(a, b)), bit(low(a), low(b)));
      }
      // 輪の和は繰り上がりのある足し算、xor は繰り上がりの無い足し算
      equal(add(a, b), xor(xor(a, b), multiply(Y, and(low(a), low(b)))));
    }
  }
  // 4 つの値を 2 つずつの組に分ける方法は 3 通りで、partner・opposite・not がそれぞれの組の相手を返す
  const permutations = states.flatMap(a => states.flatMap(b => states.flatMap(c => states.map(d => [a, b, c, d]))))
    .filter(p => new Set(p).size === 4);
  const pairings = permutations.filter(p => p.every((image, x) => image !== x && p[image] === x));
  deepEqual(pairings, [states.map(partner), states.map(opposite), states.map(not)]);
});

test('and, or, not form a Boolean algebra', () => {
  for (const a of states) {
    notEqual(not(a), a);                                    // 否定で動かない値は無い
    equal(or(a, not(a)), Z);                                // 排中律
    equal(and(a, not(a)), W);                               // 矛盾律
    equal(not(not(a)), a);
    for (const b of states) {
      equal(nand(a, b), or(not(a), not(b)));                // ド・モルガン則
      equal(nor(a, b), and(not(a), not(b)));
      equal(xor(a, b), and(or(a, b), nand(a, b)));
      equal(xnor(a, b), not(xor(a, b)));
      equal(implies(a, b), or(not(a), b));
      equal(and(a, b) === a, implies(a, b) === Z);          // a ≤ b は「a ならば b」が Z であること
      equal(and(a, or(a, b)), a);                           // 吸収律
      for (const c of states) {
        equal(and(a, or(b, c)), or(and(a, b), and(a, c)));  // 分配律
        equal(or(a, and(b, c)), and(or(a, b), or(a, c)));
        equal(and(and(a, b), c), and(a, and(b, c)));        // 結合律
        equal(xor(xor(a, b), c), xor(a, xor(b, c)));
      }
    }
  }
  // W と X、W と Z、W と Y は、それぞれ 2 つだけで二値論理の and・or になる
  for (const one of [X, Y, Z]) {
    deepEqual([and(W, one), and(one, one), or(W, W), or(W, one)], [W, one, W, one]);
  }
});

// Fussner・Galatos (2019) 例 2.6〜2.8: 整数の上の Sugihara モノイドの、0 を除いた 4 要素の部分代数
test('impliesSugihara is the implication of the 4-element Sugihara chain', () => {
  const z = [-2, -1, 1, 2];                                                // 値 u に当たる整数
  const fusion = (x, y) => (Math.abs(x) === Math.abs(y) ? Math.min(x, y) : Math.abs(x) < Math.abs(y) ? y : x);
  const arrow = (x, y) => (x <= y ? Math.max(-x, y) : Math.min(-x, y));
  for (const a of states) {
    equal(z[not(a)], -z[a]);
    for (const b of states) {
      equal(z[impliesSugihara(a, b)], arrow(z[a], z[b]));
      equal(impliesSugihara(a, b) >= Y, a <= b);                           // 指定値（単位元 1 以上）は a ≤ b のときだけ
      for (const c of states) equal(fusion(z[a], z[b]) <= z[c], z[a] <= arrow(z[b], z[c])); // 随伴
    }
    equal(fusion(z[a], 1), z[a]);                                          // 単位元は 1（値 Y）
  }
});

test('chain: the order W < X < Y < Z', () => {
  for (const a of states) {
    for (const b of states) {
      equal(not(min(a, b)), max(not(a), not(b)));                         // ド・モルガン則
      equal(max(a, b), impliesLukasiewicz(impliesLukasiewicz(a, b), b));  // Ł: a ∨ b = (a → b) → b
      equal(andLukasiewicz(a, b), not(impliesLukasiewicz(a, not(b))));
      equal(orLukasiewicz(a, b), impliesLukasiewicz(not(a), b));
      equal(min(a, b), median(a, b, W));
      equal(max(a, b), median(a, b, Z));
      // 2×2 の and・or と違うのは、X と Y の組だけ
      equal(min(a, b) !== and(a, b), a + b === 3 && a * b === 2);
      equal(max(a, b) !== or(a, b), a + b === 3 && a * b === 2);
      equal(nmin(a, b), not(min(a, b)));                                 // 一列の否定付き
      equal(nmax(a, b), not(max(a, b)));
      equal(nmin(a, b), max(not(a), not(b)));                             // ド・モルガン則
      equal(nmax(a, b), min(not(a), not(b)));
      equal(nmin(a, b) !== nand(a, b), a + b === 3 && a * b === 2);       // nand・nor と違うのも X と Y の組だけ
      equal(nmax(a, b) !== nor(a, b), a + b === 3 && a * b === 2);
      for (const c of states) {
        equal(andLukasiewicz(a, b) <= c, a <= impliesLukasiewicz(b, c));  // 随伴
        equal(min(a, b) <= c, a <= impliesGodel(b, c));
        equal(median(a, b, c), [a, b, c].sort()[1]);
        equal(not(median(a, b, c)), median(not(a), not(b), not(c)));
      }
    }
    equal(orLukasiewicz(a, not(a)), Z);
    equal(andLukasiewicz(a, not(a)), W);
  }
  deepEqual([min(X, Y), and(X, Y), max(X, Y), or(X, Y)], [X, W, Y, Z]);
});

test('ring: arithmetic mod 4', () => {
  for (const a of states) {
    equal(turnBack(turn(a)), a);
    equal(turn(turn(a)), opposite(a));                      // 四半回転 2 回で半回転
    equal(add(a, negate(a)), W);
    equal(turn(a), add(a, X));
    for (const b of states) {
      equal(subtract(a, b), add(a, negate(b)));
      equal(add(subtract(a, b), b), a);
    }
  }
  equal(multiply(Y, Y), W);                                 // 2·2 = 0: 零因子
  deepEqual(states.filter(b => multiply(Y, b) === X), []);  // mod 4 では Y に逆数が無い
});

// 値の割り当ては W 偽・X どちらでもない・Y 両方・Z 真（解釈の一例）
test("Belnap's FOUR", () => {
  const compose = (f, g) => states.map(x => f(g(x)));
  deepEqual(compose(notBelnap, conflate), states.map(not)); // 否定 2 つを続けると not
  deepEqual(compose(conflate, notBelnap), states.map(not));
  for (const a of states) {
    equal(notBelnap(notBelnap(a)), a);
    equal(conflate(conflate(a)), a);
    for (const b of states) {
      equal(notBelnap(and(a, b)), or(notBelnap(a), notBelnap(b)));               // ド・モルガン則
      equal(conflate(and(a, b)), and(conflate(a), conflate(b)));                 // conflation は真理の順序を保ち
      equal(conflate(consensus(a, b)), gullibility(conflate(a), conflate(b)));   // 情報の順序を逆にする
      equal(notBelnap(consensus(a, b)), consensus(notBelnap(a), notBelnap(b)));  // 否定は情報の順序を保つ
      equal(consensus(a, gullibility(a, b)), a);                                 // 吸収律
      for (const c of states) {                                                  // 4 つの演算は互いに分配する
        for (const p of [and, or, consensus, gullibility]) {
          for (const q of [and, or, consensus, gullibility]) equal(p(a, q(b, c)), q(p(a, b), p(a, c)));
        }
      }
    }
  }
  deepEqual([and(NEITHER, BOTH), or(NEITHER, BOTH)], [FALSE, TRUE]);
  deepEqual([consensus(FALSE, TRUE), gullibility(FALSE, TRUE)], [NEITHER, BOTH]);
  // 上の桁は「真だと告げられた」、下の桁は「偽だと告げられていない」
  deepEqual(states.map(x => [high(x), low(x)]), [[0, 0], [0, 1], [1, 0], [1, 1]]);
  // 組の中の相手に入れ替えると、真理の順序と情報の順序が入れ替わる
  // 菱形の四半回転 W→X→Z→Y→W でも入れ替わり、この回転 2 回で not になる
  const quarter = x => conjugate(turn(conjugate(x)));
  deepEqual(states.map(quarter), [X, Z, W, Y]);
  // 3 通りの組分けのそれぞれに四半回転がある: turn は 2 回で opposite、W→Y→X→Z→W は 2 回で partner
  const quarterPartner = x => conflate(turn(conflate(x)));
  deepEqual(states.map(quarterPartner), [Y, Z, X, W]);
  for (const a of states) {
    equal(quarterPartner(quarterPartner(a)), partner(a));
    equal(quarter(quarter(a)), not(a));
    for (const b of states) {
      equal(consensus(a, b), partner(and(partner(a), partner(b))));
      equal(gullibility(a, b), partner(or(partner(a), partner(b))));
      equal(quarter(and(a, b)), consensus(quarter(a), quarter(b)));
      equal(quarter(or(a, b)), gullibility(quarter(a), quarter(b)));
    }
  }
});

test('false, neither, true and false, both, true each behave as false, null, true of trit-logic', () => {
  for (const middle of [NEITHER, BOTH]) {
    const three = [TRUE, middle, FALSE]; // true, null, false
    const sub = op => three.map(a => three.map(b => op(a, b)));
    deepEqual(three.map(notBelnap), [FALSE, middle, TRUE]);
    deepEqual(sub(and), [[TRUE, middle, FALSE], [middle, middle, FALSE], [FALSE, FALSE, FALSE]]);
    deepEqual(sub(or), [[TRUE, TRUE, TRUE], [TRUE, middle, middle], [TRUE, middle, FALSE]]);
  }
  // trit-logic の consensus（同じならその値、違えば null）は、null を「どちらでもない」と読んだもの
  const three = [TRUE, NEITHER, FALSE];
  deepEqual(three.map(a => three.map(b => consensus(a, b))), three.map(a => three.map(b => (a === b ? a : NEITHER))));
});

// https://en.wikipedia.org/wiki/Four-valued_logic の Belnap の表（並びは N F T B）
test("reproduces Belnap's tables as printed on Wikipedia", () => {
  const [N, F, T, B] = [NEITHER, FALSE, TRUE, BOTH];
  const paper = [N, F, T, B];
  const tableOf = op => paper.map(a => paper.map(b => op(a, b)));
  deepEqual(tableOf(and), [[N, F, N, F], [F, F, F, F], [N, F, T, B], [F, F, B, B]]);
  deepEqual(tableOf(or), [[N, N, T, T], [N, F, T, B], [T, T, T, T], [T, B, T, B]]);
  deepEqual([notBelnap(B), notBelnap(N)], [B, N]);
  // 同じ頁の 2 ビット表現 01=T・10=F・00=N・11=B では、桁ごとの大小が情報の順序になる
  const bits = { [N]: 0b00, [T]: 0b01, [F]: 0b10, [B]: 0b11 };
  for (const a of states) {
    for (const b of states) {
      equal(bits[consensus(a, b)], bits[a] & bits[b]);
      equal(bits[gullibility(a, b)], bits[a] | bits[b]);
    }
  }
});

// Verilog（IEEE 1364）の 0・1・x・z。z を NEITHER、x を BOTH に当てる（解釈の一例）
test('Verilog: wire resolution is gullibility, gates read z as x', () => {
  const [v0, v1, vx, vz] = [FALSE, TRUE, BOTH, NEITHER];
  const order = [v0, v1, vx, vz];
  // 複数のドライバがつながった wire の値: 0 と 1 がぶつかれば x、z は相手の値に譲る
  deepEqual(order.map(a => order.map(b => gullibility(a, b))), [
    [v0, vx, vx, v0], [vx, v1, vx, v1], [vx, vx, vx, vx], [v0, v1, vx, vz],
  ]);
  // ゲートは入力の z を x として読む。その上で and・or・notBelnap が Verilog の表になる
  const read = a => (a === vz ? vx : a);
  const gate = op => order.map(a => order.map(b => op(read(a), read(b))));
  deepEqual(gate(and), [[v0, v0, v0, v0], [v0, v1, vx, vx], [v0, vx, vx, vx], [v0, vx, vx, vx]]);
  deepEqual(gate(or), [[v0, v1, vx, vx], [v1, v1, v1, v1], [vx, v1, vx, vx], [vx, v1, vx, vx]]);
  deepEqual(order.map(a => notBelnap(read(a))), [v1, v0, vx, vx]);
});

test('field GF(4): every value except W has an inverse', () => {
  deepEqual([X, Y, Z].map(inverseGalois), [X, Z, Y]);
  deepEqual(states.map(a => [X, Y, Z].map(b => divideGalois(a, b))), [[0, 0, 0], [1, 3, 2], [2, 1, 3], [3, 2, 1]]);
  throws(() => inverseGalois(W), RangeError);
  throws(() => inverseGalois(-0), RangeError);
  deepEqual([X, Y, Z].map(x => multiplyGalois(Y, x)), [Y, Z, X]); // Y を掛けると X→Y→Z→X と巡り、W は動かない
  equal(xor(Y, X), Z);                                            // ω² = ω + 1
  for (const a of states) {
    throws(() => divideGalois(a, W), RangeError);
    equal(xor(a, a), W);                                          // 標数 2: 自分を足すと 0
    equal(conjugate(a), multiplyGalois(a, a));                    // 共役は 2 乗
    equal(conjugate(a) === a, a === W || a === X);                // 共役で動かないのは W と X だけ
    deepEqual([W, X].includes(xor(a, conjugate(a))), true);       // トレースとノルムは W か X
    deepEqual([W, X].includes(multiplyGalois(a, conjugate(a))), true);
    for (const b of states) {
      equal(multiplyGalois(a, b), multiplyGalois(b, a));
      equal(conjugate(xor(a, b)), xor(conjugate(a), conjugate(b)));
      equal(conjugate(multiplyGalois(a, b)), multiplyGalois(conjugate(a), conjugate(b)));
      if (b !== W) {
        equal(multiplyGalois(b, inverseGalois(b)), X);
        equal(multiplyGalois(divideGalois(a, b), b), a);
        equal(inverseGalois(b), conjugate(b));
      }
      const d = xor(a, b), cube = multiplyGalois(d, multiplyGalois(d, d));
      equal(xor(X, cube), Number(a === b));                       // 指示関数 1 + (a + b)³
      for (const c of states) {
        equal(multiplyGalois(a, xor(b, c)), xor(multiplyGalois(a, b), multiplyGalois(a, c)));
        equal(multiplyGalois(multiplyGalois(a, b), c), multiplyGalois(a, multiplyGalois(b, c)));
      }
    }
  }
  // W と X だけを使うと二値: 2 つの掛け算と and・min が同じになる
  for (const a of [W, X]) {
    for (const b of [W, X]) deepEqual([multiplyGalois(a, b), multiply(a, b), min(a, b)], Array(3).fill(and(a, b)));
  }
});

// 基底を W=1・X=i・Y=j・Z=k と読む（解釈の一例）。積は 符号 × 軸
test('quaternion units: the axis of a product is xor, the sign is quaternionSign', () => {
  const product = (p, q) => {
    const out = [0, 0, 0, 0];
    for (const a of states) for (const b of states) out[xor(a, b)] += quaternionSign(a, b) * p[a] * q[b];
    return out;
  };
  const hamilton = ([w1, x1, y1, z1], [w2, x2, y2, z2]) => [
    w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2,
    w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2,
    w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2,
    w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2,
  ];
  const samples = [[1, 2, 3, 4], [5, -6, 7, -8], [0, 1, 0, 0], [0, 0, 1, 0], [2, 0, -3, 1], [-1, 4, 4, -9]];
  for (const p of samples) for (const q of samples) deepEqual(product(p, q), hamilton(p, q));
  // 複素数 2 つの組として: (w + xi) + (y + zi)j。(a + bj)(c + dj) = (ac − b·conj(d)) + (ad + b·conj(c))j
  const times = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c];
  const conj = ([a, b]) => [a, -b];
  const minus = ([a, b], [c, d]) => [a - c, b - d];
  const plus = ([a, b], [c, d]) => [a + c, b + d];
  for (const p of samples) {
    for (const q of samples) {
      const [a, b, c, d] = [p.slice(0, 2), p.slice(2), q.slice(0, 2), q.slice(2)];
      deepEqual([...minus(times(a, c), times(b, conj(d))), ...plus(times(a, d), times(b, conj(c)))], hamilton(p, q));
    }
  }
  for (const a of states) {
    equal(quaternionSign(W, a), 1);
    equal(quaternionSign(a, a), a === W ? 1 : -1);                        // i² = j² = k² = −1
    for (const b of states) {
      const commute = a === W || b === W || a === b;                      // 違う 2 つの虚軸は反交換する
      equal(quaternionSign(a, b) * quaternionSign(b, a), commute ? 1 : -1);
      for (const c of states) {                                           // 結合律
        equal(quaternionSign(a, b) * quaternionSign(xor(a, b), c), quaternionSign(b, c) * quaternionSign(a, xor(b, c)));
      }
    }
  }
  deepEqual([quaternionSign(X, Y), xor(X, Y)], [1, Z]);                   // ij = k
});

test('rejects anything other than the integers 0 to 3', () => {
  for (const input of [undefined, null, true, -1, 4, 1.5, '1', NaN, Infinity, 1n, {}, [1]]) {
    for (const [op] of [...Object.values(unaryTables), [inverseGalois]]) throws(() => op(input), RangeError);
    for (const [op] of [...Object.values(binaryTables), [divideGalois], [quaternionSign]]) {
      throws(() => op(1, input), RangeError);
      throws(() => op(input, 1), RangeError);
    }
    for (const args of [[input, 1, 1], [1, input, 1], [1, 1, input]]) throws(() => median(...args), RangeError);
  }
  deepEqual([not(3), and(-0, -0), xor(-0, -0), min(-0, 0), multiply(-0, 3), negate(-0), median(-0, -0, -0), low(-0)],
    [0, 0, 0, 0, 0, 0, 0, 0]);
});

// 1 入力の関数 4^4 = 256 個のうち、いくつ作れるか
test('which operations build every unary function', () => {
  const closure = (unaries, binaries) => {
    const seen = new Map([[states.join(''), states]]);
    const queue = [states];
    const add = f => { const key = f.join(''); if (!seen.has(key)) { seen.set(key, f); queue.push(f); } };
    while (queue.length) {
      const f = queue.pop();
      for (const unary of unaries) add(f.map(unary));
      for (const g of [...seen.values()]) for (const binary of binaries) add(f.map((x, i) => binary(x, g[i])));
    }
    return seen.size;
  };
  equal(closure([turn], [max]), 4 ** 4);                    // Post の定理
  equal(closure([turn], [and]), 64);                        // 下の桁が同じ値を、下の桁が同じ値へ写す関数だけ
  // 体の和と積と定数（多項式）。定数が X だけだと、共役と入れ替えられる 16 個にとどまる
  equal(closure([x => xor(x, X), x => multiplyGalois(x, Y)], [xor, multiplyGalois]), 4 ** 4);
  equal(closure([x => xor(x, X)], [xor, multiplyGalois]), 16);
  equal(closure([not], [and]), 4);                          // そのまま・not・W・Z だけ
  equal(closure([not], [min]), 4);
  equal(closure([notBelnap, conflate], [and, or, consensus, gullibility]), 4 ** 4); // Belnap の 6 つの演算
});
