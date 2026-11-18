import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

const enabled = import.meta.env.VITE_SUPABASE_ENABLED === 'true';

export const supabase = enabled && url && publishableKey ? createClient(url, publishableKey, {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
}) : null;

export const liveMode = Boolean(supabase);
export const quoteFunctionName = import.meta.env.VITE_SUPABASE_QUOTE_FUNCTION || 'smooth-responder';

export function fromDatabase(row) {
  return {
    databaseId: row.id,
    id: row.reference_number,
    received: row.received_at,
    name: row.customer_name,
    email: row.email || '',
    phone: row.phone || '',
    service: row.service_type,
    description: row.description,
    status: row.status,
    demo: false,
  };
}
