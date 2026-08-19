import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// CRIAR E EXPORTAR O CLIENTE
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// LOG PARA VERIFICAR
console.log('✅ Supabase client criado!');