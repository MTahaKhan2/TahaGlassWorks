import { validate, sendInquiry } from './_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method_not_allowed' });
  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
  if (body.website) return res.status(200).json({ ok: true }); // honeypot: bots fill this
  const { d, errors } = validate(body);
  if (Object.keys(errors).length) return res.status(400).json({ error: 'invalid_fields', errors });
  try {
    const sent = await sendInquiry(d);
    if (!sent) return res.status(503).json({ error: 'not_configured' });
    return res.status(201).json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'send_failed' });
  }
}
