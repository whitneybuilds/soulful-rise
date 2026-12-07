// POST { text, deviceId } -> a Rachel-coded reply, or a crisis reply.
// What people say is never saved.
import { admin, answer, json } from '../_shared/rachel.ts';

const DAILY_LIMIT = Number(Deno.env.get('DAILY_LIMIT') ?? '25');

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'Not found' }, 404);
  let body: { text?: string; deviceId?: string };
  try {
    body = await req.json();
  } catch {
    return json({ error: 'Bad request' }, 400);
  }
  const text = (body.text ?? '').trim();
  const deviceId = (body.deviceId ?? '').trim().slice(0, 64);
  if (!text || !deviceId) return json({ error: 'Say a little more and try again.' }, 400);
  if (text.length > 3000) return json({ error: "That's a lot to hold. Try saying the heart of it in a few sentences." }, 400);

  const { data: count, error } = await admin().rpc('bump_usage', { p_device: deviceId });
  if (error) console.error('usage error', error);
  if (typeof count === 'number' && count > DAILY_LIMIT) {
    return json({ error: "You've talked a lot today. Rest with what you have, and come back tomorrow." }, 429);
  }

  try {
    return json(await answer(text));
  } catch {
    return json({ error: 'Something went quiet on our side. Try again in a moment.' }, 502);
  }
});
