// web/src/features/users/UserBar.tsx
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useUser, type StorageMode } from '../../hooks/useUser';
import UsersList from './UsersList';
import type { User } from '../../api/dto';

//
// ───────────────────────────────────────────────────────────────
// Identity persistence across reloads
// ───────────────────────────────────────────────────────────────
// Recommended for dev/tests: session-only (clears on browser reload)
const STORAGE_MODE: StorageMode = 'session';

// If you keep STORAGE_MODE='local', you can also force-wipe on each mount
const CLEAR_ON_RELOAD = false;

export default function UserBar(): JSX.Element {
  const {
    userId,
    user,
    usersList,
    loading,
    err,
    load,
    loadList,
    upsert,
    setUser,
    setUserId,
  } = useUser(STORAGE_MODE);

  // Start empty; only fill when an actual user is loaded or picked
  const [name, setName] = useState<string>('');
  const [cats, setCats] = useState<string>('');

  // Refs to defeat browser autofill/restoration
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const catsInputRef = useRef<HTMLInputElement | null>(null);

  const storage = useMemo(
    () => (STORAGE_MODE === 'session' ? sessionStorage : localStorage),
    []
  );

  // One-time hard reset (prevents Chrome/Edge from restoring previous values)
  useEffect(() => {
    setName('');
    setCats('');
    if (nameInputRef.current) nameInputRef.current.value = '';
    if (catsInputRef.current) catsInputRef.current.value = '';
  }, []);

  // Optional: clear storage on each mount
  useEffect(() => {
    if (CLEAR_ON_RELOAD) {
      storage.removeItem('userId');
      storage.removeItem('displayName');
      setUserId(null);
      setUser(null);
      setName('');
      setCats('');
      if (nameInputRef.current) nameInputRef.current.value = '';
      if (catsInputRef.current) catsInputRef.current.value = '';
    }
    void loadList(); // ensure the list is filled on mount
  }, [loadList]);

  // Load user doc if we have an id but not the object yet
  useEffect(() => {
    if (userId && !user) void load(userId);
  }, [userId, user, load]);

  // Sync inputs when user object changes (not from storage)
  useEffect(() => {
    if (user) {
      const dn = user.displayName || '';
      const dc = (user.categories || []).join(',');
      setName(dn);
      setCats(dc);
      if (nameInputRef.current) nameInputRef.current.value = dn;
      if (catsInputRef.current) catsInputRef.current.value = dc;
    }
  }, [user]);

  // Enregistrer: upsert → refresh list → clear fields
  const save = async () => {
    const categories = cats
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const u = await upsert(name.trim() || 'Joueur', categories);

    // Optional: keep local state in sync
    setUser(u);

    // Refresh list so the UI shows the new/updated user
    await loadList();

    // Clear inputs as requested
    setName('');
    setCats('');
    if (nameInputRef.current) nameInputRef.current.value = '';
    if (catsInputRef.current) catsInputRef.current.value = '';

    // Avoid future autofill
    storage.removeItem('displayName');
  };

  // Create a new local/session id (without page reload)
  const newUser = () => {
    const id =
      typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : 'u_' + Math.random().toString(36).slice(2, 10);

    storage.setItem('userId', id);
    storage.removeItem('displayName');

    setUserId(id);
    setUser(null);
    setName('');
    setCats('');
    if (nameInputRef.current) nameInputRef.current.value = '';
    if (catsInputRef.current) catsInputRef.current.value = '';
  };

  // Pick an existing user from the list (switch identity)
  const pick = (u: User) => {
    storage.setItem('userId', u.userId);
    storage.setItem('displayName', u.displayName);

    setUserId(u.userId);
    setUser(u);
    const dn = u.displayName || '';
    const dc = (u.categories || []).join(',');
    setName(dn);
    setCats(dc);
    if (nameInputRef.current) nameInputRef.current.value = dn;
    if (catsInputRef.current) catsInputRef.current.value = dc;
  };

  const canSave = !loading && name.trim().length > 0;

  return (
    <>
      {/* key forces a remount when identity mode or id changes (kills stubborn autofill) */}
      <div
        key={`${STORAGE_MODE}:${userId || 'no-id'}`}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: 8,
          border: '1px solid #e5e5e5',
          borderRadius: 8,
          margin: '12px 0',
          flexWrap: 'wrap',
        }}
      >
        <span style={{ fontWeight: 600 }}>👤 Utilisateur</span>

        <input
          ref={nameInputRef}
          style={{ width: 200 }}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Votre pseudo"
          aria-label="Pseudo"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          name="user_display_name"
        />

        <input
          ref={catsInputRef}
          style={{ width: 240 }}
          value={cats}
          onChange={(e) => setCats(e.target.value)}
          placeholder="Catégories (ex: timing,morpion)"
          aria-label="Catégories"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          name="user_categories"
        />

        <button onClick={save} disabled={!canSave}>
          {loading ? 'Enregistrement…' : 'Enregistrer'}
        </button>

        <button
          onClick={newUser}
          style={{ marginLeft: 8 }}
          title="Créer un nouvel utilisateur (id local / session)"
        >
          Nouveau joueur
        </button>

        <span style={{ marginLeft: 'auto', color: '#777' }}>
          id: {userId || '(non défini)'} {STORAGE_MODE === 'session' ? '• session' : ''}
        </span>

        {err && <span style={{ color: 'crimson' }}>{err}</span>}
      </div>
      <UsersList users={usersList} loading={loading} error={err || undefined} onPick={pick} />
    </>
  );
}