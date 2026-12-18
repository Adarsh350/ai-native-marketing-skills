# Weekly Origami health check. Registered as Scheduled Task "OrigamiWeeklyHealth"
# (Mondays 09:03, runs late if the machine was asleep).
# Appends every report to ~\origami-health.log; writes ORIGAMI-ALERT.txt to the
# Desktop ONLY when anomalies are found (campaign state drift, unworked replies).
# Remove with: Unregister-ScheduledTask -TaskName OrigamiWeeklyHealth -Confirm:$false
$ErrorActionPreference = 'Continue'
$env:NODE_OPTIONS = '--use-system-ca'   # scheduler env has no shell profile; Node needs the Windows CA store
$scripts = Split-Path -Parent $MyInvocation.MyCommand.Path
$log = Join-Path $env:USERPROFILE 'origami-health.log'
$out = & "C:\Program Files\nodejs\node.exe" (Join-Path $scripts 'health.mjs') 2>&1 | Out-String
$code = $LASTEXITCODE
$stamp = Get-Date -Format 'yyyy-MM-dd HH:mm'
Add-Content -Path $log -Value "===== $stamp (exit $code) =====`r`n$out" -Encoding utf8
if ($code -ne 0) {
  $alert = Join-Path "$env:USERPROFILE\Desktop" 'ORIGAMI-ALERT.txt'
  Set-Content -Path $alert -Encoding utf8 -Value "Origami weekly health check flagged anomalies ($stamp):`r`n`r`n$out`r`nFull log: $log`r`nDelete this file after acting on it."
}
