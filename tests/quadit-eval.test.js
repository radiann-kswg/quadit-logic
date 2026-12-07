import { deepEqual, equal, throws } from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import { QuaditSyntaxError, evaluate, parse, valueTable } from '../skills/quadit-logic/scripts/quadit-eval.mjs';

const script = fileURLToPath(new URL('../skills/quadit-logic/scripts/quadit-eval.mjs', import.meta.url));
const run = (...args) => spawnSync(process.execPath, [script, ...args], { encoding: 'utf8' });

test('evaluates values, functions and infix operators', () => {
  equal(evaluate(parse('3 + 2')), 1);
  equal(evaluate(parse('Z + y')), 1);
  equal(evaluate(parse('1 - 3')), 2);
  equal(evaluate(parse('1 + 2 * 3')), 3);
  equal(evaluate(parse('(1 + 2) * 3')), 1);
  equal(evaluate(parse('X ^ Y')), 3);
  equal(evaluate(parse('X & Y | Z ^ X')), 2);        // (X & Y) | (Z ^ X)
  equal(evaluate(parse('~X & Z')), 2);
  equal(evaluate(parse('~~x')), 1);
  equal(evaluate(parse('1 + 1 & 2')), 2);            // (1 + 1) & 2
  equal(evaluate(parse('and(neither, both)')), 0);
  equal(evaluate(parse('impliesSugihara(X, X) + impliesSugihara(Y, X)')), 3);
  equal(evaluate(parse('論理和(Neither, BOTH)')), 3);
  equal(evaluate(parse('opposite(fire)')), 2);       // 火の対極は水
  equal(evaluate(parse('turn(形)')), 0);             // 形の次は火
  equal(evaluate(parse('相手(水) ^ 風 | brick')), 3); // (形 xor 風) or 形 = 水 or 形 = 形
  equal(evaluate(parse('notBelnap(true) + NOT(false)')), 3);
  equal(evaluate(parse('partner(opposite(w))')), 3);
  equal(evaluate(parse('multiplyGalois(y, y) - multiply(y, y)')), 3);
  equal(evaluate(parse('median(w, z, y)')), 2);
  equal(evaluate(parse('quaternionSign(x, y)')), 1);
  equal(evaluate(parse('quaternionSign(y, x)')), -1);
});

test('enumerates unassigned variables over W to Z', () => {
  const { variables, rows } = valueTable('a + b', { a: 3 });
  deepEqual(variables, ['b']);
  deepEqual(rows.map(row => row.result), [3, 0, 1, 2]);
  equal(valueTable('xor(a, b)').rows.length, 16);
  deepEqual(valueTable('a | ~a').rows.map(row => row.result), [3, 3, 3, 3]);
  deepEqual(valueTable('divideGalois(1, b)').rows.map(row => row.result), [null, 1, 3, 2]);
  deepEqual(valueTable('quaternionSign(a, a)').rows.map(row => row.result), [1, -1, -1, -1]);
  equal(valueTable('quaternionSign(a, b)').sign, true);
  equal(valueTable('a').sign, false);
});

test('rejects malformed input', () => {
  for (const source of ['', 'a +', '(a', 'a b', 'a % b', '4', '12', 'foo(a)', 'add(a)', 'not(a, b)', 'constructor(a)',
    'TRUE(a)', 'median(a, b)', 'quaternionSign(a, b) + 1', 'not(quaternionSign(a, b))', '~']) {
    throws(() => valueTable(source), QuaditSyntaxError);
  }
  throws(() => valueTable('a+b+c+d'), QuaditSyntaxError);
  equal(valueTable('constructor').rows.length, 4);
});

test('CLI prints a result, a table, JSON and exit codes', () => {
  equal(run('X ^ Y').stdout.trim(), '3 Z');
  equal(run('quaternionSign(Y, X)').stdout.trim(), '−1');
  const table = run('a * b', 'b=Y').stdout.trim().split(/\r?\n/);
  deepEqual(table, ['| a | a * b |', '| --- | --- |', '| 0 W | 0 W |', '| 1 X | 2 Y |', '| 2 Y | 0 W |', '| 3 Z | 2 Y |']);
  equal(run('a | b', 'b=W').stdout.split(/\r?\n/)[0], '| a | a \\| b |');
  equal(run('quaternionSign(a, Z)').stdout.trim().split(/\r?\n/)[5], '| 3 Z | −1 |');
  equal(run('divideGalois(a, b)', 'a=X').stdout.trim().split(/\r?\n/)[2], '| 0 W | — |');
  deepEqual(JSON.parse(run('turn(a)', 'a=true', '--json').stdout).rows, [{ inputs: { a: 3 }, result: 0 }]);
  deepEqual(JSON.parse(run('inverseGalois(a)', 'a=0', '--json').stdout).rows, [{ inputs: { a: 0 }, result: null }]);
  equal(run('inverseGalois(W)').status, 2);
  equal(run('a +').status, 2);
  equal(run('a', 'a=4').status, 2);
  equal(run('a', 'x=1').status, 2);
  equal(run().status, 2);
  equal(run('--help').status, 0);
});
