'use client'
import React, { useEffect, useState } from 'react'

export function SplashModal({ splash, locale = 'th' }: { splash: any; locale?: string }) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!splash?.enabled) {
      setOpen(false)
      return
    }

    // ตรวจสอบช่วงเวลาเปิด-ปิดอัตโนมัติ (ถ้ามีการตั้งวันที่ไว้)
    const now = new Date()
    if (splash.startDate && new Date(splash.startDate) > now) return
    if (splash.endDate) {
      const end = new Date(splash.endDate)
      end.setHours(23, 59, 59, 999)
      if (now > end) return
    }

    const posterObj = typeof splash.posterImage === 'object' ? splash.posterImage : null
    const hasContent = Boolean(posterObj?.url || splash.headline || splash.subheadline)
    if (!hasContent) return

    const versionKey = `afrims_splash_${posterObj?.id || ''}_${splash.headline || ''}`
    if (splash.displayFrequency === 'once_per_session') {
      try {
        if (sessionStorage.getItem(versionKey) === 'dismissed') return
      } catch {}
    }

    setOpen(true)
  }, [splash])

  useEffect(() => {
    if (!open) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const handleClose = () => {
    const posterObj = typeof splash?.posterImage === 'object' ? splash.posterImage : null
    const versionKey = `afrims_splash_${posterObj?.id || ''}_${splash?.headline || ''}`
    if (splash?.displayFrequency === 'once_per_session') {
      try {
        sessionStorage.setItem(versionKey, 'dismissed')
      } catch {}
    }
    setOpen(false)
  }

  if (!open || !splash) return null

  const posterObj = typeof splash.posterImage === 'object' ? splash.posterImage : null
  const closeLabel = locale === 'en' ? 'Close' : 'ปิด'
  const theme = splash.occasionTheme || 'royal_gold'

  const themeStyles: Record<string, { cardBg: string; border: string; titleColor: string; btnBg: string; btnText: string }> = {
    royal_gold: {
      cardBg: 'radial-gradient(circle at center, #2b2110 0%, #171209 100%)',
      border: '#d4a017',
      titleColor: '#fde68a',
      btnBg: '#f59e0b',
      btnText: '#111827',
    },
    mourning: {
      cardBg: 'radial-gradient(circle at center, #2c2c2c 0%, #141414 100%)',
      border: '#a8996e',
      titleColor: '#f8fafc',
      btnBg: '#f59e0b',
      btnText: '#111827',
    },
    afrims_green: {
      cardBg: 'radial-gradient(circle at center, #164a26 0%, #081c0f 100%)',
      border: '#d4a017',
      titleColor: '#fde68a',
      btnBg: '#d4a017',
      btnText: '#081c0f',
    },
  }

  const currentStyle = themeStyles[theme] || themeStyles.royal_gold
  const btnText = splash.enterButtonText || (locale === 'en' ? 'Enter Website' : 'เข้าสู่เว็บไซต์')

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={splash.headline || (locale === 'en' ? 'Special announcement' : 'ประกาศวันสำคัญ')}
      onClick={handleClose}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        backgroundColor: 'rgba(10, 18, 24, 0.86)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '20px 16px',
        overflowY: 'auto',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 860,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 20,
        }}
      >
        <button
          type="button"
          onClick={handleClose}
          aria-label={closeLabel}
          style={{ alignSelf: 'flex-end', minWidth: 44, minHeight: 44, borderRadius: 999, border: '1.5px solid rgba(255,255,255,.6)', background: 'rgba(0,0,0,.4)', color: '#fff', fontSize: 20, cursor: 'pointer' }}
        >
          <span aria-hidden="true">✕</span>
        </button>

        {/* กรอบแสดงภาพแบนเนอร์หรือข้อความวันสำคัญ (ขอบทองเหมือนต้นแบบ) */}
        <div
          style={{
            width: '100%',
            background: currentStyle.cardBg,
            border: `1.5px solid ${currentStyle.border}`,
            borderRadius: 14,
            boxShadow: '0 25px 65px rgba(0, 0, 0, 0.65)',
            overflow: 'hidden',
            textAlign: 'center',
          }}
        >
          {posterObj?.url && (
            <img
              src={posterObj.url}
              alt={splash.headline || posterObj.alt || 'ภาพวันสำคัญ'}
              style={{
                display: 'block',
                width: '100%',
                maxHeight: splash.headline ? '54vh' : '72vh',
                objectFit: 'contain',
                margin: '0 auto',
              }}
            />
          )}

          {(splash.headline || splash.subheadline || splash.signOffText) && (
            <div style={{ padding: posterObj?.url ? '20px 28px 26px' : '48px 32px' }}>
              {splash.headline && (
                <h2
                  style={{
                    margin: '0 0 12px',
                    fontSize: 'clamp(1.6rem, 3.2vw, 2.35rem)',
                    fontWeight: 700,
                    color: currentStyle.titleColor,
                    lineHeight: 1.35,
                  }}
                >
                  {splash.headline}
                </h2>
              )}
              {splash.subheadline && (
                <p
                  style={{
                    margin: '0 auto 18px',
                    maxWidth: 680,
                    fontSize: 'clamp(1rem, 1.8vw, 1.18rem)',
                    color: '#f1f5f9',
                    whiteSpace: 'pre-line',
                    lineHeight: 1.65,
                  }}
                >
                  {splash.subheadline}
                </p>
              )}
              {splash.signOffText && (
                <>
                  <div
                    aria-hidden="true"
                    style={{
                      width: 160,
                      height: 1,
                      margin: '18px auto',
                      background: `linear-gradient(90deg, transparent, ${currentStyle.border}, transparent)`,
                    }}
                  />
                  <p
                    style={{
                      margin: 0,
                      fontSize: '0.96rem',
                      color: '#cbd5e1',
                      whiteSpace: 'pre-line',
                      lineHeight: 1.6,
                    }}
                  >
                    {splash.signOffText}
                  </p>
                </>
              )}
            </div>
          )}
        </div>

        {/* แถบปุ่มด้านล่างกรอบ ("เข้าสู่เว็บไซต์ →" เหมือนต้นแบบ afrims.go.th) */}
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
          {splash.secondaryButtonLabel && splash.secondaryButtonUrl && (
            <a
              href={splash.secondaryButtonUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '12px 24px',
                minHeight: 44,
                borderRadius: 12,
                border: `1.5px solid ${currentStyle.border}`,
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
                color: '#ffffff',
                fontWeight: 600,
                fontSize: '0.95rem',
                textDecoration: 'none',
              }}
            >
              <span>{splash.secondaryButtonLabel}</span>
              <span>↗</span>
            </a>
          )}

          <button
            type="button"
            onClick={handleClose}
            autoFocus
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              padding: '12px 28px',
              minHeight: 44,
              borderRadius: 12,
              border: 'none',
              backgroundColor: currentStyle.btnBg,
              color: currentStyle.btnText,
              fontWeight: 700,
              fontSize: '0.96rem',
              cursor: 'pointer',
              boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
            }}
          >
            <span>{btnText}</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </div>
  )
}