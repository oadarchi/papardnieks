import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, LogOut, Trophy, Settings, ScrollText } from 'lucide-react'
import { supabase } from '../lib/supabase'
import { isAdmin, login, logout } from '../lib/admin'

export default function Admin() {
  const [authed, setAuthed] = useState(isAdmin())

  if (!authed) return <LoginGate onOk={() => setAuthed(true)} />
  return <Dashboard onLogout={() => { logout(); setAuthed(false) }} />
}

function LoginGate({ onOk }) {
  const [pw, setPw] = useState('')
  const [err, setErr] = useState(false)

  const submit = (e) => {
    e.preventDefault()
    if (login(pw)) onOk()
    else setErr(true)
  }

  return (
    <div className="flex min-h-dvh items-center justify-center px-6">
      <form onSubmit={submit} className="w-full max-w-sm rounded parch-border bg-parchment p-6 shadow-parch-lg">
        <div className="mb-5 text-center">
          <ScrollText className="mx-auto mb-2 text-fire" size={32} />
          <h1 className="font-display text-2xl text-ink">Admin</h1>
          <p className="text-sm text-mist">Papaznieks vadības panelis</p>
        </div>
        <input
          type="password"
          autoFocus
          value={pw}
          onChange={(e) => { setPw(e.target.value); setErr(false) }}
          placeholder="Parole"
          className="w-full rounded parch-border bg-parchment2 px-3 py-2 text-ink outline-none focus:border-fire"
        />
        {err && <p className="mt-2 text-sm text-fire">Nepareiza parole</p>}
        <button
          type="submit"
          className="mt-4 w-full rounded bg-fire px-4 py-2.5 font-display text-parchment active:scale-[0.99]"
        >
          Ieiet
        </button>
      </form>
    </div>
  )
}

function Dashboard({ onLogout }) {
  const [games, setGames] = useState([])
  const [loading, setLoading] = useState(true)
  const [name, setName] = useState('')
  const [date, setDate] = useState('')
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('games')
      .select('*')
      .order('created_at', { ascending: false })
    setGames(data || [])
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  const createGame = async (e) => {
    e.preventDefault()
    if (!name.trim()) return
    setSaving(true)
    const { error } = await supabase
      .from('games')
      .insert({ name: name.trim(), event_date: date || null, status: 'draft' })
    setSaving(false)
    if (error) return alert('Kļūda: ' + error.message)
    setName('')
    setDate('')
    load()
  }

  return (
    <div className="mx-auto min-h-dvh max-w-2xl px-4 py-6">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="font-display text-3xl text-ink">Spēles</h1>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-1 text-sm text-mist hover:text-ink"
        >
          <LogOut size={16} /> Iziet
        </button>
      </header>

      <form onSubmit={createGame} className="mb-8 rounded parch-border bg-parchment p-4 shadow-parch">
        <div className="section-hd">Jauna spēle</div>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Spēles nosaukums (piem. Jāņi 2026)"
            className="flex-1 rounded parch-border bg-parchment2 px-3 py-2 text-ink outline-none focus:border-fire"
          />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="rounded parch-border bg-parchment2 px-3 py-2 text-ink outline-none focus:border-fire"
          />
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center justify-center gap-1 rounded bg-fire px-4 py-2 font-display text-parchment disabled:opacity-50"
          >
            <Plus size={16} /> Izveidot
          </button>
        </div>
      </form>

      {loading ? (
        <p className="text-mist">Ielādē…</p>
      ) : games.length === 0 ? (
        <p className="text-mist">Vēl nav spēļu. Izveido pirmo augšā.</p>
      ) : (
        <ul className="space-y-2">
          {games.map((g) => (
            <li
              key={g.id}
              className="flex items-center justify-between rounded parch-border bg-parchment p-4 shadow-parch"
            >
              <div>
                <div className="font-display text-lg text-ink">{g.name}</div>
                <div className="text-sm text-mist">
                  <StatusBadge status={g.status} />
                  {g.event_date ? ` · ${g.event_date}` : ''}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Link
                  to={`/leaderboard/${g.id}`}
                  className="inline-flex items-center gap-1 text-sm text-mist hover:text-ink"
                  title="Tops"
                >
                  <Trophy size={16} />
                </Link>
                <Link
                  to={`/admin/${g.id}`}
                  className="inline-flex items-center gap-1 rounded bg-ink px-3 py-1.5 text-sm text-parchment"
                >
                  <Settings size={14} /> Pārvaldīt
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export function StatusBadge({ status }) {
  const map = {
    draft: ['Melnraksts', 'text-mist'],
    active: ['Aktīva', 'text-leaf'],
    finished: ['Pabeigta', 'text-gold'],
  }
  const [label, cls] = map[status] || [status, 'text-mist']
  return <span className={`font-display text-xs uppercase tracking-wide ${cls}`}>{label}</span>
}
