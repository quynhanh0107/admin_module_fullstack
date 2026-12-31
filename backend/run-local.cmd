@echo off
setlocal
cd /d "%~dp0" || exit /b 1
set "SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5433/rbac_db"
set "SPRING_DATASOURCE_USERNAME=admin"
set "SPRING_DATASOURCE_PASSWORD="
powershell.exe -NoProfile -Command ^
  "$ErrorActionPreference = 'Stop';" ^
  "$file = Join-Path $env:LOCALAPPDATA 'ModuleAdmin\postgres-admin.xml';" ^
  "if (Test-Path -LiteralPath $file) { $password = Import-Clixml -LiteralPath $file } else { $password = Read-Host 'Local PostgreSQL password for admin' -AsSecureString };" ^
  "if (!$password -or !$password.Length) { Write-Host 'No password entered. Startup cancelled.'; exit 1 };" ^
  "$env:SPRING_DATASOURCE_PASSWORD = [System.Net.NetworkCredential]::new('', $password).Password;" ^
  "if (!$env:JWT_SECRET) { $key = New-Object byte[] 32; [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($key); $env:JWT_SECRET = [Convert]::ToBase64String($key) };" ^
  "mvn.cmd spring-boot:run; exit $LASTEXITCODE"
exit /b %errorlevel%
