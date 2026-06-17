import { useEffect, useState } from 'react'
import { countPending } from '../lib/offline'
import { flushPending } from '../lib/sync'

// Seko tiešsaistes statusam un gaidošo iesniegumu skaitam.
// Kad parādās internets → automātiski flush.
export function useSyncStatus() {
  const [online, setOnline] = useState(navigator.onLine)
  const [pendingCount, setPendingCount] = useState(0)

  const refresh = async () => setPendingCount(await countPending())

  useEffect(() => {
    refresh()

    const onOnline = async () => {
      setOnline(true)
      await flushPending()
      await refresh()
    }
    const onOffline = () => setOnline(false)
    const onSynced = () => refresh()
    const onQueued = () => refresh()

    window.addEventListener('online', onOnline)
    window.addEventListener('offline', onOffline)
    window.addEventListener('papaznieks:synced', onSynced)
    window.addEventListener('papaznieks:queued', onQueued)

    // ja startē jau tiešsaistē ar gaidošiem — pamēģini flush
    if (navigator.onLine) flushPending().then(refresh)

    return () => {
      window.removeEventListener('online', onOnline)
      window.removeEventListener('offline', onOffline)
      window.removeEventListener('papaznieks:synced', onSynced)
      window.removeEventListener('papaznieks:queued', onQueued)
    }
  }, [])

  return { online, pendingCount, refresh }
}
