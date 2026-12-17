# Run from the repository root: powershell -NoProfile -File tests/Test-QuaditLogic.ps1
$ErrorActionPreference = 'Stop'
$source = Get-Content -Raw -Encoding UTF8 -LiteralPath (Join-Path $PSScriptRoot '../unity/Runtime/QuaditLogic.cs')
Add-Type -TypeDefinition ($source + @'
namespace RadianN.Logic
{
    public static class QuaditLogicTests
    {
        public static int Run()
        {
            int[] high = { 0, 0, 1, 1 };
            int[] low = { 0, 1, 0, 1 };
            int[] partner = { 1, 0, 3, 2 };
            int[] opposite = { 2, 3, 0, 1 };
            int[] not = { 3, 2, 1, 0 };
            int[] turn = { 1, 2, 3, 0 };
            int[] turnBack = { 3, 0, 1, 2 };
            int[] negate = { 0, 3, 2, 1 };
            int[] notBelnap = { 3, 1, 2, 0 };
            int[] conflate = { 0, 2, 1, 3 };
            int[] conjugate = { 0, 1, 3, 2 };
            int[] inverseGalois = { 1, 3, 2 };
            int[,] and = { { 0, 0, 0, 0 }, { 0, 1, 0, 1 }, { 0, 0, 2, 2 }, { 0, 1, 2, 3 } };
            int[,] or = { { 0, 1, 2, 3 }, { 1, 1, 3, 3 }, { 2, 3, 2, 3 }, { 3, 3, 3, 3 } };
            int[,] xor = { { 0, 1, 2, 3 }, { 1, 0, 3, 2 }, { 2, 3, 0, 1 }, { 3, 2, 1, 0 } };
            int[,] nand = { { 3, 3, 3, 3 }, { 3, 2, 3, 2 }, { 3, 3, 1, 1 }, { 3, 2, 1, 0 } };
            int[,] nor = { { 3, 2, 1, 0 }, { 2, 2, 0, 0 }, { 1, 0, 1, 0 }, { 0, 0, 0, 0 } };
            int[,] xnor = { { 3, 2, 1, 0 }, { 2, 3, 0, 1 }, { 1, 0, 3, 2 }, { 0, 1, 2, 3 } };
            int[,] implies = { { 3, 3, 3, 3 }, { 2, 3, 2, 3 }, { 1, 1, 3, 3 }, { 0, 1, 2, 3 } };
            int[,] min = { { 0, 0, 0, 0 }, { 0, 1, 1, 1 }, { 0, 1, 2, 2 }, { 0, 1, 2, 3 } };
            int[,] max = { { 0, 1, 2, 3 }, { 1, 1, 2, 3 }, { 2, 2, 2, 3 }, { 3, 3, 3, 3 } };
            int[,] nmin = { { 3, 3, 3, 3 }, { 3, 2, 2, 2 }, { 3, 2, 1, 1 }, { 3, 2, 1, 0 } };
            int[,] nmax = { { 3, 2, 1, 0 }, { 2, 2, 1, 0 }, { 1, 1, 1, 0 }, { 0, 0, 0, 0 } };
            int[,] impliesLukasiewicz = { { 3, 3, 3, 3 }, { 2, 3, 3, 3 }, { 1, 2, 3, 3 }, { 0, 1, 2, 3 } };
            int[,] andLukasiewicz = { { 0, 0, 0, 0 }, { 0, 0, 0, 1 }, { 0, 0, 1, 2 }, { 0, 1, 2, 3 } };
            int[,] orLukasiewicz = { { 0, 1, 2, 3 }, { 1, 2, 3, 3 }, { 2, 3, 3, 3 }, { 3, 3, 3, 3 } };
            int[,] impliesGodel = { { 3, 3, 3, 3 }, { 0, 3, 3, 3 }, { 0, 1, 3, 3 }, { 0, 1, 2, 3 } };
            int[,] impliesSugihara = { { 3, 3, 3, 3 }, { 0, 2, 2, 3 }, { 0, 1, 2, 3 }, { 0, 0, 0, 3 } };
            int[,] add = { { 0, 1, 2, 3 }, { 1, 2, 3, 0 }, { 2, 3, 0, 1 }, { 3, 0, 1, 2 } };
            int[,] subtract = { { 0, 3, 2, 1 }, { 1, 0, 3, 2 }, { 2, 1, 0, 3 }, { 3, 2, 1, 0 } };
            int[,] multiply = { { 0, 0, 0, 0 }, { 0, 1, 2, 3 }, { 0, 2, 0, 2 }, { 0, 3, 2, 1 } };
            int[,] consensus = { { 0, 1, 0, 1 }, { 1, 1, 1, 1 }, { 0, 1, 2, 3 }, { 1, 1, 3, 3 } };
            int[,] gullibility = { { 0, 0, 2, 2 }, { 0, 1, 2, 3 }, { 2, 2, 2, 2 }, { 2, 3, 2, 3 } };
            int[,] multiplyGalois = { { 0, 0, 0, 0 }, { 0, 1, 2, 3 }, { 0, 2, 3, 1 }, { 0, 3, 1, 2 } };
            // DivideGalois: columns are the divisors X, Y, Z.
            int[,] divideGalois = { { 0, 0, 0 }, { 1, 3, 2 }, { 2, 1, 3 }, { 3, 2, 1 } };
            int[,] quaternionSign = { { 1, 1, 1, 1 }, { 1, -1, 1, -1 }, { 1, -1, -1, 1 }, { 1, 1, -1, -1 } };
            for (int i = 0; i < 4; i++)
            {
                Quadit a = (Quadit)i;
                Check("High", i, -1, a.High(), high[i]);
                Check("Low", i, -1, a.Low(), low[i]);
                Check("Partner", i, -1, a.Partner(), partner[i]);
                Check("Opposite", i, -1, a.Opposite(), opposite[i]);
                Check("Not", i, -1, a.Not(), not[i]);
                Check("Turn", i, -1, a.Turn(), turn[i]);
                Check("TurnBack", i, -1, a.TurnBack(), turnBack[i]);
                Check("Negate", i, -1, a.Negate(), negate[i]);
                Check("NotBelnap", i, -1, a.NotBelnap(), notBelnap[i]);
                Check("Conflate", i, -1, a.Conflate(), conflate[i]);
                Check("Conjugate", i, -1, a.Conjugate(), conjugate[i]);
                if (i > 0) Check("InverseGalois", i, -1, a.InverseGalois(), inverseGalois[i - 1]);
                for (int j = 0; j < 4; j++)
                {
                    Quadit b = (Quadit)j;
                    Check("And", i, j, a.And(b), and[i, j]);
                    Check("Or", i, j, a.Or(b), or[i, j]);
                    Check("Xor", i, j, a.Xor(b), xor[i, j]);
                    Check("Nand", i, j, a.Nand(b), nand[i, j]);
                    Check("Nor", i, j, a.Nor(b), nor[i, j]);
                    Check("Xnor", i, j, a.Xnor(b), xnor[i, j]);
                    Check("Implies", i, j, a.Implies(b), implies[i, j]);
                    Check("Min", i, j, a.Min(b), min[i, j]);
                    Check("Max", i, j, a.Max(b), max[i, j]);
                    Check("Nmin", i, j, a.Nmin(b), nmin[i, j]);
                    Check("Nmax", i, j, a.Nmax(b), nmax[i, j]);
                    Check("ImpliesLukasiewicz", i, j, a.ImpliesLukasiewicz(b), impliesLukasiewicz[i, j]);
                    Check("AndLukasiewicz", i, j, a.AndLukasiewicz(b), andLukasiewicz[i, j]);
                    Check("OrLukasiewicz", i, j, a.OrLukasiewicz(b), orLukasiewicz[i, j]);
                    Check("ImpliesGodel", i, j, a.ImpliesGodel(b), impliesGodel[i, j]);
                    Check("ImpliesSugihara", i, j, a.ImpliesSugihara(b), impliesSugihara[i, j]);
                    Check("Add", i, j, a.Add(b), add[i, j]);
                    Check("Subtract", i, j, a.Subtract(b), subtract[i, j]);
                    Check("Multiply", i, j, a.Multiply(b), multiply[i, j]);
                    Check("Consensus", i, j, a.Consensus(b), consensus[i, j]);
                    Check("Gullibility", i, j, a.Gullibility(b), gullibility[i, j]);
                    Check("MultiplyGalois", i, j, a.MultiplyGalois(b), multiplyGalois[i, j]);
                    if (j > 0) Check("DivideGalois", i, j, a.DivideGalois(b), divideGalois[i, j - 1]);
                    Check("QuaternionSign", i, j, (Quadit)(a.QuaternionSign(b) + 1), quaternionSign[i, j] + 1);
                    // Median with a constant third value is Min or Max; the middle argument can be anywhere.
                    Check("Median W", i, j, a.Median(b, Quadit.W), min[i, j]);
                    Check("Median Z", i, j, a.Median(Quadit.Z, b), max[i, j]);
                    Check("Median same", i, j, a.Median(b, b), j);
                }
            }
            if (QuaditTruth.False != Quadit.W || QuaditTruth.Neither != Quadit.X
                || QuaditTruth.Both != Quadit.Y || QuaditTruth.True != Quadit.Z
                || QuaditTruth.Neither.And(QuaditTruth.Both) != QuaditTruth.False
                || Quadit.X.Xor(Quadit.Y) != Quadit.Z || Quadit.X.QuaternionSign(Quadit.Y) != 1)
                throw new System.Exception("named values failed");
            // Fire hot-dry, air hot-moist, water cold-moist, brick (earth) cold-dry: the high bit is cold,
            // one Turn changes one quality, and Opposite is the contrary element.
            if (QuaditElement.Fire != Quadit.W || QuaditElement.Air != Quadit.X
                || QuaditElement.Water != Quadit.Y || QuaditElement.Brick != Quadit.Z
                || QuaditElement.Fire.High() != Quadit.W || QuaditElement.Water.High() != Quadit.X
                || QuaditElement.Fire.Turn() != QuaditElement.Air || QuaditElement.Brick.Turn() != QuaditElement.Fire
                || QuaditElement.Fire.Opposite() != QuaditElement.Water || QuaditElement.Air.Opposite() != QuaditElement.Brick
                || QuaditElement.Fire.Partner() != QuaditElement.Air || QuaditElement.Fire.Not() != QuaditElement.Brick)
                throw new System.Exception("element names failed");
            int tables = count;
            foreach (int bad in new[] { -1, 4 })
            {
                Rejects(delegate { ((Quadit)bad).High(); });
                Rejects(delegate { ((Quadit)bad).Low(); });
                Rejects(delegate { ((Quadit)bad).Partner(); });
                Rejects(delegate { ((Quadit)bad).Opposite(); });
                Rejects(delegate { ((Quadit)bad).Not(); });
                Rejects(delegate { ((Quadit)bad).Turn(); });
                Rejects(delegate { ((Quadit)bad).TurnBack(); });
                Rejects(delegate { ((Quadit)bad).Negate(); });
                Rejects(delegate { ((Quadit)bad).NotBelnap(); });
                Rejects(delegate { ((Quadit)bad).Conflate(); });
                Rejects(delegate { ((Quadit)bad).Conjugate(); });
                Rejects(delegate { ((Quadit)bad).InverseGalois(); });
                Rejects(delegate { Quadit.X.And((Quadit)bad); });
                Rejects(delegate { ((Quadit)bad).Or(Quadit.X); });
                Rejects(delegate { Quadit.X.Xor((Quadit)bad); });
                Rejects(delegate { ((Quadit)bad).Nand(Quadit.X); });
                Rejects(delegate { Quadit.X.Nor((Quadit)bad); });
                Rejects(delegate { ((Quadit)bad).Xnor(Quadit.X); });
                Rejects(delegate { Quadit.X.Implies((Quadit)bad); });
                Rejects(delegate { ((Quadit)bad).Min(Quadit.X); });
                Rejects(delegate { Quadit.X.Max((Quadit)bad); });
                Rejects(delegate { ((Quadit)bad).Nmin(Quadit.X); });
                Rejects(delegate { Quadit.X.Nmax((Quadit)bad); });
                Rejects(delegate { ((Quadit)bad).ImpliesLukasiewicz(Quadit.X); });
                Rejects(delegate { Quadit.X.AndLukasiewicz((Quadit)bad); });
                Rejects(delegate { ((Quadit)bad).OrLukasiewicz(Quadit.X); });
                Rejects(delegate { Quadit.X.ImpliesGodel((Quadit)bad); });
                Rejects(delegate { ((Quadit)bad).ImpliesSugihara(Quadit.X); });
                Rejects(delegate { Quadit.X.ImpliesSugihara((Quadit)bad); });
                Rejects(delegate { Quadit.X.Median(Quadit.X, (Quadit)bad); });
                Rejects(delegate { ((Quadit)bad).Add(Quadit.X); });
                Rejects(delegate { Quadit.X.Subtract((Quadit)bad); });
                Rejects(delegate { ((Quadit)bad).Multiply(Quadit.X); });
                Rejects(delegate { Quadit.X.Consensus((Quadit)bad); });
                Rejects(delegate { ((Quadit)bad).Gullibility(Quadit.X); });
                Rejects(delegate { Quadit.X.MultiplyGalois((Quadit)bad); });
                Rejects(delegate { ((Quadit)bad).DivideGalois(Quadit.X); });
                Rejects(delegate { Quadit.X.DivideGalois((Quadit)bad); });
                Rejects(delegate { ((Quadit)bad).QuaternionSign(Quadit.X); });
                Rejects(delegate { Quadit.X.QuaternionSign((Quadit)bad); });
            }
            for (int i = 0; i < 4; i++) DividesByZero(delegate { ((Quadit)i).DivideGalois(Quadit.W); });
            DividesByZero(delegate { Quadit.W.InverseGalois(); });
            return tables;
        }

        private static int count;

        private static void Check(string op, int i, int j, Quadit actual, int expected)
        {
            count++;
            if ((int)actual != expected)
                throw new System.Exception(string.Format("{0} failed at [{1},{2}]", op, i, j));
        }

        private static void DividesByZero(System.Action action)
        {
            try { action(); }
            catch (System.DivideByZeroException) { return; }
            throw new System.Exception("A division by W (0) was accepted");
        }

        private static void Rejects(System.Action action)
        {
            try { action(); }
            catch (System.ArgumentOutOfRangeException) { return; }
            throw new System.Exception("An out-of-range value was accepted");
        }
    }
}
'@) -Language CSharp
$count = [RadianN.Logic.QuaditLogicTests]::Run()
Write-Output "Passed all $count quadit cases."
# The C# version of the cheatsheat tests, in a child process (the body .cs cannot be added twice to one session).
powershell -NoProfile -File (Join-Path $PSScriptRoot '../cheatsheat/tests/Test-QuaditRadix.ps1')
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
