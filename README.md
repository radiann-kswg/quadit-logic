# Quadit Logic

**W・X・Y・Z（0〜3）の 4 つの値の上で、否定・連言・選言・含意などの論理演算と、4 で割った余りの計算、4 つの元の体の四則を計算する、依存ライブラリなしの四値論理です。**

JavaScript、Unity C#、.NET C# で使えます。三値論理の [trit-logic](https://github.com/radiann-kswg/trit-logic)、五値論理の [quint-logic](https://github.com/radiann-kswg/quint-logic) の兄弟パッケージです。

4 つの値を 2 桁の二進数（W 00・X 01・Y 10・Z 11）で読み、NOT・AND・OR・XOR・NAND・NOR・含意を桁ごとの二値論理として持ちます。同じ値の上で、Belnap の四値論理、Łukasiewicz・Gödel の四値版、4 で割った余りの計算、体 GF(4) の四則も計算でき、先行する四値論理（Belnap）の真理値の名前でも書けます。四元数の基底や四元素（火・風・水・形）の名前でも読めますが、それらは値の読み方の一例で、後ろの節「値の読み方（解釈の一例）」にまとめています。

## 4 つの値

パッケージが定めているのは、0〜3 の 4 つの値と、その演算の結果だけです。4 つの値が何を表すかは 1 つに決めていません。

| 値 | 名前 | 2 桁 | 上の桁 `high` | 下の桁 `low` | 先行する四値論理（Belnap） |
| --- | --- | --- | --- | --- | --- |
| 0 | `W` | 00 | 0 | 0 | 偽 `FALSE` |
| 1 | `X` | 01 | 0 | 1 | どちらでもない `NEITHER` |
| 2 | `Y` | 10 | 1 | 0 | 両方 `BOTH` |
| 3 | `Z` | 11 | 1 | 1 | 真 `TRUE` |

![図1　4 つの値を 2 つの桁で書いた配置。上の桁が組（WX・YZ）、下の桁が組の中の位置](docs/design/images/two_bits.png)

- 値は整数 `0`〜`3` です。`W`〜`Z` と `FALSE`〜`TRUE` は、どちらもその定数（別名）で、混ぜて使えます。Belnap の名前を当てるのも解釈の一例です。
- 上の桁は「どちらの組か（WX か YZ か）」、下の桁は「組の中のどちらか」です。`partner` は組の中の相手（W↔X、Y↔Z）、`opposite` は向かいの組の同じ位置（W↔Y、X↔Z）、`not` はその両方（W↔Z、X↔Y）を返します。
- 2 つずつの組分けは WX｜YZ、WY｜XZ、WZ｜XY の 3 通りで、`partner`・`opposite`・`not` がそれぞれの相手を返します。

## 演算の 5 つの見方

同じ 4 つの値でも、並べ方を変えると、その上で決まる演算の族が変わります。このパッケージの論理と計算の演算は、次の 5 つの見方のどれかに属します。

| 見方 | 並べ方 | 演算 | この文書の節 |
| --- | --- | --- | --- |
| 2×2 | 2 つの桁をそれぞれ二値として扱う。W が下、Z が上で、X と Y は比べられない | `not`・`and`・`or`・`xor`・`nand`・`nor`・`xnor`・`implies`・`high`・`low`・`partner`・`opposite` | 「2×2 の論理と、一列の論理」 |
| 一列 | W < X < Y < Z と並べる。決め手は大小 | `min`・`max`・`impliesLukasiewicz`・`andLukasiewicz`・`orLukasiewicz`・`impliesGodel`・`median` | 同上 |
| Belnap | 真理の順序（2×2 と同じ）と、情報の順序の 2 つ | `notBelnap`・`conflate`・`consensus`・`gullibility` | 「Belnap の四値論理」 |
| 輪 | W→X→Y→Z→W と輪にする。4 で割った余り | `turn`・`turnBack`・`add`・`subtract`・`negate`・`multiply` | 「輪と体の計算」 |
| 体 | 4 つの元の体 GF(4) の四則 | `multiplyGalois`・`inverseGalois`・`divideGalois`・`conjugate` | 同上 |

![図2　同じ 4 つの値の 5 つの見方（2×2・一列・輪・Belnap・体）と、読み方の一例である四元数の基底](docs/design/images/six_views.png)

見方は重なっています。`not` は 2×2 では両方の桁の反転、一列では並びの反転（`3 − x`）です。`xor` は 2×2 の排他的論理和で、体の和でもあります。`opposite` は 2×2 では上の桁の反転、輪では半回転です。

## 2×2 の論理と、一列の論理

`not`・`and`・`or`・`xor` は、2 つの桁をそれぞれ二値として計算します。大小で選ぶ演算は `min`・`max` です。

![図3　1 つの値を取る演算の表と、桁ごとの and・or・xor、一列の min・max の表。and と min、or と max で結果が違うのは X と Y の組だけ](docs/design/images/and_or.png)

```js
import { W, X, Y, Z, not, and, or, xor, min, max, implies } from '@radiann-kswg/quadit-logic';
and(X, Y);     // 0 (W): 01 と 10 の論理積
or(X, Y);      // 3 (Z)
min(X, Y);     // 1 (X): W < X < Y < Z の小さい方
max(X, Y);     // 2 (Y)
not(X);        // 2 (Y): 両方の桁の反転
implies(Y, X); // 1 (X): or(not(Y), X)
```

- **`and`・`or` は桁ごとの演算です。** trit-logic・quint-logic の `and`・`or` は一列の小さい方・大きい方ですが、このパッケージではそれは `min`・`max` です。結果が違うのは X と Y の組だけです（2×2 では X と Y を比べられないので、下限は W、上限は Z になります）。
- `not`・`and`・`or` はブール代数になります。交換律・結合律・分配律・ド・モルガンの法則に加えて、排中律 `or(a, not(a)) = Z` と矛盾律 `and(a, not(a)) = W` が成り立ちます。
- `not` で動かない値はありません。三値の `null`、五値の 2 のような、否定で動かない真ん中の値が無いのが、四値の特徴です。
- 一列の論理には、Łukasiewicz の四値版（`impliesLukasiewicz`・`andLukasiewicz`・`orLukasiewicz`）、Gödel の四値版（`impliesGodel`）、3 つの値の真ん中 `median` もあります。否定は `not` です。

## Belnap の四値論理

Belnap の四値論理（"A Useful Four-Valued Logic", 1977）は、真・偽に「どちらでもない」と「両方」を加えた 4 つの値を使います。偽を W、どちらでもないを X、両方を Y、真を Z に当てると、Belnap の連言・選言の表が `and`・`or` と一致します。

![図4　Belnap の四値論理。真理の順序と情報の順序、3 つの否定、consensus と gullibility の表、Verilog の値との割り当て、三値論理が 2 通りに入ること](docs/design/images/belnap.png)

```js
import { FALSE, NEITHER, BOTH, TRUE, and, notBelnap, conflate, consensus, gullibility } from '@radiann-kswg/quadit-logic';
and(NEITHER, BOTH);        // 0 (FALSE)
notBelnap(NEITHER);        // 1 (NEITHER): 真と偽だけを入れ替える
conflate(NEITHER);         // 2 (BOTH): どちらでもないと両方だけを入れ替える
consensus(FALSE, TRUE);    // 1 (NEITHER): 一致している分だけ残す
gullibility(FALSE, TRUE);  // 2 (BOTH): 告げられたことをすべて受け入れる
```

- 順序が 2 つあります。真理の順序（偽が下、真が上）の下限・上限が `and`・`or`、情報の順序（どちらでもないが下、両方が上）の下限・上限が `consensus`・`gullibility` です。
- 否定が 3 つあります。`notBelnap` は真と偽を、`conflate` は X と Y を入れ替え、その 2 つを続けたものが `not` です。
- 上の桁を「真だと告げられた」、下の桁を「偽だと告げられていない」と読むと、4 つの値がこの割り当てになります。
- 偽・X・真 の 3 つでも、偽・Y・真 の 3 つでも、`and`・`or`・`notBelnap` は trit-logic の `false`・`null`・`true` と同じ表になります。X と Y を混ぜたときだけ、`and(X, Y) = W`、`or(X, Y) = Z` という四値らしい結果になります。
- C# では `QuaditTruth.False`・`Neither`・`Both`・`True` という定数です。

### 先行する四値論理との対応

| 体系 | このパッケージでの書き方 |
| --- | --- |
| Belnap（FOUR）・Dunn、FDE | `and`・`or`・`notBelnap`。値は `FALSE`・`NEITHER`・`BOTH`・`TRUE` |
| 双束 FOUR（Ginsberg、Fitting） | 上に加えて `consensus`・`gullibility`・`conflate` |
| ブール代数 2² | `not`・`and`・`or`・`xor`・`implies` |
| Łukasiewicz（Ł₄） | `not`・`min`・`max`・`impliesLukasiewicz`・`andLukasiewicz`・`orLukasiewicz` |
| Gödel（G₄） | `min`・`max`・`impliesGodel` |
| Post（P₄） | 巡回否定が `turnBack`、選言が `max` |
| Verilog（IEEE 1364）の 0・1・x・z | 配線の解決が `gullibility`。ゲートは入力の z を x と読んだうえで `and`・`or`・`notBelnap` |

- Wikipedia の [Four-valued logic](https://en.wikipedia.org/wiki/Four-valued_logic)（日本語版は[四値論理](https://ja.wikipedia.org/wiki/%E5%9B%9B%E5%80%A4%E8%AB%96%E7%90%86)）に載っている Belnap の ∧・∨ の表は、上の割り当てで `and`・`or` と 1 マスずつ一致します。テストで照合しています。
- [Verilog](https://ja.wikipedia.org/wiki/Verilog) の値は、0 が W、1 が Z、x が Y、z が X にあたります。**Verilog の x・z は、このパッケージの `X`・`Z` とは別の値です。** 紛らわしいので、Verilog の名前は定数にしていません。配線とゲートの表は、IEEE 1364 の本文ではなく、講義資料と解説で確かめたものです。
- IEEE 1164（VHDL、9 つの値）、SAE J1939 の 4 つの状態、Belnap の論理の含意は入れていません。理由は [docs/OPERATIONS.md](docs/OPERATIONS.md)「採用していないもの」にあります。

すべての表と出典は [docs/OPERATIONS.md](docs/OPERATIONS.md) にあります。

## 輪と体の計算

4 つの値の上には、足し算が 2 つ、掛け算が 2 つあります。

![図5　輪の和 add と体の和 xor、輪の積 multiply と体の積 multiplyGalois、体の商 divideGalois の表](docs/design/images/arithmetic.png)

```js
import { X, Y, Z, add, xor, multiply, multiplyGalois, divideGalois, turn } from '@radiann-kswg/quadit-logic';
add(X, Z);            // 0 (W): 1 + 3 = 4 → 0（繰り上がりのある足し算）
xor(X, Z);            // 2 (Y): 繰り上がりの無い足し算
multiply(Y, Y);       // 0 (W): 2 × 2 = 4 → 0。2 に逆数が無い
multiplyGalois(Y, Y); // 3 (Z): 体 GF(4) の積
divideGalois(X, Y);   // 3 (Z): Y の逆数
turn(Z);              // 0 (W): 1 を足す
```

- 輪（`turn`・`add`・`subtract`・`negate`・`multiply`）は 4 で割った余りの計算です。4 が素数でないので、`multiply` では割り算ができません。
- 体（`xor`・`multiplyGalois`・`inverseGalois`・`divideGalois`・`conjugate`）は、4 が 2 の 2 乗であることから作れる別の四則です。W が 0、X が 1 で、Y と Z は二値の体に付け加えた 2 つの元です。W（0）以外の値で割れます。
- `add` と `xor` の違いは、下の桁がどちらも 1 のときの繰り上がりだけです。

## 4 つの値だからこそ

値が 4 つあることで初めて成り立つことがあります。

![図6　4 つの値だからこそ成り立つこと。3 通りの組分けとその四半回転、3 つの否定、演算の組から作れる 1 入力の関数の数](docs/design/images/only_four.png)

- 4 は 2×2 なので、2 つの桁に分かれてブール代数になります。有限のブール代数の大きさは 2 のべきに限られ、3 つや 5 つの値ではできません。
- 3 通りの組分けのそれぞれに、2 回行うとその入れ替えになる四半回転があります。`turn` を 2 回行うと `opposite`、`conjugate(turn(conjugate(x)))` を 2 回行うと `not`、`conflate(turn(conflate(x)))` を 2 回行うと `partner` です。
- 3 つの否定（`notBelnap`・`conflate`・`not`）と「そのまま」は、続けて行うことについて閉じていて、`xor` と同じ形の群になります。
- `turn` と `max` の 2 つを組み合わせると、4 つの値の上のどんな関数も作れます（Post の定理）。Belnap の 6 つの演算からも、体の和と積と定数 X・Y からも作れます。`not` と `and` だけでは、1 入力の関数 256 個のうち 4 個にとどまります。

詳しくは [docs/OPERATIONS.md](docs/OPERATIONS.md)「4 つの値だからこそ」にあります。

## 値の読み方（解釈の一例）

ここからは論理の外の読み方です。4 つの値を何かに当てると、演算がその何かの性質になる、という例です。値と演算の結果は、ここまでの節と同じです。

| 値 | 四元数の基底 | 四元素（性質） | 四句分別 | DNA の塩基 |
| --- | --- | --- | --- | --- |
| 0 W | 1 | 火 `FIRE`（熱・乾） | 無 | A |
| 1 X | i | 風 `AIR`（熱・湿） | 非有非無 | C |
| 2 Y | j | 水 `WATER`（冷・湿） | 亦有亦無 | G |
| 3 Z | k | 形 `BRICK`（冷・乾） | 有 | T |

### 四元数の基底

W・X・Y・Z を四元数の基底 1・i・j・k と読むと、基底どうしの積は「符号 × 基底」になります。どの基底になるか（軸）は `xor(a, b)`、符号は `quaternionSign(a, b)` です。

![図7　解釈の一例。値を四元数の基底と読んだときの、積の軸 xor と符号 quaternionSign の表、i・j・k を掛けたときの入れ替え](docs/design/images/quaternion.png)

```js
import { X, Y, xor, quaternionSign } from '@radiann-kswg/quadit-logic';
xor(X, Y);            // 3 (Z): i と j の積の軸は k
quaternionSign(X, Y); // 1:  ij = k
quaternionSign(Y, X); // -1: ji = −k
```

- 四元数 w + xi + yj + zk は、複素数 2 つの組 (w + xi) + (y + zi)j とも書けます。上の桁が「どちらの複素数か」、下の桁が「実部か虚部か」にあたります。WX｜YZ の組分けと同じ形です。
- i・j・k を掛けることは、4 つの成分を WX｜YZ、WY｜XZ、WZ｜XY の組で入れ替えることです（符号を除けば `partner`・`opposite`・`not`）。
- `quaternionSign` の結果は +1 か −1 で、4 つの値のどれかではありません。四元数そのもの（実数の成分を持つ積や回転）の計算は入っていません。

### 四元素

アリストテレスは『生成消滅論』第 2 巻で、火・空気・水・土を、熱と冷、乾と湿の 2 組の性質の組み合わせとして説明し、性質を 1 つだけ変えて元素が移り変わる巡回（火→空気→水→土→火）を挙げています。この順に W・X・Y・Z を当てると、W が火、X が風（空気）、Y が水、Z が形です。

「形」は、アリストテレスの四元素でいう土のことです。五行の土（quint-logic で真ん中に置く値）とは別のものなので、このパッケージでは「形」と書きます。定数の名前は `BRICK`（煉瓦）です。土を型で成形して焼き固めたものなので、形・乾・土を兼ねます。五行の土（Earth）とは別の語で、C# や JavaScript の既存の名前とも重なりません。

![図8　解釈の一例。行を熱と冷、列を乾と湿にした四元素の配置、turn の巡回と対極、名前の定数の表](docs/design/images/elements.png)

```js
import { FIRE, AIR, WATER, BRICK, turn, opposite, partner, not, high } from '@radiann-kswg/quadit-logic';
turn(FIRE);     // 1 (AIR): 火→風→水→形→火 と巡る。1 歩で性質が 1 つ変わる
turn(BRICK);     // 0 (FIRE)
opposite(FIRE); // 2 (WATER): 2 歩先は対極
high(WATER);    // 1: 上の桁は熱（0）と冷（1）
partner(FIRE);  // 1 (AIR): 熱冷を保って、乾と湿を入れ替える
not(FIRE);      // 3 (BRICK): 乾湿を保って、熱と冷を入れ替える
```

- `opposite` は共通の性質が無い組（火と水、風と形）を返します。アリストテレスが「反対のもの」とする組です。
- WX の組（火・風）は外へ向かう元素、YZ の組（水・形）は中心へ向かう元素にあたります。一列 W < X < Y < Z は外から中心への順で、両端が火と形です。
- 乾と湿は 1 つの桁にはなりません。2 つの桁が同じ値（W・Z）が乾、違う値（X・Y）が湿です。
- この並びは選び方の一つです。五行（quint-logic の木・火・土・金・水）とは別の体系で、対応は付けていません。占術上の意味は主張しません。
- C# では `QuaditElement.Fire`・`Air`・`Water`・`Brick` という定数です。

四句分別（有・無・亦有亦無・非有非無）と DNA の塩基の読み方は、[docs/OPERATIONS.md](docs/OPERATIONS.md)「値の読み方（解釈の一例）」にあります。

## 演算の一覧

| 演算 | 式 | 内容 |
| --- | --- | --- |
| `high`／`low` | `x>>1`／`x&1` | 上の桁／下の桁。W（0）か X（1）を返す |
| `partner`／`opposite` | `x^1`／`x^2` | 組の中の相手（W↔X、Y↔Z）／向かいの組の同じ位置（W↔Y、X↔Z） |
| `not` | `x^3`＝`3−x` | 否定。W↔Z、X↔Y |
| `and`／`or`／`xor` | `a&b`／`a\|b`／`a^b` | 桁ごとの論理積・論理和・排他的論理和 |
| `nand`／`nor`／`xnor` | | `not(and)`／`not(or)`／`not(xor)` |
| `implies` | `or(not(a), b)` | 2×2 の含意 |
| `min`／`max` | | 一列 `W<X<Y<Z` の小さい方・大きい方 |
| `impliesLukasiewicz` | `min(3, 3−a+b)` | Łukasiewicz（Ł₄）の含意 |
| `andLukasiewicz`／`orLukasiewicz` | `max(0, a+b−3)`／`min(3, a+b)` | Ł₄ の強い連言・選言。選言は 3 で止まる足し算 |
| `impliesGodel` | `a≤b` なら 3、ほかは `b` | Gödel（G₄）の含意 |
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

## 使い方

### JavaScript (ES modules)

```sh
npm install git+https://github.com/radiann-kswg/quadit-logic.git#v0.1.0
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

値は整数 `0`〜`3` で、`W`・`X`・`Y`・`Z`、`FALSE`・`NEITHER`・`BOTH`・`TRUE`、`FIRE`・`AIR`・`WATER`・`BRICK` はその定数です（どれも 0〜3 の順）。それ以外の値は `RangeError` になります。`inverseGalois(0)` と `divideGalois(a, 0)` も `RangeError` です。独自の型は追加しません。

### Unity C#

Package Manager の **Install package from git URL** に次を入力します（[Unity公式手順](https://docs.unity3d.com/jp/current/Manual/upm-git.html)）。

```text
https://github.com/radiann-kswg/quadit-logic.git?path=/unity#v0.1.0
```

```csharp
using Radiann.Logic;

Quadit a = Quadit.X.And(Quadit.Y);                          // W（桁ごとの論理積）
Quadit m = Quadit.X.Min(Quadit.Y);                          // X（一列の小さい方）
Quadit c = QuaditTruth.False.Consensus(QuaditTruth.True);   // X（Neither）
Quadit g = Quadit.Y.MultiplyGalois(Quadit.Y);               // Z（体 GF(4) の積）
```

値の型は `enum Quadit { W, X, Y, Z }`（0〜3）で、同じ値の定数 `QuaditTruth.False`・`Neither`・`Both`・`True` と `QuaditElement.Fire`・`Air`・`Water`・`Brick` もあります。`Quadit` の拡張メソッドとして、2×2 の論理（`Not` / `And` / `Or` / `Xor` / `Nand` / `Nor` / `Xnor` / `Implies` / `High` / `Low` / `Partner` / `Opposite`）、一列の論理（`Min` / `Max` / `ImpliesLukasiewicz` / `AndLukasiewicz` / `OrLukasiewicz` / `ImpliesGodel` / `Median`）、輪の計算（`Turn` / `TurnBack` / `Add` / `Subtract` / `Negate` / `Multiply`）、Belnap の演算（`NotBelnap` / `Conflate` / `Consensus` / `Gullibility`）、体の計算（`MultiplyGalois` / `InverseGalois` / `DivideGalois` / `Conjugate`）、`QuaternionSign`（戻り値は `int`）を用意しています。範囲外の値は `ArgumentOutOfRangeException`、`W`（0）の逆数と W での割り算は `DivideByZeroException` になります。

### C# (.NET)

`dotnet/Radiann.QuaditLogic.csproj` は .NET Standard 2.0 向けのパッケージです。Unity 版と同じ `unity/Runtime/QuaditLogic.cs` をビルドするので、API は Unity 版と同じです。

```sh
dotnet pack dotnet -c Release -o artifacts
dotnet add package Radiann.QuaditLogic --source ./artifacts
```

リポジトリを手元に置く場合は、`ProjectReference` で `dotnet/Radiann.QuaditLogic.csproj` を参照しても使えます。

### Claude Code プラグイン

このリポジトリは Claude Code のプラグイン兼マーケットプレイスでもあります。演算表、式の評価、上記 3 言語での使い方をまとめたスキル `quadit-logic` が入ります。

```text
/plugin marketplace add radiann-kswg/quadit-logic
/plugin install quadit-logic@quadit-logic
```

値は `0`〜`3`、`W`〜`Z`、`false`・`neither`・`both`・`true`、`fire`・`air`・`water`・`brick`、`火`・`風`・`水`・`形` のどれで書いてもかまいません。入れた後は `/quadit-logic:quadit-logic and(a, b)` や `/quadit-logic:quadit-logic consensus(false, true)`、`/quadit-logic:quadit-logic opposite(fire)` のように式を渡すと、結果や表を出します。式の評価には同梱の `skills/quadit-logic/scripts/quadit-eval.mjs`（Node.js 18 以上）を使います。w・x・y・z は値として読むので、変数の名前には a・b・c などを使います。

## テスト

`npm test`（式評価スクリプトのテストを含む）、および Windows で `powershell -NoProfile -File tests/Test-QuaditLogic.ps1` を実行します。

## 図について

図は作図スクリプト（`docs/design/work/`）で組み立てて PNG に書き出したもので、同じ図を Claude Design のキャンバスにも置いています。表のマスは `js/quadit.js` の実行結果です。図の一覧、対応する正本、直し方、色と線の約束は [docs/design/images/README.md](docs/design/images/README.md) にあります。

## ライセンス

[MIT License](LICENSE)。`SOUL.md`（開発時の会話のペルソナ）だけは MIT License の対象外で、条件は [ROLEPLAY-LICENSE.md](ROLEPLAY-LICENSE.md) にあります。
