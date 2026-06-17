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
          <h1 className="font-display text-2xl font-bold">Komanda nav atrasta</h1>
          <p className="text-white/50">Pārbaudi saiti vai jautā organizatoram.</p>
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
    <div className="min-h-dvh">
      <SyncStatus />
      <div className="mx-auto max-w-app px-4 pb-24 pt-6">
        <header className="mb-6 flex items-center justify-between">
          <div>
            <div className="text-xs uppercase tracking-wide text-white/40">Komanda</div>
            <h1
              className="font-display text-3xl font-extrabold"
              style={{ color: team.color }}
            >
              {team.name}
            </h1>
          </div>
          <ScoreBadge score={totalScore} />
        </header>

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

      <footer className="fixed inset-x-0 bottom-0 border-t border-white/10 bg-night/90 backdrop-blur">
        <div className="mx-auto flex max-w-app items-center justify-between px-4 py-3 text-sm">
          <span className="text-white/60">
            {doneCount}/{tasks.length} uzdevumi izpildīti
          </span>
          <span className="font-display font-bold text-fire">{totalScore} punkti</span>
        </div>
      </footer>
    </div>
  )
}

function Centered({ children }) {
  return (
    <div className="flex min-h-dvh items-center justify-center px-6 text-white/70">{children}</div>
  )
}
