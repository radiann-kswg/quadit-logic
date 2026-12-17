namespace RadianN.Logic
{
    /// <summary>
    /// Four values as two bits: W 00, X 01, Y 10, Z 11. The high bit selects the pair (WX or YZ),
    /// the low bit the position inside the pair. Tables: docs/OPERATIONS.md.
    /// </summary>
    public enum Quadit
    {
        W = 0,
        X = 1,
        Y = 2,
        Z = 3
    }

    /// <summary>
    /// Names of Belnap's four-valued logic for the same four values, as one example reading.
    /// Kept outside the enum so that Quadit.ToString() keeps returning W, X, Y, Z.
    /// </summary>
    public static class QuaditTruth
    {
        public const Quadit False = Quadit.W;
        public const Quadit Neither = Quadit.X;
        public const Quadit Both = Quadit.Y;
        public const Quadit True = Quadit.Z;
    }

    /// <summary>
    /// Names of the four classical elements for the same four values, as one example reading:
    /// fire (hot, dry), air (hot, moist), water (cold, moist), brick (cold, dry).
    /// Brick stands for the classical element earth: earth moulded and fired, so it is shaped, dry and
    /// earthen at once, and the name stays apart from the earth of the five phases.
    /// The high bit is cold. Neighbours on the ring (one Turn) share one quality,
    /// and the value two steps away (Opposite) is the contrary element.
    /// </summary>
    public static class QuaditElement
    {
        public const Quadit Fire = Quadit.W;
        public const Quadit Air = Quadit.X;
        public const Quadit Water = Quadit.Y;
        public const Quadit Brick = Quadit.Z;
    }

    public static class QuaditLogic
    {
        private static int Check(Quadit value, string name)
        {
            int x = (int)value;
            if (x < 0 || x > 3) throw new System.ArgumentOutOfRangeException(name);
            return x;
        }

        // Two by two: each bit is computed as a binary value (the Boolean algebra 2x2;
        // the same tables as the truth-order connectives of Belnap's logic).

        /// <summary>The high bit, as W (0) or X (1): which pair the value is in.</summary>
        public static Quadit High(this Quadit value) { return (Quadit)(Check(value, "value") >> 1); }
        /// <summary>The low bit, as W (0) or X (1): the position inside the pair.</summary>
        public static Quadit Low(this Quadit value) { return (Quadit)(Check(value, "value") & 1); }
        /// <summary>The other value of the same pair: swaps W with X and Y with Z.</summary>
        public static Quadit Partner(this Quadit value) { return (Quadit)(Check(value, "value") ^ 1); }
        /// <summary>The same position in the other pair: swaps W with Y and X with Z. A half turn on the ring.</summary>
        public static Quadit Opposite(this Quadit value) { return (Quadit)(Check(value, "value") ^ 2); }
        /// <summary>Complement of both bits (3-x): swaps W with Z and X with Y. Reverses the chain.</summary>
        public static Quadit Not(this Quadit value) { return (Quadit)(3 - Check(value, "value")); }
        public static Quadit And(this Quadit left, Quadit right)
        {
            return (Quadit)(Check(left, "left") & Check(right, "right"));
        }
        public static Quadit Or(this Quadit left, Quadit right)
        {
            return (Quadit)(Check(left, "left") | Check(right, "right"));
        }
        /// <summary>
        /// Bitwise exclusive or. Also the sum of the field GF(4), and the axis of the product
        /// of two quaternion units.
        /// </summary>
        public static Quadit Xor(this Quadit left, Quadit right)
        {
            return (Quadit)(Check(left, "left") ^ Check(right, "right"));
        }
        public static Quadit Nand(this Quadit left, Quadit right) { return left.And(right).Not(); }
        public static Quadit Nor(this Quadit left, Quadit right) { return left.Or(right).Not(); }
        public static Quadit Xnor(this Quadit left, Quadit right) { return left.Xor(right).Not(); }
        /// <summary>Material implication: Not(left) Or right.</summary>
        public static Quadit Implies(this Quadit left, Quadit right) { return left.Not().Or(right); }

        // Chain: the numeric order W < X < Y < Z read as degrees from false to true. Negation is Not.

        public static Quadit Min(this Quadit left, Quadit right)
        {
            return (Quadit)System.Math.Min(Check(left, "left"), Check(right, "right"));
        }
        public static Quadit Max(this Quadit left, Quadit right)
        {
            return (Quadit)System.Math.Max(Check(left, "left"), Check(right, "right"));
        }
        /// <summary>
        /// Not(Min(left, right)). Differs from Nand (bitwise) only for the pairs of X and Y.
        /// </summary>
        public static Quadit Nmin(this Quadit left, Quadit right) { return left.Min(right).Not(); }
        /// <summary>
        /// Not(Max(left, right)). Differs from Nor (bitwise) only for the pairs of X and Y.
        /// </summary>
        public static Quadit Nmax(this Quadit left, Quadit right) { return left.Max(right).Not(); }
        /// <summary>Lukasiewicz implication: min(3, 3 - left + right).</summary>
        public static Quadit ImpliesLukasiewicz(this Quadit left, Quadit right)
        {
            return (Quadit)System.Math.Min(3, 3 - Check(left, "left") + Check(right, "right"));
        }
        /// <summary>Lukasiewicz strong conjunction: max(0, left + right - 3).</summary>
        public static Quadit AndLukasiewicz(this Quadit left, Quadit right)
        {
            return (Quadit)System.Math.Max(0, Check(left, "left") + Check(right, "right") - 3);
        }
        /// <summary>Lukasiewicz strong disjunction: addition that stops at 3.</summary>
        public static Quadit OrLukasiewicz(this Quadit left, Quadit right)
        {
            return (Quadit)System.Math.Min(3, Check(left, "left") + Check(right, "right"));
        }
        /// <summary>Goedel implication: Z when left is at most right, otherwise right.</summary>
        public static Quadit ImpliesGodel(this Quadit left, Quadit right)
        {
            return Check(left, "left") <= Check(right, "right") ? Quadit.Z : right;
        }
        /// <summary>
        /// Implication of the four-element Sugihara chain (-2, -1, 1, 2 counted as 0..3):
        /// max(Not(left), right) when left is at most right, otherwise min(Not(left), right).
        /// </summary>
        public static Quadit ImpliesSugihara(this Quadit left, Quadit right)
        {
            return Check(left, "left") <= Check(right, "right") ? left.Not().Max(right) : left.Not().Min(right);
        }
        /// <summary>The middle of three values by the numeric order.</summary>
        public static Quadit Median(this Quadit a, Quadit b, Quadit c)
        {
            return a.Min(b).Max(a.Max(b).Min(c));
        }

        // Ring: arithmetic mod 4. W, X, Y, Z in a cycle; the half turn is Opposite.

        /// <summary>A quarter turn (x+1): W to X to Y to Z to W.</summary>
        public static Quadit Turn(this Quadit value) { return (Quadit)((Check(value, "value") + 1) % 4); }
        /// <summary>A quarter turn back (x+3).</summary>
        public static Quadit TurnBack(this Quadit value) { return (Quadit)((Check(value, "value") + 3) % 4); }
        public static Quadit Add(this Quadit left, Quadit right)
        {
            return (Quadit)((Check(left, "left") + Check(right, "right")) % 4);
        }
        public static Quadit Subtract(this Quadit left, Quadit right)
        {
            return (Quadit)((Check(left, "left") - Check(right, "right") + 4) % 4);
        }
        /// <summary>Additive inverse mod 4: swaps X with Z.</summary>
        public static Quadit Negate(this Quadit value) { return (Quadit)((4 - Check(value, "value")) % 4); }
        /// <summary>Product mod 4. Y times Y is W, so Y has no inverse here; see MultiplyGalois.</summary>
        public static Quadit Multiply(this Quadit left, Quadit right)
        {
            return (Quadit)((Check(left, "left") * Check(right, "right")) % 4);
        }

        // Belnap's four-valued logic: W false, X neither, Y both, Z true. Its conjunction and
        // disjunction are And and Or.

        /// <summary>Belnap's negation: swaps W (false) with Z (true) and keeps X and Y.</summary>
        public static Quadit NotBelnap(this Quadit value)
        {
            int x = Check(value, "value");
            return x == 0 ? Quadit.Z : x == 3 ? Quadit.W : value;
        }
        /// <summary>Conflation: swaps X (neither) with Y (both) and keeps W and Z.</summary>
        public static Quadit Conflate(this Quadit value)
        {
            int x = Check(value, "value");
            return x == 1 ? Quadit.Y : x == 2 ? Quadit.X : value;
        }
        /// <summary>Meet of the information order X &lt; W, Z &lt; Y: what both sides agree on.</summary>
        public static Quadit Consensus(this Quadit left, Quadit right)
        {
            int x = Check(left, "left"), y = Check(right, "right");
            return (Quadit)((x & y & 2) | ((x | y) & 1));
        }
        /// <summary>Join of the information order X &lt; W, Z &lt; Y: accepts everything from both sides.</summary>
        public static Quadit Gullibility(this Quadit left, Quadit right)
        {
            int x = Check(left, "left"), y = Check(right, "right");
            return (Quadit)(((x | y) & 2) | (x & y & 1));
        }

        // Field GF(4): W is 0, X is 1, Y is omega, Z is omega squared = omega + 1. The sum is Xor.

        public static Quadit MultiplyGalois(this Quadit left, Quadit right)
        {
            int x = Check(left, "left"), y = Check(right, "right");
            return (Quadit)(x != 0 && y != 0 ? (x + y - 2) % 3 + 1 : 0);
        }
        /// <summary>Multiplicative inverse in GF(4). W (0) has none.</summary>
        public static Quadit InverseGalois(this Quadit value)
        {
            if (Check(value, "value") == 0) throw new System.DivideByZeroException();
            return value.Conjugate();
        }
        public static Quadit DivideGalois(this Quadit left, Quadit right)
        {
            Check(left, "left");
            return left.MultiplyGalois(right.InverseGalois());
        }
        /// <summary>Conjugate (the square in GF(4)): swaps Y with Z and keeps W and X.</summary>
        public static Quadit Conjugate(this Quadit value)
        {
            int x = Check(value, "value");
            return x == 2 ? Quadit.Z : x == 3 ? Quadit.Y : value;
        }

        /// <summary>
        /// Sign (+1 or -1) of the product of the quaternion units W = 1, X = i, Y = j, Z = k.
        /// The axis of the product is left.Xor(right).
        /// </summary>
        public static int QuaternionSign(this Quadit left, Quadit right)
        {
            int x = Check(left, "left"), y = Check(right, "right");
            // Bit 4x+y is set where the sign is negative: ii, ik, ji, jj, kj, kk.
            return (0xC6A0 >> (4 * x + y) & 1) == 0 ? 1 : -1;
        }
    }
}
