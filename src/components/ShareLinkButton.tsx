'use client'

import React, { useEffect, useState } from 'react'

type ShareLinkButtonProps = {
  locale: 'th' | 'en'
  title?: string
}

export function ShareLinkButton({ locale, title }: ShareLinkButtonProps) {
  const [copied, setCopied] = useState(false)
  const [canShare, setCanShare] = useState(false)

  useEffect(() => {
    setCanShare(typeof navigator !== 'undefined' && typeof navigator.share === 'function')
  }, [])

  const copyLabel = locale === 'th' ? 'คัดลอกลิงก์' : 'Copy link'
  const copiedLabel = locale === 'th' ? 'คัดลอกลิงก์แล้ว' : 'Link copied'
  const shareLabel = locale === 'th' ? 'แชร์ข่าวนี้' : 'Share'

  const handleCopy = async () => {
    const url = window.location.href
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      const textarea = document.createElement('textarea')
      textarea.value = url
      textarea.style.position = 'fixed'
      textarea.style.opacity = '0'
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  const handleShare = async () => {
    try {
      await navigator.share({
        title: title || document.title,
        url: window.location.href,
      })
    } catch {
      // ผู้ใช้กดยกเลิกหน้าต่างแชร์
    }
  }

  return (
    <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:items-center">
      {canShare && (
        <button
          type="button"
          onClick={handleShare}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:w-auto"
        >
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="18" cy="5" r="3" />
            <circle cx="6" cy="12" r="3" />
            <circle cx="18" cy="19" r="3" />
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
          </svg>
          <span>{shareLabel}</span>
        </button>
      )}

      <button
        type="button"
        onClick={handleCopy}
        aria-live="polite"
        className={`inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:w-auto ${
          copied
            ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
            : 'border-line bg-surface text-ink hover:border-brand hover:text-brand'
        }`}
      >
        {copied ? (
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        ) : (
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
          </svg>
        )}
        <span>{copied ? copiedLabel : copyLabel}</span>
      </button>
    </div>
  )
}