// Public settings for the Supabase project "soulful-rise".
// Both values are safe to keep in the app: the anon key only opens what the
// server functions allow. The AI key and Rachel's studio code live in
// Supabase secrets, never here.
export const SUPABASE_URL = 'https://YOUR-PROJECT-ID.supabase.co';
export const SUPABASE_ANON_KEY = 'YOUR-ANON-KEY';

export const isConfigured = !SUPABASE_URL.includes('YOUR-PROJECT-ID');
