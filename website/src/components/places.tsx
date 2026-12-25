'use client'

import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * On phones the four places sit in a sheet above the bottom bar. On desktop this wrapper
 * has no box of its own and the buttons stay in the footer as before.
 */
export function Places({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const wrapper = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const outside = (event: PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false)
    }
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('pointerdown', outside, true)
    document.addEventListener('keydown', escape)
    return () => {
      document.removeEventListener('pointerdown', outside, true)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return (
    <div
      className="places"
      ref={wrapper}
      data-open={open || undefined}
      // Choosing a place closes the sheet. The engine's own click handler has already run.
      onClick={(event) => {
        if ((event.target as Element).closest('#places-list button')) setOpen(false)
      }}
    >
      <button
        type="button"
        className="places-toggle"
        aria-expanded={open}
        aria-controls="places-list"
        onClick={() => setOpen((value) => !value)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" />
          <circle cx="12" cy="9.5" r="2.5" />
        </svg>
        Places
      </button>
      {children}
    </div>
  )
}
