import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, MapPin, CheckCircle2, XCircle, Clock } from 'lucide-react'
import { useTeam } from '../hooks/useTeam'
import { useGame } from '../hooks/useGame'
import SubmissionForm from '../components/SubmissionForm'
import SyncStatus from '../components/SyncStatus'
import { submit } from '../lib/sync'

export default function Task() {
  const { token, taskId } = useParams()
  const navigate = useNavigate()
  const { team } = useTeam(token)
  const { tasks, submissions, refresh } = useGame(team)

  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState(null) // { online, is_correct, score } | { queued: true }

  const task = useMemo(() => tasks.find((t) => t.id === taskId), [tasks, taskId])
  const existing = useMemo(
    () => submissions.find((s) => s.task_id === taskId),
    [submissions, taskId],
  )

  // Rādāmais rezultāts: tikko iesniegtais, citādi jau esošais iesniegums.
  const shown =
    result ||
    (existing
      ? { online: true, is_correct: existing.is_correct, score: existing.score_earned }
      : null)

  const handleSubmit = async (fields) => {
    if (!team || !task) return
    setSubmitting(true)
    const { online, result: r } = await submit({
      team_id: team.id,
      task_id: task.id,
      taskType: task.type,
      ...fields,
    })
    setSubmitting(false)
    if (online && r) {
      setResult({ online: true, is_correct: r.is_correct, score: r.score_earned })
      refresh()
    } else {
      setResult({ queued: true })
    }
  }

  const back = () => navigate(`/play/${token}`)

  if (!team || !task) {
    return (
      <div className="flex min-h-dvh items-center justify-center text-white/60">Ielādē…</div>
    )
  }

  return (
    <div className="min-h-dvh">
      <SyncStatus />
      <div className="mx-auto max-w-app px-4 pb-10 pt-4">
        <button
          type="button"
          onClick={back}
          className="mb-4 inline-flex items-center gap-1 text-white/60 hover:text-white"
        >
          <ArrowLeft size={18} /> Atpakaļ
        </button>

        <div className="mb-1 font-display text-xs text-white/40">#{task.order_index}</div>
        <h1 className="font-display text-2xl font-extrabold text-white">{task.title}</h1>
        {task.description && <p className="mt-2 text-white/70">{task.description}</p>}

        {task.location_hint && (
          <div className="mt-3 flex items-start gap-2 rounded-xl bg-grass/10 p-3 text-grass">
            <MapPin size={18} className="mt-0.5 shrink-0" />
            <span className="text-sm">{task.location_hint}</span>
          </div>
        )}

        <div className="mt-4 text-sm text-fire">Vērtība: {task.points} punkti</div>

        <div className="mt-6">
          {shown ? (
            <ResultPanel result={shown} onBack={back} />
          ) : (
            <SubmissionForm task={task} submitting={submitting} onSubmit={handleSubmit} />
          )}
        </div>
      </div>
    </div>
  )
}

function ResultPanel({ result, onBack }) {
  if (result.queued) {
    return (
      <Panel icon={Clock} cls="text-fire" title="⏳ Tiks nosūtīts vēlāk">
        Atbilde saglabāta. Tā tiks automātiski nosūtīta, tiklīdz būs internets.
        <BackBtn onBack={onBack} />
      </Panel>
    )
  }
  if (result.is_correct) {
    return (
      <Panel icon={CheckCircle2} cls="text-grass" title="Pareizi! 🎉">
        +{result.score} punkti komandai.
        <BackBtn onBack={onBack} />
      </Panel>
    )
  }
  return (
    <Panel icon={XCircle} cls="text-red-400" title="Diemžēl nepareizi">
      Šoreiz punkti netika piešķirti.
      <BackBtn onBack={onBack} />
    </Panel>
  )
}

function Panel({ icon: Icon, cls, title, children }) {
  return (
    <div className="rounded-2xl bg-white/5 p-6 text-center">
      <Icon className={`mx-auto mb-3 ${cls}`} size={48} />
      <h2 className="font-display text-xl font-bold text-white">{title}</h2>
      <p className="mt-2 text-white/70">{children}</p>
    </div>
  )
}

function BackBtn({ onBack }) {
  return (
    <button
      type="button"
      onClick={onBack}
      className="mt-5 w-full rounded-xl bg-grass px-4 py-3 font-display font-bold text-night active:scale-[0.99]"
    >
      Uz uzdevumiem
    </button>
  )
}
