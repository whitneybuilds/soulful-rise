# Soulful Rise

Rachel in your back pocket. Say what's coming up, get a reply in Rachel's way: what's happening, what to do right now, something for your body, and one small step.

## What's in here

| Part | Where |
|---|---|
| The app (Talk, Toolkit, Rachel's studio) | `App.tsx`, `src/` |
| Words people read (feelings, practices, safety line) | `src/content.ts` |
| Server address (public) | `src/config.ts` |
| Database tables | `supabase/migrations/` |
| Server functions (AI reply, studio) | `supabase/functions/` |

## Rachel's studio

Hold the Soulful Rise name at the top of the app for two seconds, then enter the studio code. Record or write teachings. Use "Is this you?" to test replies and correct them.

## Secrets (set in Supabase, never in this code)

- `ANTHROPIC_API_KEY`: the AI account key
- `STUDIO_CODE`: Rachel's studio code, at least 8 characters
- Optional: `DAILY_LIMIT` (default 25 replies per phone per day), `ANTHROPIC_MODEL`

## Privacy

What people say is sent to the AI to get a reply and is never saved. Only Rachel's teachings and a daily count per phone (a random id, nothing personal) are stored.

## Running it

1. `npm install`
2. `npx expo start`, then open in Expo Go. Voice input needs the TestFlight build; in Expo Go use typing or the keyboard mic.
3. TestFlight: `npx eas-cli@latest build --platform ios --auto-submit`
