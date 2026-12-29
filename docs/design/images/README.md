# 閲覧用の図

四値論理の値と演算（値と名前、式評価の読み方、2 つの桁、5 つの見方、Belnap の四値論理、輪と体の計算）と、論理の外の読み方（四元数の基底、四元素、四句分別と DNA の塩基）、0〜3 の桁の応用例（`cheatsheat/`）、ファイルの地図を人が読み取るための図です。作図スクリプトで HTML を組み立て、PNG に書き出しました。同じ図を Claude Design のキャンバス「quadit-logic README 図解」にも置いています。

- 正本ではありません。内容の正本は下の表の「対応する箇所」です。食い違ったら正本を正とし、図を直します。
- 図の中の表のマスと計算例は、作図時に `js/quadit.js` の関数（図 11〜14・18 は `cheatsheat/examples/radix.mjs`）を実行して得た値です。図に書いた文（「2 回で `not` になる」「256 個すべてが作れる」など）は、作図スクリプトの `assert` で確かめています。確かめに失敗すると図は書き出されません。
- 図を直すときは、作図スクリプトを直して書き出し直します。この PNG を画像編集で直しません。

| 図 | ファイル | アートボード | 内容 | 対応する箇所 |
|---|---|---|---|---|
| 1 | `two_bits.png` | QuaditPairs | 4 つの値を 2 つの桁で書いた配置。上の桁が組（WX・YZ）、下の桁が組の中の位置。値・2 桁・`high`・`low`・Belnap の名前の表 | `README.md`「2 つの桁と 3 通りの組分け」、`docs/OPERATIONS.md`「4 つの値と 2 つの桁」 |
| 2 | `six_views.png` | QuaditViews | 同じ 4 つの値の 5 つの見方（2×2・一列・輪・Belnap・体）と、それぞれに属する演算。6 枚目は読み方の一例である四元数の基底 | `README.md`「演算の早見表」、`docs/OPERATIONS.md`「5 つの見方」 |
| 3 | `and_or.png` | QuaditBoolean | 1 つの値を取る演算（`partner`・`opposite`・`not`・`high`・`low`）の表と、桁ごとの `and`・`or`・`xor`・`nand`、一列の `min`・`max`・`nmin` の表。`and` と `min`、`or` と `max`、否定付きの `nand` と `nmin`（`nor` と `nmax`）で結果が違うのは X と Y の組だけであること | `README.md`「2×2 の論理と、一列の論理」、`docs/OPERATIONS.md`「2×2 の演算」「一列の論理」 |
| 4 | `belnap.png` | QuaditBelnap | Belnap の四値論理。真理の順序と情報の順序、3 つの否定、`consensus`・`gullibility` の表、Verilog の値との割り当て、三値論理が 2 通りに入ること | `README.md`「Belnap の四値論理」、`docs/OPERATIONS.md`「Belnap の四値論理」「先行する四値論理との対応」 |
| 5 | `arithmetic.png` | QuaditArithmetic | 輪の和 `add` と体の和 `xor`、輪の積 `multiply` と体の積 `multiplyGalois`、体の商 `divideGalois` の表 | `README.md`「輪と体の計算」、`docs/OPERATIONS.md`「輪の演算」「体 GF(4)」 |
| 6 | `only_four.png` | QuaditOnlyFour | 4 つの値だからこそ成り立つこと。3 通りの組分けとその四半回転、3 つの否定、演算の組から作れる 1 入力の関数の数 | `README.md`「4 つの値だからこそ」、`docs/OPERATIONS.md`「4 つの値だからこそ」 |
| 7 | `quaternion.png` | QuaditQuaternion | 読み方の一例。値を四元数の基底 1・i・j・k と読んだときの、積の軸 `xor` と符号 `quaternionSign` の表、i・j・k を掛けたときの入れ替え | `README.md`「四元数の基底」、`docs/OPERATIONS.md`「四元数の基底」 |
| 8 | `elements.png` | QuaditElements | 読み方の一例。行を熱と冷、列を乾と湿にした四元素（火・風・水・形）の配置、`turn` の巡回と対極、名前の定数の表 | `README.md`「四元素」、`docs/OPERATIONS.md`「四元素」 |
| 9 | `names.png` | QuaditNames | 値と名前の早見表。4 つの値それぞれの 2 桁の書き方、JavaScript と C# の定数（基本の名前・Belnap の名前・四元素の名前）、式評価で書ける語。同じ演算の 3 つの書き方（JavaScript・C#・式評価）、式評価の記号と日本語名 | `README.md`「値の名前と予約語」、`js/quadit.js`・`unity/Runtime/QuaditLogic.cs` の定数、`skills/quadit-logic/scripts/quadit-eval.mjs` |
| 10 | `prior.png` | QuaditPrior | 先行する四値論理との対応。体系（Belnap・双束 FOUR・ブール代数 2²・Ł₄・G₄・Sugihara の鎖・P₄・Verilog）ごとの否定・連言と選言・含意にあたる関数、値の読み替え、否定の 4 通り、含意の 4 通り（`implies`・`impliesLukasiewicz`・`impliesGodel`・`impliesSugihara`）の表 | `README.md`「先行する四値論理との対応」、`docs/OPERATIONS.md`「先行する四値論理との対応」「一列の論理」 |
| 11 | `cheatsheet_division.png` | QuaditDivision | 4 進 2 桁の n（0〜15）に 13（4 進 31）を掛け、積の上位 1 桁を 5 で割った商として読む表（16 入力すべて）。補正なしで合う条件、下位 3 桁 L を 5 倍した二度目の積の上位 2 桁が余りになる例（n = 6、1│032 から 01│012、二度目の積は全域で 5 桁）、範囲を変えて崩れる 3 つの例 | `cheatsheat/README.md`「1. 5（4 進で 11）で割る商を、積の上位 1 桁から読む」 |
| 12 | `cheatsheet_applications.png` | QuaditApplications | 0〜3 の桁の 6 通りの使い方（整数の乗除算・多重集合・ワード内並列・Gray 符号と Morton 順・記号列とトライ・先読み加算）。それぞれの計算例、全数照合の件数、4 進の先行例とその区分（実装・報告・案・式） | `README.md`「応用例（4 進の桁）」、`cheatsheat/README.md`「2〜6」「4 進の先行例」。区分の正本は bit-logic-cheatsheet の `docs/radix.md` |
| 13 | `cheatsheet_gray_morton.png` | QuaditGrayMorton | 2 桁の反射 Gray 符号 16 語を上の桁を行、下の桁を列に置いたマス目と通り道（隣のマスにしか進まず、最後から最初へは閉じない）。16 × 16 の座標を Morton 順に結んだ折れ線（区画の中の (3, 0) → (0, 1)、区画の境目 (3, 3) → (4, 0)、(01, 10) → `1001`）と、範囲検索の枠（x・y が 3〜4 の 4 点は番号 15・28・67・80、間の 62 個は範囲外） | `cheatsheat/README.md`「2〜6」の 4 |
| 14 | `cheatsheet_prefix_add.png` | QuaditPrefixAdd | `123 + 213 + 0 = 1002` を先読み加算（Kogge–Stone）で求める段の図。桁ごとの和から G・P を作り、1 桁先・2 桁先の値と合成して 2 段で全桁の桁上げを出す。(G, P) の合成の式、段数が桁数の対数になること | `cheatsheat/README.md`「2〜6」の 6 |
| 15 | `expression.png` | QuaditExpression | 式評価で式を読む。記号の結び付きの強さ（`~`、`*`、`+`・`-`、`&`、`^`、`|` の順）、`y ^ x & z + x` を読んだ木と 1 つずつの計算（左から読むと答えが変わること）、値が無いときの JavaScript・C#・式評価の扱いと `divideGalois(Y, x)` の表 | `README.md`「値の名前と予約語」、`skills/quadit-logic/scripts/quadit-eval.mjs` |
| 16 | `catuskoti_dna.png` | QuaditReadings | 読み方の一例。四句分別（有・無・亦有亦無・非有非無）と DNA の塩基（A・C・G・T）を 2 行 2 列に置いた図。桁の意味、`notBelnap`・`not`・`opposite`・`partner` が入れ替える組、置換を続けた結果が `xor` の表になること（K3ST） | `README.md`「値の読み方（解釈の一例）」、`docs/OPERATIONS.md`「四句分別」「DNA の塩基」 |
| 17 | `file_map.png` | QuaditMap | ファイルの地図。JavaScript・Python・C# の実装、演算表の正本、5 つの使う場所（JavaScript・Python・Unity・.NET・Claude Code）、確かめ方（`npm test`・`python -m unittest`・`Test-QuaditLogic.ps1`・作図の `assert`） | `README.md`「使い方」「テストと図」、`package.json`、`pyproject.toml`、`dotnet/RadianN.QuaditLogic.csproj` |
| 18 | `fixed_sum.png` | QuaditFixedSum | 桁和 3 の 10 語を三角形に並べる。9 回の移動と、折返しの L1 距離 6 | `cheatsheat/README.md`「多重集合と反射 Gray」、`cheatsheat/examples/radix.mjs` |

図 18 は 2026-12-19 に書き出し、キャンバスの応用例の頁にも置いた。単独での再生成には `node docs/design/work/build.mjs quadit QuaditFixedSum` を使う。定義は `work/fixed-sum.mjs` にある。

図の番号は作った順で、README に出てくる順ではありません（README の冒頭に置いているのは図 2 だけです。図 9 は「値の名前と予約語」の頭にあります）。図 10 は、「詳しく」の章のうち図が無かった「先行する四値論理との対応」に足しました。図 11〜14・18 は応用例（`cheatsheat/`）の図で、README の「応用例（4 進の桁）」には図 12 だけを置き、ほかは cheatsheat/README.md に置いています。図 15〜17 は、README の「詳しく」のうち文字だけだった「値の名前と予約語」「四句分別と DNA の塩基」「使い方」に足しました。0.3.0 で `impliesSugihara` を足したときに、図 2（一列の演算に 1 つ追加）と図 10（体系の表に Sugihara の行、含意の表を 3 つから 4 つに）を出し直しました。

書き出し: 2026-12-14（文字の下限を 16 px にしてすべて書き出し直し）。図 12・13 は 2026-12-15 に、Morton 順の範囲検索（`mortonRanges`）の要点を足して書き出し直し。図 2・10 は v0.3.0、図 11〜14 は v0.4.0 の `cheatsheat/`、図 15〜17 は v0.4.0、ほかは v0.1.0 に対応（0.2.0 では演算を変えていません）。図 17 は 2026-12-17 に Python 版（`python/quadit_logic.py`）を足して書き出し直し。図 2・3 は 2026-12-17 に `nmin`・`nmax` を足して書き出し直し。図 17 の `and_(X, Y)` の値は作図時に Python の実装を呼んで JavaScript と突き合わせます。図 13 は 2026-12-27 に、Morton 順の番号の桁の並びを実装と同じ「上位から y₁ x₁ y₀ x₀」に直して書き出し直し。

## 図の直し方

作図スクリプトは `docs/design/work/` にあります。Node.js 18 以上と Google Chrome が要ります（Chrome の場所が既定と違うときは環境変数 `CHROME` で指定します）。

```sh
node docs/design/work/build.mjs quadit              # 18 枚すべて
node docs/design/work/build.mjs quadit QuaditBelnap # 1 枚だけ
```

| ファイル | 役割 |
|---|---|
| `work/quadit.mjs` | 18 枚の図の定義。`js/quadit.js`（図 11〜14・18 は `cheatsheat/examples/radix.mjs`）を実行して表を作り、図の文を `assert` で確かめる。図 9 の名前は C# の実装と式評価スクリプトとも照合する。図 15 は式評価スクリプトの `parse`・`evaluate` で木と結び付きを確かめ、図 17 は書いた関係（テストの一覧、読み込むファイル、README の入れ方）をリポジトリのファイルから確かめる |
| `work/lib.mjs` | 図の共通部品（書体、表、カード、矢印） |
| `work/build.mjs` | 高さを測り、PNG を 2 倍の解像度で撮って `docs/design/images/` へ写す。キャンバス用の `.dc.html` を `work/canvas/` に、撮影用の HTML を `work/out/quadit/` に書く（どちらも Git には入れない） |
| `work/canvas-index.mjs` | キャンバスの索引 `project/canvas.json` に、18 枚の枠（高さと名前）を書き足す。すでにある枠は頁と位置を保ち、新しい枠だけを `pageOf` の頁（図 11〜14・18 は「応用例」、図 16 は「論理の外の読み方」、図 17 は「使い方と確かめ方」、ほかは `quadit`）に並べる |
| `work/operations.mjs` | `docs/OPERATIONS.md` を `js/quadit.js` の実行結果から組み立てる（図ではなく仕様書の生成） |
| `work/pdf.mjs` | Markdown を PDF にする（pandoc で HTML にし、図と同じ書体と色で Chrome から印刷）。折りたたんだ章も開いて印刷し、図は PDF に埋め込む。出力は `work/out/pdf/`（Git には入れない） |

キャンバスも直すときは、キャンバスの `project/canvas.json` を読み出して `node docs/design/work/canvas-index.mjs <読み出した canvas.json> <書き出し先>` に通し、書き出した索引と `work/canvas/Quadit*.dc.html` をキャンバスの `project/` へ送ります。

PDF にするときは、pandoc（3.x）と Chrome を用意して次を実行します（場所が既定と違うときは環境変数 `PANDOC`・`CHROME` で指定します）。引数が無ければ、人が読むための 6 本（README・応用例・演算の仕様・この図の一覧・.NET の README・Claude Code のスキル）を組みます。

```sh
node docs/design/work/pdf.mjs                     # 6 本すべて
node docs/design/work/pdf.mjs docs/OPERATIONS.md  # 1 本だけ
```

## 図の約束

- 色は上の桁（組）を表します。WX の組が緑 `#2f7d5a`、YZ の組が紫 `#6b4aa0` です。塗りは下の桁を表し、0（W・Y）は白抜き、1（X・Z）は塗りです。色だけに頼らず、どの値にも文字（W・X・Y・Z か数）を添えます。
- 2 入力の表は行が a、列が b です。マスの色と文字は結果の値です。
- 太い輪郭のマスは、その図で比べている表の結果が違うところです（図 10 は、左の 3 つの含意 `implies`・`impliesLukasiewicz`・`impliesGodel` の結果がそろわないマス）。「—」は値が無いマス（0 での割り算）です。
- 灰色のマスは、4 つの値のどれでもない結果（`quaternionSign` の −1）です。
- 実線の矢印は演算が値を写す向き、破線の矢印は斜めに入れ替わる組です（図 1 は `not` の組、図 8 は対極になる `opposite` の組）。
- Belnap・四元数・四元素などの名前は読み方の一例で、図の題か副題に「解釈の一例」と書いています。四元素の図は占術上の意味を主張しません。
- 図 8 は値を 2 つの桁の配置（左上 W、右上 X、左下 Y、右下 Z）ではなく、行を熱と冷、列を乾と湿にして置いています（W から時計回りに X・Y・Z）。四元素の土は「形」と書きます。五行の土と区別するためです。
- 図 11〜14 の 4 進の桁は、桁の値 0〜3 を本体の W〜Z と同じ色で塗っています。図 12 の区分（実装・報告・案・式）の色は、値の色と重ならない青・緑・黄土・灰です。図 13・14 の橙 `#c2410c` は、例と飛び越し（図 13）、その段で読む下位の値（図 14）の強調です。図 14 の G・P は値と同じ緑・紫で塗っていますが、値ではなく生成・伝播の印で、文字 G・P を添えています。
- 図 15 の木は、白抜きの楕円が演算、円が値です。楕円の右の「= 値」がその演算の結果です。図 17 の左端の色の線は、緑が JavaScript、紫が C# の実装です。
- 文字は図の幅 1128 px に対して 16 px 以上です（表の中、注記、添え字も含む）。
- 書体は見出しが明朝（Noto Serif JP）、本文がゴシック（BIZ UDP ゴシック）、コードが等幅です。
