$ErrorActionPreference = 'Stop'
$root = Join-Path $PSScriptRoot '..'
$body = Get-Content -Raw -Encoding UTF8 (Join-Path $root 'unity/Runtime/QuaditLogic.cs')
$radix = Get-Content -Raw -Encoding UTF8 (Join-Path $root 'cheatsheat/csharp/QuaditRadix.cs')
$tests = Get-Content -Raw -Encoding UTF8 (Join-Path $root 'cheatsheat/tests/QuaditRadixTests.cs')
$m = $args[0]; $from, $to = $m -split '=>', 2
if (-not $radix.Contains($from)) { Write-Output "NOT FOUND: $from"; exit 2 }
$radix = $radix.Replace($from, $to)
Add-Type -TypeDefinition (@($body, $radix, $tests) -join "`n") -ReferencedAssemblies System.Numerics, System.Core
try { [RadianN.Cheatsheat.QuaditRadixTests]::Run(); Write-Output "PASSED (mutation not caught)" } catch { Write-Output ("FAILED as expected: " + $_.Exception.InnerException.Message) }
