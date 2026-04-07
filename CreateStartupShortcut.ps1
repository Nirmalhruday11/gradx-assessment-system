# PowerShell script to create a startup shortcut for the GradX Assessment System
$TargetFile = "c:\Users\PC\Downloads\assessment-system-master\LaunchSystem.bat"
$ShortcutFile = "$env:APPDATA\Microsoft\Windows\Start Menu\Programs\Startup\AssessmentSystemLauncher.lnk"

echo "Creating startup shortcut..."

$WScriptShell = New-Object -ComObject WScript.Shell
$Shortcut = $WScriptShell.CreateShortcut($ShortcutFile)
$Shortcut.TargetPath = "$TargetFile"
$Shortcut.WorkingDirectory = "c:\Users\PC\Downloads\assessment-system-master"
$Shortcut.WindowStyle = 1 # Normal window so user can see it started
$Shortcut.Save()

echo "Done! The Assessment System will now start automatically when you log in."
echo "You can find the shortcut here: $ShortcutFile"
pause
