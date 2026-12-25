'use client'

import { useState, type ReactNode } from 'react'

/** Lets phones fold the minimap away. The engine's own "M" key state on #minimap is left alone. */
export function MapToggle({ children }: { children: ReactNode }) {
  const [shown, setShown] = useState(true)

  return (
    <div className="map-wrap" data-collapsed={!shown || undefined}>
      <button type="button" className="map-toggle" aria-pressed={shown} onClick={() => setShown((value) => !value)}>
        Map
      </button>
      {children}
    </div>
  )
}
