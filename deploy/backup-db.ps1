# Automated PostgreSQL Backup & Recovery Integrity Verification - SIPeKaK (Oultra29)
$ErrorActionPreference = "Stop"
$root = "D:\Belajar\SIPeKaK"
$backupDir = "$root\backups"
New-Item -ItemType Directory -Path $backupDir -Force | Out-Null

# Baca DATABASE_URL dari backend\.env
$envFile = "$root\backend\.env"
$dbUrlLine = Get-Content $envFile | Where-Object { $_ -match "^DATABASE_URL=" } | Select-Object -First 1
if (-not $dbUrlLine) { throw "DATABASE_URL tidak ditemukan di $envFile" }
$dbUrl = ($dbUrlLine -replace "^DATABASE_URL=", "").Trim('"').Trim("'")
# Hapus parameter query (?schema=public) agar kompatibel dengan pg_dump
$cleanDbUrl = $dbUrl -replace "\?.*$", ""

$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$dumpFile = "$backupDir\sipekak_db_$timestamp.dump"

Write-Host "[Oultra29] Memulai backup database SIPeKaK..." -ForegroundColor Cyan
pg_dump "$cleanDbUrl" -Fc -f "$dumpFile"

# Uji Integritas & Simulasi Recovery List (pg_restore --list)
Write-Host "[Oultra29] Memverifikasi integritas arsip backup (pg_restore --list)..." -ForegroundColor Cyan
$toc = pg_restore --list "$dumpFile"
if (-not $toc -or $toc.Count -lt 5) {
    throw "Verifikasi integritas backup gagal! File arsip kosong atau korup."
}

$sizeKb = [math]::Round((Get-Item $dumpFile).Length / 1KB, 2)
Write-Host "[Oultra29] Backup & verifikasi recovery SUKSES: $dumpFile ($sizeKb KB, $($toc.Count) objek DB)" -ForegroundColor Green

# Retensi: Hapus backup lebih lama dari 30 hari
Get-ChildItem $backupDir -Filter "sipekak_db_*.dump" | Where-Object { $_.LastWriteTime -lt (Get-Date).AddDays(-30) } | Remove-Item -Force
