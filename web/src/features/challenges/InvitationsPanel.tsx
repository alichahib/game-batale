// web/src/features/challenges/InvitationsPanel.tsx
import React, { useEffect, useState } from 'react';
import { api } from '../../api/client';
import type { Challenge } from '../../api/dto';

export default function InvitationsPanel(): JSX.Element {
  const [list, setList] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const load = async () => {
    setLoading(true); setErr(null);
    try {
      const res = await api<Challenge[]>('/challenges/invitations');
      setList(Array.isArray(res) ? res : []);
    } catch (e: any) {
      setErr(e.message || 'Erreur invitations');
    } finally { setLoading(false); }
  };

  const accept = async (id: string) => {
    setLoading(true); setErr(null);
    try {
      await api(`/challenges/${id}/accept`, { method: 'POST' });
      await load();
    } catch (e: any) {
      setErr(e.message || 'Erreur acceptation');
    } finally { setLoading(false); }
  };

  const decline = async (id: string) => {
    setLoading(true); setErr(null);
    try {
      await api(`/challenges/${id}/decline`, { method: 'POST' });
      await load();
    } catch (e: any) {
      setErr(e.message || 'Erreur refus');
    } finally { setLoading(false); }
  };

  useEffect(() => { void load(); }, []);

  return (
    <section style={{ border: '1px solid #ddd', borderRadius: 8, padding: 16, marginBottom: 16 }}>
      <h2>Invitations</h2>
      {err && <p style={{ color: 'crimson' }}>{err}</p>}
      {loading && <p style={{ color: '#777' }}>Chargement…</p>}
      {list.length === 0 && !loading ? (
        <p style={{ color: '#777' }}>Aucune invitation</p>
      ) : (
        <ul style={{ listStyle: 'none', paddingLeft: 0, margin: 0 }}>
          {list.map((c) => (
            <li key={c.id} style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '6px 0' }}>
              <span><strong>Jeu:</strong> {String(c.gameId)}</span>
              {c.inviteCode && <span> • <strong>Code:</strong> <code>{c.inviteCode}</code></span>}
              <span style={{ marginLeft: 'auto' }}>
                <button onClick={() => accept(c.id)} disabled={loading}>Accepter</button>
                <button onClick={() => decline(c.id)} disabled={loading} style={{ marginLeft: 8 }}>Refuser</button>
              </span>
            </li>
          ))}
        </ul>
      )}
      <div style={{ marginTop: 8 }}>
        <button onClick={load} disabled={loading}>Rafraîchir</button>
      </div>
    </section>
  );
}