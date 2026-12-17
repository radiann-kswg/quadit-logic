import re
import json
import shutil
import subprocess
import unittest
from pathlib import Path

from python import quadit_logic as L


def operation(name):
    snake = re.sub(r"(?<=[a-z])(?=[A-Z])", "_", name).lower()
    return getattr(L, snake + "_" if snake in ("and", "or", "not") else snake)


class LogicTests(unittest.TestCase):
    def test_bitwise_chain_and_field(self):
        self.assertEqual(L.and_(L.X, L.Y), L.W)
        self.assertEqual(L.min(L.X, L.Y), L.X)
        self.assertEqual(L.nmin(L.X, L.Y), L.Y)
        self.assertEqual(L.nand(L.X, L.Y), L.Z)
        self.assertEqual(L.nmax(L.X, L.Y), L.X)
        self.assertEqual(L.nor(L.X, L.Y), L.W)
        self.assertEqual(L.not_belnap(L.X), L.X)
        self.assertEqual(L.multiply(L.Y, L.Y), L.W)
        self.assertEqual(L.multiply_galois(L.Y, L.Y), L.Z)
        with self.assertRaises(ZeroDivisionError):
            L.divide_galois(L.X, L.W)

    def test_strict_integers(self):
        for bad in (False, True, 1.0, "1", None):
            with self.assertRaises(TypeError):
                L.and_(0, bad)
        for bad in (-1, 4):
            with self.assertRaises(ValueError):
                L.not_(bad)

    @unittest.skipUnless(shutil.which("node"), "Node.js がないため JavaScript との照合を省略")
    def test_all_javascript_exports(self):
        # 関数の引数の数に合わせて、すべての組を列挙する。
        script = """
        import * as L from './js/quadit.js';
        const values = [0, 1, 2, 3];
        const rows = [];
        for (const [name, fn] of Object.entries(L)) {
            if (typeof fn !== 'function') {
                rows.push([name, null, fn]);
                continue;
            }
            function visit(args) {
                if (args.length < fn.length) return values.forEach(v => visit([...args, v]));
                try { rows.push([name, args, fn(...args)]); }
                catch (e) {
                    if (!(e instanceof RangeError)) throw e;
                    rows.push([name, args, '!zero']);
                }
            }
            visit([]);
        }
        console.log(JSON.stringify(rows));
        """
        data = subprocess.check_output(["node", "--input-type=module", "-e", script],
                                       cwd=Path(__file__).resolve().parents[1])
        for name, args, expected in json.loads(data):
            if expected == "!zero":
                with self.assertRaises(ZeroDivisionError):
                    operation(name)(*args)
            else:
                actual = getattr(L, name) if args is None else operation(name)(*args)
                self.assertIs(type(actual), type(expected), name)
                self.assertEqual(actual, expected, (name, args))
