'use client'

import React, { useEffect, useRef, useState } from 'react'

type Props = {
  pdfUrl: string
  alt: string
}

export function PdfFirstPageCover({ pdfUrl, alt }: Props) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading')

  useEffect(() => {
    let cancelled = false
    let renderTask: { promise?: Promise<unknown>; cancel?: () => void } | null = null
    let loadingTask: any = null
    let pdfDoc: any = null

    async function renderFirstPage() {
      try {
        setStatus('loading')
        const pdfjsLib: any = await import('pdfjs-dist')
        pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs'

        loadingTask = pdfjsLib.getDocument({
          url: pdfUrl,
          disableAutoFetch: true,
          disableStream: false,
          useSystemFonts: true,
        })
        pdfDoc = await loadingTask.promise
        if (cancelled) return

        const page = await pdfDoc.getPage(1)
        if (cancelled) return

        const baseViewport = page.getViewport({ scale: 1 })
        const targetWidth = 480
        const scale = baseViewport.width > 0 ? targetWidth / baseViewport.width : 1
        const viewport = page.getViewport({ scale })

        const canvas = canvasRef.current
        if (!canvas || cancelled) return

        const ctx = canvas.getContext('2d')
        if (!ctx) return

        canvas.width = Math.floor(viewport.width)
        canvas.height = Math.floor(viewport.height)

        renderTask = page.render({ canvasContext: ctx, canvas, viewport })
        await renderTask?.promise

        if (!cancelled) setStatus('ready')
        try {
          page.cleanup?.()
          await pdfDoc.destroy?.()
          pdfDoc = null
        } catch {
          // ignore
        }
      } catch (err) {
        if (!cancelled) {
          console.warn('PdfFirstPageCover render error:', err)
          setStatus('error')
        }
      }
    }

    renderFirstPage()

    return () => {
      cancelled = true
      try {
        renderTask?.cancel?.()
        loadingTask?.destroy?.()
        pdfDoc?.destroy?.()
      } catch {
        // ignore
      }
    }
  }, [pdfUrl])

  if (status === 'error') {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-surface-alt p-4 text-center text-muted">
        <svg aria-hidden="true" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
        </svg>
        <span className="text-xs font-semibold">PDF</span>
      </div>
    )
  }

  return (
    <div className="relative flex h-full w-full items-center justify-center bg-white">
      {status === 'loading' && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-surface-alt/90 text-muted" aria-hidden="true">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand/20 border-t-brand" />
          <span className="text-[11px] font-medium">PDF...</span>
        </div>
      )}
      <canvas
        ref={canvasRef}
        aria-label={alt}
        role="img"
        className={`h-full w-full object-contain transition duration-300 ${
          status === 'ready' ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  )
}