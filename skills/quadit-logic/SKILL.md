---
name: quadit-logic
description: Four-valued logic over W, X, Y, Z (0..3) read as two bits (W 00, X 01, Y 10, Z 11) — the Boolean algebra 2×2 (NOT / AND / OR / XOR / NAND / NOR / XNOR / implication, partner, opposite), the chain W<X<Y<Z (min, max, nmin, nmax, Łukasiewicz Ł4, Gödel G4, Sugihara chain, median), arithmetic mod 4 (turn, add, subtract, negate, multiply), Belnap's FOUR (false / neither / both / true, notBelnap, conflate, consensus, gullibility), the field GF(4) (multiplyGalois, inverseGalois, divideGalois, conjugate) and, as example readings outside the logic, the quaternion units 1, i, j, k (axis = xor, sign = quaternionSign) and the four classical elements (fire, air, water, brick — form is the classical earth — in the order of Aristotle's cycle). Use when evaluating or explaining 4値論理・四値論理・WXYZ・quadit・quaternary logic・Belnap の四値論理・FDE・双束・Verilog の 0/1/x/z・四値の NAND/NOR/XOR/含意・GF(4)・mod 4・WX／YZ の二元性, the example readings of the four values (偽・どちらでもない・両方・真 / 四元数の基底の積 / 四元素 火・風・水・形 と熱冷・乾湿), building operation tables, or writing Python / JavaScript / Unity C# / .NET C# code with the @radiann-kswg/quadit-logic npm package, the com.radiann-kswg.quadit-logic Unity package or the RadianN.QuaditLogic NuGet package.
argument-hint: "[expression] [name=0..3|W..Z|false..true|fire..brick|火風水形 ...]"
---

# Quadit Logic（WXYZ の四値論理）

このプラグインは、W・X・Y・Z の 4 つの値（0〜3）の論理演算です。4 つの値を 2 桁の二進数で読みます（W 00・X 01・Y 10・Z 11）。上の桁が「どちらの組か（WX か YZ か）」、下の桁が「組の中のどちらか」です。

主役は四値論理そのもの（値・演算・先行する四値論理との対応）。同じ 4 つの値を、2×2（桁ごとの二値論理）、一列（`W<X<Y<Z`）、輪（4 で割った余り）、Belnap（真理の順序と情報の順序）、体（GF(4)）の 5 通りに見て、そのどれかの上で演算が決まる。四元数の基底・四元素などは、論理の外の読み方（解釈の一例）として最後に扱う。表の正本はリポジトリの `docs/OPERATIONS.md`。

- **WX／YZ の二元性。** 上の桁 `high` が組（WX か YZ か）、下の桁 `low` が組の中の位置。`partner` は組の中の相手（W↔X、Y↔Z）、`opposite` は向かいの組の同じ位置（W↔Y、X↔Z）、`not` は両方（W↔Z、X↔Y）。
- **組分けは 3 通り。** WX｜YZ、WY｜XZ、WZ｜XY。`partner`・`opposite`・`not` がそれぞれの相手を返し、X・Y・Z との `xor` と同じ。
- **Belnap の四値論理。** 偽・どちらでもない・両方・真（`FALSE`・`NEITHER`・`BOTH`・`TRUE`）に当てると、Belnap の ∧・∨ が `and`・`or` と同じ表になる。上の桁は「真だと告げられた」、下の桁は「偽だと告げられていない」。この割り当ても解釈の一例で、断定しない。

## 二値・三値・五値との違い

- **`and`・`or` は桁ごとの演算。** `and(X, Y) = W`、`or(X, Y) = Z`。trit-logic・quint-logic の `and`・`or` は一列の小さい方・大きい方だが、ここではそれは `min`・`max`（`min(X, Y) = X`）。違うのは X と Y の組だけ。否定付きも同じで、`nand`・`nor` は桁ごと、一列は `nmin`・`nmax`（`not(min)`・`not(max)`、`nmin(X, Y) = Y`）。
- **排中律が成り立つ。** `or(a, not(a)) = Z`、`and(a, not(a)) = W`。`not` で動かない値は無い（三値の `null`、五値の土にあたる真ん中の値が無い）。
- **否定が 3 つある。** `not`（W↔Z と X↔Y）、`notBelnap`（W↔Z だけ）、`conflate`（X↔Y だけ）。`not` は `notBelnap` と `conflate` を続けたもの。
- **足し算が 2 つある。** `add`（4 で割った余り。繰り上がりあり）と `xor`（繰り上がりなし）。
- **掛け算が 2 つある。** `multiply`（4 で割った余り。`multiply(Y, Y) = W` で割り算ができない）と `multiplyGalois`（体 GF(4)。`multiplyGalois(Y, Y) = Z` で割り算ができる）。
- **三値論理が 2 通りに入る。** 偽・X・真 と 偽・Y・真 のどちらも、`and`・`or`・`notBelnap` が trit-logic の `false`・`null`・`true` と同じ表になる。

## 演算の一覧

すべての表は `docs/OPERATIONS.md` が正本。説明するときは、手元で表を作らず、下の式評価スクリプトで確かめる。

| 見方 | 関数 | 決まり |
| --- | --- | --- |
| 2×2 | `high` `low` | `x>>1`・`x&1`。W（0）か X（1）を返す |
| 2×2 | `partner` `opposite` `not` | `x^1`・`x^2`・`x^3`（`not` は `3−x`） |
| 2×2 | `and` `or` `xor` `nand` `nor` `xnor` `implies` | 桁ごとの二値演算。`implies(a, b) = or(not(a), b)` |
| 一列 | `min` `max` `median` | 小さい方・大きい方・3 つの真ん中 |
| 一列 | `nmin` `nmax` | `not(min)`・`not(max)`。`nand`・`nor` と違うのは X と Y の組だけ |
| 一列 | `impliesLukasiewicz` `andLukasiewicz` `orLukasiewicz` | `min(3, 3−a+b)`・`max(0, a+b−3)`・`min(3, a+b)` |
| 一列 | `impliesGodel` | `a ≤ b` なら Z、そうでなければ `b` |
| 一列 | `impliesSugihara` | 4 要素の Sugihara 鎖。`a ≤ b` なら `max(not(a), b)`、そうでなければ `min(not(a), b)`。指定値は Y・Z |
| 輪 | `turn` `turnBack` `add` `subtract` `negate` `multiply` | `x+1`・`x+3`・`a+b`・`a−b`・`−x`・`a·b`（4 で割った余り） |
| Belnap | `notBelnap` `conflate` | W↔Z・X↔Y |
| Belnap | `consensus` `gullibility` | 情報の順序（X が下、Y が上）の下限・上限 |
| 体 | `multiplyGalois` `inverseGalois` `divideGalois` `conjugate` | GF(4)。和と差は `xor`。W（0）では割れない |
| 四元数の基底（読み方） | `quaternionSign` | 基底の積の符号。+1 か −1（4 つの値のどれでもない） |

## 性質（説明するときの注意）

- `not`・`and`・`or` はブール代数。交換律・結合律・分配律・吸収律・ド・モルガンの法則・排中律・矛盾律がすべて成り立つ。
- `not`・`min`・`max` は交換律・結合律・分配律・ド・モルガンの法則を満たすが、排中律は成り立たない（`max(X, not(X)) = Y`）。
- `turn` を 2 回で `opposite`、4 回で元に戻る。`add(a, b) = xor(xor(a, b), multiply(Y, and(low(a), low(b))))`（違いは繰り上がりだけ）。
- `and`・`or`・`consensus`・`gullibility` はどの 2 つも互いに分配する。`consensus(FALSE, TRUE) = NEITHER`、`gullibility(FALSE, TRUE) = BOTH`、`and(NEITHER, BOTH) = FALSE`、`or(NEITHER, BOTH) = TRUE`。
- 体では Y を掛けると X→Y→Z→X と巡る。`conjugate`（2 乗）は Y↔Z で、W と X を動かさない。W と X だけなら二値の体。
- どんな 1 入力の関数（256 個）も、`turn` と `max` から作れる（Post の定理）。Belnap の 6 つの演算からも、体の `xor`・`multiplyGalois` と定数 X・Y からも作れる。`not` と `and` だけでは 4 個、`turn` と `and` では 64 個。
- Verilog（IEEE 1364）の 0・1・x・z は、0 を W、1 を Z、x を Y、z を X に当てると、配線の解決が `gullibility`、ゲートは z を x と読んだうえで `and`・`or`・`notBelnap` になる（解釈の一例。IEEE 1364 の本文ではなく講義資料で確かめたもの）。**Verilog の x・z は、このパッケージの `X`・`Z` とは別の値**なので、混同しないよう必ず断る。
- IEEE 1164（VHDL の std_logic）は 9 値で、このパッケージの対象ではない。SQL の `NULL` の論理は三値で、偽・どちらでもない・真 の 3 つに当たる。
- 値の読み方を断定しない。「W は偽である」ではなく「Belnap の読み方では W を偽に当てる」と言う。

## 論理の外の読み方（解釈の一例）

ここに挙げるのは補足。説明の主役は上の論理で、読み方は質問されたときや例として添えるときに使う。

| 値 | 四元数の基底 | 四元素（性質） | 塩基 |
| --- | --- | --- | --- |
| W 0 | 1（成分 w） | 火 `FIRE`（熱・乾） | A |
| X 1 | i（成分 x） | 風・空気 `AIR`（熱・湿） | C |
| Y 2 | j（成分 y） | 水 `WATER`（冷・湿） | G |
| Z 3 | k（成分 z） | 形 `BRICK`（冷・乾） | T |

- **四元数の基底。** 基底の積の軸は `xor(a, b)`、符号は `quaternionSign(a, b)`。ij = k は `xor(X, Y) = Z` と `quaternionSign(X, Y) = +1`、ji = −k は `quaternionSign(Y, X) = −1`。w + xi + yj + zk = (w + xi) + (y + zi)j と書くと、上の桁が「どちらの複素数か」、下の桁が「実部か虚部か」。i・j・k を掛けると成分が 3 通りの組分けで入れ替わる（符号を除く）。四元数そのもの（実数の成分の積・回転）の計算は入っていない。
- **四元素。** アリストテレス『生成消滅論』第 2 巻の 火（熱・乾）・空気（熱・湿）・水（冷・湿）・土（冷・乾）を、同じ巻が挙げる巡回（火→空気→水→土→火）の順に W・X・Y・Z へ当てたもの。**四元素の土は「形」と書く**（定数は `BRICK`。煉瓦は土を型で成形して焼き固めたもので、形・乾・土を兼ねる）。五行の土とは別のものなので、同じ字で呼ばず、`EARTH` とも書かない。`turn` がその巡回（火→風→水→形→火。1 歩で性質が 1 つ変わる）、`opposite`（2 歩先）が対極（火↔水、風↔形。共通の性質が無い組）。上の桁は熱（0）と冷（1）で、WX（火・風）は外へ、YZ（水・形）は中心へ向かう組。乾と湿は 1 つの桁にならず、2 つの桁が同じ（W・Z）なら乾、違う（X・Y）なら湿。`partner` は熱冷を保って乾湿を、`not` は乾湿を保って熱冷を入れ替える。一列 W < X < Y < Z は外から中心への順。別名は JavaScript の `FIRE`・`AIR`・`WATER`・`BRICK`、C# の `QuaditElement.Brick` など。並びは選び方の一つ。五行（quint-logic）とは別の体系で、占術上の意味は主張しない。
- **塩基。** `not` が相補（A↔T、C↔G）、`opposite` がトランジション、`partner` が残りのトランスバージョン（木村の 3 置換型モデル）。

## 式を評価するとき

手計算せず、同梱スクリプトで評価してから答える（ライブラリ本体の関数を使うので、パッケージと同じ結果になる）。Node.js 18 以上が必要。

```sh
node "${CLAUDE_PLUGIN_ROOT}/skills/quadit-logic/scripts/quadit-eval.mjs" "<式>" [name=値 ...] [--json]
```

- 値: `0`〜`3`、`W` `X` `Y` `Z`、`false` `neither` `both` `true`、`fire` `air` `water` `brick`、`火` `風` `水` `形`（大文字小文字を区別しない）。**w・x・y・z の 1 文字は値として読まれるので、変数の名前は `a`・`b`・`c` などにする。**
- 関数: 上の表の関数すべて（大文字小文字を区別しない）。日本語の別名は `否定` `論理積` `論理和` `排他的論理和` `含意` `相手` `向かい` `小` `大` `中央値` `和` `差` `積` `反数` `共役`。
- 中置演算子: `~`（`not`）、`*`（`multiply`）、`+`（`add`）、`-`（`subtract`）、`&`（`and`）、`^`（`xor`）、`|`（`or`）と括弧。先に計算する順に `~`、`*`、`+` `-`、`&`、`^`、`|`。`*` と `+` は 4 で割った余りの計算で、体の積は `multiplyGalois(a, b)` と書く。
- 値を与えた変数はその値で評価し、値を与えなかった変数は W〜Z を総当たりして Markdown の表を出す（未割り当ての変数は 3 個まで）。
- 結果は `3 Z` のように数と名前で出す。`--json` を付けると `{ expression, assigned, variables, rows, sign }` を数値の JSON で出す。
- `quaternionSign` は式全体としてだけ書ける（`quaternionSign(a, b)`）。結果は `+1`／`−1` で、ほかの関数の引数にはできない。
- W（0）での割り算になる行は、表では `—` と出す。値の決まった式が W での割り算になるときは、エラーで終了コード 2。`--json` でも同じで、`result: null` の行を出したうえで終了コード 2。
- 構文エラーや不正な代入（`a=4` など）、長すぎる式や括弧の深すぎる式は終了コード 2。

例:

```sh
node "${CLAUDE_PLUGIN_ROOT}/skills/quadit-logic/scripts/quadit-eval.mjs" "X & Y"                      # => 0 W
node "${CLAUDE_PLUGIN_ROOT}/skills/quadit-logic/scripts/quadit-eval.mjs" "~a"                         # a の表
node "${CLAUDE_PLUGIN_ROOT}/skills/quadit-logic/scripts/quadit-eval.mjs" "consensus(false, true)"     # => 1 X
node "${CLAUDE_PLUGIN_ROOT}/skills/quadit-logic/scripts/quadit-eval.mjs" "quaternionSign(a, b)" a=X   # b の表（+1／−1）
node "${CLAUDE_PLUGIN_ROOT}/skills/quadit-logic/scripts/quadit-eval.mjs" "multiplyGalois(Y, Y)"       # => 3 Z
node "${CLAUDE_PLUGIN_ROOT}/skills/quadit-logic/scripts/quadit-eval.mjs" "Y * Y"                      # => 0 W
```

`/quadit-logic:quadit-logic xor(X, Y)` のように、スキル呼び出しの引数（ARGUMENTS）として式と代入が渡された場合は、それをそのままこのスクリプトに渡して評価し、結果を示す。

## コードを書くとき

### Python

Python 3.10 以上。リポジトリ直下で `python -m pip install .`。関数は snake_case（multiplyGalois → multiply_galois）。予約語には `_` を付ける。値は整数 0〜3。`and_`・`or_` はビットごと、`min`・`max` は一列の順序です。

```python
import quadit_logic as L

assert L.and_(L.X, L.Y) == L.W
assert L.min(L.X, L.Y) == L.X
```

符号なしの位取りは [cheatsheat/examples/radix.py](../../cheatsheat/examples/radix.py) の例を参照する。本体の公開 API には含めない。

### JavaScript（ES modules）

```sh
npm install git+https://github.com/radiann-kswg/quadit-logic.git#v0.4.0
```

```js
import { W, X, Y, Z, FALSE, TRUE, and, or, xor, not, partner, min, turn, multiplyGalois, consensus, quaternionSign } from '@radiann-kswg/quadit-logic';
and(X, Y);              // 0 (W): 桁ごと（01 と 10）
or(X, Y);               // 3 (Z)
xor(X, Y);              // 3 (Z): ij = k の軸
quaternionSign(X, Y);   // 1（Y, X の順なら -1）
not(X);                 // 2 (Y)
partner(X);             // 0 (W)
min(X, Y);              // 1 (X): 一列
turn(Z);                // 0 (W): 輪
multiplyGalois(Y, Y);   // 3 (Z): 体
consensus(FALSE, TRUE); // 1 (NEITHER)
```

- 値は整数 `0`〜`3`。`W`〜`Z` はその定数。`FALSE`・`NEITHER`・`BOTH`・`TRUE`（Belnap の四値）と `FIRE`・`AIR`・`WATER`・`BRICK`（四元素）は同じ値の別名（どちらも解釈の一例）。それ以外（範囲外の数、小数、文字列、`null`、`undefined` など）は `RangeError`。`inverseGalois(W)` と `divideGalois(a, W)` も `RangeError`。
- 独自の型は追加しない。結果も整数 `0`〜`3`（`quaternionSign` だけは `1` か `-1`）。
- JavaScript の `+` `-` `*` は 4 で割った余りにならないので、このパッケージの関数を使う。`&` `|` `^` は 0〜3 の整数なら `and`・`or`・`xor` と同じ結果になるが、範囲の検査はされない。

### C#（Unity / .NET 共通）

Unity と素の .NET は同じソース `unity/Runtime/QuaditLogic.cs` を使う。名前空間は `RadianN.Logic`。

```csharp
using RadianN.Logic;

Quadit axis = Quadit.X.Xor(Quadit.Y);                               // Z
int sign = Quadit.X.QuaternionSign(Quadit.Y);                       // +1
Quadit agreed = QuaditTruth.False.Consensus(QuaditTruth.True);      // X（Neither）
```

- 値は `enum Quadit { W, X, Y, Z }`（0〜3）。同じ値の別名は `QuaditTruth.False`・`Neither`・`Both`・`True` と `QuaditElement.Fire`・`Air`・`Water`・`Brick`（enum の外の定数。`ToString()` は W〜Z のまま）。拡張メソッドは JavaScript の関数名の先頭を大文字にしたもの（`Not`・`Nand`・`ImpliesLukasiewicz`・`NotBelnap`・`MultiplyGalois` など）。
- `High`・`Low` は `Quadit`（W か X）を返し、`QuaternionSign` は `int`（+1 か −1）を返す。
- `(Quadit)4` のような範囲外の値は `ArgumentOutOfRangeException`。`Quadit.W.InverseGalois()` と `W` での `DivideGalois` は `DivideByZeroException`。
- 名前空間は trit-logic・quint-logic と同じ `RadianN.Logic`。クラス名が違うので併用できる。

導入方法:

- **Unity**: Package Manager の **Install package from git URL** に `https://github.com/radiann-kswg/quadit-logic.git?path=/unity#v0.4.0` を入力する。アセンブリ定義は `RadianN.QuaditLogic`（`noEngineReferences: true`）。
- **.NET（C#）**: `dotnet/RadianN.QuaditLogic.csproj`（.NET Standard 2.0、PackageId `RadianN.QuaditLogic`）を使う。リポジトリを手元に置いて `ProjectReference` で参照するか、`dotnet pack dotnet -c Release -o artifacts` で作った `.nupkg` をローカルソースとして `dotnet add package RadianN.QuaditLogic --source ./artifacts` で追加する。nuget.org への公開は、所有者が行うまでは前提にしない。

## 桁和を保って 1 単位ずつ移す

[3 桁の配分と反射 Gray 順](../../cheatsheat/README.md#fixed-sum)を開き、リポジトリ直下で `node cheatsheat/examples/demo.mjs` を実行する。整数の桁和 3 を保つ 10 語では、各移動で 2 桁が +1 と −1 になる。`300 → 003` は L1 が 6 なので周回させない。

## 固定値で割る・積の下位桁から余りを求める

符号なし 4 進の質問では、[定数で割る例と反例](../../cheatsheat/README.md#fixed-divmod)を開く。四値の真理値や GF(4) の除算とは区別する。
`SKILL.md` の 2 階層上（Claude Code では `${CLAUDE_PLUGIN_ROOT}`）で `node cheatsheat/examples/demo.mjs` を実行する。教材がない場合は[ソース一式](https://github.com/radiann-kswg/quadit-logic/tree/main/cheatsheat)を参照する。

最初の積の上位が商。下位 k 桁に除数を掛け、二度目の積の上位が余り。`Ne < B` を先に確かめ、等号を含め条件を外れたら直接法は使わない。商は合うのに直接余りが外れる例（除数 10、入力 11）も示す。

## テスト

Python はリポジトリ直下で `python -m unittest discover -s tests`。

リポジトリのルートで `npm test`。Windows では `powershell -NoProfile -File tests/Test-QuaditLogic.ps1` で C# 側の 443 ケースも確認できる。
