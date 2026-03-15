import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client';
import type { User } from '../api/dto';

export function useUsersList() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const load = useCallback(async (q?: string) => {
    setLoading(true); setErr(null);
    try {
      const qs = q ? `?q=${encodeURIComponent(q)}` : '';
      const list = await api<User[]>(`/users${qs}`);
      setUsers(Array.isArray(list) ? list : []);
      return list;
    } catch (e: any) {
      setErr(e.message || 'Erreur liste users');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  return { users, loading, err, load };
}