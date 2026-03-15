// web/src/features/users/UsersList.tsx
import React from 'react';
import type { User } from '../../api/dto';

type Props = {
  users: User[];
  loading?: boolean;
  error?: string;
  onPick: (u: User) => void;
};

export default function UsersList({ users, loading, error, onPick }: Props): JSX.Element {
  return (
    <div style={{ border: '1px dashed #ccc', borderRadius: 8, padding: 8, margin: '12px 0' }}>
      <strong>👥 Utilisateurs</strong>
      {loading && <span style={{ marginLeft: 8, color: '#777' }}>Chargement…</span>}
      {error && <span style={{ marginLeft: 8, color: 'crimson' }}>{error}</span>}
      <ul style={{ listStyle: 'none', paddingLeft: 0, margin: '8px 0' }}>
        {users.map((u) => (
          <li
            key={u.userId}
            style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '4px 0' }}
          >
            <code style={{ background: '#f7f7f7', padding: '2px 6px', borderRadius: 4 }}>
              {u.userId}
            </code>
            <span>{u.displayName}</span>
            <button onClick={() => onPick(u)} style={{ marginLeft: 'auto' }}>
              Utiliser
            </button>
          </li>
        ))}
        {users.length === 0 && !loading && <li style={{ color: '#777' }}>Aucun utilisateur</li>}
      </ul>
    </div>
  );
}