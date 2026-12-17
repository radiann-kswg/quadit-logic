#!/usr/bin/env node
// Evaluate a four-valued (W, X, Y, Z) expression with the package's own functions.
// Usage: node quadit-eval.mjs "<expression>" [name=0..3|W..Z|false..true|fire..brick|火風水形 ...] [--json]
// Variables left unassigned are enumerated as a table over W X Y Z. The letters w, x, y, z are
// values, so name variables a, b, c and so on.
import { realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import * as quadit from '../../../js/quadit.js';

const MAX_FREE_VARIABLES = 3;
const STATES = [0, 1, 2, 3];
const LETTERS = 'WXYZ';
const VALUES = Object.fromEntries(STATES.flatMap(x =>
  [[String(x), x], [LETTERS[x].toLowerCase(), x], [['false', 'neither', 'both', 'true'][x], x],
    [['fire', 'air', 'water', 'brick'][x], x], ['火風水形'[x], x]]));
// Every function of the package by its own name (case-insensitive), plus the Japanese names.
const FUNCTIONS = {
  ...Object.fromEntries(Object.keys(quadit).filter(name => typeof quadit[name] === 'function')
    .map(name => [name.toLowerCase(), name])),
  否定: 'not', 論理積: 'and', 論理和: 'or', 排他的論理和: 'xor', 含意: 'implies',
  相手: 'partner', 向かい: 'opposite', 小: 'min', 大: 'max', 中央値: 'median',
  和: 'add', 差: 'subtract', 積: 'multiply', 反数: 'negate', 共役: 'conjugate',
};
const INFIX = {
  '+': quadit.add,
  '-': quadit.subtract,
  '*': quadit.multiply,
  '&': quadit.and,
  '^': quadit.xor,
  '|': quadit.or,
};

export class QuaditSyntaxError extends Error {}
// V8 reports a stack overflow as a RangeError. An expression too long or nested too deep for the stack
// is an input error: it must not be read as a row without a value, nor end as a crash.
const tooDeep = error => error instanceof RangeError && /call stack/i.test(error.message);

// null marks a result that does not exist (a division by W). A sign is the result of quaternionSign.
export const label = (x, sign = false) => (x === null ? '—' : sign ? (x > 0 ? '+1' : '−1') : `${x} ${LETTERS[x]}`);

function tokenize(source) {
  const tokens = [];
  let i = 0;
  while (i < source.length) {
    if (/\s/.test(source[i])) { i++; continue; }
    if ('+-*&^|~(),'.includes(source[i])) { tokens.push({ type: source[i++] }); continue; }
    const word = /^[\p{L}\p{N}_]+/u.exec(source.slice(i));
    if (!word) throw new QuaditSyntaxError(`Unexpected character "${source[i]}" at ${i}`);
    const lower = word[0].toLowerCase();
    if (Object.hasOwn(VALUES, lower)) tokens.push({ type: 'VALUE', value: VALUES[lower] });
    else if (/^\p{N}/u.test(lower)) throw new QuaditSyntaxError(`"${word[0]}" is not a value from 0 to 3`);
    else tokens.push({ type: 'NAME', name: word[0] });
    i += word[0].length;
  }
  return tokens;
}

// Grammar, loosest first: or := xor ("|" xor)*, xor := and ("^" and)*, and := sum ("&" sum)*,
// sum := product (("+" | "-") product)*, product := unary ("*" unary)*, unary := "~" unary | atom,
// atom := VALUE | NAME | NAME "(" or ("," or)* ")" | "(" or ")"
export function parse(source) {
  const tokens = tokenize(source);
  let pos = 0;
  const peek = () => tokens[pos]?.type;
  const expect = type => {
    if (peek() !== type) throw new QuaditSyntaxError(`Expected ${type} but found ${peek() ?? 'end of input'}`);
    return tokens[pos++];
  };
  const binary = (types, next) => () => {
    let node = next();
    while (types.includes(peek())) node = { fn: INFIX[tokens[pos++].type], args: [node, next()] };
    return node;
  };
  const atom = () => {
    const token = tokens[pos];
    if (!token) throw new QuaditSyntaxError('Unexpected end of input');
    pos++;
    if (token.type === 'VALUE') return { value: token.value };
    if (token.type === '(') { const inner = expression(); expect(')'); return inner; }
    if (token.type !== 'NAME') throw new QuaditSyntaxError(`Unexpected ${token.type}`);
    if (peek() !== '(') return { name: token.name };
    const key = token.name.toLowerCase();
    const fn = Object.hasOwn(FUNCTIONS, key) ? quadit[FUNCTIONS[key]] : undefined;
    if (!fn) throw new QuaditSyntaxError(`Unknown function ${token.name}`);
    const args = [];
    do { pos++; args.push(expression()); } while (peek() === ',');
    expect(')');
    if (args.length !== fn.length) throw new QuaditSyntaxError(`${token.name} takes ${fn.length} argument(s)`);
    return { fn, args };
  };
  const unary = () => (peek() === '~' ? (pos++, { fn: quadit.not, args: [unary()] }) : atom());
  const expression = [['*'], ['+', '-'], ['&'], ['^'], ['|']].reduce((next, types) => binary(types, next), unary);
  const tree = expression();
  if (pos < tokens.length) throw new QuaditSyntaxError(`Unexpected ${peek()} after expression`);
  const nested = node => (node.args ?? []).some(arg => arg.fn === quadit.quaternionSign || nested(arg));
  if (nested(tree)) throw new QuaditSyntaxError('quaternionSign gives a sign, not a value: use it as the whole expression');
  return tree;
}

export function variables(tree, found = new Set()) {
  if ('name' in tree) found.add(tree.name);
  for (const arg of tree.args ?? []) variables(arg, found);
  return [...found];
}

function requireAssignedValue(name, value) {
  if (!STATES.includes(value)) throw new QuaditSyntaxError(`Invalid assignment for ${name}: expected an integer from 0 (W) to 3 (Z)`);
}

export function evaluate(tree, env = {}) {
  if ('value' in tree) return tree.value;
  if ('name' in tree) {
    if (!Object.hasOwn(env, tree.name)) throw new QuaditSyntaxError(`Variable ${tree.name} has no value`);
    const value = env[tree.name];
    requireAssignedValue(tree.name, value);
    return value;
  }
  return tree.fn(...tree.args.map(arg => evaluate(arg, env)));
}

export function valueTable(source, assigned = {}) {
  const tree = parse(source);
  const free = variables(tree).filter(name => !Object.hasOwn(assigned, name));
  if (free.length > MAX_FREE_VARIABLES) {
    throw new QuaditSyntaxError(`Too many unassigned variables (${free.length} > ${MAX_FREE_VARIABLES})`);
  }
  const inputs = { ...assigned };
  for (const [name, value] of Object.entries(inputs)) requireAssignedValue(name, value);
  const rows = [];
  const walk = (index, env) => {
    if (index === free.length) {
      let result = null;
      try { result = evaluate(tree, env); } catch (error) { if (!(error instanceof RangeError) || tooDeep(error)) throw error; }
      rows.push({ inputs: { ...env }, result });
      return;
    }
    for (const state of STATES) walk(index + 1, { ...env, [free[index]]: state });
  };
  walk(0, inputs);
  return { variables: free, rows, sign: tree.fn === quadit.quaternionSign };
}

function parseAssignment(text) {
  const match = /^([\p{L}_][\p{L}\p{N}_]*)=(.*)$/u.exec(text);
  const value = match?.[2].toLowerCase();
  if (!match || !Object.hasOwn(VALUES, value) || Object.hasOwn(VALUES, match[1].toLowerCase())) {
    throw new QuaditSyntaxError(`Invalid assignment "${text}" (use name=0..3, W..Z or false|neither|both|true; w x y z are values)`);
  }
  return [match[1], VALUES[value]];
}

function main(argv) {
  const json = argv.includes('--json');
  const args = argv.filter(arg => arg !== '--json');
  if (args.length === 0 || args[0] === '--help' || args[0] === '-h') {
    console.log('Usage: node quadit-eval.mjs "<expression>" [name=0..3|W..Z|false|neither|both|true ...] [--json]');
    console.log('Values: 0 W false, 1 X neither, 2 Y both, 3 Z true. Name variables a, b, c (w x y z are values).');
    console.log('Infix: ~ (not), * + - (mod 4), & (and), ^ (xor), | (or), parentheses. * binds tightest, | loosest.');
    console.log('Functions: not 否定, and 論理積, or 論理和, xor 排他的論理和, nand, nor, xnor, implies 含意,');
    console.log('           high, low, partner 相手, opposite 向かい, min 小, max 大, nmin, nmax, median 中央値,');
    console.log('           impliesLukasiewicz, andLukasiewicz, orLukasiewicz, impliesGodel, impliesSugihara,');
    console.log('           turn, turnBack, add 和, subtract 差, negate 反数, multiply 積,');
    console.log('           notBelnap, conflate, consensus, gullibility,');
    console.log('           multiplyGalois, inverseGalois, divideGalois (— where undefined), conjugate 共役,');
    console.log('           quaternionSign (+1 or −1; only as the whole expression).');
    return args.length === 0 ? 2 : 0;
  }
  try {
    const assigned = Object.fromEntries(args.slice(1).map(parseAssignment));
    const table = valueTable(args[0], assigned);
    if (json) {
      console.log(JSON.stringify({ expression: args[0], assigned, ...table }));
    } else if (table.variables.length === 0) {
      if (table.rows[0].result !== null) console.log(label(table.rows[0].result, table.sign));
    } else {
      // A line break in the expression would break the table.
      const header = [...table.variables, args[0].replace(/\s*[\r\n]+\s*/g, ' ').replaceAll('|', '\\|')];
      console.log(`| ${header.join(' | ')} |`);
      console.log(`|${header.map(() => ' --- |').join('')}`);
      for (const row of table.rows) {
        const cells = [...table.variables.map(name => label(row.inputs[name])), label(row.result, table.sign)];
        console.log(`| ${cells.join(' | ')} |`);
      }
    }
    // A closed expression without a value ends with exit code 2 in either format. JSON has printed its row (result: null).
    if (table.variables.length === 0 && table.rows[0].result === null) throw new QuaditSyntaxError('The expression divides by 0 (W) and has no value');
    return 0;
  } catch (error) {
    if (tooDeep(error)) error = new QuaditSyntaxError('The expression is too long or nested too deep');
    if (!(error instanceof QuaditSyntaxError)) throw error;
    console.error(`quadit-eval: ${error.message}`);
    return 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  process.exitCode = main(process.argv.slice(2));
}
