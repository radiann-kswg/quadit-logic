# 演算の仕様

quadit-logic が持つすべての演算の表です。値は 0〜3 の 4 つ（W 0・X 1・Y 2・Z 3）です。JavaScript（`js/quadit.js`）・Python（`python/quadit_logic.py`）・C#（`unity/Runtime/QuaditLogic.cs`）は、共通の入力範囲でこの表と同じ結果を返します。

- 主役は四値論理そのもの（値と演算と、先行する四値論理との対応）です。4 つの値が何を表すかは決めていません。四元数の成分や四元素などは、どれも読み方の一例で、最後の「値の読み方（解釈の一例）」の節にまとめています。
- このファイルの表が正本です。表のマスは `js/quadit.js` の実行結果から生成しています。
- 節の頭の図は閲覧用で、同じ内容をまとめて見るためのものです。図と表が食い違ったら表を正とします。図の一覧と直し方は [design/images/README.md](design/images/README.md) にあります。
- 2 入力の表は、行が a（左）、列が b（右）です。表の中は 0〜3 の数で書いています。

## 4 つの値と 2 つの桁

4 つの値を 2 桁の二進数で書くと、上の桁が「どちらの組か（WX か YZ か）」、下の桁が「組の中のどちらか」になります。

![4 つの値を 2 つの桁で書いた配置。上の桁が組（WX・YZ）、下の桁が組の中の位置](design/images/two_bits.png)

| 値 | 名前 | 2 桁 | 上の桁 `high` | 下の桁 `low` | 別名（Belnap） |
| --- | --- | --- | --- | --- | --- |
| 0 | `W` | 00 | 0 | 0 | `FALSE` |
| 1 | `X` | 01 | 0 | 1 | `NEITHER` |
| 2 | `Y` | 10 | 1 | 0 | `BOTH` |
| 3 | `Z` | 11 | 1 | 1 | `TRUE` |

別名は同じ値の別の呼び名です。JavaScript では定数 `FALSE`・`NEITHER`・`BOTH`・`TRUE`、C# では `QuaditTruth.False`・`Neither`・`Both`・`True` です。割り当ての理由は「Belnap の四値論理」の節にあります。四元素の名前（`FIRE`・`AIR`・`WATER`・`BRICK`）も別名として使えます。こちらは論理の外の読み方で、「値の読み方（解釈の一例）」の節にあります。

## 5 つの見方

同じ 4 つの値を、5 通りに見ます。論理と計算の演算は、どれもこのうちのどれかの上で決まっています。

![同じ 4 つの値の 5 つの見方（2×2・一列・輪・Belnap・体）と、それぞれに属する演算。6 枚目は読み方の一例である四元数の基底](design/images/six_views.png)

| 見方 | 並べ方 | 演算 |
| --- | --- | --- |
| 2×2 | 2 つの桁をそれぞれ二値として扱う。W が下、Z が上で、X と Y は比べられない | `not` `and` `or` `xor` `nand` `nor` `xnor` `implies` `high` `low` `partner` `opposite` |
| 一列 | W < X < Y < Z と一列にする | `min` `max` `nmin` `nmax` `impliesLukasiewicz` `andLukasiewicz` `orLukasiewicz` `impliesGodel` `impliesSugihara` `median`（否定は `not`） |
| 輪 | W→X→Y→Z→W と輪にする。4 で割った余りの計算 | `turn` `turnBack` `add` `subtract` `negate` `multiply`（半回転は `opposite`） |
| Belnap | 真理の順序（2×2 と同じ）と、情報の順序 X < W, Z < Y の 2 つ | `notBelnap` `conflate` `consensus` `gullibility`（∧・∨ は `and`・`or`） |
| 体 | 4 つの元の体 GF(4) の四則 | `multiplyGalois` `inverseGalois` `divideGalois` `conjugate`（和と差は `xor`） |

見方は重なっています。`not` は 2×2 では両方の桁の反転、一列では並びの反転です。`xor` は 2×2 の排他的論理和で、体の和でもあります。`opposite` は 2×2 では上の桁の反転、輪では半回転です。

このほかに、値を四元数の基底 1・i・j・k と読むための `quaternionSign` があります（積の軸は `xor`）。これは論理の演算ではなく読み方の一例なので、「値の読み方（解釈の一例）」の節に置いています。

## 一覧

| 関数 | 式 | 内容 |
| --- | --- | --- |
| `high`／`low` | `x>>1`／`x&1` | 上の桁／下の桁。W（0）か X（1）を返す |
| `partner` | `x^1` | 組の中の相手。W↔X、Y↔Z |
| `opposite` | `x^2`＝`x+2` | 向かいの組の同じ位置。W↔Y、X↔Z |
| `not` | `x^3`＝`3−x` | 否定。W↔Z、X↔Y |
| `and`／`or`／`xor` | `a&b`／`a\|b`／`a^b` | 桁ごとの論理積・論理和・排他的論理和 |
| `nand`／`nor`／`xnor` | `not(and)`／`not(or)`／`not(xor)` | |
| `implies` | `or(not(a), b)` | 含意 |
| `min`／`max` | | 一列の小さい方・大きい方 |
| `nmin`／`nmax` | `not(min)`／`not(max)` | 一列の否定付き。`nand`／`nor` と違うのは X と Y の組だけ |
| `impliesLukasiewicz` | `min(3, 3−a+b)` | Łukasiewicz（Ł₄）の含意 |
| `andLukasiewicz`／`orLukasiewicz` | `max(0, a+b−3)`／`min(3, a+b)` | Ł₄ の強い連言・強い選言。3 で止まる足し算と、その裏返し |
| `impliesGodel` | `a ≤ b` なら 3、そうでなければ `b` | Gödel（G₄）の含意 |
| `impliesSugihara` | `a ≤ b` なら `max(not(a), b)`、そうでなければ `min(not(a), b)` | 4 要素の Sugihara 鎖の含意 |
| `median` | 3 つの値の真ん中 | |
| `turn`／`turnBack` | `x+1`／`x+3` | 四半回転とその逆 |
| `add`／`subtract`／`negate` | `a+b`／`a−b`／`−x` | 4 で割った余りの和・差・反数 |
| `multiply` | `a·b` | 4 で割った余りの積 |
| `notBelnap` | | Belnap の否定。W↔Z、X と Y はそのまま |
| `conflate` | | conflation。X↔Y、W と Z はそのまま |
| `consensus`／`gullibility` | | 情報の順序の下限 ⊗・上限 ⊕ |
| `multiplyGalois` | | 体 GF(4) の積 |
| `inverseGalois`／`divideGalois` | `x⁻¹`／`a·b⁻¹` | 体の逆数・商。W（0）では割れない |
| `conjugate` | `x²` | 体の共役。Y↔Z、W と X はそのまま |
| `quaternionSign` | | 四元数の基底の積の符号。+1 か −1 |

輪の式は 4 で割った余り、一列の式は普通の整数の計算、`&`・`|`・`^`・`>>` はビットごとの演算です。C# では `Not`・`Nand`・`ImpliesLukasiewicz` のように先頭を大文字にした `Quadit` の拡張メソッドです。

## 2×2 の演算

![1 つの値を取る演算の表と、桁ごとの and・or・xor・nand、一列の min・max・nmin の表。and と min、or と max、nand と nmin で結果が違うのは X と Y の組だけ](design/images/and_or.png)

| x | 0 W | 1 X | 2 Y | 3 Z |
| --- | --- | --- | --- | --- |
| `high` | 0 | 0 | 1 | 1 |
| `low` | 0 | 1 | 0 | 1 |
| `partner` | 1 | 0 | 3 | 2 |
| `opposite` | 2 | 3 | 0 | 1 |
| `not` | 3 | 2 | 1 | 0 |

| `and(a, b)` | 0 W | 1 X | 2 Y | 3 Z |
| --- | --- | --- | --- | --- |
| **0 W** | 0 | 0 | 0 | 0 |
| **1 X** | 0 | 1 | 0 | 1 |
| **2 Y** | 0 | 0 | 2 | 2 |
| **3 Z** | 0 | 1 | 2 | 3 |

| `or(a, b)` | 0 W | 1 X | 2 Y | 3 Z |
| --- | --- | --- | --- | --- |
| **0 W** | 0 | 1 | 2 | 3 |
| **1 X** | 1 | 1 | 3 | 3 |
| **2 Y** | 2 | 3 | 2 | 3 |
| **3 Z** | 3 | 3 | 3 | 3 |

| `xor(a, b)` | 0 W | 1 X | 2 Y | 3 Z |
| --- | --- | --- | --- | --- |
| **0 W** | 0 | 1 | 2 | 3 |
| **1 X** | 1 | 0 | 3 | 2 |
| **2 Y** | 2 | 3 | 0 | 1 |
| **3 Z** | 3 | 2 | 1 | 0 |

| `nand(a, b)` | 0 W | 1 X | 2 Y | 3 Z |
| --- | --- | --- | --- | --- |
| **0 W** | 3 | 3 | 3 | 3 |
| **1 X** | 3 | 2 | 3 | 2 |
| **2 Y** | 3 | 3 | 1 | 1 |
| **3 Z** | 3 | 2 | 1 | 0 |

| `nor(a, b)` | 0 W | 1 X | 2 Y | 3 Z |
| --- | --- | --- | --- | --- |
| **0 W** | 3 | 2 | 1 | 0 |
| **1 X** | 2 | 2 | 0 | 0 |
| **2 Y** | 1 | 0 | 1 | 0 |
| **3 Z** | 0 | 0 | 0 | 0 |

| `xnor(a, b)` | 0 W | 1 X | 2 Y | 3 Z |
| --- | --- | --- | --- | --- |
| **0 W** | 3 | 2 | 1 | 0 |
| **1 X** | 2 | 3 | 0 | 1 |
| **2 Y** | 1 | 0 | 3 | 2 |
| **3 Z** | 0 | 1 | 2 | 3 |

| `implies(a, b)` | 0 W | 1 X | 2 Y | 3 Z |
| --- | --- | --- | --- | --- |
| **0 W** | 3 | 3 | 3 | 3 |
| **1 X** | 2 | 3 | 2 | 3 |
| **2 Y** | 1 | 1 | 3 | 3 |
| **3 Z** | 0 | 1 | 2 | 3 |

- `and`・`or`・`xor` は、上の桁どうし・下の桁どうしで二値の演算をしたものです。`high(and(a, b))` は `high(a)` と `high(b)` の論理積、`low(and(a, b))` は `low(a)` と `low(b)` の論理積です。
- `not`・`and`・`or` はブール代数になります。交換律、結合律、分配律、吸収律、ド・モルガンの法則、二重否定に加えて、排中律 `or(a, not(a)) = Z` と矛盾律 `and(a, not(a)) = W` も成り立ちます。
- `not` で動かない値はありません。三値・五値の否定には動かない真ん中の値がありますが、4 つの値にはそれがありません。
- `partner`・`opposite`・`not` は、それぞれ X・Y・Z との `xor` です。4 つの値を 2 つずつの組に分ける方法は WX｜YZ、WY｜XZ、WZ｜XY の 3 通りで、この 3 つの関数がそれぞれの組の相手を返します。`not(x) = partner(opposite(x))` です。
- 元の値は 2 つの桁から `add(multiply(Y, high(x)), low(x))` で戻せます。
- `implies(a, b)` が Z になるのは、`and(a, b) = a`（2×2 の順序で a が b 以下）のときです。
- W と X、W と Y、W と Z は、それぞれその 2 つだけで二値論理の `and`・`or` になります。

## 一列の論理

数の並び W < X < Y < Z の上の論理です。読み方の一例として、W を偽、Z を真、X と Y をその間の 2 段階と読めます。否定は `not`（`3−x`）で、2×2 と共通です。

| `min(a, b)` | 0 W | 1 X | 2 Y | 3 Z |
| --- | --- | --- | --- | --- |
| **0 W** | 0 | 0 | 0 | 0 |
| **1 X** | 0 | 1 | 1 | 1 |
| **2 Y** | 0 | 1 | 2 | 2 |
| **3 Z** | 0 | 1 | 2 | 3 |

| `max(a, b)` | 0 W | 1 X | 2 Y | 3 Z |
| --- | --- | --- | --- | --- |
| **0 W** | 0 | 1 | 2 | 3 |
| **1 X** | 1 | 1 | 2 | 3 |
| **2 Y** | 2 | 2 | 2 | 3 |
| **3 Z** | 3 | 3 | 3 | 3 |

| `nmin(a, b)` | 0 W | 1 X | 2 Y | 3 Z |
| --- | --- | --- | --- | --- |
| **0 W** | 3 | 3 | 3 | 3 |
| **1 X** | 3 | 2 | 2 | 2 |
| **2 Y** | 3 | 2 | 1 | 1 |
| **3 Z** | 3 | 2 | 1 | 0 |

| `nmax(a, b)` | 0 W | 1 X | 2 Y | 3 Z |
| --- | --- | --- | --- | --- |
| **0 W** | 3 | 2 | 1 | 0 |
| **1 X** | 2 | 2 | 1 | 0 |
| **2 Y** | 1 | 1 | 1 | 0 |
| **3 Z** | 0 | 0 | 0 | 0 |

- `min`・`max` が 2×2 の `and`・`or` と違うのは、X と Y の組だけです。`min(X, Y) = X`、`and(X, Y) = W`、`max(X, Y) = Y`、`or(X, Y) = Z` です。
- `nmin`・`nmax` は `not(min)`・`not(max)` です。桁ごとの `nand`・`nor` と違うのも X と Y の組だけで、`nmin(X, Y) = Y`、`nand(X, Y) = Z`、`nmax(X, Y) = X`、`nor(X, Y) = W` です。ド・モルガンの法則で `nmin(a, b) = max(not(a), not(b))`、`nmax(a, b) = min(not(a), not(b))` です。
- `not`・`min`・`max` は交換律・結合律・分配律・ド・モルガンの法則を満たします。排中律と矛盾律は成り立ちません（`max(X, not(X)) = Y`）。

### Łukasiewicz（Ł₄）

| `impliesLukasiewicz(a, b)` | 0 W | 1 X | 2 Y | 3 Z |
| --- | --- | --- | --- | --- |
| **0 W** | 3 | 3 | 3 | 3 |
| **1 X** | 2 | 3 | 3 | 3 |
| **2 Y** | 1 | 2 | 3 | 3 |
| **3 Z** | 0 | 1 | 2 | 3 |

| `andLukasiewicz(a, b)` | 0 W | 1 X | 2 Y | 3 Z |
| --- | --- | --- | --- | --- |
| **0 W** | 0 | 0 | 0 | 0 |
| **1 X** | 0 | 0 | 0 | 1 |
| **2 Y** | 0 | 0 | 1 | 2 |
| **3 Z** | 0 | 1 | 2 | 3 |

| `orLukasiewicz(a, b)` | 0 W | 1 X | 2 Y | 3 Z |
| --- | --- | --- | --- | --- |
| **0 W** | 0 | 1 | 2 | 3 |
| **1 X** | 1 | 2 | 3 | 3 |
| **2 Y** | 2 | 3 | 3 | 3 |
| **3 Z** | 3 | 3 | 3 | 3 |

- `impliesLukasiewicz(a, b)` は、`a ≤ b` なら 3、そうでなければ a が b を上回った分だけ 3 から引いた値です。`max(a, b) = impliesLukasiewicz(impliesLukasiewicz(a, b), b)` が成り立ちます。
- `orLukasiewicz` は 3 で止まる足し算（飽和加算）です。輪の `add` は 3 を越えると 0 に戻りますが、こちらは 3 のままです。`andLukasiewicz` はその裏返しです。
- `orLukasiewicz(a, not(a))` は常に 3、`andLukasiewicz(a, not(a))` は常に 0 です。

### Gödel（G₄）

| `impliesGodel(a, b)` | 0 W | 1 X | 2 Y | 3 Z |
| --- | --- | --- | --- | --- |
| **0 W** | 3 | 3 | 3 | 3 |
| **1 X** | 0 | 3 | 3 | 3 |
| **2 Y** | 0 | 1 | 3 | 3 |
| **3 Z** | 0 | 1 | 2 | 3 |

`min`・`max` はそのまま使い、含意に `impliesGodel` を使います。否定は `impliesGodel(a, W)` で、W のとき Z、ほかは W になります。

### Sugihara の鎖

Sugihara 鎖は、整数の上で否定を符号の反転、含意を「`x ≤ y` なら `max(−x, y)`、そうでなければ `min(−x, y)`」と定める代数です。4 要素の鎖は −2・−1・1・2（0 を含まない）で、これを小さい順に W・X・Y・Z と数えたものが `impliesSugihara` です。否定・連言・選言は `not`・`min`・`max` です（2×2 の `and`・`or` ではありません）。

| `impliesSugihara(a, b)` | 0 W | 1 X | 2 Y | 3 Z |
| --- | --- | --- | --- | --- |
| **0 W** | 3 | 3 | 3 | 3 |
| **1 X** | 0 | 2 | 2 | 3 |
| **2 Y** | 0 | 1 | 2 | 3 |
| **3 Z** | 0 | 0 | 0 | 3 |

結果が Y 以上（鎖の正の側）になるのは、`a ≤ b` のときだけです。`impliesSugihara(X, X)` と `impliesSugihara(Y, Y)` は Z ではなく Y です。定義は Fussner・Galatos（2019）の例 2.6〜2.8 によります。3 要素の鎖は trit-logic の `impliesRM3`、5 要素の鎖は quint-logic、6 要素の鎖は sext-logic、7 要素の鎖は sept-logic にあります。

### 3 つの値の真ん中

`median(a, b, c)` は、3 つの値を小さい順に並べたときの 2 番目を返します。`median(a, b, W) = min(a, b)`、`median(a, b, Z) = max(a, b)` です。

## 輪の演算

4 で割った余りの計算です。W→X→Y→Z→W と巡ります。

![輪の和 add と体の和 xor、輪の積 multiply と体の積 multiplyGalois、体の商 divideGalois の表](design/images/arithmetic.png)

| x | 0 W | 1 X | 2 Y | 3 Z |
| --- | --- | --- | --- | --- |
| `turn` | 1 | 2 | 3 | 0 |
| `turnBack` | 3 | 0 | 1 | 2 |
| `opposite` | 2 | 3 | 0 | 1 |
| `negate` | 0 | 3 | 2 | 1 |

| `add(a, b)` | 0 W | 1 X | 2 Y | 3 Z |
| --- | --- | --- | --- | --- |
| **0 W** | 0 | 1 | 2 | 3 |
| **1 X** | 1 | 2 | 3 | 0 |
| **2 Y** | 2 | 3 | 0 | 1 |
| **3 Z** | 3 | 0 | 1 | 2 |

| `subtract(a, b)` | 0 W | 1 X | 2 Y | 3 Z |
| --- | --- | --- | --- | --- |
| **0 W** | 0 | 3 | 2 | 1 |
| **1 X** | 1 | 0 | 3 | 2 |
| **2 Y** | 2 | 1 | 0 | 3 |
| **3 Z** | 3 | 2 | 1 | 0 |

| `multiply(a, b)` | 0 W | 1 X | 2 Y | 3 Z |
| --- | --- | --- | --- | --- |
| **0 W** | 0 | 0 | 0 | 0 |
| **1 X** | 0 | 1 | 2 | 3 |
| **2 Y** | 0 | 2 | 0 | 2 |
| **3 Z** | 0 | 3 | 2 | 1 |

- `turn` を 2 回行うと `opposite`（半回転）、4 回で元に戻ります。`turn(x) = add(x, X)`、`opposite(x) = add(x, Y)` です。
- `add` は繰り上がりのある 2 桁の足し算で、`xor` は繰り上がりの無い足し算です。違いは、下の桁がどちらも 1 のときに上の桁へ 1 が繰り上がることだけです: `add(a, b) = xor(xor(a, b), multiply(Y, and(low(a), low(b))))`。
- `multiply(Y, Y) = W` です（2·2 は 4 で割ると余り 0）。そのため、この掛け算では Y に逆数がなく、割り算は作れません。割り算は体の `multiplyGalois` の方にあります。

## Belnap の四値論理

N. Belnap の四値論理（"A Useful Four-Valued Logic", 1977）は、複数の情報源から「真だ」「偽だ」と告げられる場面を扱います。真だとだけ告げられたら真、偽だとだけ告げられたら偽、両方告げられたら「両方」、何も告げられていなければ「どちらでもない」です。

![Belnap の四値論理。真理の順序と情報の順序、3 つの否定、consensus と gullibility の表、Verilog の値との割り当て、三値論理が 2 通りに入ること](design/images/belnap.png)

このパッケージでは、W を偽、X をどちらでもない、Y を両方、Z を真に当てます。この割り当てで、Belnap の ∧・∨ が `and`・`or` と同じ表になります。上の桁は「真だと告げられた」、下の桁は「偽だと告げられていない」にあたります。割り当ては、表を再現するための読み方の一例です。

| x | 0 W | 1 X | 2 Y | 3 Z |
| --- | --- | --- | --- | --- |
| `notBelnap` | 3 | 1 | 2 | 0 |
| `conflate` | 0 | 2 | 1 | 3 |

| `consensus(a, b)` | 0 W | 1 X | 2 Y | 3 Z |
| --- | --- | --- | --- | --- |
| **0 W** | 0 | 1 | 0 | 1 |
| **1 X** | 1 | 1 | 1 | 1 |
| **2 Y** | 0 | 1 | 2 | 3 |
| **3 Z** | 1 | 1 | 3 | 3 |

| `gullibility(a, b)` | 0 W | 1 X | 2 Y | 3 Z |
| --- | --- | --- | --- | --- |
| **0 W** | 0 | 0 | 2 | 2 |
| **1 X** | 0 | 1 | 2 | 3 |
| **2 Y** | 2 | 2 | 2 | 2 |
| **3 Z** | 2 | 3 | 2 | 3 |

- 値には 2 つの順序があります。真理の順序は W（偽）が下、Z（真）が上で、X と Y は比べられません。下限と上限が `and`・`or` です。情報の順序は X（どちらでもない）が下、Y（両方）が上で、W と Z は比べられません。下限が `consensus`（双方が一致している分だけを残す）、上限が `gullibility`（告げられたことをすべて受け入れる）です。
- `notBelnap` は真と偽を入れ替え、X と Y を動かしません。`conflate` は X と Y を入れ替え、W と Z を動かしません。2 つを続けると `not` になります。
- `and(NEITHER, BOTH) = FALSE`、`or(NEITHER, BOTH) = TRUE`、`consensus(FALSE, TRUE) = NEITHER`、`gullibility(FALSE, TRUE) = BOTH` です。
- `and`・`or`・`consensus`・`gullibility` の 4 つは、どの 2 つを選んでも互いに分配します。`notBelnap` は真理の順序を逆にして情報の順序を保ち、`conflate` はその逆です。
- 組の中の相手に入れ替えると、2 つの順序が入れ替わります: `consensus(a, b) = partner(and(partner(a), partner(b)))`、`gullibility(a, b) = partner(or(partner(a), partner(b)))`。
- 偽・どちらでもない・真 の 3 つだけ、または 偽・両方・真 の 3 つだけを使うと、`and`・`or`・`notBelnap` は [trit-logic](https://github.com/radiann-kswg/trit-logic) の `false`・`null`・`true` と同じ表になります。trit-logic で `null` の読み方として並べている「未確定」と「両立・矛盾」が、ここでは 2 つの別の値に分かれます。
- `not`（`3−x`）は Belnap の否定ではありません。真と偽に加えて、X と Y も入れ替えます。

## 体 GF(4)

4 は素数ではないので、4 で割った余りの計算では割り算ができません。しかし 4 は 2 の 2 乗なので、別の足し算と掛け算を使うと、割り算のできる体（GF(4)）になります。W が 0、X が 1、Y が ω、Z が ω²（＝ω+1）です。和は `xor` で、差も `xor` です。

| x | 0 W | 1 X | 2 Y | 3 Z |
| --- | --- | --- | --- | --- |
| `conjugate` | 0 | 1 | 3 | 2 |
| `inverseGalois` | — | 1 | 3 | 2 |

| `multiplyGalois(a, b)` | 0 W | 1 X | 2 Y | 3 Z |
| --- | --- | --- | --- | --- |
| **0 W** | 0 | 0 | 0 | 0 |
| **1 X** | 0 | 1 | 2 | 3 |
| **2 Y** | 0 | 2 | 3 | 1 |
| **3 Z** | 0 | 3 | 1 | 2 |

| `divideGalois(a, b)` | 0 W | 1 X | 2 Y | 3 Z |
| --- | --- | --- | --- | --- |
| **0 W** | — | 0 | 0 | 0 |
| **1 X** | — | 1 | 3 | 2 |
| **2 Y** | — | 2 | 1 | 3 |
| **3 Z** | — | 3 | 2 | 1 |

- W（0）の逆数と、W での割り算はありません。JavaScript では `RangeError`、C# では `DivideByZeroException` になります。表では「—」と書いています。
- どの値も、自分と足すと W になります（`xor(a, a) = W`）。
- Y を掛けると X→Y→Z→X と巡り、W は動きません。W 以外の 3 つの値は、3 乗すると X（1）になります。
- `conjugate` は 2 乗で、Y と Z を入れ替え、W と X を動かしません。和と積のどちらとも入れ替えられます（`conjugate(xor(a, b)) = xor(conjugate(a), conjugate(b))`、積も同じ）。W 以外では逆数と同じ値です。
- W と X は、その 2 つだけで二値の体（0 と 1）になります。そこでは `multiplyGalois`・`multiply`・`min`・`and` がすべて同じ結果です。Y と Z は、二値の体に ω を付け加えて増えた 2 つです。実数に i を付け加えて複素数を作るのと同じ作り方で、`conjugate` は複素共役にあたります。
- 和と積と定数で、どんな四値の関数も式に書けます。`1 + (x + c)³` が「x = c のとき 1、ほかは 0」になるためです。

## 4 つの値だからこそ

値が 4 つあることで初めて成り立つことを挙げます。どれもテスト（`tests/quadit.test.js`）で確かめています。

![4 つの値だからこそ成り立つこと。3 通りの組分けとその四半回転、3 つの否定、演算の組から作れる 1 入力の関数の数](design/images/only_four.png)

- **2 つの桁に分かれ、ブール代数になる。** 4 は 2×2 なので、値を二値 2 つの組として扱えます。有限のブール代数の大きさは 2 のべきに限られるので、3 つや 5 つの値ではできません。排中律と矛盾律が成り立つ否定は、三値・五値の一列の論理にはありません。
- **足し算が 2 種類ある。** 4 つの値の上の群は、輪（`add`）と `xor` の 2 種類です。3 つや 5 つの値では 1 種類しかありません。`xor` ではどの値も自分と足すと W になり、`add` では W と Y だけがそうなります。2 つの違いは繰り上がりです。
- **4 で割った余りでは割れないが、体はある。** 4 が素数でないので `multiply(Y, Y) = W` になり、割り算ができません。4 が素数のべきなので、`multiplyGalois` という別の掛け算で割り算ができます。5 つの値（quint-logic）では、余りの計算がそのまま体になります。
- **否定が 3 つあり、合わせて 1 つの群になる。** `notBelnap`（W↔Z）、`conflate`（X↔Y）、その 2 つを続けた `not`（両方）と「そのまま」の 4 つは、続けて行うことについて閉じていて、`xor` と同じ形の群になります。
- **組分けが 3 通りあり、それぞれに四半回転がある。** `turn` を 2 回行うと `opposite` です。`conjugate(turn(conjugate(x)))`（W→X→Z→Y→W）を 2 回行うと `not`、`conflate(turn(conflate(x)))`（W→Y→X→Z→W）を 2 回行うと `partner` です。
- **三値論理が 2 通りに入る。** 偽・X・真 と 偽・Y・真 のどちらも trit-logic と同じ表になり、X と Y を混ぜると `and(X, Y) = W`、`or(X, Y) = Z` になります。
- **四元数の基底と読むと、積が軸と符号に分かれる。** 軸は `xor`、符号は `quaternionSign` です（「値の読み方」の節）。
- **どの演算の組で、すべての関数が作れるか。** 1 入力の関数は 256 個あります。`turn` と `max` の 2 つ（Post の定理）、Belnap の 6 つの演算（`and`・`or`・`consensus`・`gullibility`・`notBelnap`・`conflate`）、体の和と積と定数 X・Y のどれからも、256 個すべてが作れます。`turn` と `and` では 64 個（下の桁が同じ 2 つの値を、下の桁が同じ値へ写す関数）、`not` と `and` では 4 個、体の和と積と定数 X だけでは 16 個にとどまります。

四半回転のように式 1 つで書けるものは、関数を増やしていません。

## 先行する四値論理との対応

![先行する四値論理との対応。体系ごとの否定・連言と選言・含意にあたる関数の表、値の読み替え（Belnap・Ł₄・Verilog）、否定の 4 通り、含意の 4 通りの表](design/images/prior.png)

| 体系 | このパッケージでの書き方 |
| --- | --- |
| Belnap（FOUR）・Dunn、FDE | `and`・`or`・`notBelnap`。値は `FALSE`・`NEITHER`・`BOTH`・`TRUE` |
| 双束 FOUR（Ginsberg、Fitting） | 上に加えて `consensus`（⊗）・`gullibility`（⊕）・`conflate` |
| ブール代数 2² | `not`・`and`・`or`・`xor`・`implies` |
| Łukasiewicz（Ł₄） | `not`・`min`・`max`・`impliesLukasiewicz`・`andLukasiewicz`・`orLukasiewicz`。値 0・⅓・⅔・1 を 0〜3 と数える |
| Gödel（G₄） | `min`・`max`・`impliesGodel`。否定は `impliesGodel(a, W)` |
| Sugihara（4 要素の鎖） | `not`・`min`・`max`・`impliesSugihara`。値 −2・−1・1・2 を 0〜3 と数える |
| Post（P₄） | 巡回否定が `turnBack`、選言が `max` |
| Verilog（IEEE 1364）の 0・1・x・z | 下の割り当てで、配線の解決が `gullibility`。ゲートは入力の z を x と読んだうえで `and`・`or`・`notBelnap` |
| SQL の三値論理 | `FALSE`・`NEITHER`・`TRUE` の 3 つと `and`・`or`・`notBelnap`（trit-logic と同じ表） |

### Belnap の表

[Four-valued logic](https://en.wikipedia.org/wiki/Four-valued_logic)（Wikipedia。日本語版は[四値論理](https://ja.wikipedia.org/wiki/%E5%9B%9B%E5%80%A4%E8%AB%96%E7%90%86)）に載っている Belnap の ∧・∨ の表（値の並びは N・F・T・B）は、N を `NEITHER`、F を `FALSE`、T を `TRUE`、B を `BOTH` と割り当てると、`and`・`or` と 1 マスずつ一致します。同じ頁の「¬Both = Both、¬None = None」は `notBelnap` です。

同じ頁は 2 桁での表し方として 01 = T・10 = F・00 = N・11 = B を挙げています。これは情報の順序が桁ごとの大小になる置き方で、その桁ごとの論理積・論理和は `consensus`・`gullibility` にあたります。このパッケージは真理の順序が桁ごとの大小になる置き方（00 = F・01 = N・10 = B・11 = T）を採っています。どちらの置き方でも、同じ 4 つの演算が得られます。

値の呼び名は文献によって違います。Belnap は None・Both、FDE の文献は n（neither）・b（both）と書きます。「未知」「矛盾」と呼ぶこともあります。

### Verilog の 4 つの値

Verilog（IEEE 1364）は、信号の値として 0・1・x・z の 4 つを使います。z は高インピーダンス（どこからも駆動されていない状態）、x は論理値が分からない状態です（[Verilog](https://en.wikipedia.org/wiki/Verilog)、日本語版は [Verilog](https://ja.wikipedia.org/wiki/Verilog)）。

| Verilog の値 | 0 | 1 | x | z |
| --- | --- | --- | --- | --- |
| quadit-logic の値 | 0 W `FALSE` | 3 Z `TRUE` | 2 Y `BOTH` | 1 X `NEITHER` |

- 1 本の配線（wire・tri）に複数の出力がつながったときの値は、`gullibility` と同じ表になります。0 と 1 がぶつかると x、z は相手の値に譲り、x は何と合わせても x です。
- ゲート（and・or・not）は、入力の z を x として読みます。そのうえで `and`・`or`・`notBelnap` を使うと、Verilog のゲートの表になります。
- **Verilog の x・z は、このパッケージの `X`・`Z` とは別のものです。** Verilog の z が `X`（`NEITHER`）、Verilog の x が `Y`（`BOTH`）にあたります。紛らわしいので、Verilog の名前は定数にしていません。
- 信号の強さ（strong・weak など）と、wand・wor・tri0・tri1 などの配線の種類は扱いません。
- 配線とゲートの表は、IEEE 1364 の本文ではなく、大学の講義資料と解説（下の「参考」）で確かめたものです。Wikipedia の 2 つの頁には値の意味だけがあり、表はありません。

### 採用していないもの

- IEEE 1164（VHDL の std_logic）は 9 つの値を持ちます。四値ではないので入れていません。
- SAE J1939 の 4 つの値（偽・真・エラー・未搭載）は、状態の符号であって論理演算の体系ではないので入れていません。
- Belnap の論理の含意は、文献によって定義がいくつもあるので入れていません。`implies` は 2×2 の含意です。
- trit-logic の `andWeak`・`orWeak`（真ん中の値が 1 つでもあればその値）にあたるものはありません。4 つの値には真ん中の値が 1 つに決まらないためです。

## 値の読み方（解釈の一例）

ここからは論理の外の読み方です。どれも、4 つの値を何かに当てると演算がその何かの性質になる、という一例で、パッケージは値と表のほかには何も定めていません。読み方のための関数は `quaternionSign` だけで、ほかは上の演算をそのまま使います。

| 値 | 2 桁 | Belnap | 四元数の基底 | 四元素（性質） | 四句分別 | 塩基 |
| --- | --- | --- | --- | --- | --- | --- |
| 0 W | 00 | 偽 | 1 | 火（熱・乾） | 無 | A |
| 1 X | 01 | どちらでもない | i | 風・空気（熱・湿） | 非有非無 | C |
| 2 Y | 10 | 両方 | j | 水（冷・湿） | 亦有亦無 | G |
| 3 Z | 11 | 真 | k | 形（冷・乾） | 有 | T |

### 四元数の基底

W・X・Y・Z を四元数の基底 1・i・j・k と読むと、基底どうしの積は「符号 × 基底」になります。どの基底になるか（軸）は `xor(a, b)`、符号は `quaternionSign(a, b)` です。

![解釈の一例。値を四元数の基底と読んだときの、積の軸 xor と符号 quaternionSign の表、i・j・k を掛けたときの入れ替え](design/images/quaternion.png)

| `quaternionSign(a, b)` | 0 W | 1 X | 2 Y | 3 Z |
| --- | --- | --- | --- | --- |
| **0 W** | +1 | +1 | +1 | +1 |
| **1 X** | +1 | −1 | +1 | −1 |
| **2 Y** | +1 | −1 | −1 | +1 |
| **3 Z** | +1 | +1 | −1 | −1 |

- 例: `quaternionSign(X, Y) = +1`、`xor(X, Y) = Z` で、ij = k です。`quaternionSign(Y, X) = −1` で、ji = −k です。
- 四元数 p = (p₀, p₁, p₂, p₃)、q = (q₀, q₁, q₂, q₃)（成分の並びは w, x, y, z）の積は、16 通りの a・b について `quaternionSign(a, b) · p[a] · q[b]` を成分 `xor(a, b)` へ足し込めば求まります。テストでは Hamilton の積の式と照合しています。
- 符号を無視すると、基底の積は `xor` そのものです。W が単位元で、X・Y・Z はどれも 2 回掛けると W の軸に戻ります。違う 2 つの虚の基底は、掛ける順番を入れ替えると符号が変わります。
- 四元数 w + xi + yj + zk は、複素数 2 つの組 (w + xi) + (y + zi)j とも書けます。上の桁が「どちらの複素数か」、下の桁が「その実部か虚部か」にあたります。
- i・j・k を掛けることは、4 つの成分をそれぞれ WX｜YZ、WY｜XZ、WZ｜XY の組で入れ替えること（符号を除けば `partner`・`opposite`・`not`）です。4 次元の座標平面 6 枚は、互いに原点だけで交わる 2 枚ずつの 3 組に分かれ、この 3 通りの組分けと対応します。
- `quaternionSign` の結果は +1 か −1 で、4 つの値のどれかではありません。四元数そのもの（実数の成分を持つ積や回転）の計算は入っていません。

### 四元素

アリストテレスは『生成消滅論』第 2 巻で、火・空気・水・土の 4 つを、熱と冷、乾と湿の 2 組の性質の組み合わせとして説明しています（火は熱・乾、空気は熱・湿、水は冷・湿、土は冷・乾）。同じ巻は、性質を 1 つだけ変えて元素が移り変わる巡回（火→空気→水→土→火）も挙げています。この順に W・X・Y・Z を当てると、W が火、X が風（空気）、Y が水、Z が土です。

![解釈の一例。行を熱と冷、列を乾と湿にした四元素の配置、turn の巡回と対極、名前の定数の表](design/images/elements.png)

このパッケージでは、四元素の土を「形」と書きます。五行の土（[quint-logic](https://github.com/radiann-kswg/quint-logic) で真ん中に置く値）とは別のもので、同じ字で呼ぶと取り違えやすいためです。定数の名前は `BRICK`（煉瓦）です。土を型で成形して焼き固めたものなので、形・乾・土を兼ねます。五行の土（Earth）とは別の語で、C# や JavaScript の既存の名前とも重なりません。以下、アリストテレスの言葉を引くところのほかは「形」と書きます。

| 値 | 元素 | 熱と冷（上の桁） | 乾と湿 | JavaScript | C# |
| --- | --- | --- | --- | --- | --- |
| 0 W | 火 | 熱（0） | 乾 | `FIRE` | `QuaditElement.Fire` |
| 1 X | 風（空気） | 熱（0） | 湿 | `AIR` | `QuaditElement.Air` |
| 2 Y | 水 | 冷（1） | 湿 | `WATER` | `QuaditElement.Water` |
| 3 Z | 形（土） | 冷（1） | 乾 | `BRICK` | `QuaditElement.Brick` |

- `turn` は、アリストテレスの挙げる巡回（火→空気→水→土→火）で、このパッケージの書き方では 火→風→水→形→火 です。1 歩ごとに性質が 1 つだけ変わり、隣どうしは性質を 1 つ共有します。逆回りの `turnBack`（形→水→風→火→形）は、日本語版 Wikipedia「四元素」が挙げる、中心から外への自然な位置の順です。
- `opposite`（2 歩先）は対極を返します（火↔水、風↔形）。アリストテレスが「反対のもの」とする組（水と火、土と空気）で、共通の性質がありません。
- 上の桁は熱（0）と冷（1）です。WX の組（火・風）と YZ の組（水・形）は、同じ箇所でアリストテレスが外（限界）へ向かうものと中心へ向かうものに分けている 2 組です。
- 乾と湿は 1 つの桁にはなりません。2 つの桁が同じ値（W・Z）が乾、違う値（X・Y）が湿で、WZ｜XY の組分けにあたります。性質を 1 つずつ変える順に並べたためです。
- `partner` は熱冷を保ったまま乾と湿を入れ替えます（火↔風、水↔形）。`not` は乾湿を保ったまま熱と冷を入れ替えます（火↔形、風↔水）。3 通りの組分け WX｜YZ・WZ｜XY・WY｜XZ が、熱冷・乾湿・対極にあたります。
- 一列 W < X < Y < Z に並べると、両端が火と形、間が風と水です。アリストテレスは火と土を「両端で最も純粋なもの」、水と空気を「中間のもの」としています。
- 元素の名前は、JavaScript の定数 `FIRE`・`AIR`・`WATER`・`BRICK`、C# の `QuaditElement`、式評価の `fire`・`air`・`water`・`brick`・`火`・`風`・`水`・`形` で使えます。どれも W〜Z の別名です。
- この並びは選び方の一つです。2 組の性質をそのまま 2 つの桁に当てる置き方（たとえば上の桁を熱、下の桁を湿にした 形・水・火・風）もあり、その場合は対極が `not` になります。このパッケージは、輪の 1 歩が元素の移り変わりになる並びを採りました。
- 仏教の四大（地・水・火・風）も同じ 4 つを挙げますが、熱冷・乾湿の組み合わせはアリストテレスのものです。五行（quint-logic の木・火・土・金・水）とは別の体系で、対応は付けていません。五行の土にあたる真ん中の値は、4 つの値にはありません。占術上の意味は主張しません。

### 四句分別

インドの論理の「有・無・亦有亦無・非有非無」は、真・偽・両方・どちらでもない の 4 つにあたります。G. Priest は "The Logic of the Catuskoti"（2010）で、これを FDE の 4 つの値 t・f・b・n で扱っています。Belnap の読み方と同じ割り当てになります。

![解釈の一例。四句分別と DNA の塩基を 2 行 2 列に置いた図。notBelnap が無と有を入れ替えること、not が相補・opposite がトランジション・partner が相補でないトランスバージョンであること、置換を続けた結果が xor の表になること](design/images/catuskoti_dna.png)

### DNA の塩基

A・C・G・T を W・X・Y・Z に当てると、`not` は相補的な塩基（A↔T、C↔G）、`opposite` はトランジション（A↔G、C↔T）、`partner` は残りのトランスバージョン（A↔C、G↔T）になります。分子進化の木村の 3 置換型モデル（K3ST）は、この 3 種類の置換と「そのまま」が `xor` と同じ群になることを使います。

## trit-logic・quint-logic との対応

- [trit-logic](https://github.com/radiann-kswg/trit-logic): 偽・X・真、または 偽・Y・真 の 3 つと `and`・`or`・`notBelnap` が、`false`・`null`・`true` の `and`・`or`・`not` と同じ表です。`consensus` は、偽・どちらでもない・真 の上で trit-logic の `consensus`（同じならその値、違えば `null`）と同じ表です。
- [quint-logic](https://github.com/radiann-kswg/quint-logic): 一列の論理（`min`・`max`・Łukasiewicz・Gödel・Sugihara）は、同じ式を 5 段階から 4 段階にしたものです。quint-logic の仕様書が「4 つの値では割り算ができない」と書いているのは 4 で割った余りの計算（`multiply`）のことで、`multiplyGalois` はそれとは別の掛け算です。

## 参考

- N. D. Belnap, "[A Useful Four-Valued Logic](https://link.springer.com/doi/10.1007/978-94-010-1161-7_2)", in *Modern Uses of Multiple-Valued Logic*, 1977
- [Four-valued logic](https://en.wikipedia.org/wiki/Four-valued_logic)／[四値論理](https://ja.wikipedia.org/wiki/%E5%9B%9B%E5%80%A4%E8%AB%96%E7%90%86)（Wikipedia）: Belnap の表、2 桁での表し方、IEEE 1364 と IEEE 1164
- [Verilog](https://en.wikipedia.org/wiki/Verilog)／[Verilog](https://ja.wikipedia.org/wiki/Verilog)（Wikipedia）: 0・1・x・z の意味
- M. Fitting, "[Bilattices are nice things](https://id144254.securedata.net/melvinfitting/bookspapers/pdf/papers/BilatticesPhiLog.pdf)": 双束、consensus・gullibility・conflation
- "[Four imprints of Belnap's useful four-valued logic in computer science](https://arxiv.org/pdf/2503.20679)", arXiv:2503.20679: 2 つの順序
- S. A. Edwards, "[The Verilog Language](https://www.cs.columbia.edu/~sedwards/classes/2004/emsys-summer/verilog.pdf)"（講義資料）: 4 つの値とゲートの表
- "[Data Type: Nets](https://cloudian-sand.vercel.app/notes/system-verilog/language-concepts/nets)"（解説）: 複数の出力がつながった配線の解決の表
- G. Priest, "[The Logic of the Catuskoti](https://scholarworks.sjsu.edu/comparativephilosophy/vol1/iss2/6)", *Comparative Philosophy* 1(2), 2010
- M. Casanellas, J. Fernández-Sánchez, "[Geometry of the Kimura 3-parameter model](https://arxiv.org/pdf/math/0702834)", arXiv:math/0702834: 塩基と群 ℤ/2×ℤ/2
- Aristotle, *[On Generation and Corruption](http://classics.mit.edu/Aristotle/gener_corr.2.ii.html)*, Book II（H. H. Joachim 訳）: 4 つの元素と熱冷・乾湿、反対の組、両端と中間、性質を 1 つずつ変える巡回
- [Classical element](https://en.wikipedia.org/wiki/Classical_element)／[四元素](https://ja.wikipedia.org/wiki/%E5%9B%9B%E5%85%83%E7%B4%A0)（Wikipedia）: エンペドクレスの四根、元素の性質と自然な位置の順
- [Mahābhūta](https://en.wikipedia.org/wiki/Mah%C4%81bh%C5%ABta)（Wikipedia）: 仏教の四大（地・水・火・風）
- [Many-valued logic](https://en.wikipedia.org/wiki/Many-valued_logic)（Wikipedia）: Łukasiewicz、Gödel、Post の一般の式
- W. Fussner, N. Galatos, "[Categories of models of R-mingle](https://cs.du.edu/~ngalatos/research/31-R-mingle%20Fussner%20Gaatos.pdf)", Annals of Pure and Applied Logic, 2019（例 2.6〜2.8）: Sugihara 鎖
