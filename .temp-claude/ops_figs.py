import re
p='docs/design/work/operations.mjs'
s=open(p,encoding='utf-8').read()
# helper after sign
anchor="const sign = v => (v > 0 ? '+1' : '−1');\n"
assert s.count(anchor)==1
helper=anchor+"""// 閲覧用の図（docs/design/images/、正本はこのファイルの表）。代替テキストは README と同じ。
const fig = (file, alt) => `![${alt}](design/images/${file})`;
"""
s=s.replace(anchor,helper)
bullet="- このファイルの表が正本です。表のマスは \\`js/quadit.js\\` の実行結果から生成しています。\n"
assert s.count(bullet)==1
s=s.replace(bullet,bullet+"- 節の頭の図は閲覧用で、同じ内容をまとめて見るためのものです。図と表が食い違ったら表を正とします。図の一覧と直し方は [design/images/README.md](design/images/README.md) にあります。\n")
FIG={
 'two_bits':'4 つの値を 2 つの桁で書いた配置。上の桁が組（WX・YZ）、下の桁が組の中の位置',
 'six_views':'同じ 4 つの値の 5 つの見方（2×2・一列・輪・Belnap・体）と、それぞれに属する演算。6 枚目は読み方の一例である四元数の基底',
 'and_or':'1 つの値を取る演算の表と、桁ごとの and・or・xor、一列の min・max の表。and と min、or と max で結果が違うのは X と Y の組だけ',
 'arithmetic':'輪の和 add と体の和 xor、輪の積 multiply と体の積 multiplyGalois、体の商 divideGalois の表',
 'belnap':'Belnap の四値論理。真理の順序と情報の順序、3 つの否定、consensus と gullibility の表、Verilog の値との割り当て、三値論理が 2 通りに入ること',
 'only_four':'4 つの値だからこそ成り立つこと。3 通りの組分けとその四半回転、3 つの否定、演算の組から作れる 1 入力の関数の数',
 'prior':'先行する四値論理との対応。体系ごとの否定・連言と選言・含意にあたる関数の表、値の読み替え（Belnap・Ł₄・Verilog）、否定の 4 通り、含意の 4 通りの表',
 'quaternion':'解釈の一例。値を四元数の基底と読んだときの、積の軸 xor と符号 quaternionSign の表、i・j・k を掛けたときの入れ替え',
 'elements':'解釈の一例。行を熱と冷、列を乾と湿にした四元素の配置、turn の巡回と対極、名前の定数の表',
}
def ins(heading, key, after_para):
    global s
    h=heading+"\n\n"
    assert s.count(h)==1, heading
    i=s.index(h)+len(h)
    if after_para:
        j=s.index("\n\n",i)+2
    else:
        j=i
    line="${fig('%s.png', '%s')}\n\n"%(key,FIG[key])
    s=s[:j]+line+s[j:]
ins('## 4 つの値と 2 つの桁','two_bits',True)
ins('## 5 つの見方','six_views',True)
ins('## 2×2 の演算','and_or',False)
ins('## 輪の演算','arithmetic',True)
ins('## Belnap の四値論理','belnap',True)
ins('## 4 つの値だからこそ','only_four',True)
ins('## 先行する四値論理との対応','prior',False)
ins('### 四元数の基底','quaternion',True)
ins('### 四元素','elements',True)
open(p,'w',encoding='utf-8',newline='').write(s)
