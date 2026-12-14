# Run from the repository root: powershell -NoProfile -File cheatsheat/tests/Test-QuaditRadix.ps1
# The C# version of cheatsheat/tests/radix.test.mjs. The same test source also runs on .NET:
#   dotnet run --project cheatsheat/tests/QuaditRadix.Tests.csproj
$ErrorActionPreference = 'Stop'
$files = '../../unity/Runtime/QuaditLogic.cs', '../csharp/QuaditRadix.cs', 'QuaditRadixTests.cs'
$sources = $files | ForEach-Object { Get-Content -Raw -Encoding UTF8 -LiteralPath (Join-Path $PSScriptRoot $_) }
Add-Type -TypeDefinition ($sources -join "`n") -ReferencedAssemblies System.Numerics, System.Core
[RadianN.Cheatsheat.QuaditRadixTests]::Run()
