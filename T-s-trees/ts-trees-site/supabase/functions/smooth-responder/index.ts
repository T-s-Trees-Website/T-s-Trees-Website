import { createClient } from 'npm:@supabase/supabase-js@^2';
import { corsHeaders } from 'npm:@supabase/supabase-js@^2/cors';
import { alertText, makeReference, validateQuote } from './core.js';

function response(body: unknown, status: number, origin: string | null) {
  const allowed = (Deno.env.get('ALLOWED_ORIGINS') ?? '').split(',').map(value => value.trim()).filter(Boolean);
  const allowOrigin = allowed.length ? (origin && allowed.includes(origin) ? origin : allowed[0]) : '*';
  return Response.json(body, { status, headers: { ...corsHeaders, 'Access-Control-Allow-Origin': allowOrigin, Vary: 'Origin' } });
}

function adminClient() {
  const url = Deno.env.get('SUPABASE_URL');
  const keys = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}');
  const key = keys.default ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!url || !key) throw new Error('Supabase backend is not configured');
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
}

async function sendEmail(reference: string, message: string) {
  const key = Deno.env.get('RESEND_API_KEY');
  const from = Deno.env.get('ALERT_EMAIL_FROM');
  const to = Deno.env.get('OWNER_EMAIL');
  if (!key || !from || !to) return;
  const result = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', 'Idempotency-Key': reference },
    body: JSON.stringify({ from, to: [to], subject: `New quote request ${reference}`, text: message }),
    signal: AbortSignal.timeout(8000),
  });
  if (!result.ok) throw new Error(`Resend returned ${result.status}`);
}

async function sendSms(message: string) {
  const sid = Deno.env.get('TWILIO_ACCOUNT_SID');
  const token = Deno.env.get('TWILIO_AUTH_TOKEN');
  const from = Deno.env.get('TWILIO_FROM_NUMBER');
  const to = Deno.env.get('OWNER_PHONE');
  if (!sid || !token || !from || !to) return;
  const result = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: 'POST',
    headers: { Authorization: `Basic ${btoa(`${sid}:${token}`)}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ From: from, To: to, Body: message }),
    signal: AbortSignal.timeout(8000),
  });
  if (!result.ok) throw new Error(`Twilio returned ${result.status}`);
}

export default {
  async fetch(req: Request) {
    const origin = req.headers.get('Origin');
    const allowed = (Deno.env.get('ALLOWED_ORIGINS') ?? '').split(',').map(value => value.trim()).filter(Boolean);
    if (origin && allowed.length && !allowed.includes(origin)) return response({ error: 'Origin not allowed.' }, 403, origin);
    if (req.method === 'OPTIONS') return response({ ok: true }, 200, origin);
    if (req.method !== 'POST') return response({ error: 'Method not allowed.' }, 405, origin);

    try {
      const text = await req.text();
      if (text.length > 10000) return response({ error: 'Request is too large.' }, 413, origin);
      let input: unknown;
      try { input = JSON.parse(text); }
      catch { return response({ error: 'Please check the request details.' }, 400, origin); }
      // A hidden field provides a small amount of bot friction without collecting extra data.
      if (input && typeof input === 'object' && 'website' in input && input.website) return response({ error: 'Please check the request details.' }, 400, origin);
      const { data: clean, error: validationError } = validateQuote(input);
      if (validationError) return response({ error: validationError }, 400, origin);

      const admin = adminClient();
      let saved: { reference_number: string; received_at: string } | null = null;
      for (let attempt = 0; attempt < 5; attempt++) {
        const reference = makeReference(new Date().getFullYear(), crypto.getRandomValues(new Uint8Array(8)));
        const { data, error } = await admin.from('quote_requests')
          .insert({ ...clean, reference_number: reference })
          .select('reference_number, received_at').single();
        if (!error) { saved = data; break; }
        if (error.code !== '23505') throw new Error(`Database insert failed: ${error.code}`);
      }
      if (!saved) throw new Error('Could not allocate a reference number');

      const message = alertText(saved.reference_number, Deno.env.get('DASHBOARD_URL') ?? '');
      const notifications = await Promise.allSettled([sendEmail(saved.reference_number, message), sendSms(message)]);
      for (const result of notifications) {
        if (result.status === 'rejected') console.error('Owner alert failed', saved.reference_number, String(result.reason));
      }
      return response({ reference_number: saved.reference_number, received_at: saved.received_at }, 201, origin);
    } catch (error) {
      console.error('Quote submission failed', error instanceof Error ? error.message : String(error));
      return response({ error: 'The request could not be saved. Please try again.' }, 500, origin);
    }
  },
};
