// Server-only Supabase client. The key never reaches the browser.
import { createClient } from '@supabase/supabase-js';

export function db() {
  return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  });
}

export async function reviewsFor(employeeId) {
  let query = db().from('reviews').select('*').order('month', { ascending: false });
  if (employeeId) query = query.eq('employee_id', employeeId);
  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return data;
}
