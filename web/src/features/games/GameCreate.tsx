// web/src/features/games/GameCreate.tsx
import React from 'react';
import { useGame } from '../../hooks/useGame';
import type { AiSuggest, Game } from '../../api/dto';

type Props = {
  ai: AiSuggest | null;
  onCreated: (g: Game) => void;
};

export default function GameCreate({ ai, onCreated }: Props) {
  const { loading, error, game, createGame } = useGame();

  const submit = async () => {
    if (!ai) return;
    const g = await createGame(ai);
    onCreated(g);
  };

  return (
    <section style={{ border: '1px solid #ddd', borderRadius: 8, padding: 16, marginBottom: 16 }}>
      <h2>2) Publier le jeu</h2>

      <button onClick={submit} disabled={loading || !ai}>
        {loading ? 'Création…' : 'Créer le jeu'}
      </button>

      {error && <p style={{ color: 'crimson' }}>Erreur: {error}</p>}

      {game && (
        <pre style={{ background: '#f7f7f7', padding: 8, borderRadius: 6 }}>
          {JSON.stringify(game, null, 2)}
        </pre>
      )}
    </section>
  );
}