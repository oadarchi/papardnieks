import { Trophy } from 'lucide-react'

export default function ScoreBadge({ score, label = 'punkti' }) {
  return (
    <div className="inline-flex items-center gap-1.5 rounded-full border border-ember/40 bg-fire/15 px-3 py-1 text-ember">
      <Trophy size={16} />
      <span className="font-display text-lg font-medium tabular-nums">{score}</span>
      <span className="font-fell text-xs italic text-ember/70">{label}</span>
    </div>
  )
}
