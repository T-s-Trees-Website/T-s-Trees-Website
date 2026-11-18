import test from 'node:test';
import assert from 'node:assert/strict';
import { alertText, makeReference, validateQuote } from '../supabase/functions/smooth-responder/core.js';

const valid = { name: ' Jane Homeowner ', email: ' JANE@example.com ', service: 'Pruning', description: 'Branches are close to the driveway.' };

test('accepts one contact method and normalizes data', () => {
  const result = validateQuote(valid);
  assert.deepEqual(result.data, {
    customer_name: 'Jane Homeowner', email: 'jane@example.com', phone: null,
    service_type: 'Pruning', description: 'Branches are close to the driveway.',
  });
  assert.ok(validateQuote({ ...valid, email: '', phone: '(518) 555-0123' }).data);
});

test('rejects missing contact details, unknown service, and invalid input', () => {
  assert.match(validateQuote({ ...valid, email: '' }).error, /email address or phone/i);
  assert.match(validateQuote({ ...valid, service: 'Unlisted' }).error, /service/i);
  assert.match(validateQuote({ ...valid, email: 'bad@' }).error, /valid email/i);
  assert.match(validateQuote({ ...valid, description: 'short' }).error, /10 to 2000/i);
});

test('reference number format and owner alerts contain no customer details', () => {
  assert.equal(makeReference(2026, Uint8Array.from([0,1,2,3,4,5,6,7])), 'TT-2026-ABCDEFGH');
  const message = alertText('TT-2026-ABCDEFGH', 'https://example.test/#owner');
  assert.match(message, /TT-2026-ABCDEFGH/);
  assert.doesNotMatch(message, /Jane|driveway|example\.com/);
});
