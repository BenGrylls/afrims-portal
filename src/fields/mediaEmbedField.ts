import type { Field } from 'payload'
import { parseSafeVideoEmbed } from '../lib/videoAllowlist'

// ฟิลด์มาตรฐานใช้ซ้ำในทุกส่วนของเว็บที่มีรูปภาพ, .mp4, .wav หรือลิงก์วิดีโอ YouTube/FB/TikTok
export const mediaEmbedGroup: Field = {
  name: 'mediaAttachment',
  label: 'สื่อประกอบ (รูปภาพ / วิดีโอ .mp4 / เสียง .wav / ลิงก์ YouTube, Facebook, TikTok)',
  type: 'group',
  fields: [
    {
      name: 'uploadedMedia',
      label: 'อัปโหลดไฟล์จากเครื่อง (รูปภาพ, .mp4, .wav)',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'externalVideoUrl',
      label: 'หรือวางลิงก์คลิปวิดีโอ (YouTube, Facebook, TikTok, Vimeo)',
      type: 'text',
      validate: (val?: string | null) => {
        if (!val || val.trim() === '') return true
        return parseSafeVideoEmbed(val)
          ? true
          : 'รองรับเฉพาะลิงก์จาก YouTube, Facebook, TikTok และ Vimeo เท่านั้นเพื่อความปลอดภัย'
      },
    },
  ],
}
