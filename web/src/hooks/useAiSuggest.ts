// web/src/hooks/useAiSuggest.ts
import { useCallback, useState } from 'react';
import { api } from '../api/client';
import type { AiSuggest, Category } from '../api/dto';

export function useAiSuggest() {
  const [data, setData] = useState<AiSuggest | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const reset = () => {
    setData(null);
    setError(null);
  };

  const suggest = useCallback(
    async (objects: string[], context: string, category: Category) => {
      setLoading(true);
      setError(null);

      try {
        const body = { objects, context, category };
        const result = await api<AiSuggest>('/ai/suggest', {
          method: 'POST',
          body: JSON.stringify(body),
        });

        setData(result);
        return result;
      } catch (err: any) {
        setError(err.message ?? 'Erreur IA');
        throw err;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return { data, loading, error, suggest, reset };
}