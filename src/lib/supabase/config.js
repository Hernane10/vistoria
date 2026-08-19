import { createClient } from '@supabase/supabase-js';

const supabaseUrl ='https://tskvzrbvtfypqjuzrdzh.supabase.co';
const supabaseAnonKey ='sb_publishable_J3ut_dEopFdPCcMYbHjfFA_WweP6pHA';

console.log('🚀 URL:', supabaseUrl);
console.log('🔑 KEY:', supabaseAnonKey);

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
export const SUPABASE_URL = supabaseUrl;