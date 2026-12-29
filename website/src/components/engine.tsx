'use client'

import { useEffect, useSyncExternalStore } from 'react'
import { boot, getState, serverState, subscribe } from '@/lib/boot'
import { Mark } from './mark'

/** The loading screen, and the one place the walkthrough engine is started. */
export function Engine() {
  const state = useSyncExternalStore(subscribe, getState, () => serverState)

  useEffect(() => {
    const host = document.getElementById('stage')
    if (host) boot(host)
  }, [])

  const percent = state.phase === 'loading' ? Math.floor(state.progress * 100) : 0

  return (
    <div id="loader" data-failed={state.phase === 'error' || undefined}>
      <div className="splash">
        <Mark className="splash-mark" />
        <p className="splash-title">Paras Vatika</p>
        <p className="splash-place">Jain Derasar, Moti Khakhar, Kutch</p>
        {state.phase === 'error' ? (
          <div className="splash-error" role="alert">
            <p>{state.message}</p>
            <button type="button" onClick={() => {
              if (!state.offerLow) return location.reload()
              const url = new URL(location.href)
              url.searchParams.set('quality', 'low')
              location.assign(url)
            }}>
              {state.offerLow ? 'Try lighter graphics' : 'Try again'}
            </button>
          </div>
        ) : (
          <div className="splash-progress">
            <div
              className="splash-bar"
              role="progressbar"
              aria-label="Loading the walkthrough"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
            >
              <i style={{ transform: `scaleX(${state.progress})` }} />
            </div>
            <p className="splash-status">
              <span>{state.label}</span>
              <span>{percent}%</span>
            </p>
          </div>
        )}
        <noscript>
          <p>Turn on JavaScript to open the walkthrough.</p>
        </noscript>
      </div>
    </div>
  )
}
