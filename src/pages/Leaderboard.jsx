import { useParams } from 'react-router-dom'
import { useLeaderboard } from '../hooks/useLeaderboard'
import LeaderboardRow from '../components/LeaderboardRow'

export default function Leaderboard() {
  const { gameId } = useParams()
  const { rows, game, loading } = useLeaderboard(gameId)

  return (
    <div className="relative min-h-dvh overflow-hidden bg-night px-8 py-8">
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at 30% 70%, rgba(180,80,20,0.12) 0%, transparent 55%), radial-gradient(ellipse at 70% 20%, rgba(40,90,50,0.1) 0%, transparent 50%)',
        }}
      />
      <header className="relative z-10 mb-8 text-center">
        <div className="mb-3 flex items-center justify-center gap-4">
          <div className="ornament-line" />
          <span style={{ color: 'rgba(200,160,70,0.6)' }}>❦</span>
          <div className="ornament-line r" />
        </div>
        <h1
          className="font-display text-5xl font-medium"
          style={{ color: '#f0e8d0', letterSpacing: '0.06em', textShadow: '0 0 60px rgba(200,140,40,0.3)' }}
        >
          {game?.name || 'Papaznieks'}
        </h1>
        <p className="mt-2 font-fell text-xl italic" style={{ color: 'rgba(220,200,160,0.6)' }}>
          🏆 Reāllaika tops
        </p>
      </header>

      {loading ? (
        <p className="relative z-10 text-center font-fell italic text-parchment/50">Ielādē…</p>
      ) : rows.length === 0 ? (
        <p className="relative z-10 text-center font-fell italic text-parchment/50">
          Vēl nav komandu.
        </p>
      ) : (
        <div className="relative z-10 mx-auto max-w-3xl space-y-4">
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
