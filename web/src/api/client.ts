// web/src/api/client.ts
const ABS = (process.env.REACT_APP_API_URL || '').trim();

export function ensureUserId(storage: Storage = localStorage): string {
  const existing = storage.getItem('userId');
  if (existing) return existing;
  const id =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : 'u_' + Math.random().toString(36).slice(2, 10);
  storage.setItem('userId', id);
  return id;
}

export async function api<T = any>(path: string, init?: RequestInit): Promise<T> {
  const url = ABS ? `${ABS}${path}` : `/api${path}`;
  const userId = ensureUserId(localStorage);
  const res = await fetch(url, {
    method: init?.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      'X-User-Id': userId,
      ...(init?.headers || {}),
    },
    body: init?.body,
  });

  if (res.status === 204) return null as T;
  const text = await res.text().catch(() => '');
  if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText} — ${text || '<empty>'}`);
  if (!text) return null as T;
  try {
    return JSON.parse(text) as T;
  } catch {
    return text as unknown as T;
  }
}