<a href="https://github.com/radiann-kswg/LustrousTechnica_Instrument"><picture><source media="(prefers-color-scheme: dark)" srcset="docs/brand/LustrousTechnica-Instrument-light.svg"><img src="docs/brand/LustrousTechnica-Instrument.svg" alt="LustrousTechnica Instrument" width="64" align="right"></picture></a>

# Quadit Logic

**W・X・Y・Z（0〜3）の 4 つの値で、論理演算（否定・連言・選言・含意など）と、4 で割った余りの計算、4 つの元の体の四則を計算する、依存ライブラリなしの四値論理です。**

JavaScript・Python・Unity C#・.NET C#・Claude Code プラグインで使えます。三値論理の [trit-logic](https://github.com/radiann-kswg/trit-logic)、五値論理の [quint-logic](https://github.com/radiann-kswg/quint-logic)、六値論理の [sext-logic](https://github.com/radiann-kswg/sext-logic)、七値論理の [sept-logic](https://github.com/radiann-kswg/sept-logic)、平衡 n 進の算術の [balanced-radix](https://github.com/radiann-kswg/balanced-radix) の兄弟パッケージです。

## 4 つの値

| 値 | 名前 | 2 桁 | 先行する四値論理（Belnap）の名前 |
| --- | --- | --- | --- |
| 0 | `W` | 00 | 偽 `FALSE` |
| 1 | `X` | 01 | どちらでもない `NEITHER` |
| 2 | `Y` | 10 | 両方 `BOTH` |
| 3 | `Z` | 11 | 真 `TRUE` |

- 値は整数 `0`〜`3` です。どの名前も同じ値の定数で、混ぜて書けます。4 つの値が何を表すかは決めていません（Belnap や四元素の名前は、解釈の一例です）。
- 2 桁の上の桁が「どちらの組か（WX か YZ か）」、下の桁が「組の中のどちらか」です。`and`・`or`・`xor` は、2 つの桁をそれぞれ二値として計算します。

## まず試す

[Python](#python) はリポジトリ直下で `python -m pip install .` を実行し、`import quadit_logic` で使えます。

```sh
npm install git+https://github.com/radiann-kswg/quadit-logic.git#v0.4.0
```

```js
import { X, Y, Z, not, and, or, min, add } from '@radiann-kswg/quadit-logic';
not(X);    // 2 (Y): 両方の桁の反転
and(X, Y); // 0 (W): 01 と 10 の論理積
or(X, Y);  // 3 (Z)
min(X, Y); // 1 (X): W < X < Y < Z の小さい方
add(Y, Z); // 1 (X): 2 + 3 = 5 → 1
```

Unity C#・.NET・Claude Code プラグインでの入れ方は、下の「使い方」にあります。

## 演算の早見表

同じ 4 つの値でも、並べ方（見方）を変えると、その上で決まる演算が変わります。

| 見方 | 決め手 | 演算 |
| --- | --- | --- |
| 2×2 | 2 つの桁をそれぞれ二値として扱う | `not`・`and`・`or`・`xor`・`nand`・`nor`・`xnor`・`implies`・`high`・`low`・`partner`・`opposite` |
| 一列 | W < X < Y < Z の大小 | `min`・`max`・`nmin`・`nmax`・`median`・`impliesLukasiewicz`・`andLukasiewicz`・`orLukasiewicz`・`impliesGodel`・`impliesSugihara` |
| 輪 | 4 で割った余り | `turn`・`turnBack`・`add`・`subtract`・`negate`・`multiply` |
| Belnap | 真理の順序と、情報の順序 | `notBelnap`・`conflate`・`consensus`・`gullibility` |
| 体 | 4 つの元の体 GF(4) の四則 | `multiplyGalois`・`inverseGalois`・`divideGalois`・`conjugate` |

![同じ 4 つの値の 5 つの見方（2×2・一列・輪・Belnap・体）と、それぞれに属する演算。6 枚目は読み方の一例である四元数の基底](docs/design/images/six_views.png)

`and`・`or` は桁ごとの演算です。trit-logic・quint-logic の `and`・`or` にあたる一列の小さい方・大きい方は、このパッケージでは `min`・`max` です。

1 つずつの式と内容は下の「演算の一覧」、すべての表と出典は [docs/OPERATIONS.md](docs/OPERATIONS.md) にあります。

## 詳しく

見出しを押すと開きます。

<details>
<summary><b>値の名前と予約語</b>　言語ごとの定数、式評価で書ける語、範囲外の値</summary>

![値と名前の早見表。4 つの値それぞれの、2 桁の書き方、JavaScript と C# の定数（基本の名前・Belnap の名前・四元素の名前）、式評価で書ける語。下に、同じ演算の 3 つの書き方と、式評価の記号と日本語名](docs/design/images/names.png)

#### 値の名前

| 値 | JavaScript の定数 | C# の定数 | 式評価で書ける語 |
| --- | --- | --- | --- |
| 0 | `W`・`FALSE`・`FIRE` | `Quadit.W`・`QuaditTruth.False`・`QuaditElement.Fire` | `0`・`w`・`false`・`fire`・`火` |
| 1 | `X`・`NEITHER`・`AIR` | `Quadit.X`・`QuaditTruth.Neither`・`QuaditElement.Air` | `1`・`x`・`neither`・`air`・`風` |
| 2 | `Y`・`BOTH`・`WATER` | `Quadit.Y`・`QuaditTruth.Both`・`QuaditElement.Water` | `2`・`y`・`both`・`water`・`水` |
| 3 | `Z`・`TRUE`・`BRICK` | `Quadit.Z`・`QuaditTruth.True`・`QuaditElement.Brick` | `3`・`z`・`true`・`brick`・`形` |

- JavaScript と Python の値は整数そのもので、独自の型は足していません。C# の型は `enum Quadit { W, X, Y, Z }` です。
- 式評価は、大文字と小文字を区別しません。w・x・y・z は値として読むので、変数の名前には a・b・c などを使います。
- Verilog の x・z は、このパッケージの `X`・`Z` とは別の値なので、名前にしていません（下の「先行する四値論理との対応」）。

#### 演算の書き方

| | 書き方 | 例 |
| --- | --- | --- |
| JavaScript | 関数 | `and(X, Y)` |
| C# | `Quadit` の拡張メソッド。名前は JavaScript の関数名の先頭を大文字にしたもの | `Quadit.X.And(Quadit.Y)` |
| 式評価 | 関数、記号、日本語名 | `and(x, y)`、`x & y`、`論理積(x, y)` |

式評価だけで使える記号と日本語名は、次のとおりです。

| 記号（結び付きの強い順） | `~a` | `a * b` | `a + b`・`a - b` | `a & b` | `a ^ b` | `a \| b` |
| --- | --- | --- | --- | --- | --- | --- |
| 演算 | `not` | `multiply` | `add`・`subtract` | `and` | `xor` | `or` |

| 日本語名 | 演算 |
| --- | --- |
| 否定・論理積・論理和・排他的論理和・含意 | `not`・`and`・`or`・`xor`・`implies` |
| 相手・向かい | `partner`・`opposite` |
| 小・大・中央値 | `min`・`max`・`median` |
| 和・差・積・反数 | `add`・`subtract`・`multiply`・`negate` |
| 共役 | `conjugate` |

#### 範囲外の値と、値の無い計算

| 場合 | JavaScript | C# | 式評価 |
| --- | --- | --- | --- |
| 0〜3 以外の値を渡す | `RangeError` | `ArgumentOutOfRangeException` | エラー |
| W（0）の逆数、W での割り算 | `RangeError` | `DivideByZeroException` | 表のマスが「—」 |

![式評価で式を読む図。記号の結び付きの強さ（~ が最も強く、*、+ と -、&、^、| の順に弱い）、y ^ x & z + x を読んだ木と 1 つずつの計算（答えは Y、左から読むと W）、値が無いときの JavaScript・C#・式評価の扱いと divideGalois(Y, x) の表](docs/design/images/expression.png)

</details>

<details>
<summary><b>2 つの桁と 3 通りの組分け</b>　<code>partner</code>・<code>opposite</code>・<code>not</code></summary>

![4 つの値を 2 つの桁で書いた配置。上の桁が組（WX・YZ）、下の桁が組の中の位置](docs/design/images/two_bits.png)

4 つの値を 2 つずつに分ける組分けは 3 通りあり、それぞれの相手を返す演算があります。

| 演算 | 組分け | 入れ替え | 式 |
| --- | --- | --- | --- |
| `partner` | WX｜YZ（組の中の相手） | W↔X、Y↔Z | `x ^ 1` |
| `opposite` | WY｜XZ（向かいの組の同じ位置） | W↔Y、X↔Z | `x ^ 2` |
| `not` | WZ｜XY（その両方） | W↔Z、X↔Y | `x ^ 3`＝`3 − x` |

`high` は上の桁、`low` は下の桁を、W（0）か X（1）で返します。

</details>

<details>
<summary><b>2×2 の論理と、一列の論理</b>　<code>and</code>・<code>or</code> と <code>min</code>・<code>max</code> の違い</summary>

![1 つの値を取る演算の表と、桁ごとの and・or・xor・nand、一列の min・max・nmin の表。and と min、or と max、nand と nmin で結果が違うのは X と Y の組だけ](docs/design/images/and_or.png)

```js
import { X, Y, not, and, or, nand, min, max, nmin, implies } from '@radiann-kswg/quadit-logic';
and(X, Y);     // 0 (W): 01 と 10 の論理積
or(X, Y);      // 3 (Z)
min(X, Y);     // 1 (X): W < X < Y < Z の小さい方
max(X, Y);     // 2 (Y)
not(X);        // 2 (Y): 両方の桁の反転
implies(Y, X); // 1 (X): or(not(Y), X)
nand(X, Y);    // 3 (Z): not(and(X, Y))
nmin(X, Y);    // 2 (Y): not(min(X, Y))
```

- `and` と `min`、`or` と `max` で結果が違うのは、X と Y の組だけです。2×2 では X と Y を比べられないので、下限は W、上限は Z になります。
- 否定を付けても同じです。桁ごとの `nand`・`nor` と、一列の `nmin`・`nmax`（`not(min)`・`not(max)`）は X と Y の組だけ違います。一列の否定付き論理積・論理和（回路の NMIN・NMAX など）と照らすときは `nmin`・`nmax` を使います。
- `not`・`and`・`or` はブール代数になります。排中律 `or(a, not(a)) = Z` と矛盾律 `and(a, not(a)) = W` も成り立ちます。
- `not` で動かない値はありません。三値の `null`、五値の 2 のような、否定で動かない真ん中の値が無いのが、四値の特徴です。
- 一列の論理には、Łukasiewicz の四値版（`impliesLukasiewicz`・`andLukasiewicz`・`orLukasiewicz`）、Gödel の四値版（`impliesGodel`）、4 要素の Sugihara 鎖の含意（`impliesSugihara`）、3 つの値の真ん中 `median` もあります。否定は `not` です。

</details>

<details>
<summary><b>Belnap の四値論理</b>　2 つの順序と 3 つの否定</summary>

Belnap の四値論理（"A Useful Four-Valued Logic", 1977）は、真・偽に「どちらでもない」と「両方」を加えた 4 つの値を使います。偽を W、どちらでもないを X、両方を Y、真を Z に当てると、Belnap の連言・選言の表が `and`・`or` と一致します。

![Belnap の四値論理。真理の順序と情報の順序、3 つの否定、consensus と gullibility の表、Verilog の値との割り当て、三値論理が 2 通りに入ること](docs/design/images/belnap.png)

```js
import { FALSE, NEITHER, BOTH, TRUE, and, notBelnap, conflate, consensus, gullibility } from '@radiann-kswg/quadit-logic';
and(NEITHER, BOTH);        // 0 (FALSE)
notBelnap(NEITHER);        // 1 (NEITHER): 真と偽だけを入れ替える
conflate(NEITHER);         // 2 (BOTH): どちらでもないと両方だけを入れ替える
consensus(FALSE, TRUE);    // 1 (NEITHER): 一致している分だけ残す
gullibility(FALSE, TRUE);  // 2 (BOTH): 告げられたことをすべて受け入れる
```

| 順序 | 下 | 上 | 下限 | 上限 |
| --- | --- | --- | --- | --- |
| 真理の順序 | 偽 | 真 | `and` | `or` |
| 情報の順序 | どちらでもない | 両方 | `consensus` | `gullibility` |

- 否定が 3 つあります。`notBelnap` は真と偽を、`conflate` は X と Y を入れ替え、その 2 つを続けたものが `not` です。
- 上の桁を「真だと告げられた」、下の桁を「偽だと告げられていない」と読むと、4 つの値がこの割り当てになります。
- 偽・X・真 の 3 つでも、偽・Y・真 の 3 つでも、`and`・`or`・`notBelnap` は trit-logic の `false`・`null`・`true` と同じ表になります。X と Y を混ぜたときだけ、`and(X, Y) = W`、`or(X, Y) = Z` という四値らしい結果になります。

</details>

<details>
<summary><b>先行する四値論理との対応</b>　Belnap・Łukasiewicz・Gödel・Sugihara・Post・Verilog</summary>

![先行する四値論理との対応。体系ごとの否定・連言と選言・含意にあたる関数の表、値の読み替え（Belnap・Ł₄・Verilog）、否定の 4 通り、含意の 4 通り（implies・impliesLukasiewicz・impliesGodel・impliesSugihara）の表](docs/design/images/prior.png)

| 体系 | このパッケージでの書き方 |
| --- | --- |
| Belnap（FOUR）・Dunn、FDE | `and`・`or`・`notBelnap`。値は `FALSE`・`NEITHER`・`BOTH`・`TRUE` |
| 双束 FOUR（Ginsberg、Fitting） | 上に加えて `consensus`・`gullibility`・`conflate` |
| ブール代数 2² | `not`・`and`・`or`・`xor`・`implies` |
| Łukasiewicz（Ł₄） | `not`・`min`・`max`・`impliesLukasiewicz`・`andLukasiewicz`・`orLukasiewicz` |
| Gödel（G₄） | `min`・`max`・`impliesGodel` |
| Sugihara（4 要素の鎖） | `not`・`min`・`max`・`impliesSugihara` |
| Post（P₄） | 巡回否定が `turnBack`、選言が `max` |
| Verilog（IEEE 1364）の 0・1・x・z | 配線の解決が `gullibility`。ゲートは入力の z を x と読んだうえで `and`・`or`・`notBelnap` |

- Wikipedia の [Four-valued logic](https://en.wikipedia.org/wiki/Four-valued_logic)（日本語版は[四値論理](https://ja.wikipedia.org/wiki/%E5%9B%9B%E5%80%A4%E8%AB%96%E7%90%86)）に載っている Belnap の ∧・∨ の表は、上の割り当てで `and`・`or` と 1 マスずつ一致します。テストで照合しています。
- [Verilog](https://ja.wikipedia.org/wiki/Verilog) の値は、0 が W、1 が Z、x が Y、z が X にあたります。**Verilog の x・z は、このパッケージの `X`・`Z` とは別の値です。** 配線とゲートの表は、IEEE 1364 の本文ではなく、講義資料と解説で確かめたものです。
- IEEE 1164（VHDL、9 つの値）、SAE J1939 の 4 つの状態、Belnap の論理の含意は入れていません。理由は [docs/OPERATIONS.md](docs/OPERATIONS.md)「採用していないもの」にあります。

</details>

<details>
<summary><b>輪と体の計算</b>　足し算が 2 つ、掛け算が 2 つ</summary>

![輪の和 add と体の和 xor、輪の積 multiply と体の積 multiplyGalois、体の商 divideGalois の表](docs/design/images/arithmetic.png)

```js
import { X, Y, Z, add, xor, multiply, multiplyGalois, divideGalois, turn } from '@radiann-kswg/quadit-logic';
add(X, Z);            // 0 (W): 1 + 3 = 4 → 0（繰り上がりのある足し算）
xor(X, Z);            // 2 (Y): 繰り上がりの無い足し算
multiply(Y, Y);       // 0 (W): 2 × 2 = 4 → 0。2 に逆数が無い
multiplyGalois(Y, Y); // 3 (Z): 体 GF(4) の積
divideGalois(X, Y);   // 3 (Z): Y の逆数
turn(Z);              // 0 (W): 1 を足す
```

| | 輪（4 で割った余り） | 体 GF(4) |
| --- | --- | --- |
| 和・差 | `add`・`subtract` | どちらも `xor` |
| 積 | `multiply` | `multiplyGalois` |
| 商 | 無い（2 に逆数が無い） | `divideGalois`・`inverseGalois`（W では割れない） |
| ほか | `turn`・`turnBack`・`negate` | `conjugate`（2 乗。Y↔Z） |

- 輪は 4 で割った余りの計算です。4 が素数でないので、割り算ができません。
- 体は、4 が 2 の 2 乗であることから作れる別の四則です。W が 0、X が 1 で、Y と Z は二値の体に付け加えた 2 つの元です。
- `add` と `xor` の違いは、下の桁がどちらも 1 のときの繰り上がりだけです。

</details>

<details>
<summary><b>4 つの値だからこそ</b>　3 つや 5 つの値には無い形</summary>

![4 つの値だからこそ成り立つこと。3 通りの組分けとその四半回転、3 つの否定、演算の組から作れる 1 入力の関数の数](docs/design/images/only_four.png)

- 4 は 2×2 なので、2 つの桁に分かれてブール代数になります。有限のブール代数の大きさは 2 のべきに限られ、3 つや 5 つの値ではできません。
- 3 通りの組分けのそれぞれに、2 回行うとその入れ替えになる四半回転があります。`turn` を 2 回行うと `opposite`、`conjugate(turn(conjugate(x)))` を 2 回行うと `not`、`conflate(turn(conflate(x)))` を 2 回行うと `partner` です。
- 3 つの否定（`notBelnap`・`conflate`・`not`）と「そのまま」は、続けて行うことについて閉じていて、`xor` と同じ形の群になります。
- `turn` と `max` の 2 つを組み合わせると、4 つの値の上のどんな関数も作れます（Post の定理）。Belnap の 6 つの演算からも、体の和と積と定数 X・Y からも作れます。`not` と `and` だけでは、1 入力の関数 256 個のうち 4 個にとどまります。

詳しくは [docs/OPERATIONS.md](docs/OPERATIONS.md)「4 つの値だからこそ」にあります。

</details>

<details>
<summary><b>値の読み方（解釈の一例）</b>　四元数の基底、四元素、四句分別、DNA の塩基</summary>

ここからは論理の外の読み方です。4 つの値を何かに当てると、演算がその何かの性質になる、という例です。値と演算の結果は、ここまでの章と同じです。

| 値 | 四元数の基底 | 四元素（性質） | 四句分別 | DNA の塩基 |
| --- | --- | --- | --- | --- |
| 0 W | 1 | 火 `FIRE`（熱・乾） | 無 | A |
| 1 X | i | 風 `AIR`（熱・湿） | 非有非無 | C |
| 2 Y | j | 水 `WATER`（冷・湿） | 亦有亦無 | G |
| 3 Z | k | 形 `BRICK`（冷・乾） | 有 | T |

#### 四元数の基底

W・X・Y・Z を四元数の基底 1・i・j・k と読むと、基底どうしの積は「符号 × 基底」になります。どの基底になるか（軸）は `xor(a, b)`、符号は `quaternionSign(a, b)` です。

![解釈の一例。値を四元数の基底と読んだときの、積の軸 xor と符号 quaternionSign の表、i・j・k を掛けたときの入れ替え](docs/design/images/quaternion.png)

```js
import { X, Y, xor, quaternionSign } from '@radiann-kswg/quadit-logic';
xor(X, Y);            // 3 (Z): i と j の積の軸は k
quaternionSign(X, Y); // 1:  ij = k
quaternionSign(Y, X); // -1: ji = −k
```

- 四元数 w + xi + yj + zk は、複素数 2 つの組 (w + xi) + (y + zi)j とも書けます。上の桁が「どちらの複素数か」、下の桁が「実部か虚部か」にあたります。
- i・j・k を掛けることは、4 つの成分を WX｜YZ、WY｜XZ、WZ｜XY の組で入れ替えることです（符号を除けば `partner`・`opposite`・`not`）。
- `quaternionSign` の結果は +1 か −1 で、4 つの値のどれかではありません。四元数そのもの（実数の成分を持つ積や回転）の計算は入っていません。

#### 四元素

アリストテレスは『生成消滅論』第 2 巻で、火・空気・水・土を、熱と冷、乾と湿の組み合わせとして説明し、性質を 1 つだけ変えて元素が移り変わる巡回（火→空気→水→土→火）を挙げています。この順に W・X・Y・Z を当てると、W が火、X が風（空気）、Y が水、Z が形です。

「形」は、アリストテレスの四元素でいう土のことです。五行の土（quint-logic で真ん中に置く値）とは別のものなので、「形」と書きます。定数の名前は `BRICK`（煉瓦）です。土を型で成形して焼き固めたものなので、形・乾・土を兼ねます。

![解釈の一例。行を熱と冷、列を乾と湿にした四元素の配置、turn の巡回と対極、名前の定数の表](docs/design/images/elements.png)

```js
import { FIRE, AIR, WATER, BRICK, turn, opposite, partner, not, high } from '@radiann-kswg/quadit-logic';
turn(FIRE);     // 1 (AIR): 火→風→水→形→火 と巡る。1 歩で性質が 1 つ変わる
turn(BRICK);    // 0 (FIRE)
opposite(FIRE); // 2 (WATER): 2 歩先は対極
high(WATER);    // 1: 上の桁は熱（0）と冷（1）
partner(FIRE);  // 1 (AIR): 熱冷を保って、乾と湿を入れ替える
not(FIRE);      // 3 (BRICK): 乾湿を保って、熱と冷を入れ替える
```

- `opposite` は共通の性質が無い組（火と水、風と形）を返します。アリストテレスが「反対のもの」とする組です。
- 乾と湿は 1 つの桁にはなりません。2 つの桁が同じ値（W・Z）が乾、違う値（X・Y）が湿です。
- 一列 W < X < Y < Z は、外へ向かう元素（火・風）から中心へ向かう元素（水・形）への順です。
- この並びは選び方の一つです。五行（quint-logic の木・火・土・金・水）とは別の体系で、対応は付けていません。占術上の意味は主張しません。

#### 四句分別と DNA の塩基

![四句分別と DNA の塩基を 2 行 2 列に置いた図。四句分別では上の桁が「有を含む」、下の桁 0 が「無を含む」で、notBelnap が無と有を入れ替える。塩基では上の桁がアミノとケト、下の桁がプリンとピリミジンで、not が相補、opposite がトランジション、partner が相補でないトランスバージョン。置換を続けた結果が xor の表になること](docs/design/images/catuskoti_dna.png)

- 四句分別（有・無・亦有亦無・非有非無）は、Belnap の読み方と同じ割り当てです。否定 `notBelnap` は有と無を入れ替え、亦有亦無と非有非無は否定しても変わりません。
- 塩基 A・C・G・T では、上の桁がアミノとケト、下の桁がプリンとピリミジンにあたります。`not` は相補、`opposite` はトランジション、`partner` は相補でないトランスバージョンで、置換を続けた結果は `xor` の表になります。
- 詳しくは [docs/OPERATIONS.md](docs/OPERATIONS.md)「値の読み方（解釈の一例）」にあります。

</details>

<details>
<summary><b>演算の一覧</b>　すべての演算の式と内容</summary>

| 演算 | 式 | 内容 |
| --- | --- | --- |
| `high`／`low` | `x>>1`／`x&1` | 上の桁／下の桁。W（0）か X（1）を返す |
| `partner`／`opposite` | `x^1`／`x^2` | 組の中の相手（W↔X、Y↔Z）／向かいの組の同じ位置（W↔Y、X↔Z） |
| `not` | `x^3`＝`3−x` | 否定。W↔Z、X↔Y |
| `and`／`or`／`xor` | `a&b`／`a\|b`／`a^b` | 桁ごとの論理積・論理和・排他的論理和 |
| `nand`／`nor`／`xnor` | | `not(and)`／`not(or)`／`not(xor)` |
| `implies` | `or(not(a), b)` | 2×2 の含意 |
| `min`／`max` | | 一列 `W<X<Y<Z` の小さい方・大きい方 |
| `nmin`／`nmax` | | `not(min)`／`not(max)`。`nand`／`nor` と違うのは X と Y の組だけ |
| `impliesLukasiewicz` | `min(3, 3−a+b)` | Łukasiewicz（Ł₄）の含意 |
| `andLukasiewicz`／`orLukasiewicz` | `max(0, a+b−3)`／`min(3, a+b)` | Ł₄ の強い連言・選言。選言は 3 で止まる足し算 |
| `impliesGodel` | `a≤b` なら 3、ほかは `b` | Gödel（G₄）の含意 |
| `impliesSugihara` | `a≤b` なら `max(3−a, b)`、ほかは `min(3−a, b)` | 4 要素の Sugihara 鎖の含意 |
| `median` | | 3 つの値の真ん中 |
| `turn`／`turnBack` | `x+1`／`x+3` | 輪の四半回転とその逆 |
| `add`／`subtract`／`negate` | `a+b`／`a−b`／`−x` | 4 で割った余りの和・差・反数 |
| `multiply` | `a·b` | 4 で割った余りの積 |
| `notBelnap`／`conflate` | | Belnap の否定（W↔Z）／conflation（X↔Y） |
| `consensus`／`gullibility` | | 情報の順序の下限・上限 |
| `multiplyGalois` | | 体 GF(4) の積 |
| `inverseGalois`／`divideGalois` | `x⁻¹`／`a·b⁻¹` | 体の逆数・商。W（0）の逆数と、W での割り算は無い |
| `conjugate` | `x²` | 体の共役。Y↔Z |
| `quaternionSign` | | 四元数の基底の積の符号。+1 か −1（読み方のための関数） |

輪の式は 4 で割った余り、一列の式は普通の整数の計算、`&`・`|`・`^`・`>>` はビットごとの演算です。表の正本は [docs/OPERATIONS.md](docs/OPERATIONS.md) です。

</details>

<details>
<summary><b>使い方</b>　JavaScript／Python／Unity C#／.NET／Claude Code プラグイン</summary>

![ファイルの地図。JavaScript の実装 js/quadit.js、Python の実装 python/quadit_logic.py、C# の実装 unity/Runtime/QuaditLogic.cs を、JavaScript・Python・Unity・.NET・Claude Code の 5 つの場所で使い、npm test・python -m unittest・Test-QuaditLogic.ps1・作図の assert で確かめる](docs/design/images/file_map.png)

#### Python

Python 3.10 以上で、リポジトリ直下から `python -m pip install .` で導入します。[実装](python/quadit_logic.py)の実行には標準ライブラリだけを使います。

```python
import quadit_logic as L

assert L.and_(L.X, L.Y) == L.W
assert L.min(L.X, L.Y) == L.X
```

値は整数 0〜3。`and_`・`or_` はビットごと、`min`・`max` は一列の順序です。

| 項目 | Python での扱い |
| --- | --- |
| 論理演算の予約語 | `and_`・`or_`・`not_` |
| 関数名 | snake_case（`multiplyGalois → multiply_galois`） |
| 整数以外（`bool` を含む） | `TypeError` |
| 範囲外の値 | `ValueError` |
| 0 での除算 | `ZeroDivisionError` |

リポジトリ直下で `python -m unittest discover -s tests` を実行します。Node.js があるときは、JavaScript の全公開関数について値の全組み合わせも照合します。[位取りの例](cheatsheat/examples/radix.py)はパッケージに含めません。

#### JavaScript (ES modules)

```sh
npm install git+https://github.com/radiann-kswg/quadit-logic.git#v0.4.0
```

```js
import { X, Y, TRUE, NEITHER, not, and, or, min, consensus, add } from '@radiann-kswg/quadit-logic';
not(X);                   // 2 (Y)
and(X, Y);                // 0 (W)
or(TRUE, NEITHER);        // 3 (TRUE)
min(X, Y);                // 1 (X)
consensus(TRUE, NEITHER); // 1 (NEITHER)
add(Y, 3);                // 1 (X): 2 + 3 = 5 → 1
```

#### Unity C#

Package Manager の **Install package from git URL** に次を入力します（[Unity公式手順](https://docs.unity3d.com/jp/current/Manual/upm-git.html)）。

```text
https://github.com/radiann-kswg/quadit-logic.git?path=/unity#v0.4.0
```

```csharp
using RadianN.Logic;

Quadit a = Quadit.X.And(Quadit.Y);                          // W（桁ごとの論理積）
Quadit m = Quadit.X.Min(Quadit.Y);                          // X（一列の小さい方）
Quadit c = QuaditTruth.False.Consensus(QuaditTruth.True);   // X（Neither）
Quadit g = Quadit.Y.MultiplyGalois(Quadit.Y);               // Z（体 GF(4) の積）
```

演算は `Quadit` の拡張メソッドで、名前は JavaScript の関数名の先頭を大文字にしたものです（`impliesGodel` → `ImpliesGodel`）。`QuaternionSign` だけ、戻り値が `int` です。
名前空間は 0.2.0 で `Radiann.Logic` から `RadianN.Logic` に改めました。前の版から上げるときは `using` を書き換えてください。

#### C# (.NET)

`dotnet/RadianN.QuaditLogic.csproj` は .NET Standard 2.0 向けのパッケージです。Unity 版と同じ `unity/Runtime/QuaditLogic.cs` をビルドするので、API は Unity 版と同じです。

```sh
dotnet pack dotnet -c Release -o artifacts
dotnet add package RadianN.QuaditLogic --source ./artifacts
```

リポジトリを手元に置く場合は、`ProjectReference` で `dotnet/RadianN.QuaditLogic.csproj` を参照しても使えます。

#### Claude Code プラグイン

このリポジトリは Claude Code のプラグイン兼マーケットプレイスでもあります。演算表、式の評価、JavaScript・Python・C# での使い方をまとめたスキル `quadit-logic` が入ります。

```text
/plugin marketplace add radiann-kswg/quadit-logic
/plugin install quadit-logic@quadit-logic
```

入れた後は、式を渡すと結果や表を出します。式の評価には、同梱の `skills/quadit-logic/scripts/quadit-eval.mjs`（Node.js 18 以上）を使います。

```text
/quadit-logic:quadit-logic and(a, b)
/quadit-logic:quadit-logic consensus(false, true)
/quadit-logic:quadit-logic opposite(fire)
```

</details>

<details>
<summary><b>応用例（4 進の桁）</b>　定数での割り算、多重集合、Gray・Morton、先読み加算など 6 系統</summary>

![0〜3 の桁の 6 通りの使い方。整数の乗除算、多重集合、ワード内並列、Gray 符号と Morton 順、記号列とトライ、先読み加算の計算例と、全数照合の件数、4 進の先行例の区分](docs/design/images/cheatsheet_applications.png)

[cheatsheat/](cheatsheat/README.md) には、0〜3 の値を 4 進の桁として使う応用例 6 つの計算式と全数テスト、割り算・Gray 符号と Morton 順・先読み加算の詳しい図があります。本体の演算（桁ごとの `and`、4 で割った余りの `multiply` など）とは別に、多桁の整数を BigInt で計算します。

| 用途 | 桁の読み方 | 計算例 | 全数照合 |
| --- | --- | --- | --- |
| 1 整数の乗除算 | 4 進の数 | 15 ÷ 5 は `33 × 31 = 3│003` の上位 1 桁で 3 | 16 入力の商と余り |
| 2 多重集合 | 上限 3 の個数 | 個数 3 と 1 の共通は 1、差は 2、補は 0 | 16 対 |
| 3 ワード内並列 | 2 ビット＋借り止め 1 ビット | `301 ≥ 111` は桁ごとに真・偽・真 | 3 レーンの 4096 対 |
| 4 Gray 符号・Morton 順 | 符号語・座標 | `301` の Gray 符号は `331`、座標 (01, 10) の Morton 番号は `1001` | 3 桁 64 語、2 桁座標 256 点 |
| 5 記号列とトライ | 4 種の記号 | `301` で rank(1, 3) = 1、select(1, 0) = 2 | 空を含む 65 列と全接頭辞 |
| 6 先読み加算 | 加算の桁 | `333 + 000 + 1 = 1000`（桁の和 4 以上で生成、3 で伝播） | 3 桁 × 桁上げ 2 通りの 8192 件 |

[桁和 3 を保つ 10 通りの配分](cheatsheat/README.md#fixed-sum)を、`003` から `300` まで 1 単位ずつ移す順に並べます。先頭へ戻すと 3 単位が動くので、末尾で止めます。

[Morton 順で地図の 4 マスを探す例](cheatsheat/README.md#morton-range)では、4 進の区画の角をまたぐと、両隅の番号を含む 66 個のうち 62 個が範囲外になります。

```sh
node cheatsheat/examples/demo.mjs
node --test cheatsheat/tests/radix.test.mjs
```

- このテストは `npm test` にも含まれています。
- [Python 版](cheatsheat/examples/radix.py)は `python -m unittest discover -s tests -p test_radix.py` で確認できます。
- Unity・.NET 向けの C# 版（パッケージには入れていない見本）は [cheatsheat/csharp/QuaditRadix.cs](cheatsheat/csharp/QuaditRadix.cs) です。そのテストは `tests/Test-QuaditLogic.ps1` が続けて実行します。
- デモはすべて二値 CPU 上の JavaScript です。4 値の物理信号で動く回路と、処理速度は確かめていません。
- 4 進の先行例の区分（実装・報告・案・式）と、一次資料で確かめていない点は [cheatsheat/README.md](cheatsheat/README.md) の「4 進の先行例」に、2〜7 進の比較は [bit-logic-cheatsheat の比較表](https://github.com/radiann-kswg/bit-logic-cheatsheat/blob/main/docs/radix.md) にあります。

</details>

<details>
<summary><b>テストと図</b>　確かめ方、図の作り方</summary>

- テスト: `npm test`（式評価スクリプト、この README の例、応用例の確認を含む）と、Windows で `powershell -NoProfile -File tests/Test-QuaditLogic.ps1`（応用例の C# 版のテストも続けて実行）を実行します。どのテストが何を確かめるかは、「使い方」の冒頭の図にまとめています。
- 図: 作図スクリプト（`docs/design/work/`）で組み立てて PNG に書き出したもので、同じ図を Claude Design のキャンバスにも置いています。表のマスは `js/quadit.js` の実行結果です。図の一覧、対応する正本、直し方、色と線の約束は [docs/design/images/README.md](docs/design/images/README.md) にあります。

</details>

## ライセンス

[MIT License](LICENSE)。`SOUL.md`（開発時の会話のペルソナ）だけは MIT License の対象外で、条件は [ROLEPLAY-LICENSE.md](ROLEPLAY-LICENSE.md) にあります。

ラストラステクニカ・インストゥルメントのロゴ（[`docs/brand/`](docs/brand/README.md)）はこのリポジトリの MIT License の対象に含まず、[CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/deed.ja) で提供します。
