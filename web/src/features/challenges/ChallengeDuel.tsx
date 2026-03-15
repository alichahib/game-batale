// web/src/features/challenges/ChallengeDuel.tsx
import React, { useEffect, useState } from 'react';
import { api } from '../../api/client';
import type { Challenge, Game } from '../../api/dto';

type Props = { game: Game | null };

export default function ChallengeDuel({ game }: Props) {
  const [challenge, setChallenge] = useState<Challenge | null>(null);
  const [opponentUserId, setOpponentUserId] = useState('');
  const [me, setMe] = useState(localStorage.getItem('userId') || '');
  const [delta, setDelta] = useState(3);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const id = localStorage.getItem('userId');
    if (id) setMe(id);
  }, []);

  const createDuel = async () => {
    if (!game) return;
    setLoading(true); setErr(null);
    try {
      const body = {
        gameId: game._id,
        params: { distance_m: 3, attempts: 10 },
        opponentUserId: opponentUserId || undefined,
      };
      const ch = await api<Challenge>('/challenges', { method: 'POST', body: JSON.stringify(body) });
      setChallenge(ch);
    } catch (e: any) {
      setErr(e.message || 'Erreur création duel');
    } finally { setLoading(false); }
  };

  const scoreFor = async (userId: string) => {
    if (!challenge) return;
    setLoading(true); setErr(null);
    try {
      const ch = await api<Challenge>(`/challenges/${challenge.id}/score/${encodeURIComponent(userId)}`, {
        method: 'POST',
        body: JSON.stringify({ delta })
      });
      setChallenge(ch);
    } catch (e: any) {
      setErr(e.message || 'Erreur score');
    } finally { setLoading(false); }
  };

  return (
    <section style={{ border: '1px solid #ddd', borderRadius: 8, padding: 16 }}>
      <h2>3) Duel 1v1</h2>

      {err && <p style={{ color: 'crimson' }}>{err}</p>}

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
        <input
          style={{ width: 240 }}
          placeholder="Adversaire (userId)"
          value={opponentUserId}
          onChange={(e) => setOpponentUserId(e.target.value)}
        />
        <button onClick={createDuel} disabled={!game || loading}>
          {loading ? 'Création…' : 'Créer un duel'}
        </button>
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
        <input style={{ width: 260 }} value={me} onChange={(e) => setMe(e.target.value)} placeholder="Ton userId (A)" />
        <input type="number" style={{ width: 80 }} value={delta} onChange={(e) => setDelta(parseInt(e.target.value || '0', 10))} />
        <button onClick={() => scoreFor(me)} disabled={!challenge || loading}>+ Score A</button>

        <input style={{ width: 260 }} value={opponentUserId} onChange={(e) => setOpponentUserId(e.target.value)} placeholder="userId adversaire (B)" />
        <button onClick={() => opponentUserId && scoreFor(opponentUserId)} disabled={!challenge || loading || !opponentUserId}>
          + Score B
        </button>
      </div>

      {challenge && (
        <>
          <h3>Challenge</h3>
          <pre style={{ background:'#f7f7f7', padding: 8, borderRadius: 6 }}>
            {JSON.stringify(challenge, null, 2)}
          </pre>
        </>
      )}
    </section>
  );
}
``