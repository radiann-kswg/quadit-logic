
// ---- 図15 式評価で式を読む ----
// 結び付きの強さと例の木は、skills/quadit-logic/scripts/quadit-eval.mjs の parse・evaluate を実行して作る
const LADDER = [['~a', 'not', '否定'], ['a * b', 'multiply', '積'], ['a + b　a - b', 'add・subtract', '和・差'], ['a & b', 'and', '論理積'], ['a ^ b', 'xor', '排他的論理和'], ['a | b', 'or', '論理和']];
const SYM = ['*', '+', '&', '^', '|'];
{ const same = (p, q) => assert.deepEqual(results(p), results(q), `${p} = ${q}`);
  // 強い記号ほど先に結び付き、括弧の位置で結果が変わる組がある
  for (let i = 0; i < SYM.length; i++) for (let j = i + 1; j < SYM.length; j++) {
    const [s, t] = [SYM[i], SYM[j]];
    same(`a ${t} b ${s} c`, `a ${t} (b ${s} c)`); same(`a ${s} b ${t} c`, `(a ${s} b) ${t} c`);
    assert.notDeepEqual(results(`a ${t} b ${s} c`), results(`(a ${t} b) ${s} c`), `${s} ${t}`);
  }
  for (const s of SYM) same(`~a ${s} b`, `(~a) ${s} b`);
  same('a - b + c', '(a - b) + c'); same('a - b - c', '(a - b) - c'); // 同じ強さは左から
  for (const [a, fn] of [['~a', 'not'], ['a * b', 'multiply'], ['a & b', 'and'], ['a ^ b', 'xor'], ['a | b', 'or']]) same(a, `${fn}(${a.includes('b') ? 'a, b' : 'a'})`);
}
const EXPR = 'y ^ x & z + x', LEFT = '((y ^ x) & z) + x';
const exprTree = parse(EXPR);
const SIGN = { xor: '^', and: '&', or: '|', add: '+', subtract: '-', multiply: '*', not: '~' };
assert.equal(evaluate(exprTree), Q.xor(Y, Q.and(X, Q.add(Z, X))));
assert.notEqual(evaluate(exprTree), results(LEFT)[0]);
function treeSvg(tree) {
  const nodes = []; let leaf = 0;
  const walk = (t, d) => {
    const k = { t, d, v: evaluate(t) };
    if (t.args) { k.kids = t.args.map(a => walk(a, d + 1)); k.x = k.kids.reduce((s, c) => s + c.x, 0) / k.kids.length; } else k.x = leaf++;
    nodes.push(k); return k;
  };
  walk(tree, 0);
  const X0 = 52, DX = 112, Y0 = 34, DY = 84, at = n => [X0 + n.x * DX, Y0 + n.d * DY];
  let s = '';
  for (const n of nodes) if (n.kids) for (const c of n.kids) { const [x1, y1] = at(n), [x2, y2] = at(c); s += `<path d="M ${f1(x1)} ${f1(y1 + 17)} L ${f1(x2)} ${f1(y2 - (c.kids ? 17 : 19))}" stroke="${RULE}" stroke-width="2" fill="none"></path>`; }
  for (const n of nodes) {
    const [x, y] = at(n);
    if (!n.kids) { s += node(n.v, x, y, 19); continue; }
    s += `<rect x="${f1(x - 40)}" y="${f1(y - 17)}" width="80" height="34" rx="17" fill="#ffffff" stroke="${INK}" stroke-width="1.5"></rect>`;
    s += label(SIGN[n.t.fn.name], x - 22, y + 6, { mono: true, fs: 17, color: INK, weight: 700 }) + label(n.t.fn.name, x + 8, y + 5, { mono: true, fs: 12 });
    s += label('=', x + 52, y + 5, { fs: 14 }) + node(n.v, x + 74, y, 14);
  }
  const w = X0 + Math.max(...nodes.map(n => n.x)) * DX + 60, h = Y0 + Math.max(...nodes.map(n => n.d)) * DY + 28;
  return svg(f1(w), h, `${EXPR} を読んだ木。z + x が W、x & W が W、y ^ W が Y で、答えは Y`, s);
}
function treeSteps(tree) {
  const steps = [];
  const walk = t => { if (!t.args) return evaluate(t); const vs = t.args.map(walk); const v = evaluate(t); steps.push(`${vs.length === 1 ? `${SIGN[t.fn.name]}${N[vs[0]]}` : `${N[vs[0]]} ${SIGN[t.fn.name]} ${N[vs[1]]}`} = ${N[v]}`); return v; };
  walk(tree);
  return `<div style="font-family: ${MONO}; font-size: 15px; line-height: 28px">${steps.map((t, i) => `<span style="color: ${SUB}">${i + 1}.</span> ${esc(t)}`).join('<br>')}</div>`;
}
function ladder() {
  const bar = i => `<div style="height: 10px; width: ${120 - i * 20}px; border-radius: 5px; background: ${i ? '#9aa1a8' : INK}"></div>`;
  return `<div style="display: grid; grid-template-columns: 120px 104px 112px 120px; gap: 10px 12px; align-items: center">${LADDER.map(([sym, fn, ja], i) => `${bar(i)}${mono(esc(sym), 15, INK, 700)}${mono(fn, 13, INK, 400)}<span style="font-size: 14px">${ja}</span>`).join('')}</div>`;
}
{ const cs = readFileSync(new URL('../../../unity/Runtime/QuaditLogic.cs', import.meta.url), 'utf8');
  assert.ok(cs.includes('ArgumentOutOfRangeException') && cs.includes('DivideByZeroException'));
  assert.throws(() => Q.and(X, 4), RangeError); assert.throws(() => Q.divideGalois(Y, W), RangeError);
  assert.throws(() => valueTable('and(x, 4)'), QuaditSyntaxError);
  assert.equal(valueTable('divideGalois(y, b)').rows[0].result, null);
}
function noValue() {
  const c = (s, bg = '#ffffff') => `<div style="min-height: 44px; display: flex; align-items: center; padding: 0 12px; background: ${bg}">${s}</div>`;
  const head = s => c(headText(s), PANEL);
  return `<div style="display: grid; grid-template-columns: 210px 150px 250px 236px; gap: 2px; border-radius: 8px; overflow: hidden">`
    + head('場合') + head('JavaScript') + head('C#') + head('式評価')
    + c(`<span style="font-size: 14px">0〜3 以外の値 ${code('and(X, 4)', 13)}</span>`, PANEL) + c(mono('RangeError')) + c(mono('ArgumentOutOfRangeException', 12)) + c('<span style="font-size: 14px">エラー（値ではない）</span>')
    + c(`<span style="font-size: 14px">W での割り算 ${code('divideGalois(Y, W)', 13)}</span>`, PANEL) + c(mono('RangeError')) + c(mono('DivideByZeroException', 12)) + c(`<span style="font-size: 14px">表のマスが「—」</span>`)
    + '</div>';
}
const expression = page({
  title: '式評価で式を読む',
  sub: '記号は強いものから先に結び付き、同じ強さは左から読む。値の無い計算は、言語ごとに決まった形で知らせる',
  body: row(36,
      col(14, h2('記号の結び付き', '上ほど強い'), ladder(), note(`強い記号が先に計算される。迷ったら括弧を書く。関数の形（${code('and(a, b)', 13)} など）は、どこに書いても同じ意味になる。`, 488)),
      col(10, h2(esc(EXPR), `答えは ${N[evaluate(exprTree)]}`), treeSvg(exprTree), treeSteps(exprTree), small(`左から順に ${esc(LEFT)} と読むと ${N[results(LEFT)[0]]}。読み方で答えが変わる`)))
    + card(col(12, serifH('値が無いとき', 17), noValue(), row(20, strip([['divideGalois(Y, x)', x => Q.divideGalois(Y, x)]], { w: 48, lw: 170 }), note('W の逆数は無い。JavaScript と C# は例外を投げ、式評価はそのマスだけ「—」にして表の残りを出す。', 420))), 1000),
  foot: `記号と日本語名は式評価（${code('skills/quadit-logic/scripts/quadit-eval.mjs')}）だけのもので、JavaScript と C# では関数で書く。結び付きの強さは、作図時に 3 つの変数の 64 通りすべてで、括弧を付けた式と照合している。`,
});

// ---- 図16 四句分別と DNA の塩基 ----
const BASE = ['A', 'C', 'G', 'T'], COMP = { A: 'T', T: 'A', C: 'G', G: 'C' };
const PURINE = ['A', 'G'], AMINO = ['A', 'C'], WEAK = ['A', 'T']; // WEAK: 水素結合 2 本（A・T）。C・G は 3 本
for (const v of V) {
  assert.equal(Q.partner(v), Q.xor(v, X)); assert.equal(Q.opposite(v), Q.xor(v, Y)); assert.equal(Q.not(v), Q.xor(v, Z));
  assert.equal(BASE[Q.not(v)], COMP[BASE[v]]);                                     // not は相補
  assert.equal(Q.low(v), +!PURINE.includes(BASE[v]));                               // 下の桁: プリン 0・ピリミジン 1
  assert.equal(Q.high(v), +!AMINO.includes(BASE[v]));                               // 上の桁: アミノ 0・ケト 1
  assert.equal(PURINE.includes(BASE[Q.opposite(v)]), PURINE.includes(BASE[v]));    // opposite はトランジション
  assert.notEqual(PURINE.includes(BASE[Q.partner(v)]), PURINE.includes(BASE[v]));  // partner はトランスバージョン
  assert.notEqual(BASE[Q.partner(v)], COMP[BASE[v]]);                                // そのうち相補でない方
  assert.equal(AMINO.includes(BASE[Q.partner(v)]), AMINO.includes(BASE[v]));        // partner はアミノ・ケトを保つ
  assert.equal(WEAK.includes(BASE[Q.not(v)]), WEAK.includes(BASE[v]));              // not は結合の本数を保つ
}
const CATU = ['無', '非有非無', '亦有亦無', '有'], FDE = ['f', 'n', 'b', 't'];
for (const v of V) {
  assert.equal(Q.high(v), +(v === Y || v === Z));   // 上の桁 1: 有を含む（亦有亦無・有）
  assert.equal(Q.low(v), +!(v === W || v === Y));   // 下の桁 0: 無を含む（無・亦有亦無）
  assert.equal(Q.notBelnap(v), [Z, X, Y, W][v]);    // 否定は有と無を入れ替え、亦有亦無と非有非無は動かさない
  assert.equal(Q[TRUTH[v]], v);
}
function readingSquare(names, sub, edges, aria) {
  const P = square(146, 60, 156, 150), r = 22;
  let s = [60, 210].map(y => `<rect x="104" y="${y - 38}" width="240" height="76" rx="38" fill="${PANEL}"></rect>`).join('') + edges(P, r);
  for (const v of V) {
    s += node(v, ...P[v], r);
    const [x, y] = P[v], right = v & 1, lx = x + (right ? 32 : -32), anchor = right ? 'start' : 'end';
    s += label(names[v], lx, y + 2, { anchor, fs: 19, color: C[v].fg, weight: 700 }) + label(sub[v], lx, y + 20, { anchor, fs: 12 });
  }
  return svg(450, 270, aria, s);
}
const tag2 = (t, x, y, w) => `<rect x="${x - w / 2}" y="${y - 16}" width="${w}" height="24" rx="6" fill="#ffffff"></rect>` + label(t, x, y + 1, { mono: true, fs: 13, color: INK, weight: 600 });
const catuSvg = readingSquare(CATU, TRUTH.map((t, v) => `${FDE[v]}　${t}`),
  (P, r) => swap(P[W], P[Z], r) + tag2('notBelnap', 224, 141, 92),
  '四句分別を 2 行 2 列に置いた図。左上 無、右上 非有非無、左下 亦有亦無、右下 有。斜めの矢印が否定 notBelnap で、無と有を入れ替える');
const dnaSvg = readingSquare(BASE, ['アデニン', 'シトシン', 'グアニン', 'チミン'],
  (P, r) => swap(P[W], P[X], r) + swap(P[Y], P[Z], r) + swap(P[W], P[Y], r) + swap(P[X], P[Z], r) + swap(P[W], P[Z], r, { dash: true, color: '#7d858d' }) + swap(P[X], P[Y], r, { dash: true, color: '#7d858d' })
    + label('partner', 224, 48, { mono: true, color: INK, weight: 600 }) + label('partner', 224, 198, { mono: true, color: INK, weight: 600 })
    + label('opposite', 136, 140, { anchor: 'end', mono: true, color: INK, weight: 600 }) + label('opposite', 312, 140, { anchor: 'start', mono: true, color: INK, weight: 600 })
    + tag2('not', 224, 141, 44),
  'DNA の塩基を 2 行 2 列に置いた図。左上 A、右上 C、左下 G、右下 T。横の矢印 partner が相補でないトランスバージョン、縦の矢印 opposite がトランジション、斜めの破線 not が相補');
const SUBST = ['そのまま', 'partner', 'opposite', 'not'];
const substHead = v => `<span style="display: inline-flex; flex-direction: column; align-items: center; gap: 2px">${chip(v, { fs: 14 })}<span style="font-family: ${MONO}; font-size: 11px; color: ${SUB}">${SUBST[v]}</span></span>`;
const readings = page({
  title: '論理の外の読み方（3）四句分別と DNA の塩基',
  sub: '解釈の一例。同じ 2 つの桁が、四句分別では「有を含むか・無を含むか」、塩基では「アミノかケトか・プリンかピリミジンか」になる',
  body: rowS(20,
      card(col(10, serifH('四句分別（有・無・亦有亦無・非有非無）', 17), catuSvg, small('上の桁 1 は「有」を含む（亦有亦無・有）、下の桁 0 は「無」を含む（無・亦有亦無）'), note(`Belnap の読み方と同じ割り当てで、G. Priest は FDE の t・f・b・n で扱う。否定 ${code('notBelnap')} は有と無を入れ替え、亦有亦無と非有非無は否定しても変わらない。`, 450)), 490),
      card(col(10, serifH('DNA の塩基（A・C・G・T）', 17), dnaSvg, small('上の桁はアミノ（A・C）0・ケト（G・T）1、下の桁はプリン（A・G）0・ピリミジン（C・T）1'), note(`${code('not')} は相補（A↔T、C↔G。水素結合の本数を保つ）、${code('opposite')} はトランジション（A↔G、C↔T）、${code('partner')} は相補でないトランスバージョン（A↔C、G↔T）。`, 450)), 490))
    + card(row(28, col(8, h2('置換を続けると xor', '行の置換のあとに列の置換'), table(Q.xor, { w: 76, h: 46, heads: substHead, show: r => ({ inner: substHead(r), bg: C[r].bg }) })),
        col(10, serifH('木村の 3 置換型モデル（K3ST）', 17), note(`塩基の置換を「そのまま・トランジション・2 種類のトランスバージョン」の 4 つに分けると、2 つを続けた結果は ${code('xor')} の表になる。K3ST はこの群（ℤ/2 × ℤ/2）を使う。`, 520), note(`${code('partner')}・${code('opposite')}・${code('not')} は X・Y・Z との ${code('xor')} なので、どの塩基から始めても同じ表になる。`, 520))), 1000),
  foot: '出典: G. Priest, "The Logic of the Catuskoti"（2010）、M. Casanellas・J. Fernández-Sánchez, "Geometry of the Kimura 3-parameter model"。アミノ（A・C）とケト（G・T）、プリン（A・G）とピリミジン（C・T）は塩基の化学的な分類。どれも読み方の一例で、論理の値と演算は変わらない。',
});

// ---- 図17 ファイルの地図 ----
// パッケージの置き場所と確かめ方。書いた関係は下の assert でリポジトリのファイルから確かめる
const repo = rel => new URL(`../../../${rel}`, import.meta.url);
const pkg = JSON.parse(readFileSync(repo('package.json'), 'utf8'));
const TESTS = ['tests/quadit.test.js', 'tests/quadit-eval.test.js', 'tests/readme.test.js', 'cheatsheat/tests/radix.test.mjs'];
{ for (const t of TESTS) assert.ok(pkg.scripts.test.includes(t), t);
  assert.equal(pkg.exports, './js/quadit.js');
  assert.ok(readFileSync(repo('skills/quadit-logic/scripts/quadit-eval.mjs'), 'utf8').includes("from '../../../js/quadit.js'"));
  assert.ok(readFileSync(repo('dotnet/RadianN.QuaditLogic.csproj'), 'utf8').includes('../unity/Runtime/QuaditLogic.cs'));
  assert.ok(readFileSync(repo('tests/Test-QuaditLogic.ps1'), 'utf8').includes('Test-QuaditRadix.ps1'));
  assert.ok(readFileSync(repo('docs/design/work/operations.mjs'), 'utf8').includes("'../../../js/quadit.js'"));
  const readme = readFileSync(repo('README.md'), 'utf8');
  for (const s of [`quadit-logic.git#v${pkg.version}`, `quadit-logic.git?path=/unity#v${pkg.version}`, '/plugin install quadit-logic@quadit-logic']) assert.ok(readme.includes(s), s);
}
const fileBox = (path, what, accent = INK) => `<div style="padding: 10px 12px; border-radius: 8px; background: #ffffff; border-left: 3px solid ${accent}">${mono(path, 13, INK, 700)}<div style="margin-top: 3px; font-size: 13px; line-height: 19px; color: ${SUB}">${what}</div></div>`;
const colBox = (title, w, ...xs) => `<div style="box-sizing: border-box; width: ${w}px; padding: 16px; border-radius: 12px; background: ${PANEL}; display: flex; flex-direction: column; gap: 10px">${serifH(title, 16)}${xs.join('')}</div>`;
const arrowCol = `<div style="align-self: center; font-size: 22px; color: ${SUB}">→</div>`;
const use = (where, how, call) => `<div style="padding: 10px 12px; border-radius: 8px; background: #ffffff"><div style="display: flex; justify-content: space-between; gap: 8px"><b style="font-size: 14px">${where}</b>${mono(esc(call), 12, C[Q.and(X, Y)].fg, 700)}</div><div style="margin-top: 4px; font-size: 12px; line-height: 18px; color: ${SUB}">${how}</div></div>`;
const map = page({
  title: '2 つの実装を 4 つの場所で使い、表で確かめる',
  sub: `JavaScript と C# の実装は 1 本ずつ。どこで使っても同じ表になり、それをテストと作図の assert が確かめる（v${pkg.version}）`,
  body: `<div style="display: flex; gap: 10px; align-items: stretch">`
    + colBox('実装と正本', 280,
      fileBox('js/quadit.js', 'JavaScript の実装。依存なし', GREEN),
      fileBox('unity/Runtime/QuaditLogic.cs', 'C# の実装。Unity と .NET で同じファイルをビルドする', PURPLE),
      fileBox('docs/OPERATIONS.md', '演算表の正本。operations.mjs が js/quadit.js の実行結果から組み立てる'))
    + arrowCol
    + colBox('使う場所', 330,
      use('JavaScript', `npm の git URL（#v${pkg.version}）で入れ、${code('@radiann-kswg/quadit-logic', 12)} から import`, 'and(X, Y) → 0'),
      use('Unity', `Package Manager の git URL（?path=/unity）`, 'Quadit.X.And(Quadit.Y)'),
      use('.NET', `${code('dotnet/RadianN.QuaditLogic.csproj', 12)}（.NET Standard 2.0）`, 'Quadit.X.And(Quadit.Y)'),
      use('Claude Code', `プラグインのスキル。式評価 ${code('quadit-eval.mjs', 12)} が js/quadit.js を読む`, 'x & y → 0 W'))
    + arrowCol
    + colBox('確かめ', 300,
      fileBox('npm test', `${TESTS.map(t => t.split('/').pop()).join('・')}。定義から作った表との照合、式評価、README の例とリンク、応用例`),
      fileBox('tests/Test-QuaditLogic.ps1', 'Windows。C# の実装を表と照合し、続けて応用例の C# 版（Test-QuaditRadix.ps1）'),
      fileBox('docs/design/work/', '図は quadit.mjs の assert を通ったものだけ書き出す。pdf.mjs で Markdown を PDF に'))
    + '</div>',
  foot: `矢印は「この実装を、ここで使う」。Unity と .NET は同じ ${code('QuaditLogic.cs')} をビルドするので API は同じ。C# のメソッド名は JavaScript の関数名の先頭を大文字にしたもの。図の中の関係（テストの一覧、読み込むファイル、README の入れ方）は作図時にリポジトリのファイルから確かめている。`,
});
