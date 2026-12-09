export interface SafeEmbedResult {
  provider: 'youtube' | 'facebook' | 'tiktok' | 'vimeo'
  embedUrl: string
  originalUrl: string
}

// แปลง URL โซเชียลเป็น Embed URL ที่ปลอดภัย (ไม่รับ <iframe> ดิบจากผู้ใช้เพื่อป้องกัน XSS)
export function parseSafeVideoEmbed(rawUrl?: string | null): SafeEmbedResult | null {
  if (!rawUrl) return null
  const url = rawUrl.trim()

  // 1. YouTube (ใช้ youtube-nocookie.com เพื่อลดการเก็บคุกกี้ตามหลัก PDPA)
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/)
  if (yt) {
    return {
      provider: 'youtube',
      embedUrl: `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0`,
      originalUrl: url,
    }
  }

  // 2. Facebook Video / Reels / fb.watch
  if (/^https:\/\/(www\.|web\.)?(facebook\.com|fb\.watch)\//i.test(url)) {
    return {
      provider: 'facebook',
      embedUrl: `https://www.facebook.com/plugins/video.php?show_text=false&href=${encodeURIComponent(url)}`,
      originalUrl: url,
    }
  }

  // 3. TikTok Video
  const tt = url.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/i) || url.match(/tiktok\.com\/embed\/v2\/(\d+)/i)
  if (tt) {
    return {
      provider: 'tiktok',
      embedUrl: `https://www.tiktok.com/embed/v2/${tt[1]}`,
      originalUrl: url,
    }
  }

  // 4. Vimeo
  const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/i)
  if (vm) {
    return {
      provider: 'vimeo',
      embedUrl: `https://player.vimeo.com/video/${vm[1]}`,
      originalUrl: url,
    }
  }

  return null
}
