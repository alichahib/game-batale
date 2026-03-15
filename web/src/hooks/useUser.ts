// web/src/hooks/useUser.ts
import { useCallback, useEffect, useMemo, useState } from 'react';
import { api, ensureUserId } from '../api/client';
import type { User } from '../api/dto';

export type StorageMode = 'local' | 'session';

/**
 * Hook utilisateur : charge / crée / sélectionne un utilisateur,
 * avec stockage au choix (localStorage ou sessionStorage).
 *
 * - storageMode: 'local' (persiste entre refresh) ou 'session' (s'efface au refresh).
 * - load(userId?): charge un user précis ou l'user courant.
 * - loadList(q?): récupère la liste des users (option recherche).
 * - upsert(displayName, categories): crée/maj l'utilisateur courant.
 */
export function useUser(storageMode: StorageMode = 'local') {
  const storage = useMemo(
    () => (storageMode === 'session' ? sessionStorage : localStorage),
    [storageMode]
  );

  const [userId, setUserId] = useState<string | null>(storage.getItem('userId'));
  const [user, setUser] = useState<User | null>(null);
  const [usersList, setUsersList] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  // Guarantee a userId exists in the chosen storage
  useEffect(() => {
    if (!userId) {
      const id = ensureUserId(storage);
      setUserId(id);
    }
  }, [userId, storage]);

  // Load one user
  const load = useCallback(
    async (uid?: string) => {
      const id = uid || userId || storage.getItem('userId') || undefined;
      if (!id) return null;
      setLoading(true);
      setErr(null);
      try {
        const u = await api<User>(`/users/${encodeURIComponent(id)}`);
        setUser(u || null);
        if (u?.userId) storage.setItem('userId', u.userId);
        if (u?.displayName) storage.setItem('displayName', u.displayName);
        if (!userId && u?.userId) setUserId(u.userId);
        return u;
      } catch (e: any) {
        setErr(e.message || 'Erreur chargement utilisateur');
        return null;
      } finally {
        setLoading(false);
      }
    },
    [userId, storage]
  );

  // Load list
  const loadList = useCallback(
    async (q?: string) => {
      setLoading(true);
      setErr(null);
      try {
        const qs = q ? `?q=${encodeURIComponent(q)}` : '';
        const list = await api<User[]>(`/users${qs}`);
        setUsersList(Array.isArray(list) ? list : []);
        return list;
      } catch (e: any) {
        setErr(e.message || 'Erreur liste users');
        return [];
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // Create/update current user
  const upsert = useCallback(
    async (displayName: string, categories: string[] = []) => {
      setLoading(true);
      setErr(null);
      try {
        const id = userId || storage.getItem('userId') || ensureUserId(storage);
        const payload = { userId: id, displayName, categories };
        const u = await api<User>('/users', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        setUser(u);
        storage.setItem('userId', u.userId);
        storage.setItem('displayName', u.displayName);
        if (!userId) setUserId(u.userId);
        return u;
      } catch (e: any) {
        setErr(e.message || 'Erreur enregistrement utilisateur');
        throw e;
      } finally {
        setLoading(false);
      }
    },
    [userId, storage]
  );

  return {
    storageMode,
    userId,
    user,
    usersList,
    loading,
    err,
    load,
    loadList,
    upsert,
    setUserId,
    setUser,
  };
}