const SERVICES = new Set(['Tree removal', 'Pruning', 'Stump grinding', 'Hedge trimming', 'Other']);
const REFERENCE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function validateQuote(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { error: 'Please check the request details.' };
  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  const email = typeof raw.email === 'string' ? raw.email.trim().toLowerCase() : '';
  const phone = typeof raw.phone === 'string' ? raw.phone.trim() : '';
  const service = typeof raw.service === 'string' ? raw.service.trim() : '';
  const description = typeof raw.description === 'string' ? raw.description.trim() : '';

  if (name.length < 2 || name.length > 120) return { error: 'Please enter your name.' };
  if (!SERVICES.has(service)) return { error: 'Please select a service.' };
  if (description.length < 10 || description.length > 2000) return { error: 'Please describe the work in 10 to 2000 characters.' };
  if (!email && !phone) return { error: 'Please provide an email address or phone number.' };
  if (email && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) return { error: 'Please enter a valid email address.' };
  if (phone && (phone.length > 30 || phone.replace(/\D/g, '').length < 10)) return { error: 'Please enter a valid phone number.' };
  return { data: { customer_name: name, email: email || null, phone: phone || null, service_type: service, description } };
}

export function makeReference(year, randomBytes) {
  if (randomBytes.length < 8) throw new Error('Eight random bytes are required');
  const suffix = Array.from(randomBytes.slice(0, 8), byte => REFERENCE_CHARS[byte & 31]).join('');
  return `TT-${year}-${suffix}`;
}

export function alertText(reference, dashboardUrl) {
  const destination = dashboardUrl ? ` Sign in to review: ${dashboardUrl}` : ' Sign in to the owner dashboard to review.';
  return `New T's Trees quote request ${reference}.${destination}`;
}
