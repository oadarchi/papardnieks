import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { cacheGet, cacheSet } from '../lib/offline'

// Ielādē komandu pēc team_token. Offline → atgriež cache-oto komandu.
export function useTeam(token) {
  const [team, setTeam] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let active = true
    if (!token) return
    setLoading(true)

    ;(async () => {
      const cacheKey = `team_${token}`
      try {
        const { data, error: err } = await supabase
          .from('teams')
          .select('*')
          .eq('team_token', token)
          .maybeSingle()
        if (err) throw err
        if (!data) {
          // varbūt offline pirmā ielāde nokrita — pamēģini cache
          const cached = await cacheGet(cacheKey)
          if (!active) return
          if (cached) setTeam(cached)
          else setError('Komanda nav atrasta')
        } else {
          await cacheSet(cacheKey, data)
          if (!active) return
          setTeam(data)
        }
      } catch {
        const cached = await cacheGet(cacheKey)
        if (!active) return
        if (cached) setTeam(cached)
        else setError('Komanda nav atrasta')
      } finally {
        if (active) setLoading(false)
      }
    })()

    return () => {
      active = false
    }
  }, [token])

  return { team, loading, error }
}
