import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2, Copy, Check, Save, ExternalLink } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { isAdmin } from '../lib/admin'
import { StatusBadge } from './Admin'

const TASK_TYPES = [
  { value: 'number', label: 'Skaitlis' },
  { value: 'text', label: 'Teksts' },
  { value: 'photo', label: 'Foto' },
  { value: 'video', label: 'Video' },
  { value: 'combined', label: 'Kombinēts' },
]
const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#a855f7', '#ec4899']

export default function AdminGame() {
  const { gameId } = useParams()
  const [game, setGame] = useState(null)
  const [teams, setTeams] = useState([])
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    const [g, t, k] = await Promise.all([
      supabase.from('games').select('*').eq('id', gameId).maybeSingle(),
      supabase.from('teams').select('*').eq('game_id', gameId).order('created_at'),
      supabase.from('tasks').select('*').eq('game_id', gameId).order('order_index'),
    ])
    setGame(g.data)
    setTeams(t.data || [])
    setTasks(k.data || [])
    setLoading(false)
  }, [gameId])

  useEffect(() => { load() }, [load])

  if (!isAdmin()) {
    return (
      <Centered>
        Nepieciešama admin pieslēgšanās. <Link to="/admin" className="text-fire underline">Uz /admin</Link>
      </Centered>
    )
  }
  if (loading) return <Centered>Ielādē…</Centered>
  if (!game) return <Centered>Spēle nav atrasta.</Centered>

  return (
    <div className="mx-auto min-h-dvh max-w-2xl px-4 py-6">
      <Link to="/admin" className="mb-4 inline-flex items-center gap-1 text-mist hover:text-ink">
        <ArrowLeft size={18} /> Visas spēles
      </Link>

      <GameSettings game={game} onSaved={load} />
      <TeamsSection gameId={gameId} teams={teams} onChange={load} />
      <TasksSection gameId={gameId} tasks={tasks} onChange={load} />
    </div>
  )
}

// ───────────────────────── Spēles iestatījumi ─────────────────────────
function GameSettings({ game, onSaved }) {
  const [name, setName] = useState(game.name)
  const [date, setDate] = useState(game.event_date || '')
  const [status, setStatus] = useState(game.status)
  const [saving, setSaving] = useState(false)

  const save = async () => {
    setSaving(true)
    const { error } = await supabase
      .from('games')
      .update({ name: name.trim(), event_date: date || null, status })
      .eq('id', game.id)
    setSaving(false)
    if (error) return alert('Kļūda: ' + error.message)
    onSaved()
  }

  return (
    <section className="mb-8 rounded parch-border bg-parchment p-4 shadow-parch">
      <div className="section-hd">Spēle <StatusBadge status={game.status} /></div>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="flex-1 rounded parch-border bg-parchment2 px-3 py-2 text-ink outline-none focus:border-fire"
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="rounded parch-border bg-parchment2 px-3 py-2 text-ink outline-none focus:border-fire"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="rounded parch-border bg-parchment2 px-3 py-2 text-ink outline-none focus:border-fire"
        >
          <option value="draft">Melnraksts</option>
          <option value="active">Aktīva</option>
          <option value="finished">Pabeigta</option>
        </select>
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="inline-flex items-center justify-center gap-1 rounded bg-fire px-4 py-2 font-display text-parchment disabled:opacity-50"
        >
          <Save size={16} /> Saglabāt
        </button>
      </div>
      <p className="mt-2 text-xs text-mist">
        Komandas redz spēli tikai, kad statuss ir <b>Aktīva</b>.
      </p>
    </section>
  )
}

// ───────────────────────── Komandas ─────────────────────────
function TeamsSection({ gameId, teams, onChange }) {
  const [name, setName] = useState('')
  const [color, setColor] = useState(COLORS[0])
  const [saving, setSaving] = useState(false)

  const add = async (e) => {
    e.preventDefault()
    if (!name.trim()) return
    setSaving(true)
    const { error } = await supabase
      .from('teams')
      .insert({ game_id: gameId, name: name.trim(), color })
    setSaving(false)
    if (error) return alert('Kļūda: ' + error.message)
    setName('')
    onChange()
  }

  const remove = async (id) => {
    if (!confirm('Dzēst komandu? Tās iesniegumi pazudīs.')) return
    const { error } = await supabase.from('teams').delete().eq('id', id)
    if (error) return alert('Kļūda: ' + error.message)
    onChange()
  }

  return (
    <section className="mb-8">
      <div className="section-hd">Komandas ({teams.length})</div>

      <ul className="mb-3 space-y-2">
        {teams.map((t) => (
          <TeamRow key={t.id} team={t} onRemove={() => remove(t.id)} />
        ))}
        {teams.length === 0 && <li className="text-sm text-mist">Vēl nav komandu.</li>}
      </ul>

      <form onSubmit={add} className="flex flex-col gap-2 rounded parch-border bg-parchment p-3 shadow-parch sm:flex-row">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Komandas nosaukums"
          className="flex-1 rounded parch-border bg-parchment2 px-3 py-2 text-ink outline-none focus:border-fire"
        />
        <div className="flex items-center gap-1">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setColor(c)}
              className={`h-7 w-7 rounded-full ${color === c ? 'ring-2 ring-ink ring-offset-1 ring-offset-parchment' : ''}`}
              style={{ backgroundColor: c }}
              aria-label={c}
            />
          ))}
        </div>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-1 rounded bg-fire px-4 py-2 font-display text-parchment disabled:opacity-50"
        >
          <Plus size={16} /> Pievienot
        </button>
      </form>
    </section>
  )
}

function TeamRow({ team, onRemove }) {
  const [copied, setCopied] = useState(false)
  const url = `${window.location.origin}/play/${team.team_token}`

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      alert(url)
    }
  }

  return (
    <li className="flex items-center justify-between rounded parch-border bg-parchment p-3 shadow-parch">
      <div className="flex items-center gap-2 overflow-hidden">
        <span className="h-4 w-4 shrink-0 rounded-full" style={{ backgroundColor: team.color }} />
        <span className="font-display text-ink">{team.name}</span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={copy}
          className="inline-flex items-center gap-1 rounded parch-border bg-parchment2 px-2 py-1 text-xs text-ink"
          title={url}
        >
          {copied ? <Check size={14} className="text-leaf" /> : <Copy size={14} />}
          {copied ? 'Nokopēts' : 'Spēles saite'}
        </button>
        <a
          href={url}
          target="_blank"
          rel="noreferrer"
          className="text-mist hover:text-ink"
          title="Atvērt"
        >
          <ExternalLink size={16} />
        </a>
        <button type="button" onClick={onRemove} className="text-mist hover:text-fire" title="Dzēst">
          <Trash2 size={16} />
        </button>
      </div>
    </li>
  )
}

// ───────────────────────── Uzdevumi ─────────────────────────
function TasksSection({ gameId, tasks, onChange }) {
  return (
    <section className="mb-12">
      <div className="section-hd">Uzdevumi ({tasks.length})</div>

      <ul className="mb-3 space-y-2">
        {tasks.map((t) => (
          <TaskForm key={t.id} gameId={gameId} task={t} onChange={onChange} />
        ))}
        {tasks.length === 0 && <li className="text-sm text-mist">Vēl nav uzdevumu.</li>}
      </ul>

      <TaskForm gameId={gameId} nextIndex={tasks.length + 1} onChange={onChange} isNew />
    </section>
  )
}

function TaskForm({ gameId, task, nextIndex, onChange, isNew = false }) {
  const blank = {
    order_index: nextIndex || 1,
    title: '',
    description: '',
    location_hint: '',
    type: 'text',
    correct_answer: '',
    answer_tolerance: 0,
    points: 10,
  }
  const [f, setF] = useState(task ? { ...task, correct_answer: task.correct_answer ?? '' } : blank)
  const [open, setOpen] = useState(isNew)
  const [saving, setSaving] = useState(false)

  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }))
  const needsAnswer = f.type === 'number' || f.type === 'text' || f.type === 'combined'
  const isNumber = f.type === 'number'

  const save = async () => {
    if (!f.title.trim()) return alert('Uzdevumam vajadzīgs nosaukums')
    setSaving(true)
    const payload = {
      game_id: gameId,
      order_index: Number(f.order_index) || 1,
      title: f.title.trim(),
      description: f.description || null,
      location_hint: f.location_hint || null,
      type: f.type,
      correct_answer: needsAnswer && f.correct_answer !== '' ? String(f.correct_answer) : null,
      answer_tolerance: isNumber ? Number(f.answer_tolerance) || 0 : 0,
      points: Number(f.points) || 0,
    }
    const res = isNew
      ? await supabase.from('tasks').insert(payload)
      : await supabase.from('tasks').update(payload).eq('id', task.id)
    setSaving(false)
    if (res.error) return alert('Kļūda: ' + res.error.message)
    if (isNew) setF(blank)
    onChange()
  }

  const remove = async () => {
    if (!confirm('Dzēst uzdevumu?')) return
    const { error } = await supabase.from('tasks').delete().eq('id', task.id)
    if (error) return alert('Kļūda: ' + error.message)
    onChange()
  }

  const typeLabel = TASK_TYPES.find((t) => t.value === f.type)?.label

  // Esošs uzdevums sakļauts → rāda kopsavilkumu
  if (!isNew && !open) {
    return (
      <li className="flex items-center justify-between rounded parch-border bg-parchment p-3 shadow-parch">
        <button type="button" onClick={() => setOpen(true)} className="flex-1 text-left">
          <span className="font-display text-mist">#{task.order_index}</span>{' '}
          <span className="font-display text-ink">{task.title}</span>
          <span className="ml-2 text-xs text-mist">{typeLabel} · {task.points}p</span>
        </button>
        <button type="button" onClick={remove} className="text-mist hover:text-fire" title="Dzēst">
          <Trash2 size={16} />
        </button>
      </li>
    )
  }

  return (
    <li className="rounded parch-border bg-parchment p-4 shadow-parch">
      {isNew && <div className="mb-2 font-display text-sm text-ink">+ Jauns uzdevums</div>}
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <label className="col-span-2 sm:col-span-3">
          <span className="text-xs text-mist">Nosaukums</span>
          <input value={f.title} onChange={set('title')} className={inp} />
        </label>
        <label>
          <span className="text-xs text-mist">Secība</span>
          <input type="number" value={f.order_index} onChange={set('order_index')} className={inp} />
        </label>
        <label className="col-span-2 sm:col-span-2">
          <span className="text-xs text-mist">Tips</span>
          <select value={f.type} onChange={set('type')} className={inp}>
            {TASK_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </label>
        <label>
          <span className="text-xs text-mist">Punkti</span>
          <input type="number" value={f.points} onChange={set('points')} className={inp} />
        </label>
        {isNumber && (
          <label>
            <span className="text-xs text-mist">± Tolerance</span>
            <input type="number" value={f.answer_tolerance} onChange={set('answer_tolerance')} className={inp} />
          </label>
        )}
        <label className="col-span-2 sm:col-span-4">
          <span className="text-xs text-mist">Apraksts</span>
          <input value={f.description} onChange={set('description')} className={inp} />
        </label>
        <label className="col-span-2 sm:col-span-4">
          <span className="text-xs text-mist">📍 Norāde (kur iet / ko darīt)</span>
          <input value={f.location_hint} onChange={set('location_hint')} className={inp} />
        </label>
        {needsAnswer && (
          <label className="col-span-2 sm:col-span-4">
            <span className="text-xs text-mist">
              Pareizā atbilde {isNumber ? '(skaitlis)' : '(teksts, reģistrs nesvarīgs)'}
            </span>
            <input value={f.correct_answer} onChange={set('correct_answer')} className={inp} />
          </label>
        )}
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="inline-flex items-center gap-1 rounded bg-fire px-4 py-2 font-display text-parchment disabled:opacity-50"
        >
          {isNew ? <Plus size={16} /> : <Save size={16} />} {isNew ? 'Pievienot' : 'Saglabāt'}
        </button>
        {!isNew && (
          <>
            <button type="button" onClick={() => setOpen(false)} className="rounded parch-border px-3 py-2 text-sm text-mist">
              Aizvērt
            </button>
            <button type="button" onClick={remove} className="ml-auto inline-flex items-center gap-1 text-mist hover:text-fire">
              <Trash2 size={16} /> Dzēst
            </button>
          </>
        )}
      </div>
    </li>
  )
}

const inp =
  'mt-0.5 w-full rounded parch-border bg-parchment2 px-3 py-2 text-ink outline-none focus:border-fire'

function Centered({ children }) {
  return (
    <div className="flex min-h-dvh items-center justify-center px-6 text-center text-mist">
      {children}
    </div>
  )
}
