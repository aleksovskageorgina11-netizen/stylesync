import { InjectionToken } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Both values are public: they end up in the browser. The access rules in
// supabase/schema.sql decide what a visitor may do.
const SUPABASE_URL = 'https://gyptkuwkghzarwqtcnxf.supabase.co';
const SUPABASE_PUBLIC_KEY = 'sb_publishable_RccpiurRT0h2jLqJ8x1dlA_OmdkpAGN';

// A token instead of a plain constant, so tests can replace the real database with a fake.
export const SUPABASE = new InjectionToken<SupabaseClient>('SUPABASE', {
  providedIn: 'root',
  factory: () =>
    createClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY, { auth: { persistSession: false } }),
});
