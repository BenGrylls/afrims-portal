# Creates sync.txt + src.zip to upload to Claude.  Run from the project root:  .\tools\sync.ps1
# NOTE: keep this file ASCII-only (Windows PowerShell 5.1 misreads Thai in files without a BOM).
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

git fetch | Out-Null

if (git status --porcelain) {
  Write-Warning "You have uncommitted files. src.zip will NOT include them - commit or stash first."
}

$branch = git rev-parse --abbrev-ref HEAD
$out = @()
$out += "branch: $branch"
$out += "--- log (last 15) ---"
$out += git -c core.quotepath=false log --oneline -15
$out += "--- status ---"
$out += git -c core.quotepath=false status
$out += "--- ahead/behind origin/main (left = ours not pushed, right = theirs we do not have) ---"
$out += git rev-list --left-right --count "HEAD...origin/main"
$out += "--- files different from origin/main ---"
$out += git -c core.quotepath=false diff --stat origin/main
$out | Out-File -FilePath sync.txt -Encoding utf8

git archive -o src.zip HEAD src package.json tailwind.config.ts HANDOFF.md
Write-Host "Done: sync.txt and src.zip created. Upload both files to Claude."