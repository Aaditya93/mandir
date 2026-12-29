'use client'

import { useEffect } from 'react'

/** Local version only: loads the page again when `pnpm live` has finished an update (it writes public/live.txt last). */
export function LiveReload() {
  useEffect(() => {
    let first: string | undefined
    const check = async () => {
      try {
        const response = await fetch('/live.txt', { cache: 'no-store' })
        if (!response.ok) return
        const stamp = await response.text()
        if (first === undefined) first = stamp
        else if (stamp !== first) location.reload()
      } catch {
        // The server is restarting. The next check tries again.
      }
    }
    void check()
    const timer = window.setInterval(check, 1500)
    return () => window.clearInterval(timer)
  }, [])

  return null
}
