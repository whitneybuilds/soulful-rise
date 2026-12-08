// Public settings for the Supabase project "soulful-rise".
// Both values are safe to keep in the app: the publishable key only opens what the
// server functions allow. The AI key and Rachel's studio code live in
// Supabase secrets, never here.
export const SUPABASE_URL = 'https://nqiwgsrmixvnwsemdqaw.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_O-viQsmYaArS5rbThx128Q_7HAJu2LE';

export const isConfigured = !SUPABASE_URL.includes('YOUR-PROJECT-ID');
