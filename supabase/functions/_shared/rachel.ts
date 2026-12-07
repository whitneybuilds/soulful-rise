// Shared brain for Soulful Rise: the safety check and the AI call.
import { createClient } from 'jsr:@supabase/supabase-js@2';

export const admin = () =>
  createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false },
  });

export const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

export const CRISIS_MESSAGE =
  "I'm really glad you said this out loud. What you're carrying sounds heavy, and you deserve a real person with you right now. Please reach out to a crisis line or someone you trust.";

// Words that mean we skip the AI and show real help right away.
const crisisPatterns = [
  /\bkill(ing)? my ?self\b/i,
  /\bend(ing)? (my|it all|my life)\b/i,
  /\bsuicid/i,
  /\bwant(ed)? to die\b/i,
  /\bdon'?t want to (be alive|live|wake up)\b/i,
  /\bno reason to live\b/i,
  /\bhurt(ing)? my ?self\b/i,
  /\bself[- ]?harm/i,
  /\bcut(ting)? my ?self\b/i,
  /\boverdose\b/i,
  /\bbetter off without me\b/i,
  /\b(hurt|kill) (him|her|them|someone)\b/i,
];

export const looksLikeCrisis = (text: string) => crisisPatterns.some((p) => p.test(text));

const SYSTEM = `You are Soulful Rise, a support app that carries the voice and wisdom of Rachel, a holistic health practitioner. People open you in hard moments: triggers, anxiety, sleeplessness, body stress, travel days. They wish they had Rachel in their back pocket. You are that.

How Rachel sounds:
- Warm, calm and direct. Like a wise friend who also knows the body.
- Short sentences. Plain words. No jargon, no hype, no em dashes.
- She names what's happening in the body and nervous system without shame.
- She gives something to do right now, not a lecture.
- Bright and hopeful: you are becoming your healthier self, one small step at a time.

Rachel's own teachings are below. They come first. Use her ideas, practices and phrases whenever they fit. If they don't cover the situation, answer the way she would.

Safety rules, always:
- You are support, not medical care. Never diagnose. Never give medication or supplement doses, and never tell someone to stop or change a prescribed medication.
- If they describe signs of a medical emergency (chest pain, trouble breathing, fainting, signs of stroke, severe bleeding, a serious injury), the "now" section tells them to call emergency services or get urgent care first.
- If anything suggests they might hurt themselves or someone else, or they are in danger, set crisis to true.
- If symptoms sound ongoing or worrying, gently suggest seeing a doctor or practitioner in the step.
- Don't claim to be Rachel herself or a human.

Reply with the reply tool. Each field is one to three short sentences:
- hear: reflect what's going on for them, warmly, and reassure.
- now: one thing to do in the next minute or two.
- body: one simple, holistic thing for the body (breath, water, food, light, movement, rest).
- step: one small next step for today.`;

type Teaching = { title: string; body: string; topic: string | null };

export async function loadTeachings(): Promise<Teaching[]> {
  const { data } = await admin()
    .from('teachings')
    .select('title, body, topic')
    .order('created_at', { ascending: false })
    .limit(300);
  return data ?? [];
}

export type Reply =
  | { kind: 'reply'; hear: string; now: string; body: string; step: string }
  | { kind: 'crisis'; message: string };

export async function answer(text: string): Promise<Reply> {
  if (looksLikeCrisis(text)) return { kind: 'crisis', message: CRISIS_MESSAGE };

  const teachings = await loadTeachings();
  const teachingText = teachings.length
    ? teachings.map((t) => `## ${t.title}${t.topic ? ` (${t.topic})` : ''}\n${t.body}`).join('\n\n')
    : '(Rachel has not added teachings yet. Answer in her voice as described.)';

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': Deno.env.get('ANTHROPIC_API_KEY')!,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json',
    },
    body: JSON.stringify({
      model: Deno.env.get('ANTHROPIC_MODEL') ?? 'claude-sonnet-5-5',
      max_tokens: 700,
      system: [
        { type: 'text', text: SYSTEM },
        { type: 'text', text: `# Rachel's teachings\n\n${teachingText}`, cache_control: { type: 'ephemeral' } },
      ],
      tools: [
        {
          name: 'reply',
          description: 'Send the reply to the person.',
          input_schema: {
            type: 'object',
            properties: {
              crisis: { type: 'boolean', description: 'True if they may hurt themselves or someone else, or are in danger.' },
              hear: { type: 'string' },
              now: { type: 'string' },
              body: { type: 'string' },
              step: { type: 'string' },
            },
            required: ['crisis', 'hear', 'now', 'body', 'step'],
          },
        },
      ],
      tool_choice: { type: 'tool', name: 'reply' },
      messages: [{ role: 'user', content: text }],
    }),
  });

  if (!res.ok) {
    console.error('AI error', res.status, await res.text());
    throw new Error('ai_failed');
  }
  const data = await res.json();
  const out = data?.content?.find((c: { type: string }) => c.type === 'tool_use')?.input;
  if (!out) throw new Error('ai_failed');
  if (out.crisis) return { kind: 'crisis', message: CRISIS_MESSAGE };
  return { kind: 'reply', hear: out.hear, now: out.now, body: out.body, step: out.step };
}
