import { createClient } from '@supabase/supabase-js';

/*
 * Koneksi ke Supabase.
 * Isi di file .env (di folder frontend, sejajar package.json):
 *   VITE_SUPABASE_URL=https://xxxx.supabase.co
 *   VITE_SUPABASE_ANON_KEY=eyJ...   <- kunci "anon public" (BUKAN service_role)
 * Kunci anon memang publik; yang melindungi data adalah aturan RLS di Supabase.
 */
const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  console.error('VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY belum diisi di file .env');
}

export const supabase = createClient(url || 'http://localhost', anonKey || 'missing', {
  auth: { persistSession: false }, // situs publik, tidak ada login
});