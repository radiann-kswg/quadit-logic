"""符号なし 4 進の応用例。桁列は上位から並べる。"""

from bisect import bisect_left
from typing import NamedTuple

b, digits, y, x, k, W = 4, 2, 5, 13, 3, 4
N = b**digits - 1
_scale = b**k
bits = (b - 1).bit_length()

# 商が合っても、下位 k 桁から余りを読めない設定がある。
if not (2 <= b <= 7 and y >= 1 and 1 <= k < W and N*x < b**W
        and x == (_scale + y - 1) // y and N*(x*y - _scale) < _scale):
    raise ValueError("invalid fixed division constants")


def _uint(n, limit):
    if type(n) is not int:
        raise TypeError("expected an integer")
    if n < 0 or n > limit:
        raise ValueError(f"expected 0..{limit}")
    return n


def _word(word):
    if not isinstance(word, (list, tuple)):
        raise TypeError("expected a list or tuple of digits")
    for d in word:
        _uint(d, b - 1)
    return word


def _same(a, c):
    if len(_word(a)) != len(_word(c)):
        raise ValueError("unequal widths")


class Division(NamedTuple):
    top: str
    low: str
    q: int
    r: int


def high(n):
    product = _uint(n, N) * x
    places = []
    for _ in range(W):
        product, d = divmod(product, b)
        places.append(str(d))
    text = "".join(reversed(places))
    q = int(text[:-k], b)
    return Division(text[:-k], text[-k:], q, n - y*q)


def direct(n):
    return (_uint(n, N) * x % _scale) * y // _scale


def shift_add(n):
    return _uint(n, N) * b + n


def nearest(n):
    """ちょうど半分なら上に丸める。"""
    result = high(n)
    return result.q + (2 * result.r >= y)


def total(counts):
    return sum(_word(counts))


class Bag(NamedTuple):
    common: int
    left: int
    complement: int


def bag(a, c):
    common = min(_uint(a, b - 1), _uint(c, b - 1))
    return Bag(common, a - common, b - 1 - a)


def _pack(values):
    word = 0
    for v in values:
        word = (word << (bits + 1)) | v
    return word


def compare(a, c):
    """各レーンの上位 1 ビットで借りを止め、a >= c の印を下端へ移す。"""
    _same(a, c)
    guard = _pack([1 << bits] * len(a))
    return (((_pack(a) | guard) - _pack(c)) & guard) >> bits


def nonzero(a):
    return compare(a, [1] * len(_word(a))).bit_count()


def fixed_sum(target):
    """3 桁の反射順から、整数の桁和が一致する語だけを残す。"""
    if type(target) is not int:
        raise TypeError("expected an integer sum")
    path = []
    for i in range(b**3):
        word = gray([i // (b*b), i // b % b, i % b])
        if total(word) == target:
            path.append(word)
    return path


def gray(word, inverse=False):
    if type(inverse) is not bool:
        raise TypeError("expected a boolean")
    result = []
    parity = 0
    for d in _word(word):
        value = b - 1 - d if parity else d
        result.append(value)
        parity ^= (d if inverse else value) & 1
    return result


def morton(x, y):
    _same(x, y)
    return [digit for pair in zip(y, x) for digit in pair]


def split(word):
    if len(_word(word)) % 2:
        raise ValueError("expected pairs of digits")
    return list(word[1::2]), list(word[::2])


def morton_ranges(x0, y0, x1, y1):
    """閉長方形を覆う連続キーの閉区間を昇順で返す。"""
    side = b ** 2
    for v in (x0, y0, x1, y1):
        _uint(v, side - 1)
    if x0 > x1 or y0 > y1:
        raise ValueError("reversed rectangle")
    spans = []

    def visit(x, y, size, first):
        if x0 <= x and x + size <= x1 + 1 and y0 <= y and y + size <= y1 + 1:
            last = first + size * size - 1
            if spans and spans[-1][1] + 1 == first:
                spans[-1] = (spans[-1][0], last)
            else:
                spans.append((first, last))
            return
        # 次の桁対 (y, x) の順に、交わる子区画だけをたどる。
        step = size // b
        for j in range(max(0, (y0-y)//step), min(b, (y1-y)//step + 1)):
            for i in range(max(0, (x0-x)//step), min(b, (x1-x)//step + 1)):
                visit(x + i*step, y + j*step, step, first + (j*b + i)*step**2)

    visit(0, 0, side, 0)
    return spans


class _Index:
    def __init__(self, word):
        self._positions = [[] for _ in range(b)]
        self._length = len(_word(word))
        for i, d in enumerate(word):
            self._positions[d].append(i)

    def rank(self, a, i):
        return bisect_left(self._positions[_uint(a, b - 1)], _uint(i, self._length))

    def select(self, a, k):
        positions = self._positions[_uint(a, b - 1)]
        if type(k) is not int:
            raise TypeError("expected an integer")
        if k < 0:
            raise ValueError("negative index")
        return positions[k] if k < len(positions) else -1


def index(word):
    return _Index(word)


def trie(words):
    """接頭辞ごとの通過数を、空の語と重複も含めて数える。"""
    root = {None: 0}
    for word in words:
        node = root
        node[None] += 1
        for d in _word(word):
            node = node.setdefault(d, {None: 0})
            node[None] += 1

    def count(head):
        node = root
        for d in _word(head):
            if d not in node:
                return 0
            node = node[d]
        return node[None]

    return count


def prefix(a, c, cin):
    """生成・伝播を下位から倍幅化し、最上位の桁上げも返す。"""
    _same(a, c)
    _uint(cin, 1)
    sums = [x + y for x, y in zip(reversed(a), reversed(c))]
    stage = [(s >= b, s == b - 1) for s in sums]
    step = 1
    while step < len(stage):
        # 上から更新し、同じ段の下位側は更新前の値を使う。
        for i in range(len(stage) - 1, step - 1, -1):
            g, p = stage[i]
            low_g, low_p = stage[i - step]
            stage[i] = g or (p and low_g), p and low_p
        step *= 2
    carries = [cin] + [int(g or (p and cin)) for g, p in stage]
    result = [(s + carry) % b for s, carry in zip(sums, carries)]
    return [carries[-1], *reversed(result)]
