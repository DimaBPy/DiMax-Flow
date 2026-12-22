# DiMaxFlow, based on TwinDesk (GPL-3.0; see LICENSE).
# Do not remove any block rules or change the network's trust category.
param(
  [Parameter(Mandatory = $true)][string]$Exe,
  [string]$PublicIndexes = '',
  [switch]$Blocked
)
$ErrorActionPreference = 'Stop'
if ($Blocked) { throw 'An explicit Windows Firewall block is in force; it was not changed.' }
$exeFile = Get-Item -LiteralPath $Exe -ErrorAction Stop
if ($exeFile.Name -ne 'DiMaxFlow.exe') { throw 'Expected the installed DiMaxFlow executable.' }
foreach ($transport in @(@{Protocol='TCP'; Port=47900}, @{Protocol='UDP'; Port=47901})) {
  $label = "DiMaxFlow ($($transport.Protocol) $($transport.Port))"
  $existing = Get-NetFirewallRule -DisplayName $label -ErrorAction SilentlyContinue |
    Get-NetFirewallApplicationFilter | Where-Object { $_.Program -eq $exeFile.FullName }
  if (-not $existing) {
    New-NetFirewallRule -DisplayName $label -Direction Inbound -Action Allow -Protocol $transport.Protocol -LocalPort $transport.Port -Program $exeFile.FullName -Profile Domain,Private | Out-Null
  }
}
