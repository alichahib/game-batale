// web/src/hooks/useGame.ts
import { useCallback, useState } from 'react';
import { api } from '../api/client';
import type { AiSuggest, Game } from '../api/dto';

export function useGame() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [game, setGame] = useState<Game | null>(null);

  const createGame = useCallback(async (ai: AiSuggest) => {
    setLoading(true); setError(null);

    try {
      const body = {
        name: ai.name,
        objects: ai.objects,
        rules: ai,
        category: ai.category,
        tags: ai.tags ?? [],
        createdBy: { type: 'ai' },
        aiMeta: { model: 'mock-v1', prompt: 'suggest' },
      };

      const g = await api<Game>('/games', {
        method: 'POST',
        body: JSON.stringify(body),
      });

      setGame(g);
      return g;
    } catch (err: any) {
      setError(err.message ?? 'Erreur jeu');
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { loading, error, game, createGame };
}