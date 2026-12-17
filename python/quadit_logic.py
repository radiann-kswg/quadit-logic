"""4 値論理と剰余演算。演算表は docs/OPERATIONS.md を参照。"""

import builtins as _builtins

W, X, Y, Z = range(4)
FALSE, NEITHER, BOTH, TRUE = range(4)
FIRE, AIR, WATER, BRICK = range(4)


def _value(x):
    if type(x) is not int:
        raise TypeError("expected an integer")
    if not 0 <= x <= 3:
        raise ValueError("expected 0..3")
    return x


def min(a, b):
    return _builtins.min(_value(a), _value(b))


def max(a, b):
    return _builtins.max(_value(a), _value(b))


# 一列の否定付き。nand・nor（桁ごと）とは X と Y の組だけ違う。
def nmin(a, b):
    return not_(min(a, b))


def nmax(a, b):
    return not_(max(a, b))


def not_(x):
    return 3 - _value(x)


# 2 ビットの演算。値を一列に並べた min・max とは区別する。
def high(x):
    return _value(x) >> 1


def low(x):
    return _value(x) & 1


def partner(x):
    return _value(x) ^ 1


def opposite(x):
    return _value(x) ^ 2


def and_(a, b):
    return _value(a) & _value(b)


def or_(a, b):
    return _value(a) | _value(b)


def xor(a, b):
    return _value(a) ^ _value(b)


def nand(a, b):
    return not_(and_(a, b))


def nor(a, b):
    return not_(or_(a, b))


def xnor(a, b):
    return not_(xor(a, b))


def implies(a, b):
    return or_(not_(a), b)


def implies_lukasiewicz(a, b):
    return _builtins.min(3, 3 - _value(a) + _value(b))


def and_lukasiewicz(a, b):
    return _builtins.max(0, _value(a) + _value(b) - 3)


def or_lukasiewicz(a, b):
    return _builtins.min(3, _value(a) + _value(b))


def implies_godel(a, b):
    return 3 if _value(a) <= _value(b) else b


def implies_sugihara(a, b):
    op = max if _value(a) <= _value(b) else min
    return op(not_(a), b)


def median(a, b, c):
    return sorted((a, b, c), key=_value)[1]


def add(a, b):
    return (_value(a) + _value(b)) % 4


def subtract(a, b):
    return (_value(a) - _value(b)) % 4


def negate(x):
    return -_value(x) % 4


def multiply(a, b):
    return (_value(a) * _value(b)) % 4


def turn(x):
    return add(x, 1)


def turn_back(x):
    return subtract(x, 1)


def not_belnap(x):
    return (3, 1, 2, 0)[_value(x)]


def conflate(x):
    return (0, 2, 1, 3)[_value(x)]


def consensus(a, b):
    return (and_(a, b) & 2) | (or_(a, b) & 1)


def gullibility(a, b):
    return (or_(a, b) & 2) | (and_(a, b) & 1)


def multiply_galois(a, b):
    x, y = _value(a), _value(b)
    return (x + y - 2) % 3 + 1 if x and y else 0


def conjugate(x):
    return (0, 1, 3, 2)[_value(x)]


def inverse_galois(x):
    if _value(x) == 0:
        raise ZeroDivisionError("W has no inverse")
    return conjugate(x)


def divide_galois(a, b):
    return multiply_galois(a, inverse_galois(b))


def quaternion_sign(a, b):
    return ((1, 1, 1, 1), (1, -1, 1, -1),
            (1, -1, -1, 1), (1, 1, -1, -1))[_value(a)][_value(b)]
