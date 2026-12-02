import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { siteConfig, validate, sendInquiry } from '../api/_lib.js';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dist = path.join(__dirname, '../client/dist');
const dataFile = path.join(__dirname, 'data/inquiries.json');
const env = process.env;

const app = express();
// Behind a proxy/load balancer (Render, Railway, nginx...) req.secure only works when the proxy's
// X-Forwarded-Proto header is trusted. Without this the redirect below would loop forever.
app.set('trust proxy', 1);
app.use(helmet({ hsts: { maxAge: 63072000, includeSubDomains: false } }));

// Force HTTPS. Enable with FORCE_HTTPS=true ONLY after your domain's SSL certificate is valid.
// GET/HEAD get a permanent 301; other methods get 308 so a POST is not turned into a GET.
// localhost, the health check and requests already marked https by the proxy are never redirected.
const allowedHosts = (env.ALLOWED_HOSTS || '').split(',').map((h) => h.trim().toLowerCase()).filter(Boolean);
app.use((req, res, next) => {
  if (env.NODE_ENV !== 'production' || env.FORCE_HTTPS !== 'true') return next();
  if (req.secure || req.path === '/api/health') return next();
  const host = String(req.headers.host || '').toLowerCase();
  if (/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)) return next();
  if (!/^[a-z0-9.-]+(:\d+)?$/.test(host) || (allowedHosts.length && !allowedHosts.includes(host.replace(/:\d+$/, '')))) return res.status(400).send('Bad host');
  res.redirect(req.method === 'GET' || req.method === 'HEAD' ? 301 : 308, `https://${host.replace(/:\d+$/, '')}${req.originalUrl}`);
});
// Same-origin only by default; set CLIENT_ORIGIN (comma separated) only if the site is served from another domain
app.use(cors({ origin: env.CLIENT_ORIGIN ? env.CLIENT_ORIGIN.split(',').map((o) => o.trim()) : false }));
app.use(express.json({ limit: '20kb' }));

// Public site settings (social links come from .env so they can change without a rebuild)
app.get('/api/site', (_req, res) => res.json(siteConfig()));
app.get('/api/health', (_req, res) => res.json({ ok: true }));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 5, standardHeaders: true, legacyHeaders: false, message: { error: 'too_many_requests' } });

app.post('/api/contact', limiter, async (req, res) => {
  if (req.body?.website) return res.json({ ok: true }); // honeypot: bots fill this
  const { d, errors } = validate(req.body);
  if (Object.keys(errors).length) return res.status(400).json({ error: 'invalid_fields', errors });
  const entry = { id: Date.now().toString(36), ...d, createdAt: new Date().toISOString() };
  try {
    await fs.mkdir(path.dirname(dataFile), { recursive: true });
    const list = JSON.parse(await fs.readFile(dataFile, 'utf8').catch(() => '[]'));
    list.push(entry);
    await fs.writeFile(dataFile, JSON.stringify(list, null, 2));
    await sendInquiry(d).catch((e) => console.error('mail failed', e?.code || e?.name || 'error'));
    res.status(201).json({ ok: true });
  } catch (e) {
    console.error('contact: save failed', e?.code || e?.name || 'error');
    res.status(500).json({ error: 'send_failed' });
  }
});

if (env.NODE_ENV === 'production') {
  app.use(express.static(dist));
  app.use('/api', (_req, res) => res.status(404).json({ error: 'not_found' }));
  // Only real pages get the app; any other address returns the custom 404 page with a true 404 status
  app.get(['/', '/terms', '/privacy'], (_req, res) => res.sendFile(path.join(dist, 'index.html')));
  app.use((_req, res) => res.status(404).sendFile(path.join(dist, '404.html')));
}
app.listen(env.PORT || 5000, () => console.log(`TGW server on :${env.PORT || 5000}`));
