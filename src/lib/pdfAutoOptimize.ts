import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import fs from 'node:fs/promises'
import fsSync from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

const execFileAsync = promisify(execFile)

function findGhostscriptBin(): string | null {
  if (process.platform !== 'win32') return 'gs'
  const roots = [
    process.env.ProgramFiles || 'C:\\Program Files',
    process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)',
  ]
  for (const root of roots) {
    const gsRoot = path.join(root, 'gs')
    if (!fsSync.existsSync(gsRoot)) continue
    try {
      const dirs = fsSync.readdirSync(gsRoot).sort().reverse()
      for (const d of dirs) {
        const bin = path.join(gsRoot, d, 'bin', 'gswin64c.exe')
        if (fsSync.existsSync(bin)) return bin
      }
    } catch {
      // ignore
    }
  }
  return 'gswin64c'
}

export async function optimizePdfAndCover(
  mediaId: string | number,
  filename: string,
): Promise<{ coverUrl?: string; webPdfUrl?: string }> {
  const gsBin = findGhostscriptBin()
  if (!gsBin) return {}

  const candidates = [
    path.join(process.cwd(), 'media', filename),
    path.join(process.cwd(), 'public', 'media', filename),
  ]
  const inputPath = candidates.find((p) => fsSync.existsSync(p))
  if (!inputPath) return {}

  const cacheDir = path.join(process.cwd(), 'public', 'pdf-cache')
  await fs.mkdir(cacheDir, { recursive: true })

  const safeId = String(mediaId).replace(/[^a-zA-Z0-9_-]/g, '')
  const tmpPng = path.join(cacheDir, `cover-${safeId}.png`)
  const coverWebp = path.join(cacheDir, `cover-${safeId}.webp`)
  const webPdf = path.join(cacheDir, `web-${safeId}.pdf`)

  const result: { coverUrl?: string; webPdfUrl?: string } = {}

  // 1. แคปหน้าแรกเป็นภาพปก WebP ขนาดเล็ก (~30-50 KB)
  try {
    await execFileAsync(gsBin, [
      '-dNOPAUSE',
      '-dBATCH',
      '-dSAFER',
      '-sDEVICE=png16m',
      '-r130',
      '-dFirstPage=1',
      '-dLastPage=1',
      `-sOutputFile=${tmpPng}`,
      inputPath,
    ])
    await sharp(tmpPng).resize({ width: 520, withoutEnlargement: true }).webp({ quality: 82 }).toFile(coverWebp)
    await fs.unlink(tmpPng).catch(() => {})
    result.coverUrl = `/pdf-cache/cover-${safeId}.webp`
  } catch (err) {
    console.warn('[pdfAutoOptimize] cover generation skipped:', err)
  }

  // 2. บีบอัด PDF สำหรับเปิดอ่านไว (Fast Web View) โดยเก็บไฟล์ต้นฉบับไว้สำหรับดาวน์โหลด
  try {
    await execFileAsync(gsBin, [
      '-sDEVICE=pdfwrite',
      '-dCompatibilityLevel=1.4',
      '-dPDFSETTINGS=/ebook',
      '-dNOPAUSE',
      '-dQUIET',
      '-dBATCH',
      '-dSAFER',
      '-dFastWebView=true',
      `-sOutputFile=${webPdf}`,
      inputPath,
    ])
    result.webPdfUrl = `/pdf-cache/web-${safeId}.pdf`
  } catch (err) {
    console.warn('[pdfAutoOptimize] web PDF compression skipped:', err)
  }

  return result
}