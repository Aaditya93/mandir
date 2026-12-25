'use client'

import { useEffect, useRef, useState } from 'react'

export function ShareButton() {
  const [notice, setNotice] = useState('')
  const timer = useRef<number>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const tell = (message: string) => {
    setNotice(message)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setNotice(''), 4000)
  }

  const share = async () => {
    const url = location.origin + location.pathname
    if (navigator.share && matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share({ title: document.title, url })
        return
      } catch (error) {
        // Closing the share sheet is not a failure.
        if (error instanceof DOMException && error.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      tell('Link copied')
    } catch {
      tell(`Copy this link: ${url}`)
    }
  }

  return (
    <>
      <button type="button" id="share" aria-label="Share this walkthrough" onClick={share}>
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 15V3m0 0L8 7m4-4 4 4M6 11H5v10h14V11h-1" />
        </svg>
        <span>Share</span>
      </button>
      <p className="toast" role="status" data-shown={notice ? true : undefined}>
        {notice}
      </p>
    </>
  )
}
