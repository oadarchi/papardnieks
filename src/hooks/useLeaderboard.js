import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

// Reāllaika leaderboard: komandas + kopējie punkti, ar Supabase Realtime.
export function useLeaderboard(gameId) {
  const [rows, setRows] = useState([])
  const [game, setGame] = useState(null)
  const [loading, setLoading] = useState(true)

  const fetchScores = useCallback(async () => {
    if (!gameId) return
    const { data: teams } = await supabase
      .from('teams')
      .select('id, name, color')
      .eq('game_id', gameId)

    const { data: subs } = await supabase
      .from('submissions')
      .select('team_id, score_earned, team:teams!inner(game_id)')
      .eq('team.game_id', gameId)

    const totals = {}
    ;(subs || []).forEach((s) => {
      totals[s.team_id] = (totals[s.team_id] || 0) + (s.score_earned || 0)
    })

    const ranked = (teams || [])
      .map((t) => ({ ...t, score: totals[t.id] || 0 }))
      .sort((a, b) => b.score - a.score)

    setRows(ranked)
    setLoading(false)
  }, [gameId])

  useEffect(() => {
    if (!gameId) return
    supabase
      .from('games')
      .select('*')
      .eq('id', gameId)
      .maybeSingle()
      .then(({ data }) => setGame(data))
    fetchScores()

    const channel = supabase
      .channel(`leaderboard_${gameId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'submissions' },
        () => fetchScores(),
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [gameId, fetchScores])

  return { rows, game, loading }
}
