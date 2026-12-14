@echo off
setlocal
cd /d "%~dp0"
title Anime Club Points
echo Keep this window open while editing data\points.xlsx.
powershell.exe -NoProfile -Command "$ErrorActionPreference='Stop'; $previous=$null; $opened=$false; $source=Join-Path (Get-Location) 'data\points.xlsx'; $dest=Join-Path (Get-Location) 'data\local-points.js'; if (!(Test-Path -LiteralPath $source)) {throw 'Missing data/points.xlsx'}; while ($true) {try {$stream=[IO.File]::Open($source,'Open','Read',[IO.FileShare]::ReadWrite -bor [IO.FileShare]::Delete); try {$mem=New-Object IO.MemoryStream; $stream.CopyTo($mem); $value=[Convert]::ToBase64String($mem.ToArray()); $mem.Dispose()} finally {$stream.Dispose()}; if ($value -ne $previous) {$tmp=$dest+'.tmp'; [IO.File]::WriteAllText($tmp,('window.localBook='+[char]39+$value+[char]39+';')); if ([IO.File]::Exists($dest)) {[IO.File]::Replace($tmp,$dest,($tmp+'.bak')); [IO.File]::Delete($tmp+'.bak')} else {[IO.File]::Move($tmp,$dest)}; $previous=$value}; if (!$opened) {Start-Process -FilePath (Join-Path (Get-Location) 'index.html'); $opened=$true}} catch {Write-Host $_.Exception.Message}; Start-Sleep -Seconds 1}"
if errorlevel 1 pause
