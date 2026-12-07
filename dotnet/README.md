# Radiann.QuaditLogic

Four-valued logic for plain C# / .NET. `Quadit` is an enum of four values (`W`, `X`, `Y`, `Z` = 0..3),
read as two bits: W 00, X 01, Y 10, Z 11. The high bit selects the pair (WX or YZ) and the low bit
the position inside the pair.

What the four values stand for is not fixed by the package. The components w, x, y, z of a quaternion
(a pair of complex numbers, w + xi and y + zi), Belnap's false / neither / both / true, four degrees
from false to true, and four directions on a ring are all example readings; the operation tables are
the same under any of them. `QuaditTruth.False`, `Neither`, `Both` and `True` are other names for
`W`, `X`, `Y` and `Z`.

```csharp
using Radiann.Logic;

Quadit.X.And(Quadit.Y);                        // W: bit by bit (01 and 10)
Quadit.X.Or(Quadit.Y);                         // Z
Quadit.X.Xor(Quadit.Y);                        // Z: also the axis of i * j = k
Quadit.X.QuaternionSign(Quadit.Y);             // +1 (and -1 for Y, X: j * i = -k)
Quadit.X.Not();                                // Y: both bits flipped (3 - x)
Quadit.X.Partner();                            // W: the other value of the pair WX
Quadit.X.Min(Quadit.Y);                        // X: the order W < X < Y < Z
Quadit.Z.Turn();                               // W: x + 1 (mod 4)
Quadit.Y.Multiply(Quadit.Y);                   // W: 2 * 2 = 0 (mod 4)
Quadit.Y.MultiplyGalois(Quadit.Y);             // Z: the field GF(4)
QuaditTruth.False.Consensus(QuaditTruth.True); // X (Neither)
```

The operations fall into six views of the same four values: two by two (`Not`, `And`, `Or`, `Xor`, `Nand`,
`Nor`, `Xnor`, `Implies`, `High`, `Low`, `Partner`, `Opposite`), the chain (`Min`, `Max`, the Lukasiewicz
and Goedel connectives, `Median`), the ring mod 4 (`Turn`, `TurnBack`, `Add`, `Subtract`, `Negate`,
`Multiply`), Belnap's logic (`NotBelnap`, `Conflate`, `Consensus`, `Gullibility`), the field GF(4)
(`MultiplyGalois`, `InverseGalois`, `DivideGalois`, `Conjugate`; the sum is `Xor`; dividing by `W`
throws `DivideByZeroException`) and the quaternion units (`QuaternionSign`). Every table is in
`docs/OPERATIONS.md` of the repository.

Targets .NET Standard 2.0, so it works on .NET Framework 4.6.1+, .NET Core 2.0+ and .NET 5+.
The source file is shared with the Unity package (`unity/Runtime/QuaditLogic.cs`).

MIT License — https://github.com/radiann-kswg/quadit-logic
