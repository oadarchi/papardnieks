import { useParams } from 'react-router-dom'
import { useLeaderboard } from '../hooks/useLeaderboard'
import LeaderboardRow from '../components/LeaderboardRow'

export default function Leaderboard() {
  const { gameId } = useParams()
  const { rows, game, loading } = useLeaderboard(gameId)

  return (
    <div className="min-h-dvh px-8 py-8">
      <header className="mb-8 text-center">
        <h1 className="font-display text-5xl font-extrabold text-fire">
          {game?.name || 'Papaznieks'}
        </h1>
        <p className="mt-2 font-display text-xl text-white/50">🏆 Reāllaika tops</p>
      </header>

      {loading ? (
        <p className="text-center text-white/50">Ielādē…</p>
      ) : rows.length === 0 ? (
        <p className="text-center text-white/50">Vēl nav komandu.</p>
      ) : (
        <div className="mx-auto max-w-3xl space-y-4">
          {rows.map((row, i) => (
            <LeaderboardRow
              key={row.id}
              rank={i + 1}
              name={row.name}
              color={row.color}
              score={row.score}
            />
          ))}
        </div>
      )}
    </div>
  )
}
