// 4 進の位取りの応用例。cheatsheat/examples/radix.mjs と同じ計算の C# 版で、パッケージには入れない見本。
// Unity・.NET Standard 2.0・Windows PowerShell 5.1 の Add-Type（C# 5）のどれでも通る書き方に限る。
// 桁列は上位から格納する。値は BigInteger、位置と長さは int。

namespace RadianN.Cheatsheat
{
    using System;
    using System.Collections.Generic;
    using System.Numerics;
    using System.Text;

    /// <summary>上位桁から読んだ商と余り。Top + Low が積の W 桁。</summary>
    public sealed class HighResult
    {
        public string Top { get; private set; }
        public string Low { get; private set; }
        public BigInteger Q { get; private set; }
        public BigInteger R { get; private set; }

        internal HighResult(string top, string low, BigInteger q, BigInteger r)
        {
            Top = top; Low = low; Q = q; R = r;
        }
    }

    /// <summary>同じ要素の個数 a, c の共通・差・補（上限は B−1）。</summary>
    public sealed class BagResult
    {
        public BigInteger Common { get; private set; }
        public BigInteger Left { get; private set; }
        public BigInteger Complement { get; private set; }

        internal BagResult(BigInteger common, BigInteger left, BigInteger complement)
        {
            Common = common; Left = left; Complement = complement;
        }
    }

    /// <summary>記号ごとの出現位置。i は半開区間の終端、k は 0 始まり。</summary>
    public sealed class RankSelect
    {
        private readonly List<int>[] lists;
        private readonly int length;

        internal RankSelect(List<int>[] lists, int length)
        {
            this.lists = lists; this.length = length;
        }

        /// <summary>位置 i より前にある記号 a の個数。</summary>
        public int Rank(BigInteger a, int i)
        {
            if (i < 0 || i > length) throw new ArgumentOutOfRangeException("i");
            List<int> positions = lists[QuaditRadix.CheckDigit(a)];
            int lo = 0, hi = positions.Count;
            while (lo < hi)
            {
                int mid = lo + (hi - lo) / 2;
                if (positions[mid] < i) lo = mid + 1;
                else hi = mid;
            }
            return lo;
        }

        /// <summary>k 番目（0 始まり）の記号 a の位置。無ければ −1。</summary>
        public int Select(BigInteger a, int k)
        {
            if (k < 0) throw new ArgumentOutOfRangeException("k");
            List<int> positions = lists[QuaditRadix.CheckDigit(a)];
            return k < positions.Count ? positions[k] : -1;
        }
    }

    public static class QuaditRadix
    {
        public static readonly BigInteger B = 4, Y = 5, X = 13;
        public const int Digits = 2, K = 3, W = 4;
        public static readonly BigInteger N = BigInteger.Pow(B, Digits) - 1;
        /// <summary>1 レーンの桁のビット数。各レーンの最上位 1 ビットを切り止め（ガード）に使う。</summary>
        public static readonly int Bits = BitLength(B - 1);
        private static readonly BigInteger Stride = BigInteger.One << (Bits + 1);

        private static readonly BigInteger Scale = BigInteger.Pow(B, K);

        static QuaditRadix()
        {
            if (B < 2 || B > 7 || Y < 1 || K < 1 || W <= K || N * X >= BigInteger.Pow(B, W)
                || X != (Scale + Y - 1) / Y || N * (X * Y - Scale) >= Scale)
                throw new InvalidOperationException("fixed division");
        }

        private static int BitLength(BigInteger v)
        {
            int n = 0;
            for (; v > 0; v >>= 1) n++;
            return n;
        }

        internal static int CheckDigit(BigInteger a)
        {
            if (a < 0 || a >= B) throw new ArgumentOutOfRangeException("a", "digit");
            return (int)a;
        }

        // 桁列は null を拒否し、全桁が 0〜B−1 であることを確かめる。
        private static BigInteger[] CheckWord(BigInteger[] word, string name)
        {
            if (word == null) throw new ArgumentNullException(name);
            foreach (BigInteger a in word) CheckDigit(a);
            return word;
        }

        // 整数の入力は 0〜N に限る。
        private static BigInteger CheckInput(BigInteger n)
        {
            if (n < 0 || n > N) throw new ArgumentOutOfRangeException("n", "input");
            return n;
        }

        private static string ToBase(BigInteger value, int width)
        {
            StringBuilder s = new StringBuilder();
            for (; value > 0; value /= B) s.Insert(0, (char)('0' + (int)(value % B)));
            return s.ToString().PadLeft(width, '0');
        }

        public static HighResult High(BigInteger n)
        {
            CheckInput(n);
            string product = ToBase(n * X, W);
            if (product.Length != W) throw new InvalidOperationException("product");
            string top = product.Substring(0, W - K);
            BigInteger q = 0;
            foreach (char c in top) q = q * B + (c - '0');
            return new HighResult(top, product.Substring(W - K), q, n - Y * q);
        }

        /// <summary>低位から余りだけを得る。商だけの正しさでは保証できない。</summary>
        public static BigInteger Direct(BigInteger n)
        {
            CheckInput(n);
            return (n * X % Scale) * Y / Scale;
        }

        /// <summary>11（B 進）倍。</summary>
        public static BigInteger ShiftAdd(BigInteger n) { return CheckInput(n) * B + n; }

        /// <summary>最も近い整数への丸め（ちょうど半分は上）。</summary>
        public static BigInteger Nearest(BigInteger n)
        {
            HighResult h = High(n);
            return h.Q + (2 * h.R >= Y ? 1 : 0);
        }

        public static BigInteger Total(BigInteger[] counts)
        {
            BigInteger sum = 0;
            foreach (BigInteger a in CheckWord(counts, "counts")) sum += a;
            return sum;
        }

        public static BagResult Bag(BigInteger a, BigInteger c)
        {
            CheckDigit(a);
            CheckDigit(c);
            BigInteger common = BigInteger.Min(a, c);
            return new BagResult(common, a - common, B - 1 - a);
        }

        private static BigInteger Pack(IEnumerable<BigInteger> word)
        {
            BigInteger packed = 0;
            foreach (BigInteger a in word) packed = packed * Stride + a;
            return packed;
        }

        /// <summary>各レーンの A ≥ C を、レーンの最上位ビットに立てて返す。</summary>
        public static BigInteger Compare(BigInteger[] A, BigInteger[] C)
        {
            CheckWord(A, "A");
            CheckWord(C, "C");
            if (A.Length != C.Length) throw new ArgumentException("length");
            BigInteger[] guards = new BigInteger[A.Length];
            for (int i = 0; i < guards.Length; i++) guards[i] = BigInteger.One << Bits;
            BigInteger guard = Pack(guards);
            return (((Pack(A) | guard) - Pack(C)) & guard) >> Bits;
        }

        public static int Nonzero(BigInteger[] A)
        {
            CheckWord(A, "A");
            BigInteger[] ones = new BigInteger[A.Length];
            for (int i = 0; i < ones.Length; i++) ones[i] = 1;
            BigInteger flags = Compare(A, ones);
            int count = 0;
            for (; !flags.IsZero; count++) flags &= flags - 1;
            return count;
        }

        /// <summary>3 桁の反射順から、整数の桁和が一致する語だけを残す。</summary>
        internal static BigInteger[][] FixedSum(BigInteger sum)
        {
            var path = new List<BigInteger[]>();
            for (BigInteger i = 0; i < B * B * B; i++)
            {
                var word = Gray(new[] { i / (B * B), i / B % B, i % B });
                if (Total(word) == sum) path.Add(word);
            }
            return path.ToArray();
        }

        /// <summary>反射 Gray 符号。反射方向は、それまでの Gray 桁の和の偶奇で決まる。</summary>
        public static BigInteger[] Gray(BigInteger[] word, bool inverse = false)
        {
            CheckWord(word, "word");
            BigInteger sum = 0;
            BigInteger[] result = new BigInteger[word.Length];
            for (int i = 0; i < word.Length; i++)
            {
                BigInteger a = word[i];
                BigInteger v = sum.IsEven ? a : B - 1 - a;
                sum += inverse ? a : v;
                result[i] = v;
            }
            return result;
        }

        /// <summary>下から x0, y0, x1, y1, ... の順に配置（上位から格納するので y, x の組が並ぶ）。</summary>
        public static BigInteger[] Morton(BigInteger[] Xs, BigInteger[] Ys)
        {
            CheckWord(Xs, "Xs");
            CheckWord(Ys, "Ys");
            if (Xs.Length != Ys.Length) throw new ArgumentException("length");
            BigInteger[] word = new BigInteger[2 * Xs.Length];
            for (int i = 0; i < Xs.Length; i++)
            {
                word[2 * i] = Ys[i];
                word[2 * i + 1] = Xs[i];
            }
            return word;
        }

        /// <summary>Morton の逆。[Xs, Ys] を返す。</summary>
        public static BigInteger[][] Split(BigInteger[] word)
        {
            CheckWord(word, "word");
            if (word.Length % 2 != 0) throw new ArgumentException("length");
            BigInteger[] xs = new BigInteger[word.Length / 2], ys = new BigInteger[word.Length / 2];
            for (int i = 0; i < xs.Length; i++)
            {
                ys[i] = word[2 * i];
                xs[i] = word[2 * i + 1];
            }
            return new[] { xs, ys };
        }

        /// <summary>各軸 2 桁の閉長方形に含まれるキーを、昇順の連続区間 [先頭, 末尾] にまとめる。</summary>
        public static BigInteger[][] MortonRanges(BigInteger x0, BigInteger y0, BigInteger x1, BigInteger y1)
        {
            BigInteger side = B * B;
            foreach (BigInteger v in new[] { x0, y0, x1, y1 })
                if (CheckInput(v) >= side) throw new ArgumentOutOfRangeException("coordinate");
            if (x0 > x1 || y0 > y1) throw new ArgumentOutOfRangeException("rectangle");

            var ranges = new List<BigInteger[]>();
            VisitMorton(ranges, x0, y0, x1, y1, 0, 0, side, 0);
            return ranges.ToArray();
        }

        private static void VisitMorton(List<BigInteger[]> ranges,
            BigInteger x0, BigInteger y0, BigInteger x1, BigInteger y1,
            BigInteger x, BigInteger y, BigInteger size, BigInteger first)
        {
            if (x0 <= x && x + size - 1 <= x1 && y0 <= y && y + size - 1 <= y1)
            {
                BigInteger last = first + size * size - 1;
                BigInteger[] prev = ranges.Count == 0 ? null : ranges[ranges.Count - 1];
                if (prev != null && prev[1] + 1 == first) prev[1] = last;
                else ranges.Add(new[] { first, last });
                return;
            }
            // 交わる子区画だけを、次の桁対 (j, i) の順にたどる。
            BigInteger step = size / B;
            BigInteger i0 = BigInteger.Max(0, x0 - x) / step;
            BigInteger j0 = BigInteger.Max(0, y0 - y) / step;
            for (BigInteger j = j0; j < B && y + j * step <= y1; j++)
                for (BigInteger i = i0; i < B && x + i * step <= x1; i++)
                    VisitMorton(ranges, x0, y0, x1, y1, x + i * step, y + j * step,
                        step, first + (j * B + i) * step * step);
        }

        public static RankSelect Index(BigInteger[] word)
        {
            CheckWord(word, "word");
            List<int>[] lists = new List<int>[(int)B];
            for (int a = 0; a < lists.Length; a++) lists[a] = new List<int>();
            for (int i = 0; i < word.Length; i++) lists[(int)word[i]].Add(i);
            return new RankSelect(lists, word.Length);
        }

        private sealed class Node
        {
            public int Count;
            public readonly Node[] Children = new Node[(int)B];
        }

        /// <summary>各節点で通過した語の数を数え、接頭辞ごとの語数を返す関数を作る。</summary>
        public static Func<BigInteger[], int> Trie(IEnumerable<BigInteger[]> words)
        {
            if (words == null) throw new ArgumentNullException("words");
            Node root = new Node();
            foreach (BigInteger[] word in words)
            {
                Node current = root;
                current.Count++;
                foreach (BigInteger digit in CheckWord(word, "word"))
                {
                    int d = (int)digit;
                    current = current.Children[d] ?? (current.Children[d] = new Node());
                    current.Count++;
                }
            }
            return head =>
            {
                Node current = root;
                foreach (BigInteger digit in CheckWord(head, "head"))
                    current = current == null ? null : current.Children[(int)digit];
                return current == null ? 0 : current.Count;
            };
        }

        /// <summary>桁上げ先読みの加算。下位から区間長を倍増し、同じ段では前段の値だけを読む。[桁上げ, 和の桁...] を返す。</summary>
        public static BigInteger[] Prefix(BigInteger[] A, BigInteger[] C, BigInteger cin)
        {
            CheckWord(A, "A");
            CheckWord(C, "C");
            if (A.Length != C.Length) throw new ArgumentException("length");
            if (cin != 0 && cin != 1) throw new ArgumentOutOfRangeException("cin");
            int n = A.Length;
            BigInteger[] sums = new BigInteger[n];
            bool[] g = new bool[n], p = new bool[n];
            for (int i = 0; i < n; i++)
            {
                sums[i] = A[n - 1 - i] + C[n - 1 - i];
                g[i] = sums[i] >= B;
                p[i] = sums[i] == B - 1;
            }
            for (int step = 1; step < n; step *= 2)
            {
                bool[] g2 = (bool[])g.Clone(), p2 = (bool[])p.Clone();
                for (int i = step; i < n; i++)
                {
                    g2[i] = g[i] || (p[i] && g[i - step]);
                    p2[i] = p[i] && p[i - step];
                }
                g = g2; p = p2;
            }
            BigInteger[] result = new BigInteger[n + 1];
            BigInteger carry = cin;
            for (int i = 0; i < n; i++)
            {
                result[n - i] = (sums[i] + carry) % B;
                carry = g[i] || (p[i] && cin == 1) ? 1 : 0;
            }
            result[0] = carry;
            return result;
        }
    }
}
