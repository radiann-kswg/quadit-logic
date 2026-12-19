"""符号なしの位取りの応用例。論理本体には依存しない。"""

import unittest
from itertools import product

from cheatsheat.examples import radix as r


def number(word):
    return int("".join(map(str, word)), r.b)


class RadixTests(unittest.TestCase):
    def test_fixed_divisor(self):
        scale = r.b ** r.k
        self.assertLess(r.N * (r.x * r.y - scale), scale)
        for n in range(r.N + 1):
            top, low, q, rem = r.high(n)
            self.assertEqual((len(top), len(low)), (r.W - r.k, r.k))
            self.assertEqual(int(top + low, r.b), n * r.x)
            self.assertEqual((q, rem), divmod(n, r.y))
            self.assertEqual(r.direct(n), rem)
            self.assertEqual(r.nearest(n), (2*n + r.y) // (2*r.y))
            self.assertEqual(r.shift_add(n), (r.b + 1) * n)

    def check_fixed_sum(self):
        end = r.b - 1
        triples = list(product(range(r.b), repeat=3))
        for target in range(-1, 3*end + 2):
            path = r.fixed_sum(target)
            self.assertEqual(sorted(map(tuple, path)), [t for t in triples if sum(t) == target])
            ranks = [r.gray(w, True) for w in path]
            self.assertEqual(ranks, sorted(ranks))
            for a, b in zip(path, path[1:]):
                self.assertEqual(sorted(y-x for x, y in zip(a, b)), [-1, 0, 1])
        path = r.fixed_sum(end)
        self.assertEqual(len(path), r.b * (r.b + 1) // 2)
        self.assertEqual((path[0], path[-1]), ([0, 0, end], [end, 0, 0]))
        self.assertEqual(sum(abs(x-y) for x, y in zip(path[-1], path[0])), 2*end)
        for bad in (True, "1", 1.0):
            with self.assertRaises(TypeError):
                r.fixed_sum(bad)

    def test_counts_gray_and_index(self):
        self.check_fixed_sum()
        previous = None
        for word in product(range(r.b), repeat=3):
            self.assertEqual(r.total(word), sum(word))
            self.assertEqual(r.nonzero(word), 3 - word.count(0))
            gray = r.gray(word)
            self.assertEqual(r.gray(gray, True), list(word))
            if previous:
                self.assertEqual(sum(abs(a-b) for a, b in zip(previous, gray)), 1)
            previous = gray
            idx = r.index(word)
            for a in range(r.b):
                positions = [i for i, d in enumerate(word) if d == a]
                for i in range(4):
                    self.assertEqual(idx.rank(a, i), word[:i].count(a))
                for k, pos in enumerate(positions + [-1]):
                    self.assertEqual(idx.select(a, k), pos)
        for a, c in product(range(r.b), repeat=2):
            self.assertEqual(r.bag(a, c), (min(a, c), max(0, a-c), r.b-1-a))
        count = r.trie([[], [1], [1, 0], [1, 0]])
        self.assertEqual([count(p) for p in ([], [1], [1, 0], [2])], [4, 3, 2, 0])

    def test_lanes_and_prefix(self):
        words = list(product(range(r.b), repeat=3))
        for a, c in product(words, repeat=2):
            flags = sum((x >= y) << (i * (r.bits + 1))
                        for i, (x, y) in enumerate(zip(a[::-1], c[::-1])))
            self.assertEqual(r.compare(a, c), flags)
            for cin in (0, 1):
                result = r.prefix(a, c, cin)
                self.assertEqual(len(result), 4)
                self.assertEqual(number(result), number(a) + number(c) + cin)

    def test_morton(self):
        side = r.b ** 2
        keys = {}
        for x, y in product(range(side), repeat=2):
            a, c = list(divmod(x, r.b)), list(divmod(y, r.b))
            word = r.morton(a, c)
            self.assertEqual(r.split(word), (a, c))
            keys[x, y] = number(word)
            self.assertEqual(keys[x, y], (a[0] + r.b*c[0])*side + a[1] + r.b*c[1])
            self.assertEqual(r.morton_ranges(x, y, x, y), [(keys[x, y], keys[x, y])])
        for lo, hi in [(0, side-1), (r.b-1, r.b), (1, side-2)]:
            spans = r.morton_ranges(lo, 0, hi, hi)
            self.assertTrue(all(a[1]+1 < b[0] for a, b in zip(spans, spans[1:])))
            self.assertEqual([z for a, b in spans for z in range(a, b+1)],
                             sorted(z for (x, y), z in keys.items() if lo <= x <= hi and y <= hi))

    def test_invalid_inputs(self):
        for fn in (r.high, r.direct, r.nearest, r.shift_add):
            for bad in (-1, r.N + 1, True, 1.0, "1"):
                with self.assertRaises((TypeError, ValueError)):
                    fn(bad)
        for fn, args in [(r.gray, ([0], 1)), (r.gray, ("0",)), (r.split, ([0],)),
                         (r.morton, ([], [0])), (r.compare, ([1], [])), (r.total, ([None],)),
                         (r.nonzero, ([r.b],)), (r.nonzero, (range(2**100),)),
                         (r.index([1]).select, (0, -1)),
                         (r.index([1]).rank, (0, 2)), (r.trie([]), ([0, -1],)),
                         (r.prefix, ([0], [0], True)), (r.prefix, ([], [], 2)),
                         (r.morton_ranges, (1, 0, 0, 0)), (r.morton_ranges, (0, 0, 1, r.b**2))]:
            with self.assertRaises((TypeError, ValueError)):
                fn(*args)
