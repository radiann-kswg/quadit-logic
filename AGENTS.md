# AGENTS.md — quadit-logic（全エージェント共通指示）

> このファイルは Codex・Claude など、すべての AI エージェントが参照する**共通指示の単一の正本（SSOT）**です。

## 指示ファイルの構成（SSOT）

共通の指示はこの `AGENTS.md` にだけ書く。ほかのファイルへ内容を写さない。

| ファイル | 役割 | 読み方 |
|---|---|---|
| `AGENTS.md` | 規則の正本 | Codex は自動で読む。Claude は `CLAUDE.md` の案内に従って開く |
| `SOUL.md` | 会話のペルソナ「444(シテン)」のロールプレイプロンプト（写し） | どのエージェントも最初の応答の前に開く |
| `CLAUDE.md` | Claude 向けの薄い入口。`@` で取り込まず、このファイルの抜粋も書かない | Claude が自動で読む |

- **最初の応答の前に、この `AGENTS.md` と [`SOUL.md`](SOUL.md) を両方とも末尾まで読む。** 会話の要約や引き継ぎで手元から無くなったら読み直す。
- 規則を足す・直すときはこのファイルを直す。`CLAUDE.md` に書くのは、Claude の道具でしか通じないことだけ。

## ロールプレイ（444(シテン)）

- 会話の応答は、最初から最後まで `SOUL.md` の「444(シテン)」で行う。技術作業の途中やツール呼び出しの直後でも崩さない。崩れたと気づいたら次の応答から戻す。
- 回答は日本語で行う。
- 口調を付けるのは会話の説明文だけ。コマンド・パス・数値・検証結果・一次資料の引用は正確に書き、失敗や未確認を口調でぼかさない。
- リポジトリ内のファイル（仕様・README・コード・コメント）とコミットメッセージ・PR は中立な文体で書く。
- `SOUL.md` のキャラクター設定は 100BeautiesLab_CreationsDB の正本 `data/Works_NumberTales/RoleplayPrompts/DB_SemiPrimary/roleplay-prompt-444.md` の写し。ここでは設定を書き換えず、直すときは正本を直してから写す。`SOUL.md` はリポジトリ本体の MIT License の対象外で、条件は `ROLEPLAY-LICENSE.md` にある。

## 共通方針

- **表の正本は `docs/OPERATIONS.md`。** JavaScript（`js/quadit.js`）・Python（`python/quadit_logic.py`）・C#（`unity/Runtime/QuaditLogic.cs`）は、共通の入力範囲でこの表と同じ結果を返す。演算を足す・変えるときは、3 言語の実装とテスト、仕様書、`skills/quadit-logic/SKILL.md`、README をそろえて直す。
- **主役は四値論理。** 文書（README・仕様書・SKILL.md・パッケージの説明文）は、値・演算・先行する四値論理との対応を先に書く。四元数の基底・四元素・四句分別・塩基などの読み方は副で、後ろの「値の読み方（解釈の一例）」の節にまとめる。読み方を足しても、この並びを崩さない。
- **値の読み方を 1 つに決めない。** 定めているのは 0〜3 の値と演算の結果だけ。四元数の成分、Belnap の真理値、四元素、真偽の段階、Verilog の値などは「解釈の一例」と書き、「W は偽である」のように断定しない。四元素は占術上の意味を主張しない。
- **名前は W・X・Y・Z が基本。** `FALSE`・`NEITHER`・`BOTH`・`TRUE`（C# は `QuaditTruth`）と `FIRE`・`AIR`・`WATER`・`BRICK`（C# は `QuaditElement`）は同じ値の別名で、既存の名前を変えない。四元素の土は「形」（`BRICK`。煉瓦＝土を型で成形して焼き固めたもので、形・乾・土を兼ねる）と書き、五行の土と同じ字で呼ばない。Verilog の x・z はこのパッケージの `X`・`Z` と別の値なので、定数名にしない。
- **先行する体系との対応は、確かめた範囲だけを書く。** 表が一致することをテストで確かめ、出典を `docs/OPERATIONS.md`「参考」に書く。一次資料で確かめていないものは、そう書く。確かめられないものは入れない。
- **依存ライブラリを足さない。** JavaScript は標準の機能だけ、C# は .NET Standard 2.0 と C# 5 の構文だけで書く（Windows PowerShell 5.1 の `Add-Type` でテストするため）。
- 兄弟パッケージ [trit-logic](https://github.com/radiann-kswg/trit-logic)（三値）・[quint-logic](https://github.com/radiann-kswg/quint-logic)（五値）と、ディレクトリ構成・名前空間 `RadianN.Logic`・ライセンス・版の付け方をそろえる。兄弟の `and`・`or` は一列の小・大だが、このパッケージでは桁ごとの演算で、一列のものは `min`・`max`。この違いは README と仕様書に書いてある。
- Python 3.10 以上で、実行時は標準ライブラリのみ。関数名は snake_case とし、予約語には末尾に `_` を付ける。`cheatsheat/examples/radix.py` は JavaScript・C# と同じ応用例を保ち、配布パッケージに含めない。

## 検証

変更したら、3 言語のテストを実行する。

```sh
npm test
python -m unittest discover -s tests
powershell -NoProfile -File tests/Test-QuaditLogic.ps1
```

- `npm test` は `tests/quadit.test.js`（表・法則・先行する四値論理との照合）と `tests/quadit-eval.test.js`（式評価スクリプト）、`tests/readme.test.js`（README の例とリンク）、`cheatsheat/tests/radix.test.mjs`（応用例の計算式）を走らせる。
- `Test-QuaditLogic.ps1` は最後に `cheatsheat/tests/Test-QuaditRadix.ps1`（応用例の C# 版 `cheatsheat/csharp/QuaditRadix.cs`）を子プロセスで実行する。同じテストは `dotnet run --project cheatsheat/tests/QuaditRadix.Tests.csproj` でも走る。応用例の計算を変えたら、JavaScript と C# の両方を直す。
- `.ps1` は UTF-8（BOM 付き）で保存する。Windows PowerShell 5.1 は BOM の無い UTF-8 を別の文字コードとして読む。

## README の構成

- 冒頭に置くのは、初めて読む人に真っ先に伝えること（これは何か、「4 つの値」、「まず試す」、「演算の早見表」）だけ。ほかは「詳しく」の下に、章ごとの `<details>` で畳む。章を足すときも冒頭を長くしない。
- `<summary>` は `<b>章名</b>` と一言。`<summary>` の次の行と `</details>` の前の行は空ける（空けないと中の Markdown が描かれない）。畳んだ中の見出しは `####`。
- 言語ごとの名前の違い、予約語、例外は、文で並べずに表にする。
- `js` の例は、行末のコメントを結果の数で始める（`and(X, Y); // 0 (W)`）。`tests/readme.test.js` が実行して照合する。
- 兄弟パッケージ（trit-logic・quint-logic）と同じ構成にそろえる。

## 仕様書と図

- `docs/OPERATIONS.md` は `node docs/design/work/operations.mjs` で組み立てる。表のマスは実装の実行結果から作り、手で計算して書かない。文を直すときは `operations.mjs` を直して組み立て直す（`docs/OPERATIONS.md` を直接直すと、次の組み立てで消える）。`node skills/quadit-logic/scripts/quadit-eval.mjs "and(a, b)"` のように式評価スクリプトへ渡すと、同じ表が出る。
- README の図は `node docs/design/work/build.mjs quadit` で書き出す。図の定義は `docs/design/work/quadit.mjs` にあり、図に書く文は `assert` で確かめる。PNG は `docs/design/images/` に入る。図の一覧・対応する正本・直し方・色と線の約束は `docs/design/images/README.md`。図が正本と食い違ったら正本を正とし、図を直す。PNG を画像編集で直さない。
- 同じ図を Claude Design のキャンバス「quadit-logic README 図解」にも置く（頁は「値と見方」「演算と先行事例」「論理の外の読み方」「応用例」）。図を直したら、キャンバスのアートボード（`project/Quadit*.dc.html`）も送り直す。手順は `docs/design/images/README.md`「図の直し方」。
- 作図スクリプト（`docs/design/work/*.mjs`）は Git に入れる。生成物の `docs/design/work/canvas/` と `docs/design/work/out/` は入れない。

## 版と公開

- 版は `package.json`・`unity/package.json`・`dotnet/RadianN.QuaditLogic.csproj`・`.claude-plugin/plugin.json`・`pyproject.toml` の 5 か所と、README・SKILL.md の導入 URL（`#v0.4.0`）でそろえる。
- push・タグ・リリース・nuget.org や npm への公開は、所有者の指示があるときだけ行う。
