import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Crypto from 'expo-crypto';
import { SUPABASE_ANON_KEY, SUPABASE_URL, isConfigured } from './config';

export type Reply =
  | { kind: 'reply'; hear: string; now: string; body: string; step: string }
  | { kind: 'crisis'; message: string };

export type Teaching = {
  id: string;
  created_at: string;
  title: string;
  body: string;
  topic: string | null;
  source: string;
};

// A random id for this phone, so the server can keep daily use fair.
// It isn't tied to a name, email or anything personal.
async function deviceId(): Promise<string> {
  const key = 'soulful-rise-device-id';
  let id = await AsyncStorage.getItem(key);
  if (!id) {
    id = Crypto.randomUUID();
    await AsyncStorage.setItem(key, id);
  }
  return id;
}

async function call<T>(fn: string, payload: object): Promise<T> {
  if (!isConfigured) {
    throw new Error('Soulful Rise is not connected to its server yet.');
  }
  const res = await fetch(`${SUPABASE_URL}/functions/v1/${fn}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      apikey: SUPABASE_ANON_KEY,
    },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || 'Something went quiet on our side. Try again in a moment.');
  }
  return data as T;
}

export async function askRachel(text: string): Promise<Reply> {
  return call<Reply>('ask', { text, deviceId: await deviceId() });
}

export const studio = {
  check: (code: string) => call<{ ok: true }>('studio', { code, action: 'check' }),
  list: (code: string) => call<{ teachings: Teaching[] }>('studio', { code, action: 'list' }),
  add: (code: string, t: { title: string; body: string; topic?: string; source: string }) =>
    call<{ teaching: Teaching }>('studio', { code, action: 'add', ...t }),
  remove: (code: string, id: string) => call<{ ok: true }>('studio', { code, action: 'delete', id }),
  // Rachel tries a situation and sees the reply, without counting toward daily use.
  tryOut: (code: string, text: string) => call<Reply>('studio', { code, action: 'try', text }),
};
