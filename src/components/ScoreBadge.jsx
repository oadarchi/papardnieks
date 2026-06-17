import { Trophy } from 'lucide-react'

export default function ScoreBadge({ score, label = 'punkti' }) {
  return (
    <div className="inline-flex items-center gap-1.5 rounded-full bg-fire/15 px-3 py-1 text-fire">
      <Trophy size={16} />
      <span className="font-display text-lg font-bold tabular-nums">{score}</span>
      <span className="text-xs text-fire/70">{label}</span>
    </div>
  )
}
