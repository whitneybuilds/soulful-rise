// Rachel's studio. Every call needs her studio code (the STUDIO_CODE secret).
// Actions: check, list, add, delete, try.
import { admin, answer, json } from '../_shared/rachel.ts';

function sameCode(a: string, b: string) {
  const x = new TextEncoder().encode(a);
  const y = new TextEncoder().encode(b);
  if (x.length !== y.length) return false;
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'Not found' }, 404);
  let b: Record<string, string>;
  try {
    b = await req.json();
  } catch {
    return json({ error: 'Bad request' }, 400);
  }
  const secret = Deno.env.get('STUDIO_CODE') ?? '';
  if (secret.length < 8 || !sameCode(String(b.code ?? ''), secret)) {
    await new Promise((r) => setTimeout(r, 800));
    return json({ error: "That code didn't work." }, 401);
  }

  const db = admin();
  switch (b.action) {
    case 'check':
      return json({ ok: true });
    case 'list': {
      const { data, error } = await db.from('teachings').select('*').order('created_at', { ascending: false });
      if (error) return json({ error: 'Could not load teachings.' }, 500);
      return json({ teachings: data });
    }
    case 'add': {
      const title = String(b.title ?? '').trim().slice(0, 200);
      const body = String(b.body ?? '').trim().slice(0, 8000);
      const source = ['voice', 'written', 'correction'].includes(b.source) ? b.source : 'written';
      if (!title || !body) return json({ error: 'Add a few words first.' }, 400);
      const { data, error } = await db
        .from('teachings')
        .insert({ title, body, topic: b.topic ? String(b.topic).slice(0, 40) : null, source })
        .select()
        .single();
      if (error) return json({ error: 'Could not save.' }, 500);
      return json({ teaching: data });
    }
    case 'delete': {
      const { error } = await db.from('teachings').delete().eq('id', String(b.id ?? ''));
      if (error) return json({ error: 'Could not remove.' }, 500);
      return json({ ok: true });
    }
    case 'try': {
      const text = String(b.text ?? '').trim().slice(0, 3000);
      if (!text) return json({ error: 'Type a situation first.' }, 400);
      try {
        return json(await answer(text));
      } catch {
        return json({ error: 'The AI did not answer. Check the ANTHROPIC_API_KEY secret.' }, 502);
      }
    }
    default:
      return json({ error: 'Unknown action' }, 400);
  }
});
