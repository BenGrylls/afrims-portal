import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import fs from 'node:fs/promises'
import path from 'node:path'
import os from 'node:os'
import sharp from 'sharp'
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3'

const execFileAsync = promisify(execFile)

const s3 = new S3Client({
  region: process.env.S3_REGION || 'ap-southeast-1',
  endpoint: process.env.S3_ENDPOINT,
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY || '',
    secretAccessKey: process.env.S3_SECRET_KEY || '',
  },
})

// แปลงไฟล์ PDF เป็นรูปภาพ .webp ทีละหน้าแล้วอัปโหลดขึ้น Object Storage อัตโนมัติ
export async function convertPdfBufferToPageImages(pdfBuffer: Buffer, docId: string): Promise<string[]> {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), `afrims-pdf-${docId}-`))
  const inputPdfPath = path.join(tmpDir, 'source.pdf')
  const outPrefix = path.join(tmpDir, 'page')

  try {
    await fs.writeFile(inputPdfPath, pdfBuffer)
    // แปลงสูงสุด 25 หน้า ความละเอียด 150 DPI ด้วย pdftoppm (ปลอดภัย ไม่ใช้ shell string)
    await execFileAsync('pdftoppm', ['-png', '-r', '150', '-l', '25', inputPdfPath, outPrefix])

    const files = (await fs.readdir(tmpDir)).filter(f => f.startsWith('page-') && f.endsWith('.png')).sort()
    const uploadedUrls: string[] = []

    for (let i = 0; i < files.length; i++) {
      const pngBuf = await fs.readFile(path.join(tmpDir, files[i]))
      const webpBuf = await sharp(pngBuf).webp({ quality: 84 }).toBuffer()
      const key = `pdf-pages/${docId}/page-${i + 1}.webp`

      await s3.send(
        new PutObjectCommand({
          Bucket: process.env.S3_BUCKET || 'afrims-media',
          Key: key,
          Body: webpBuf,
          ContentType: 'image/webp',
        }),
      )
      uploadedUrls.push(`${process.env.NEXT_PUBLIC_MEDIA_URL}/${key}`)
    }

    return uploadedUrls
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true })
  }
}
