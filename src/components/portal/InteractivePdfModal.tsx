'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'

type ModalProps = {
  pdfUrl: string
  downloadUrl?: string
  title: string
  locale: 'th' | 'en'
  onClose: () => void
}

function ThumbnailItem({
  pdfDoc,
  pageNumber,
  active,
  onSelect,
}: {
  pdfDoc: any
  pageNumber: number
  active: boolean
  onSelect: () => void
}) {
  const wrapRef = useRef<HTMLButtonElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const viewportRef = useRef<HTMLDivElement | null>(null)
  const lastWheelRef = useRef<number>(0)
  const [rendered, setRendered] = useState(false)

  useEffect(() => {
    if (active && wrapRef.current) {
      wrapRef.current.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
    }
  }, [active])

  useEffect(() => {
    const el = wrapRef.current
    if (!el || !pdfDoc || rendered) return

    let cancelled = false
    let renderTask: { promise?: Promise<unknown>; cancel?: () => void } | null = null

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        observer.disconnect()
        ;(async () => {
          try {
            const page = await pdfDoc.getPage(pageNumber)
            if (cancelled) return
            const base = page.getViewport({ scale: 1 })
            const scale = 140 / base.width
            const viewport = page.getViewport({ scale })
            const canvas = canvasRef.current
            if (!canvas) return
            canvas.width = Math.ceil(viewport.width)
            canvas.height = Math.ceil(viewport.height)
            const ctx = canvas.getContext('2d')
            if (!ctx) return
            renderTask = page.render({ canvasContext: ctx, canvas, viewport })
            await renderTask?.promise
            if (!cancelled) setRendered(true)
          } catch {
            // ข้ามหากยกเลิกขณะปิดหน้าต่าง
          }
        })()
      },
      { rootMargin: '180px' },
    )

    observer.observe(el)
    return () => {
      cancelled = true
      observer.disconnect()
      try {
        renderTask?.cancel?.()
      } catch {
        // ignore
      }
    }
  }, [pdfDoc, pageNumber, rendered])

  return (
    <button
      ref={wrapRef}
      type="button"
      onClick={onSelect}
      className={`group flex w-full flex-col items-center rounded-xl p-2 transition ${
        active
          ? 'bg-[#e5a00d]/20 ring-2 ring-[#e5a00d]'
          : 'hover:bg-white/10'
      }`}
    >
      <div className="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-lg bg-[#0a2d1d] shadow">
        <canvas ref={canvasRef} className="h-full w-full object-contain" />
        {!rendered && (
          <span className="absolute text-xs text-emerald-200/70">{pageNumber}</span>
        )}
      </div>
      <span
        className={`mt-1.5 text-xs font-semibold ${
          active ? 'text-[#f5c451]' : 'text-emerald-100/85 group-hover:text-white'
        }`}
      >
        {pageNumber}
      </span>
    </button>
  )
}

export function InteractivePdfModal({ pdfUrl, downloadUrl, title, locale, onClose }: ModalProps) {
  const effectiveDownloadUrl = downloadUrl || pdfUrl
  const containerRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const viewportRef = useRef<HTMLDivElement | null>(null)
  const lastWheelRef = useRef<number>(0)

  const [pdfDoc, setPdfDoc] = useState<any>(null)
  const [numPages, setNumPages] = useState(0)
  const [pageNum, setPageNum] = useState(1)
  const [pageInput, setPageInput] = useState('1')
  const [zoom, setZoom] = useState(1)
  const [loading, setLoading] = useState(true)
  const [rendering, setRendering] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showThumbs, setShowThumbs] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)

  // เปิดแถบ Thumbnail อัตโนมัติเฉพาะบน iPad / PC
  useEffect(() => {
    if (typeof window !== 'undefined' && window.innerWidth >= 768) {
      setShowThumbs(true)
    }
  }, [])

  // ล็อกการเลื่อนพื้นหลัง + รองรับคีย์บอร์ด
  useEffect(() => {
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') setPageNum((p) => (numPages ? Math.min(numPages, p + 1) : p))
      if (e.key === 'ArrowLeft') setPageNum((p) => Math.max(1, p - 1))
    }
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement))
    }

    window.addEventListener('keydown', onKey)
    document.addEventListener('fullscreenchange', onFsChange)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('fullscreenchange', onFsChange)
    }
  }, [numPages, onClose])

  // โหลดไฟล์ PDF ด้วย pdfjs-dist
  useEffect(() => {
    let cancelled = false
    let loadingTask: any = null

    ;(async () => {
      try {
        setLoading(true)
        setError(null)
        const pdfjsLib: any = await import('pdfjs-dist')
        pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs'
        loadingTask = pdfjsLib.getDocument({ url: pdfUrl, disableAutoFetch: true, disableStream: false, useSystemFonts: true })
        const doc = await loadingTask.promise
        if (cancelled) {
          doc?.destroy?.()
          return
        }
        setPdfDoc(doc)
        setNumPages(doc.numPages || 0)
        setPageNum(1)
        setPageInput('1')
      } catch {
        if (!cancelled) {
          setError(
            locale === 'th'
              ? 'ไม่สามารถโหลดเอกสาร PDF ได้ กรุณาลองกดปุ่มดาวน์โหลดแทน'
              : 'Unable to load PDF. Please use the download button instead.',
          )
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => {
      cancelled = true
      try {
        loadingTask?.destroy?.()
      } catch {
        // ignore
      }
    }
  }, [pdfUrl, locale])

  // ซิงค์ช่องเลขหน้า
  useEffect(() => {
    setPageInput(String(pageNum))
  }, [pageNum])

  // วาดหน้าปัจจุบันลง Canvas ด้วยความคมชัดระดับ HiDPI
  useEffect(() => {
    if (!pdfDoc || !canvasRef.current) return
    let cancelled = false
    let renderTask: { promise?: Promise<unknown>; cancel?: () => void } | null = null

    ;(async () => {
      try {
        setRendering(true)
        const page = await pdfDoc.getPage(pageNum)
        if (cancelled) return

        const baseViewport = page.getViewport({ scale: 1 })
        const fitWidth = typeof window !== 'undefined'
          ? Math.min(window.innerWidth - (showThumbs && window.innerWidth >= 768 ? 260 : 48), 960)
          : 820
        const baseScale = Math.max(0.5, fitWidth / baseViewport.width)
        const displayScale = baseScale * zoom
        const dpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1

        const viewport = page.getViewport({ scale: displayScale * dpr })
        const canvas = canvasRef.current
        if (!canvas) return

        canvas.width = Math.ceil(viewport.width)
        canvas.height = Math.ceil(viewport.height)
        canvas.style.width = `${Math.ceil(baseViewport.width * displayScale)}px`
        canvas.style.height = `${Math.ceil(baseViewport.height * displayScale)}px`

        const ctx = canvas.getContext('2d')
        if (!ctx) return
        renderTask = page.render({ canvasContext: ctx, canvas, viewport })
        await renderTask?.promise
      } catch {
        // ข้ามเมื่อถูกยกเลิกจากการเปลี่ยนหน้าอย่างรวดเร็ว
      } finally {
        if (!cancelled) setRendering(false)
      }
    })()

    return () => {
      cancelled = true
      try {
        renderTask?.cancel?.()
      } catch {
        // ignore
      }
    }
  }, [pdfDoc, pageNum, zoom, showThumbs])

  const goToPage = (next: number) => {
    if (!numPages) return
    const clamped = Math.max(1, Math.min(numPages, next))
    setPageNum(clamped)
    if (viewportRef.current) {
      viewportRef.current.scrollTop = 0
    }
  }

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (e.ctrlKey || e.metaKey || loading || error || !numPages) return
    if (Math.abs(e.deltaY) < 12) return

    const el = viewportRef.current
    if (!el) return

    const atTop = el.scrollTop <= 4
    const atBottom = el.scrollTop + el.clientHeight >= el.scrollHeight - 4

    if (e.deltaY > 0 && atBottom && pageNum < numPages) {
      const now = Date.now()
      if (now - lastWheelRef.current < 320) return
      lastWheelRef.current = now
      goToPage(pageNum + 1)
    } else if (e.deltaY < 0 && atTop && pageNum > 1) {
      const now = Date.now()
      if (now - lastWheelRef.current < 320) return
      lastWheelRef.current = now
      goToPage(pageNum - 1)
    }
  }

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement && containerRef.current) {
        await containerRef.current.requestFullscreen()
      } else if (document.fullscreenElement) {
        await document.exitFullscreen()
      }
    } catch {
      // iOS Safari บางรุ่นไม่รองรับ requestFullscreen
    }
  }

  const pages = Array.from({ length: numPages }, (_, i) => i + 1)

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex flex-col bg-[#081f14]/95 text-white backdrop-blur-sm"
    >
      {/* แถบหัวด้านบน */}
      <header className="flex shrink-0 items-center justify-between gap-2 border-b border-white/10 bg-[#0d3b26] px-3 py-2.5 sm:px-4">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setShowThumbs((v) => !v)}
            aria-label={locale === 'th' ? 'แสดง/ซ่อนแถบหน้าย่อ' : 'Toggle page thumbnails'}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition sm:text-sm ${
              showThumbs
                ? 'bg-[#e5a00d] text-[#0a2618]'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7" rx="1" />
              <rect x="14" y="3" width="7" height="7" rx="1" />
              <rect x="3" y="14" width="7" height="7" rx="1" />
              <rect x="14" y="14" width="7" height="7" rx="1" />
            </svg>
            <span className="hidden sm:inline">{locale === 'th' ? 'สารบัญหน้า' : 'Pages'}</span>
          </button>
          <h2 className="truncate text-sm font-bold text-white sm:text-base">{title}</h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-lg bg-white/10 px-3.5 text-sm font-semibold text-white transition hover:bg-rose-600"
        >
          <span>✕</span>
          <span>{locale === 'th' ? 'ปิด' : 'Close'}</span>
        </button>
      </header>

      {/* พื้นที่หลัก: แถบ Thumbnail ด้านซ้าย + หน้าเอกสาร */}
      <div className="relative flex min-h-0 flex-1 overflow-hidden">
        {showThumbs && (
          <aside className="absolute inset-y-0 left-0 z-20 w-44 shrink-0 overflow-y-auto border-r border-white/10 bg-[#09291a]/95 p-3 shadow-xl md:static md:w-48 md:shadow-none">
            <div className="mb-2 flex items-center justify-between text-xs font-semibold text-emerald-200/70">
              <span>{locale === 'th' ? `ทั้งหมด ${numPages} หน้า` : `${numPages} pages`}</span>
              <button
                type="button"
                onClick={() => setShowThumbs(false)}
                className="rounded px-1.5 py-0.5 text-emerald-100/85 hover:bg-white/10 md:hidden"
              >
                ✕
              </button>
            </div>
            <div className="space-y-2.5">
              {pages.map((p) => (
                <ThumbnailItem
                  key={p}
                  pdfDoc={pdfDoc}
                  pageNumber={p}
                  active={p === pageNum}
                  onSelect={() => {
                    goToPage(p)
                    if (typeof window !== 'undefined' && window.innerWidth < 768) {
                      setShowThumbs(false)
                    }
                  }}
                />
              ))}
            </div>
          </aside>
        )}

        {/* พื้นที่แสดงหน้ากระดาษ */}
        <div ref={viewportRef} onWheel={handleWheel} className="relative flex-1 overflow-auto bg-[#12261c] p-3 sm:p-6">
          {loading ? (
            <div className="flex h-full min-h-[300px] flex-col items-center justify-center gap-3 text-emerald-100/85">
              <div className="h-9 w-9 animate-spin rounded-full border-4 border-white/20 border-t-[#e5a00d]" />
              <p className="text-sm">{locale === 'th' ? 'กำลังเปิดเอกสาร PDF...' : 'Loading PDF...'}</p>
            </div>
          ) : error ? (
            <div className="flex h-full min-h-[300px] flex-col items-center justify-center gap-4 text-center">
              <p className="max-w-md text-sm text-rose-300">{error}</p>
              <a
                href={effectiveDownloadUrl}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center rounded-xl bg-[#e5a00d] px-5 text-sm font-bold text-[#0a2618] no-underline"
              >
                {locale === 'th' ? 'ดาวน์โหลดไฟล์ PDF' : 'Download PDF'}
              </a>
            </div>
          ) : (
            <div className="flex min-h-full items-start justify-center">
              <div className="relative rounded-lg bg-white shadow-2xl">
                <canvas ref={canvasRef} className="block rounded-lg" />
                {rendering && (
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center rounded-lg bg-black/15">
                    <div className="h-7 w-7 animate-spin rounded-full border-4 border-white/30 border-t-[#e5a00d]" />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ปุ่มลูกศรซ้าย-ขวา (สำหรับ PC / iPad) */}
          {!loading && !error && numPages > 1 && (
            <>
              <button
                type="button"
                disabled={pageNum <= 1}
                onClick={() => goToPage(pageNum - 1)}
                aria-label={locale === 'th' ? 'หน้าก่อนหน้า' : 'Previous page'}
                className="fixed left-4 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-[#0d3b26]/85 text-xl text-white shadow-lg transition hover:bg-[#e5a00d] hover:text-[#0a2618] disabled:opacity-25 lg:flex"
                style={{ left: showThumbs ? '13.5rem' : '1.5rem' }}
              >
                ‹
              </button>
              <button
                type="button"
                disabled={pageNum >= numPages}
                onClick={() => goToPage(pageNum + 1)}
                aria-label={locale === 'th' ? 'หน้าถัดไป' : 'Next page'}
                className="fixed right-6 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-[#0d3b26]/85 text-xl text-white shadow-lg transition hover:bg-[#e5a00d] hover:text-[#0a2618] disabled:opacity-25 lg:flex"
              >
                ›
              </button>
            </>
          )}
        </div>
      </div>

      {/* แถบควบคุมด้านล่าง */}
      <footer className="flex shrink-0 flex-wrap items-center justify-center gap-2 border-t border-white/10 bg-[#0d3b26] px-3 py-2.5 sm:gap-3">
        {/* เปลี่ยนหน้า */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={pageNum <= 1}
            onClick={() => goToPage(pageNum - 1)}
            aria-label={locale === 'th' ? 'หน้าก่อนหน้า' : 'Previous page'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-base font-bold transition hover:bg-white/20 disabled:opacity-30"
          >
            ◀
          </button>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              const parsed = parseInt(pageInput, 10)
              if (!Number.isNaN(parsed)) goToPage(parsed)
            }}
            className="flex items-center gap-1.5 text-xs font-semibold sm:text-sm"
          >
            <input
              type="text"
              inputMode="numeric"
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value)}
              onBlur={() => {
                const parsed = parseInt(pageInput, 10)
                if (!Number.isNaN(parsed)) goToPage(parsed)
                else setPageInput(String(pageNum))
              }}
              aria-label={locale === 'th' ? 'หมายเลขหน้า' : 'Page number'}
              className="h-10 w-12 rounded-lg border border-white/20 bg-[#0a2d1d] text-center text-white focus:border-[#e5a00d] focus:outline-none"
            />
            <span className="text-emerald-200/70">/ {numPages || '-'}</span>
          </form>
          <button
            type="button"
            disabled={pageNum >= numPages}
            onClick={() => goToPage(pageNum + 1)}
            aria-label={locale === 'th' ? 'หน้าถัดไป' : 'Next page'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-base font-bold transition hover:bg-white/20 disabled:opacity-30"
          >
            ▶
          </button>
        </div>

        <span className="hidden h-5 w-px bg-white/15 sm:inline-block" />

        {/* ซูมเข้า-ออก */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
            aria-label={locale === 'th' ? 'ย่อขนาด' : 'Zoom out'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-lg font-bold transition hover:bg-white/20"
          >
            −
          </button>
          <button
            type="button"
            onClick={() => setZoom(1)}
            title={locale === 'th' ? 'รีเซ็ตขนาดเป็น 100%' : 'Reset zoom to 100%'}
            className="inline-flex h-10 min-w-[56px] items-center justify-center rounded-lg bg-white/10 px-2 text-xs font-semibold transition hover:bg-white/20 sm:text-sm"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
            aria-label={locale === 'th' ? 'ขยายขนาด' : 'Zoom in'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 text-lg font-bold transition hover:bg-white/20"
          >
            +
          </button>
        </div>

        <span className="hidden h-5 w-px bg-white/15 sm:inline-block" />

        {/* เต็มจอ + ดาวน์โหลด */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={toggleFullscreen}
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-white/10 px-3 text-xs font-semibold text-white transition hover:bg-white/20 sm:text-sm"
          >
            <span>{isFullscreen ? '⤢' : '⛶'}</span>
            <span className="hidden sm:inline">
              {isFullscreen
                ? locale === 'th'
                  ? 'ออกเต็มจอ'
                  : 'Exit'
                : locale === 'th'
                  ? 'เต็มจอ'
                  : 'Fullscreen'}
            </span>
          </button>
          <a
            href={effectiveDownloadUrl}
            download
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#e5a00d] px-3.5 text-xs font-bold text-[#0a2618] no-underline transition hover:brightness-110 sm:text-sm"
          >
            <span>⬇</span>
            <span>{locale === 'th' ? 'ดาวน์โหลด' : 'Download'}</span>
          </a>
        </div>
      </footer>
    </div>
  )
}

export function InteractivePdfTrigger({
  pdfUrl,
  downloadUrl,
  title,
  locale,
  className,
  ariaLabel,
  children,
}: {
  pdfUrl: string
  downloadUrl?: string
  title: string
  locale: 'th' | 'en'
  className?: string
  ariaLabel?: string
  children: React.ReactNode
}) {
  const [open, setOpen] = useState(false)
  const handleClose = useCallback(() => setOpen(false), [])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={ariaLabel}
        className={className}
      >
        {children}
      </button>
      {open &&
        typeof document !== 'undefined' &&
        createPortal(
          <InteractivePdfModal
            pdfUrl={pdfUrl}
            downloadUrl={downloadUrl}
            title={title}
            locale={locale}
            onClose={handleClose}
          />,
          document.body,
        )}
    </>
  )
}