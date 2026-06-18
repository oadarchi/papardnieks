import { useNavigate, useParams } from 'react-router-dom'
import { useTeam } from '../hooks/useTeam'
import { useGame } from '../hooks/useGame'
import TaskCard from '../components/TaskCard'
import ScoreBadge from '../components/ScoreBadge'
import SyncStatus from '../components/SyncStatus'

export default function Play() {
  const { token } = useParams()
  const navigate = useNavigate()
  const { team, loading: teamLoading, error } = useTeam(token)
  const { tasks, submissions, pending, loading } = useGame(team)

  if (teamLoading || (team && loading)) {
    return <Centered>Ielādē…</Centered>
  }

  if (error || !team) {
    return (
      <Centered>
        <div className="space-y-2 text-center">
          <div className="text-5xl">🤷</div>
          <h1 className="font-display text-2xl font-medium text-ink">Komanda nav atrasta</h1>
          <p className="text-mist">Pārbaudi saiti vai jautā organizatoram.</p>
        </div>
      </Centered>
    )
  }

  // Statuss katram uzdevumam
  const subByTask = Object.fromEntries(submissions.map((s) => [s.task_id, s]))
  const pendingByTask = Object.fromEntries(pending.map((p) => [p.task_id, p]))

  const statusOf = (taskId) => {
    if (subByTask[taskId]) return 'done'
    if (pendingByTask[taskId]) return 'pending'
    return 'todo'
  }

  const totalScore = submissions.reduce((sum, s) => sum + (s.score_earned || 0), 0)
  const doneCount = submissions.length

  return (
    <div className="min-h-dvh bg-parchment">
      <SyncStatus />

      {/* Tumšā nakts galvene */}
      <header className="sticky top-0 z-20 border-b border-ember/20 bg-night px-4 py-3">
        <div className="mx-auto flex max-w-app items-center justify-between">
          <div>
            <div className="font-display text-[0.6rem] uppercase tracking-[0.2em] text-ember/70">
              Komanda
            </div>
            <h1 className="font-display text-2xl font-medium" style={{ color: team.color }}>
              {team.name}
            </h1>
          </div>
          <ScoreBadge score={totalScore} />
        </div>
      </header>

      <div className="mx-auto max-w-app px-4 pb-24 pt-6">
        <div className="mb-5 flex items-center justify-center gap-3">
          <div className="ornament-line" />
          <span className="text-gold/70">❦</span>
          <div className="ornament-line r" />
        </div>
        <div className="section-hd mb-4">Uzdevumi</div>

        <div className="space-y-3">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              status={statusOf(task.id)}
              earned={subByTask[task.id]?.score_earned || 0}
              color={team.color}
              onClick={() => navigate(`/play/${token}/${task.id}`)}
            />
          ))}
        </div>
      </div>

      <footer className="fixed inset-x-0 bottom-0 border-t border-ember/20 bg-night/95 backdrop-blur">
        <div className="mx-auto flex max-w-app items-center justify-between px-4 py-3 text-sm">
          <span className="font-fell italic text-parchment/60">
            {doneCount}/{tasks.length} uzdevumi izpildīti
          </span>
          <span className="font-display font-medium text-ember">{totalScore} punkti</span>
        </div>
      </footer>
    </div>
  )
}

function Centered({ children }) {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-parchment px-6 text-ink2">
      {children}
    </div>
  )
}
