import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { cacheGet, cacheSet, getPending } from '../lib/offline'

// Ielādē spēli + uzdevumus + komandas iesniegumus.
// Pie pirmās ielādes (tiešsaistē) viss tiek cache-ots IndexedDB → offline darbojas.
export function useGame(team) {
  const gameId = team?.game_id
  const teamId = team?.id

  const [game, setGame] = useState(null)
  const [tasks, setTasks] = useState([])
  const [submissions, setSubmissions] = useState([])
  const [pending, setPending] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    if (!gameId || !teamId) return
    const tasksKey = `game_${gameId}_tasks`
    const gameKey = `game_${gameId}`
    const subsKey = `team_${teamId}_submissions`

    setLoading(true)
    try {
      const [gameRes, tasksRes, subsRes] = await Promise.all([
        supabase.from('games').select('*').eq('id', gameId).maybeSingle(),
        supabase.from('tasks').select('*').eq('game_id', gameId).order('order_index'),
        supabase.from('submissions').select('*').eq('team_id', teamId),
      ])

      if (gameRes.data) {
        await cacheSet(gameKey, gameRes.data)
        setGame(gameRes.data)
      }
      if (tasksRes.data) {
        await cacheSet(tasksKey, tasksRes.data)
        setTasks(tasksRes.data)
      }
      if (subsRes.data) {
        await cacheSet(subsKey, subsRes.data)
        setSubmissions(subsRes.data)
      }
      if (gameRes.error || tasksRes.error || subsRes.error) throw new Error('partial')
    } catch {
      // Offline / kļūda → no cache
      const [g, t, s] = await Promise.all([
        cacheGet(gameKey),
        cacheGet(tasksKey),
        cacheGet(subsKey),
      ])
      if (g) setGame(g)
      if (t) setTasks(t)
      if (s) setSubmissions(s)
    } finally {
      const p = await getPending()
      setPending(p.filter((r) => r.team_id === teamId))
      setLoading(false)
    }
  }, [gameId, teamId])

  useEffect(() => {
    load()
  }, [load])

  // Atjauno gaidošo rindu, kad notiek sync
  useEffect(() => {
    const onSynced = () => load()
    window.addEventListener('papaznieks:synced', onSynced)
    return () => window.removeEventListener('papaznieks:synced', onSynced)
  }, [load])

  return { game, tasks, submissions, pending, loading, refresh: load }
}
