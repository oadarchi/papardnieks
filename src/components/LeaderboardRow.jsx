import { Crown } from 'lucide-react'

export default function LeaderboardRow({ rank, name, color, score }) {
  const isLeader = rank === 1
  return (
    <div
      style={{ borderLeftColor: color }}
      className={`flex items-center gap-4 rounded-2xl border-l-8 px-6 py-5 transition-all duration-500 ${
        isLeader ? 'bg-fire/15 scale-[1.02]' : 'bg-white/5'
      }`}
    >
      <div className="flex w-12 shrink-0 items-center justify-center">
        {isLeader ? (
          <Crown className="text-fire" size={36} />
        ) : (
          <span className="font-display text-3xl font-bold text-white/40 tabular-nums">{rank}</span>
        )}
      </div>
      <div className="flex-1 truncate font-display text-3xl font-bold text-white">{name}</div>
      <div className="font-display text-4xl font-extrabold tabular-nums text-fire">{score}</div>
    </div>
  )
}
