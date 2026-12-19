# 4 進の応用例を試す

0〜3 の値を 4 進の桁として使う、6 つの用途の計算式と全数テスト。

## まず試す

### Python

リポジトリ直下で [radix.py](examples/radix.py) を読み込む。Python 3.10 以上の標準ライブラリのみを使う。桁列は上位から並べたリストまたはタプルで、各桁は 0〜3 の整数とする。

```python
from cheatsheat.examples import radix as r

result = r.high(6)
assert (result.q, result.r, r.direct(6)) == (1, 1, 1)
assert r.prefix([3], [0], 1) == [1, 0]
```

`python -m unittest discover -s tests -p test_radix.py` で[応用例のテスト](../tests/test_radix.py)を実行する。固定除算は全入力、先読み加算は 3 桁の全組と入力キャリー 2 通り、Morton 順は全点と代表的な長方形を照合する。

### JavaScript と C#

リポジトリ直下で実行する。追加インストールは不要（Node.js v24.16.0 と v22.23.5 で確認）。

```sh
node cheatsheat/examples/demo.mjs
node --test cheatsheat/tests/radix.test.mjs
```

**本体の演算との違い**　[本体](../README.md)の W・X・Y・Z も 0〜3 だが、`and(1, 2) = 0` は桁ごとの連言で `min(1, 2) = 1` と異なり、`multiply(2, 2) = 0` は 4 で割った余り、`multiplyGalois`・`divideGalois` は GF(4) の演算。ここでは本体の演算を使わず、多桁の整数を BigInt で計算する（[実装](../js/quadit.js)・[演算表](../docs/OPERATIONS.md)）。

[デモ](examples/demo.mjs)と[計算式](examples/radix.mjs)は単独で動く。[テスト](tests/radix.test.mjs)だけが本体の JavaScript も読み、上記の違いを確認する（リポジトリ直下の `npm test` にも含まれる）。値は BigInt、添字と桁数は小さい整数（Number）。範囲外の値、BigInt 以外の桁、穴のある配列は `RangeError` になる。すべて二値 CPU 上で行う bit-logic-cheatsheat の調査のデモで、物理的な 4 値信号の実験や速度測定は含まない。

[C# 版](csharp/QuaditRadix.cs)（`RadianN.Cheatsheat.QuaditRadix`）は、同じ計算を Unity と .NET で使える形にした見本で、パッケージには入れていない。関数は JavaScript と 1 対 1（`high` → `High` など）。値は `System.Numerics.BigInteger`、位置と長さは `int`。範囲外は `ArgumentOutOfRangeException`、null は `ArgumentNullException`、長さの違いは `ArgumentException` になる。[C# のテスト](tests/QuaditRadixTests.cs)は JavaScript のテストと同じ 12 項目を照合し、Windows PowerShell と .NET のどちらでも走る。

```powershell
powershell -NoProfile -File cheatsheat/tests/Test-QuaditRadix.ps1
dotnet run --project cheatsheat/tests/QuaditRadix.Tests.csproj
```

<a id="fixed-divmod"></a>

## 1. 5（4 進で 11）で割る商を、積の上位 1 桁から読む

式の定数は十進。符号なし 2 桁、`n = 0…15`、`y = 5`。各桁は 0〜3。平衡桁や 1-of-4 符号への変換は行わない。

1. 入力の最大値を `N = 15` とし、`B = 4^3 = 64`、`x = ceil(B/y) = 13` とする。`n×x` を丸めず 4 桁確保する（コード中の積の桁数 `W = 4` は、値の名前の W とは別）。
2. 下位 3 桁を落とし、残りを商 q とする。乗数の誤差を `e = xy−B = 1` とすると `Ne = 15 < 64`。誤差 `ne/(yB)` は次の整数までの最小距離 `1/y` より小さい。補正は不要。
3. 余りは `r = n−qy`。同じ条件なら下位 3 桁 L だけでも `floor(Ly/B) = r` となる。実際 `Ly = rB + ne`。最近整数へは `2r ≥ y` のときだけ 1 を足す（丁度半分は上）。定数 `11`（4 進）倍なら 1 桁左へ送り元の数を足す。最大入力を幅 2 桁のまま処理すると桁があふれる。

**下位から余りを読む例**　`6 × 13 = 1│032₄`。左の `1` が商 1。右の 3 桁だけを使い、`032₄ × 5 = 01│012₄` の左から余り 1 を読む。添字のない数は十進。

最初の積は `W = 4` 桁。二度目の積は最大 270 で 5 桁必要。右から `k = 3` 桁の位置でどちらも区切る。
`direct(n)`（C# は `Direct`）は下位から求め、`high(n).r`（`High(n).R`）は商から引き算する。`Ne ≥ B` では直接法を使わず、商が合うと別途確かめた場合だけ引き算を使う。

10 × 31 と 11 × 31 の間で商が 0 から 1 に変わる。下表は中央列だけが 4 進。`│` は読み取り位置を示す。

| n | 入力 × 乗数 = 上位│下位 | 商 | 余り |
|---:|:---|---:|---:|
| 0 | `00 × 31 = 0│000` | 0 | 0 |
| 4 | `10 × 31 = 0│310` | 0 | 4 |
| 5 | `11 × 31 = 1│001` | 1 | 0 |
| 9 | `21 × 31 = 1│311` | 1 | 4 |
| 10 | `22 × 31 = 2│002` | 2 | 0 |
| 14 | `32 × 31 = 2│312` | 2 | 4 |
| 15 | `33 × 31 = 3│003` | 3 | 0 |

**範囲を変えるとき**　入力と積の幅を広げて同じ式を使うと、商の最初の不一致は n=64（13、正解 12）。下位を 2 桁だけ落とす設定で乗数を 4 に選び直すと n=4 で商が 1 になる（正しい商は 0）。4 進では主例の ÷11₄ がそのまま共通課題の十進 ÷5 にあたり、[比較表](https://github.com/radiann-kswg/bit-logic-cheatsheat/blob/main/docs/radix.md) の k=3、x=13、積 4 桁と同じ設定になる。2 進でも同じ乗数 13 を使い（2⁶ = 4³）、落とす桁数だけが変わる。

**商の条件と余りの条件の違い**　N=15、y=10、B=64、x=7 に変えると Ne=90 で、`Ne < B` を外れる。それでも商は全件一致する（`Ne < B` は十分条件で、必要条件ではない）。一方、下位桁から直接読む余りは n=11 で 2（正解 1）になり、こちらは崩れる。このときは商 q から `r = n−qy` で余りを求め直す。

![4 進 2 桁の n に 13（4 進 31）を掛け、積の上位 1 桁を 5 で割った商として読む表。補正なしで合う条件、下位 3 桁 L を 5 倍した二度目の積の上位 2 桁が余りになる例（n = 6 で 032₄ × 5 = 01│012）、範囲を変えて崩れる例](../docs/design/images/cheatsheet_division.png)

## 2〜6. 桁の意味を変えて比べる

![0〜3 の桁の 6 通りの使い方。整数の乗除算、多重集合、ワード内並列、Gray 符号と Morton 順、記号列とトライ、先読み加算の計算例と、全数照合の件数、4 進の先行例の区分](../docs/design/images/cheatsheet_applications.png)

| 用途 | 計算例と線形走査との違い | 境界と確認方法 |
|---|---|---|
| 2 多重集合 | 要素別に最大 3 個まで数える。個数 3 と 1 の共通は 1、差は 2、前者の上限に対する補は 0。計数列 `301` の総数は 4。個々のコピーを並べず min・引き算で求める。 | 16 対をコピーの列挙と比較。任意の部分集合には 16 状態が要るため、4 状態の 1 桁には入らない。 |
| 3 ワード内並列 | 1 桁に 2 ビットと借り止め 1 ビット。各桁の借り止めビットを立てた X から Y を引き、借り止めビットが残る桁が X≥Y。Y を各桁 1 にして非ゼロを数える。`301` と `111` の比較は真・偽・真。 | 借り止めなしでは下位の 0−1 が上位に借りる。2 ビットの未使用符号はなし。3 レーン全 4096 対を比較。 |
| 4 反射 Gray | 上位で確定した Gray 桁の和が奇数なら次桁を 3−a に反転。`301` → `331`。3 桁全 64 語を再帰生成と突き合わせて復号。 | 連続する 63 対は 1 桁が ±1。末尾 `300` から先頭 `000` へは 1 桁が 3 変わる。通常の差で ±1 にはならない。 |
| 4 Morton 順 | x の桁を下から偶数位、y を奇数位へ。4×4 区画を各段で x+b·y の順に選ぶ。座標 (01,10) は 1001。 | 2 桁座標 256 点で往復。最下位区画で (3,0) の次は (0,1)。格子上で常に隣接するとは限らない。 |
| 5 記号列 | 4 種の記号ごとに位置列を作る。`301` の rank(1,3)=1、select(1,0)=2。前者は [0,i) の個数を二分探索し、後者は 0 始まりの出現番号で直接参照。 | 該当しなければ select は −1。空列と 3 桁全列で線形走査に照合。位置列には木を使わず、記憶は二値。 |
| 5 トライ | 1 桁を枝とする最大 4 分岐の木。01・02・10 のうち先頭が 0 の語は 2 個。接頭辞の長さだけ枝をたどり、節点の通過数を返す。 | 空接頭辞は全件、重複はその回数だけ数える。枝がなければ 0。全接頭辞を線形走査と比較。 |
| 6 先読み加算 | 局所和 s が 4 以上なら生成 G、3 なら伝播 P。上位 H と下位 L を `(GH ∨ PH·GL, PH·PL)` で結合。`333 + 000 + 1 = 1000`。 | 2 項と 0/1 の入る桁上げで全 8192 件をリップル・整数和と比較。冗長桁、3 項加算、GF(2) 多項式積には適用しない。 |

![2 桁の Gray 符号 16 語を上の桁を行、下の桁を列に置いたマス目と、16 × 16 の座標を Morton 順に結んだ折れ線。Gray 符号は隣のマスにしか進まず、Morton 順は 4 × 4 の区画を回り切ってから次の区画へ進む](../docs/design/images/cheatsheet_gray_morton.png)

![123 + 213 を先読み加算で求める図。桁ごとの和 3・3・6 から P・P・G を作り、1 桁先、2 桁先と合成すると 2 段で全桁の桁上げが決まり、答えは 1002。(G, P) の合成の式と、段数が桁数の対数になること](../docs/design/images/cheatsheet_prefix_add.png)

[2〜7 進の比較表と調査資料](https://github.com/radiann-kswg/bit-logic-cheatsheat/blob/main/docs/radix.md) に他基数での検査と採用例をまとめた。

<a id="fixed-sum"></a>

### 多重集合と反射 Gray　桁和 3 を保って 1 単位ずつ移す

3 種類の個数を左・中央・右の桁に書き、合計 3 を配り直す。各桁は 0〜3。固定するのは整数の桁和で、位取りで読んだ値や非ゼロ桁数は変わってよい。

![桁和 3 の 10 語を三角形に並べ、003 から 300 までの 9 回の移動を矢印で示す。先頭へ戻すと L1 は 6](../docs/design/images/fixed_sum.png)

先頭桁を 0 から昇順に取り、残りの桁を再帰的に並べる。先頭桁が奇数のときだけ、残りの並びを逆にする。こうして得た反射 Gray 順の全 64 語から、桁和 3 の **10 語**を残す。最初の 6 語は `003 → 012 → 021 → 030 → 120 → 111`。

- 連続する 9 対はすべて、ある桁が 1 増え、別の桁が 1 減る。1 桁だけ変えると合計も変わるため、変更桁数と L1 距離（各桁の差の絶対値の和）はともに最小の 2 になる。
- **300 で停止する。** `300 → 003` の L1 は 6。この順の両端についての反例であり、別の順で周回できるかは扱わない。
- 桁和 0 なら `000`、最大の 9 なら `333` だけで、移動は 0 回。負の桁和や 9 を超える桁和には該当する語がない。

`120 → 111` を各桁 2 ビットで書くと `01 10 00 → 01 01 01`。桁和は 3 のままでも、立ったビットは 2 個から 3 個に増える。W・X・Y・Z の論理演算や GF(4) の加法は使わない。

リポジトリ直下で `node cheatsheat/examples/demo.mjs` を実行すると全順序と折返しの差を表示する。[JavaScript](examples/radix.mjs) の `fixedSum(3n)`、[Python](examples/radix.py) の `fixed_sum(3)`、[C#](csharp/QuaditRadix.cs) の `FixedSum(3)` は、数値順の各順位を既存の Gray 符号に変換してから絞り込む。二値 CPU 上で 3 桁を確かめる教材用の全走査で、物理回路や処理速度は未検証。

[Vajnovszki・Vernay の命題 1(ii) と定理 1](https://v.vincent.u-bourgogne.fr/0ABS/0ART/bound_comp_rev2.pdf#page=5) を固定和に適用した。上の件数と順序は[全数テスト](tests/radix.test.mjs)で再帰生成と照合する。[二進の 3 灯固定との比較](https://github.com/radiann-kswg/bit-logic-cheatsheat/blob/main/docs/radix.md#fixed-sum)

<a id="morton-range"></a>

### Morton 順で地図の 4 マスを探す

各軸で `03₄` から `10₄` へ繰り上がる 2×2 マスは、4 つの別々の 4×4 区画に入る。上位から `y₁ x₁ y₀ x₀` と並べると、キーは `0033₄`、`0130₄`、`1003₄`、`1100₄`（十進で 15、28、67、80）。**15〜80 の両端を含めた 66 個のうち、62 個は範囲外**になる。

`mortonRanges(3n, 3n, 4n, 4n)`（C# は `QuaditRadix.MortonRanges(3, 3, 4, 4)`）は上の 4 点を 1 点ずつの区間で返す。引数は `(x0, y0, x1, y1)`、各軸 2 桁（十進 0〜15）の整数で両端を含む。下限が上限を超える入力は拒否する。交わる区画だけを番号順にたどり、丸ごと入る区画をまとめ、連続するキーを `[先頭, 末尾]` の配列にして返す。16×16 の格子で 2×2 の全 225 か所と、端点を 0、3、4、15 から選ぶ 100 長方形を全点の復号と照合した。

[Tropf・Herzog の図9](https://www.vision-tools.com/h-tropf/multidimensionalrangequery.pdf#page=4)（2026-12-15 確認）は二進の探索木で候補を絞る例。ここでの 4 進の区間分割は独自の応用。

## 4 進の先行例

関連する原典がどこまで進んでいるかを、[比較表](https://github.com/radiann-kswg/bit-logic-cheatsheat/blob/main/docs/radix.md) の 4 進の行から写した（2026-12-14 確認）。**実装**は公開コード、**報告**は著者による実験、**案**は論文・特許の設計やシミュレーション、**式**は一般の定義を当てはめたもの。このデモがそのまま製品に使われているという意味ではない。

| 用途 | 区分 | 先行例 | 確かめていないこと |
|---|---|---|---|
| 1 整数乗除算 | 案 | [Etiemble §III-A](https://arxiv.org/pdf/2206.03252#page=2)（四値 CNTFET 乗算器） | 表 II の左半分に、`A=1, B=0` で `QS=1` という整数積と合わない行がある。訂正・別版は未確認。上位桁で割る定数除算を採用した 4 値回路は未確認 |
| 2 多重集合 | 式 | Girish・John §2（上限付き多重集合） | 専用ハードは未確認 |
| 3 ワード内並列 | 実装 | [BWA v0.7.17 の `__occ_aux`](https://github.com/lh3/bwa/blob/v0.7.17/bwt.c#L87-L116)（2 ビット記号の数え上げ） | 借り止め付き比較そのものを採用した実装は未確認。BWA は二値の 64 ビット語 |
| 4 Gray・Morton | 式 | Bouyuklieva ほか 表 2（4 進 2 桁）、Dick §2.3 | Er の 1984 年論文は本文未確認。4 進の格子をこの桁順で扱う既成の空間索引は未確認 |
| 5 記号列 | 報告 | Gottlieb・Reinert 表 2（4 記号を含む rank の実験） | 記憶は二値のビット面。4 値の物理記憶は対象外 |
| 6 先読み加算 | 案 | [Borgström ほか §4.1](https://www.sjalander.com/research/pdf/sjalander-cf2016.pdf#page=3)（Kogge–Stone 型、局所和 3 で伝播。誤り注入の機能モデル） | 製造した回路の測定ではない。4 値信号で動く先読み加算器の実測は未確認 |

各資料の節・頁と探索語は [調査資料](https://github.com/radiann-kswg/bit-logic-cheatsheat/tree/main/docs/sources) にある。

## 出典と適用範囲

2026-12-14 確認。以下は原理の出典。上の定数・桁幅・検査件数はこのデモの設定である。

- 整数は [Lemire ほか §4.1–4.2（arXiv v3）](https://arxiv.org/pdf/2012.12369v3#page=6) の商と余りの条件を参照。シフト加算と丸めは位取りと余りから導出。
- 集合は [Girish & John §2](https://www.uav.ro/jour/index.php/tamcs/article/download/2146/1930#page=3) の上限付き多重集合、ワードは [Vigna §4](https://vigna.di.unimi.it/ftp/papers/Broadword.pdf) の二進フィールド比較を参照。
- [Bouyuklieva ほか §2・Algorithm 7](https://www.mdpi.com/1999-4893/17/7/311) の反射 Gray と [Dick §2.3](https://arxiv.org/pdf/1007.0842v4#page=10) の桁交互配置を参照。格子の読み方は bit-logic-cheatsheat の調査での一般化。
- [Ferragina ほか §3.1–3.2](https://www.cs.helsinki.fi/u/vmakinen/papers/talg07.pdf) の多記号列への問い合わせを、ここでは位置列で実装。論文の圧縮木は実装していない。トライは [Sedgewick・Wayne §5.2 の TrieST](https://github.com/kevin-wayne/algs4/blob/master/src/main/java/edu/princeton/cs/algs4/TrieST.java#L47-L162) の256分岐と keysWithPrefix を参考に、キーを桁列に変え、接頭辞に一致する語数を保持する。
- [Weinberger の米国特許 US3983382A](https://patents.google.com/patent/US3983382A/en) の基数 r の出力キャリーの式と、[Brent & Kung §§3–4](https://maths-people.anu.edu.au/brent/pd/rpb060.pdf) の結合的な演算子 (G, P) を参照。`prefix` の段の組み方は、各段ですべての位置が前段を読む Kogge–Stone 型で、Brent–Kung の木ではない。ここでは区間長を倍にする論理シミュレーションを行い、特定回路の配線や遅延は再現しない。
