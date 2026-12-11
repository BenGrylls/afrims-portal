import React from 'react'
import { RichText } from '@payloadcms/richtext-lexical/react'

/** แสดงเนื้อหา Rich Text (Lexical) จาก CMS — คืน null ถ้าไม่มีเนื้อหา */
export function Rich({ data }: { data?: any }) {
  const hasContent = data?.root?.children?.some((n: any) => n?.children?.length || n?.type === 'upload')
  if (!hasContent) return null
  return (
    <div className="rich">
      <RichText data={data} />
    </div>
  )
}
