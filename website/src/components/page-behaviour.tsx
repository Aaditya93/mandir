'use client'

import { useEffect } from 'react'

/** Backdrop taps close the dialogs, and pinching never zooms the page itself. */
export function PageBehaviour() {
  useEffect(() => {
    let pressed: EventTarget | null = null
    const outside = (event: MouseEvent, dialog: HTMLDialogElement) => {
      const box = dialog.getBoundingClientRect()
      return event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom
    }
    const down = (event: PointerEvent) => {
      pressed = event.target instanceof HTMLDialogElement && outside(event, event.target) ? event.target : null
    }
    const click = (event: MouseEvent) => {
      const dialog = event.target
      // A drag that starts inside and ends on the backdrop must not close it.
      if (dialog instanceof HTMLDialogElement && pressed === dialog && outside(event, dialog)) dialog.close()
    }
    // iOS Safari ignores user-scalable=no.
    const stop = (event: Event) => event.preventDefault()

    document.addEventListener('pointerdown', down)
    document.addEventListener('click', click)
    document.addEventListener('gesturestart', stop)
    return () => {
      document.removeEventListener('pointerdown', down)
      document.removeEventListener('click', click)
      document.removeEventListener('gesturestart', stop)
    }
  }, [])

  return null
}
