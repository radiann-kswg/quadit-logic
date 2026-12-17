# RadianN.QuaditLogic

Four-valued logic for plain C# / .NET. `Quadit` is an enum of four values (`W`, `X`, `Y`, `Z` = 0..3),
read as two bits: W 00, X 01, Y 10, Z 11. The high bit selects the pair (WX or YZ) and the low bit
the position inside the pair.

The operations fall into five views of the same four values:

- **Two by two**: `Not`, `And`, `Or`, `Xor`, `Nand`, `Nor`, `Xnor`, `Implies`, `High`, `Low`, `Partner`, `Opposite`
- **The chain** W < X < Y < Z: `Min`, `Max`, `Nmin`, `Nmax`, `Median`, and the Lukasiewicz, Goedel and Sugihara connectives
- **The ring mod 4**: `Turn`, `TurnBack`, `Add`, `Subtract`, `Negate`, `Multiply`
- **Belnap's four-valued logic**: `NotBelnap`, `Conflate`, `Consensus`, `Gullibility`
- **The field GF(4)**: `MultiplyGalois`, `InverseGalois`, `DivideGalois`, `Conjugate` (the sum is `Xor`; dividing by `W` throws `DivideByZeroException`)

Every table is in `docs/OPERATIONS.md` of the repository.

```csharp
using RadianN.Logic;

Quadit.X.And(Quadit.Y);                        // W: bit by bit (01 and 10)
Quadit.X.Or(Quadit.Y);                         // Z
Quadit.X.Min(Quadit.Y);                        // X: the order W < X < Y < Z
Quadit.X.Not();                                // Y: both bits flipped (3 - x)
Quadit.X.Partner();                            // W: the other value of the pair WX
Quadit.Z.Turn();                               // W: x + 1 (mod 4)
Quadit.Y.Multiply(Quadit.Y);                   // W: 2 * 2 = 0 (mod 4)
Quadit.Y.MultiplyGalois(Quadit.Y);             // Z: the field GF(4)
QuaditTruth.False.Consensus(QuaditTruth.True); // X (Neither)
```

What the four values stand for is not fixed by the package. `QuaditTruth.False`, `Neither`, `Both` and
`True` name them after Belnap's logic. Outside the logic, two more example readings are offered:

- Quaternion units 1, i, j, k: the axis of a product is `Xor` and its sign is `QuaternionSign`
  (`Quadit.X.QuaternionSign(Quadit.Y)` is +1 for i * j = k, and -1 the other way round).
- The four classical elements by Aristotle's qualities, in the order of his cycle:
  `QuaditElement.Fire` (hot, dry), `Air` (hot, moist), `Water` (cold, moist), `Brick` (cold, dry).
  `Brick` stands for the classical element earth: earth moulded and fired, so it is shaped, dry and
  earthen at once, and the name stays apart from the earth of the five phases.
  The high bit is cold, `Turn` changes one quality per step (fire, air, water, brick, fire),
  and `Opposite` gives the contrary element (fire and water, air and brick).

Targets .NET Standard 2.0, so it works on .NET Framework 4.6.1+, .NET Core 2.0+ and .NET 5+.
The source file is shared with the Unity package (`unity/Runtime/QuaditLogic.cs`).

MIT License — https://github.com/radiann-kswg/quadit-logic
