# One-time install of the weekly Origami health check (Mondays 09:03, catches up
# if the laptop was asleep). Paste into PowerShell once:
#   powershell -ExecutionPolicy Bypass -File "C:\Users\JobSearch\.claude\skills\origami\modes\origami-ops\scripts\install-weekly-task.ps1"
# Remove anytime with:
#   Unregister-ScheduledTask -TaskName OrigamiWeeklyHealth -Confirm:$false
$action = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument '-NoProfile -NonInteractive -WindowStyle Hidden -ExecutionPolicy Bypass -File "C:\Users\JobSearch\.claude\skills\origami\modes\origami-ops\scripts\weekly-check.ps1"'
$trigger = New-ScheduledTaskTrigger -Weekly -DaysOfWeek Monday -At 09:03
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable
Register-ScheduledTask -TaskName 'OrigamiWeeklyHealth' -Action $action -Trigger $trigger -Settings $settings -Description 'Weekly Origami campaign health check (free API reads only, spends nothing). Logs to ~\origami-health.log; writes Desktop ORIGAMI-ALERT.txt on anomalies.'
Write-Host 'Installed. Test it now with: Start-ScheduledTask -TaskName OrigamiWeeklyHealth; then check ~\origami-health.log'
