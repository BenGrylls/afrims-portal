import { redirect } from 'next/navigation'

export default async function AboutIndexPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  redirect(`/${locale === 'en' ? 'en' : 'th'}/about/history`)
}