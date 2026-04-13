'use client'

import { useEffect } from 'react'

export default function ServiceWorkerRegister() {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return

    const isLocalhost =
      window.location.hostname === 'localhost' ||
      window.location.hostname === '127.0.0.1'

    const registerServiceWorker = async () => {
      try {
        const registration = await navigator.serviceWorker.register('/sw.js')

        // In local testing, force update and clear old runtime caches to avoid stale blank pages.
        if (isLocalhost) {
          await registration.update()
          if ('caches' in window) {
            const keys = await caches.keys()
            await Promise.all(
              keys
                .filter((key) => key.startsWith('gaon-rozgar-'))
                .map((key) => caches.delete(key))
            )
          }
        }
      } catch {
        // Ignore registration failures in unsupported/dev scenarios.
      }
    }

    if (document.readyState === 'complete') {
      void registerServiceWorker()
      return
    }

    const onLoad = () => void registerServiceWorker()
    window.addEventListener('load', onLoad)
    return () => window.removeEventListener('load', onLoad)
  }, [])

  return null
}
