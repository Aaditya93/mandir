'use client'

import { useEffect, useRef } from 'react'
import { handle } from '@/lib/walkthrough-handle'

// How far the knob travels from the centre, as a share of the base radius.
const REACH = 0.62
const DEAD_ZONE = 0.08

/** Left-thumb analogue stick for touch screens. Shown by CSS for coarse pointers only. */
export function Joystick() {
  const base = useRef<HTMLDivElement>(null)
  const knob = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = base.current
    const dot = knob.current
    if (!el || !dot) return
    let active: number | null = null

    const move = (event: PointerEvent) => {
      const box = el.getBoundingClientRect()
      const radius = (box.width / 2) * REACH
      let x = (event.clientX - box.left - box.width / 2) / radius
      let y = (event.clientY - box.top - box.height / 2) / radius
      const length = Math.hypot(x, y)
      if (length > 1) {
        x /= length
        y /= length
      }
      dot.style.transform = `translate(${x * radius}px, ${y * radius}px)`
      // Ramp from zero at the edge of the dead zone, so small movements stay slow.
      const push = Math.min(1, length)
      const scale = push <= DEAD_ZONE ? 0 : (push - DEAD_ZONE) / (1 - DEAD_ZONE) / push
      // Screen y points down; the engine's y points forward.
      handle.current?.setStick(x * scale, -y * scale || 0)
    }

    const release = () => {
      active = null
      dot.style.transform = ''
      el.removeAttribute('data-active')
      handle.current?.setStick(0, 0)
    }

    // These stay off the document, where OrbitControls would read them as part of a scene drag.
    const down = (event: PointerEvent) => {
      event.preventDefault()
      event.stopPropagation()
      if (active !== null) return
      active = event.pointerId
      el.setPointerCapture(event.pointerId)
      el.setAttribute('data-active', '')
      move(event)
    }
    const drag = (event: PointerEvent) => {
      event.stopPropagation()
      if (event.pointerId === active) move(event)
    }
    const up = (event: PointerEvent) => {
      event.stopPropagation()
      if (event.pointerId === active) release()
    }
    const hidden = () => {
      if (document.hidden) release()
    }

    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', drag)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    el.addEventListener('lostpointercapture', up)
    window.addEventListener('blur', release)
    window.addEventListener('pagehide', release)
    document.addEventListener('visibilitychange', hidden)
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', drag)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
      el.removeEventListener('lostpointercapture', up)
      window.removeEventListener('blur', release)
      window.removeEventListener('pagehide', release)
      document.removeEventListener('visibilitychange', hidden)
      release()
    }
  }, [])

  return (
    <div id="stick" ref={base} role="application" aria-label="Movement stick">
      <div ref={knob} />
    </div>
  )
}
