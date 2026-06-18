import { WifiOff, UploadCloud } from 'lucide-react'
import { useSyncStatus } from '../hooks/useSyncStatus'

// Baneris augšā: rāda offline statusu un gaidošo iesniegumu skaitu.
export default function SyncStatus() {
  const { online, pendingCount } = useSyncStatus()

  if (online && pendingCount === 0) return null

  return (
    <div className="flex items-center justify-center gap-2 bg-fire/15 px-4 py-2 font-fell text-sm italic text-fire">
      {!online && <WifiOff size={16} />}
      {pendingCount > 0 ? (
        <span className="inline-flex items-center gap-1.5">
          <UploadCloud size={16} />⏳ {pendingCount} gaida nosūtīšanu
        </span>
      ) : (
        <span>Bezsaistē — atbildes tiks nosūtītas vēlāk</span>
      )}
    </div>
  )
}
