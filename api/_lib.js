import nodemailer from 'nodemailer';

const EMAIL_RE = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/;

export const SERVICES = ['Glass Installation', 'Glass Partitions', 'Graphics & Animations', 'Decorative Glass', 'Custom Glass Work', 'Aluminium Windows', 'Aluminium Doors', 'Custom Aluminium Work'];

// Only https links are passed to the browser (no http, no javascript:)
const safeUrl = (u, fallback) => { try { const x = new URL(u); return x.protocol === 'https:' ? x.href : fallback; } catch { return fallback; } };

export function siteConfig(env = process.env) {
  const wa = (env.WHATSAPP_NUMBER || '923103516389').replace(/\D/g, '');
  return { whatsapp: `https://wa.me/${wa}`, instagram: safeUrl(env.INSTAGRAM_URL, 'https://instagram.com/'), facebook: safeUrl(env.FACEBOOK_URL, 'https://facebook.com/'), services: SERVICES };
}

export function validate(b = {}) {
  const t = (v) => (typeof v === 'string' ? v.trim() : '');
  const d = { name: t(b.name), phone: t(b.phone), email: t(b.email), service: t(b.service), message: t(b.message) };
  const errors = {};
  if (d.name.length < 2 || d.name.length > 80) errors.name = 'invalid';
  if (!/^[+\d\s()-]{7,20}$/.test(d.phone)) errors.phone = 'invalid';
  if (!EMAIL_RE.test(d.email) || d.email.length > 254) errors.email = 'invalid';
  if (d.service && !SERVICES.includes(d.service)) errors.service = 'invalid';
  if (d.message.length > 1000) errors.message = 'invalid';
  return { d, errors };
}

// Returns false when SMTP is not fully configured (nothing was sent).
// Credentials come only from server-side environment variables.
export async function sendInquiry(d, env = process.env) {
  const { SMTP_HOST, SMTP_USER, SMTP_PASS, MAIL_TO } = env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS || !MAIL_TO) return false;
  const port = Number(env.SMTP_PORT) || 587;
  const tx = nodemailer.createTransport({ host: SMTP_HOST, port, secure: port === 465, requireTLS: port !== 465, auth: { user: SMTP_USER, pass: SMTP_PASS } });
  const clean = (v) => v.replace(/[\r\n"<>]/g, ' ');
  await tx.sendMail({
    // Sent from your own mailbox (sending as the customer's address would be rejected as spoofing).
    // The customer's name shows as the sender and Reply goes straight to the customer's email.
    from: `"${clean(d.name)} via TGW website" <${SMTP_USER}>`,
    to: MAIL_TO,
    replyTo: d.email,
    subject: `New quote request from ${clean(d.name)}`,
    text: `Name: ${d.name}\nPhone: ${d.phone}\nEmail: ${d.email}\nService: ${d.service || '-'}\n\n${d.message || '(no message)'}`,
  });
  return true;
}
