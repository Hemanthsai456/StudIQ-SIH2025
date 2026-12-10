# Generates gitignored js/config/env.local.js from .env
param(
    [string]$EnvPath = ".env",
    [string]$OutPath = "js/config/env.local.js"
)

if (-not (Test-Path $EnvPath)) {
    Write-Error "Missing $EnvPath. Copy .env.example to .env and fill in your keys."
    exit 1
}

$vars = @{}
Get-Content $EnvPath | ForEach-Object {
    $line = $_.Trim()
    if (-not $line -or $line.StartsWith("#")) { return }
    $idx = $line.IndexOf("=")
    if ($idx -gt 0) {
        $key = $line.Substring(0, $idx).Trim()
        $val = $line.Substring($idx + 1).Trim()
        if ($val -eq "YOUR_API_KEY" -or $val -eq "your_firebase_api_key_here") { $val = "" }
        $vars[$key] = $val
    }
}

$json = $vars | ConvertTo-Json -Depth 2
$content = @"
// Auto-generated from .env by scripts/build-env.ps1 (Gitignored - Do Not Commit)
window.__ENV__ = $json;
"@

Set-Content -Path $OutPath -Value $content -Encoding UTF8
Write-Output "Generated $OutPath from $EnvPath"
