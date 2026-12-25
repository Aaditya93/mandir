'use client'

import { useEffect, useState } from 'react'

const SEEN = 'paras-vatika-touch-hint'

/** A short first-visit hint for touch screens. It goes on the first touch of the scene, or after a while. */
export function TouchHint() {
  const [shown, setShown] = useState(false)

  useEffect(() => {
    if (!matchMedia('(pointer: coarse)').matches) return
    try {
      if (localStorage.getItem(SEEN)) return
    } catch {
      // Private mode: show the hint each time.
    }
    let timer: number | undefined
    const dismiss = () => {
      setShown(false)
      window.clearTimeout(timer)
      document.removeEventListener('pointerdown', dismiss, true)
    }
    // Wait for the first drawn frame, which is when the engine drops the loading class.
    const watch = new MutationObserver(() => {
      if (document.body.classList.contains('loading')) return
      watch.disconnect()
      setShown(true)
      try {
        localStorage.setItem(SEEN, '1')
      } catch {}
      timer = window.setTimeout(dismiss, 8000)
      document.addEventListener('pointerdown', dismiss, true)
    })
    watch.observe(document.body, { attributes: true, attributeFilter: ['class'] })
    return () => {
      watch.disconnect()
      dismiss()
    }
  }, [])

  return (
    <p className="touch-hint" role="status" data-shown={shown || undefined}>
      {shown ? 'Tap the floor to walk. Drag to look. Use the stick to move.' : ''}
    </p>
  )
}
