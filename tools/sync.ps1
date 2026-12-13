# สร้างชุดข้อมูลสำหรับส่งให้ Claude: sync.txt + src.zip  (รันที่รากโปรเจกต์: .\tools\sync.ps1)
$ErrorActionPreference = 'Stop'
git fetch | Out-Null

if (git status --porcelain) {
  Write-Warning "มีไฟล์ที่ยังไม่ได้คอมมิต — src.zip จะไม่รวมไฟล์เหล่านั้น ให้คอมมิตหรือ stash ก่อน"
}

$branch = git rev-parse --abbrev-ref HEAD
$out = @()
$out += "branch: $branch"
$out += "--- log (ล่าสุด 15) ---"
$out += git log --oneline -15
$out += "--- status ---"
$out += git status
$out += "--- ahead/behind origin/main (ซ้าย=ที่เราเพิ่ม ขวา=ที่เรายังไม่มี) ---"
$out += git rev-list --left-right --count "HEAD...origin/main"
$out += "--- ไฟล์ที่ต่างจาก origin/main ---"
$out += git diff --stat origin/main
$out | Out-File -FilePath sync.txt -Encoding utf8

git archive -o src.zip HEAD src package.json tailwind.config.ts HANDOFF.md
Write-Host "เสร็จแล้ว: sync.txt และ src.zip — อัปโหลดทั้งสองไฟล์ให้ Claude"
