// web/src/hooks/useChallenge.ts
import { useCallback, useState } from 'react'
import { api } from '../api/client'
import type { Challenge } from '../api/dto'

export function useChallenge() {
  const [challenge, setChallenge] = useState<Challenge | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const createMatch = useCallback(async (gameId: string, params: any, minPlayers = 2, maxPlayers?: number) => {
    setLoading(true); setError(null)
    try {
      const body: any = { gameId, params, minPlayers }
      if (typeof maxPlayers === 'number') body.maxPlayers = maxPlayers
      const ch = await api<Challenge>('/challenges/match', {
        method: 'POST',
        body: JSON.stringify(body)
      })
      setChallenge(ch)
      return ch
    } catch (e: any) {
      setError(e.message || 'Erreur création match')
      throw e
    } finally { setLoading(false) }
  }, [])

  const joinByCode = useCallback(async (inviteCode: string) => {
    setLoading(true); setError(null)
    try {
      const ch = await api<Challenge>(`/challenges/join/${encodeURIComponent(inviteCode)}`, { method: 'POST' })
      setChallenge(ch)
      return ch
    } catch (e: any) {
      setError(e.message || 'Erreur join code')
      throw e
    } finally { setLoading(false) }
  }, [])

  const ready = useCallback(async (challengeId: string) => {
    setLoading(true); setError(null)
    try {
      const ch = await api<Challenge>(`/challenges/${challengeId}/ready`, { method: 'POST' })
      setChallenge(ch)
      return ch
    } catch (e: any) {
      setError(e.message || 'Erreur ready')
      throw e
    } finally { setLoading(false) }
  }, [])

  const postScore = useCallback(async (challengeId: string, delta: number) => {
    setLoading(true); setError(null)
    try {
      const ch = await api<Challenge>(`/challenges/${challengeId}/score`, {
        method: 'POST',
        body: JSON.stringify({ delta })
      })
      setChallenge(ch)
      return ch
    } catch (e: any) {
      setError(e.message || 'Erreur score')
      throw e
    } finally { setLoading(false) }
  }, [])

  return { challenge, setChallenge, loading, error, createMatch, joinByCode, ready, postScore }
}