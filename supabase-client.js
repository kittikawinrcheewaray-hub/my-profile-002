const SUPABASE_URL = 'https://pucgfrlsxogbtejhzpdk.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_DJP5zHTeK_HxyvwlgcYhAA_krj1ZfCe';

window.supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);
