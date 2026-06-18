import { Crown } from 'lucide-react'

export default function LeaderboardRow({ rank, name, color, score }) {
  const isLeader = rank === 1
  return (
    <div
      style={{ borderLeftColor: color }}
      className={`flex items-center gap-4 rounded-lg border-l-8 px-6 py-5 transition-all duration-500 ${
        isLeader
          ? 'scale-[1.02] border border-ember/40 bg-fire/15'
          : 'border border-ember/10 bg-parchment/5'
      }`}
    >
      <div className="flex w-12 shrink-0 items-center justify-center">
        {isLeader ? (
          <Crown className="text-ember" size={36} />
        ) : (
          <span className="font-display text-3xl font-medium tabular-nums text-parchment/40">
            {rank}
          </span>
        )}
      </div>
      <div className="flex-1 truncate font-display text-3xl font-medium text-parchment">{name}</div>
      <div className="font-display text-4xl font-semibold tabular-nums text-ember">{score}</div>
    </div>
  )
}
