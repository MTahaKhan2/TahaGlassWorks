import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Instagram, Facebook, Close, Quote, Menu, Chevron, TrendUp, MirrorIcon } from './Icons.jsx';
import { TRENDS } from './trends.js';
import { TESTIMONIALS } from './testimonials.js';
import { copy } from './i18n.js';
import { legal } from './legal.js';
import CookieBanner from './CookieBanner.jsx';
import { readConsent, saveConsent } from './consent.js';
import logo from './assets/Logo.svg';
import logoWhite from './assets/Logo-white.svg';
import waIcon from './assets/whatsapp.svg';
import luckyLogo from './assets/lucky.svg';
import hero from './assets/images/hero.webp';
import heroRtl from './assets/images/hero-rtl.webp';
import craft from './assets/images/craftsmanship.png';
import quality from './assets/images/quality.png';
import precision from './assets/images/precision.png';
import durability from './assets/images/durability.png';
import ctaBg from './assets/images/cta-bg.png';
import p1 from './assets/images/project-1.png';
import p2 from './assets/images/project-2.png';
import p3 from './assets/images/project-3.png';
import p4 from './assets/images/project-4.png';
import chawla from './assets/brands/chawla.png';
import prime from './assets/brands/prime.png';
import ghani from './assets/brands/ghani.png';
import tariq from './assets/brands/tariq.png';

const PHONE = '+92 310 3516389';
const EMAIL = 'info@tahaglasswork.com';
const DEFAULTS = { whatsapp: 'https://wa.me/923103516389', instagram: 'https://instagram.com/', facebook: 'https://facebook.com/', services: [] };
const PROJECT_IMGS = [p1, p2, p3, p4];
const BRANDS = [[chawla, 'Chawla Aluminium'], [prime, 'Prime Aluminium Industries'], [luckyLogo, 'Lucky Aluminum'], [ghani, 'Ghani Glass'], [tariq, 'Tariq Float Glass']];

// Only plain web links or in-page anchors are allowed for project links
const projectLink = (u) => (typeof u === 'string' && /^(https:\/\/|#)/.test(u.trim()) ? u.trim() : null);
const photoSrc = (u) => (typeof u === 'string' && /^(https:\/\/|\/(?!\/))/.test(u.trim()) ? u.trim() : null);
const initials = (n = '') => n.trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const Avatar = ({ name, photo }) => (photoSrc(photo) ? <img className="avatar" src={photoSrc(photo)} alt="" loading="lazy" /> : <span className="avatar" aria-hidden="true">{initials(name)}</span>);
// true once the element has scrolled into view (used for the reveal animation)
function useInView() {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (!('IntersectionObserver' in window)) { setSeen(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, seen];
}
const Btn = ({ children, ...rest }) => <button type="button" className="btn" {...rest}>{children}</button>;
const Num = ({ children }) => <bdi dir="ltr">{children}</bdi>;
const Title = ({ p }) => <>{p.pre && `${p.pre} `}<em>{p.em}</em>{p.mid && ` ${p.mid}`}{p.post && ` ${p.post}`}{p.bold && <> <b>{p.bold}</b></>}</>;
const WaPill = ({ site, light }) => (
  <a className={`pill ${light ? 'pill-light' : ''}`} href={site.whatsapp} target="_blank" rel="noreferrer">
    <img src={waIcon} alt="" width="22" height="22" /><Num>{PHONE}</Num>
  </a>
);
const Label = ({ children }) => <div className="label"><span className="dot"><ArrowUpRight /></span><span>{children}</span></div>;

function ContactModal({ open, onClose, services, whatsapp, t }) {
  const m = t.modal;
  const ref = useRef(null);
  const [state, setState] = useState({ status: 'idle', errors: {}, code: '' });
  useEffect(() => {
    const d = ref.current;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  async function submit(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const body = Object.fromEntries(new FormData(form));
    setState({ status: 'sending', errors: {}, code: '' });
    try {
      const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!res.ok) return setState({ status: 'error', errors: data.errors || {}, code: data.error || 'send_failed' });
      form.reset();
      setState({ status: 'done', errors: {}, code: '', sent: { name: body.name, service: t.services[body.service] || body.service } });
    } catch {
      setState({ status: 'error', errors: {}, code: 'network' });
    }
  }
  const err = (k) => state.errors[k] && <span className="err">{m.fields[k]}</span>;
  const close = () => { setState({ status: 'idle', errors: {}, code: '' }); onClose(); };

  return (
    <dialog ref={ref} className="modal" onClose={close} onClick={(e) => e.target === ref.current && close()}>
      <div className="modal-box">
        <button className="x" onClick={close} aria-label={m.close}><Close /></button>
        {state.status === 'done' ? (
          <div className="done">
            <h3>{m.doneTitle}</h3>
            <p>{m.doneText}</p>
            <a className="pill" href={`${whatsapp}?text=${encodeURIComponent(m.wa(state.sent?.name || '', state.sent?.service || ''))}`} target="_blank" rel="noopener noreferrer"><img src={waIcon} alt="" width="22" height="22" />{m.waBtn}</a>
            <Btn onClick={close}>{m.close}</Btn>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <h3>{m.title}</h3>
            <p className="muted">{m.sub}</p>
            <input className="hp" name="website" tabIndex="-1" autoComplete="off" aria-hidden="true" />
            <label>{m.name}<input name="name" required autoComplete="name" />{err('name')}</label>
            <label>{m.phone}<input name="phone" type="tel" dir="ltr" required autoComplete="tel" />{err('phone')}</label>
            <label>{m.email}<input name="email" type="email" dir="ltr" required autoComplete="email" />{err('email')}</label>
            <label>{m.service}<select name="service" defaultValue=""><option value="">{m.choose}</option>{services.map((s) => <option key={s} value={s}>{t.services[s] || s}</option>)}</select>{err('service')}</label>
            <label>{m.message}<textarea name="message" rows="3" maxLength="1000" />{err('message')}</label>
            {state.code && <p className="err" role="alert">{m.codes[state.code] || m.codes.send_failed}</p>}
            <Btn type="submit" disabled={state.status === 'sending'}>{state.status === 'sending' ? m.sending : m.send}</Btn>
          </form>
        )}
      </div>
    </dialog>
  );
}

// Horizontal swipe carousel: touch swipe, mouse drag, trackpad, keyboard arrows and prev/next buttons
function Trends({ t, rtl }) {
  const c = t.trends;
  const track = useRef(null);
  const drag = useRef(null);
  const [edge, setEdge] = useState({ prev: false, next: true });
  const sync = () => {
    const el = track.current;
    if (!el) return;
    const pos = Math.abs(el.scrollLeft), max = el.scrollWidth - el.clientWidth;
    setEdge({ prev: pos > 4, next: pos < max - 4 });
  };
  useEffect(() => {
    sync();
    window.addEventListener('resize', sync);
    return () => window.removeEventListener('resize', sync);
  }, [rtl]);
  const go = (dir) => {
    const el = track.current;
    const step = (el.firstElementChild?.getBoundingClientRect().width || 300) + 16;
    el.scrollBy({ left: dir * step * (rtl ? -1 : 1) });
  };
  const down = (e) => { if (e.pointerType === 'mouse' && e.button === 0) drag.current = { x: e.clientX, left: track.current.scrollLeft, moved: false }; };
  const move = (e) => {
    const d = drag.current, el = track.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    if (!d.moved && Math.abs(dx) > 4) { d.moved = true; el.classList.add('dragging'); }
    if (d.moved) el.scrollLeft = d.left - dx;
  };
  const up = () => { if (drag.current?.moved) track.current.classList.remove('dragging'); drag.current = null; };
  return (
    <section id="trends" className="wrap">
      <div className="head"><h2 className="title"><Title p={c.title} /></h2><p>{c.p}</p></div>
      <div className="tr-nav">
        <button type="button" className="tr-btn tr-prev" aria-label={c.prev} disabled={!edge.prev} onClick={() => go(-1)}><Chevron /></button>
        <button type="button" className="tr-btn tr-next" aria-label={c.next} disabled={!edge.next} onClick={() => go(1)}><Chevron /></button>
      </div>
      <ul className="tr-track" ref={track} tabIndex={0} aria-label={c.gallery} onScroll={sync} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerLeave={up} onPointerCancel={up}>
        {TRENDS.map((item, i) => {
          const r = rtl && item.ur ? { ...item, ...item.ur } : item;
          const img = photoSrc(item.image);
          return (
            <li className="tr-item" key={i}>
              <div className={`tr-media ph-${i % 5}`}>
                {img ? <img src={img} alt={r.title} loading="lazy" draggable="false" /> : <div className="tr-ph" role="img" aria-label={c.placeholder}><MirrorIcon /></div>}
                <span className="tr-badge"><TrendUp />{c.badge}</span>
              </div>
              <div className="tr-info"><h3>{r.title}</h3><p className="tr-price">{r.price}</p></div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Legal({ doc, text }) {
  return (
    <article className="legal wrap">
      <a className="back" href="/">{text.back}</a>
      <h1>{doc.title}</h1>
      <p className="muted">{text.updatedLabel} {doc.updated}</p>
      <p>{doc.intro}</p>
      {doc.sections.map(([h, p], i) => <div key={i} className="legal-block"><h2>{i + 1}. {h}</h2><p>{p}</p></div>)}
    </article>
  );
}

const readLang = () => { try { return localStorage.getItem('lang') === 'ur' ? 'ur' : 'en'; } catch { return 'en'; } };

export default function App() {
  const [lang, setLang] = useState(readLang);
  const t = copy[lang];
  const path = window.location.pathname.replace(/\/+$/, '');
  const legalKey = path === '/terms' ? 'terms' : path === '/privacy' ? 'privacy' : null;
  const h = (x) => (legalKey ? `/${x}` : x); // on legal pages anchors point back to the home page
  const rtl = lang === 'ur';
  const [consent, setConsent] = useState(readConsent);
  const [cookieView, setCookieView] = useState(() => (readConsent() ? null : 'banner'));
  const saveChoice = (choice) => { saveConsent(choice); setConsent(readConsent()); setCookieView(null); };
  const [site, setSite] = useState(DEFAULTS);
  const [open, setOpen] = useState(false);
  const [qRef, qSeen] = useInView();
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = rtl ? 'rtl' : 'ltr';
    document.title = legalKey ? `${legal[lang][legalKey].title} | TGW` : t.title;
    // the chosen language is only remembered when the visitor allows "Preferences" cookies
    try { if (consent?.preferences) localStorage.setItem('lang', lang); else localStorage.removeItem('lang'); } catch { /* storage can be blocked */ }
  }, [lang, rtl, t.title, legalKey, consent]);
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setMenu(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);
  useEffect(() => { fetch('/api/site').then((r) => r.json()).then((d) => setSite({ ...DEFAULTS, ...d })).catch(() => {}); }, []);
  const quote = () => setOpen(true);
  const track = [...PROJECT_IMGS, ...PROJECT_IMGS];
  const [lead1, lead2, lead3, lead4] = t.materials.lead;

  return (
    <>
      <header className="nav">
        <div className="wrap nav-in">
          <a href={h('#home')} aria-label={t.homeAria}><img src={logo} alt="TGW" className="logo" /></a>
          <nav id="site-nav" aria-label="Main" className={menu ? 'open' : ''} onClick={(e) => e.target.closest('a') && setMenu(false)}>
            {t.nav.map(([label, href], i) => <a key={href} href={h(href)} className={i === 0 ? 'on' : ''}>{label}</a>)}
            <button type="button" className="lang lang-menu" lang={rtl ? 'en' : 'ur'} aria-label={t.switchLabel} onClick={() => { setLang(rtl ? 'en' : 'ur'); setMenu(false); }}>{t.switchTo}</button>
          </nav>
          <div className="nav-actions">
            <button type="button" className="lang" lang={rtl ? 'en' : 'ur'} aria-label={t.switchLabel} onClick={() => setLang(rtl ? 'en' : 'ur')}>{t.switchTo}</button>
            <Btn onClick={quote}>{t.getInTouch}</Btn>
            <button type="button" className="burger" aria-label={menu ? t.menuClose : t.menuOpen} aria-expanded={menu} aria-controls="site-nav" onClick={() => setMenu((v) => !v)}>
              {menu ? <Close /> : <Menu />}
            </button>
          </div>
        </div>
      </header>

      <main>
        {legalKey ? <Legal doc={legal[lang][legalKey]} text={legal[lang]} /> : (
<>
        <section id="home" className="wrap">
          <div className="hero" style={{ '--hero': `url(${rtl ? heroRtl : hero})` }}>
            <h1><b>{t.hero.a}</b><br />{t.hero.b} <b>{t.hero.c}</b></h1>
            <p>{t.hero.sub}</p>
            <div className="row"><a className="btn" href="#projects">{t.hero.explore}</a><WaPill site={site} light /></div>
            <p className="owner">{t.hero.role} <b>{t.hero.owner}</b></p>
          </div>
        </section>

        <section id="approach" className="wrap split">
          <Label>{t.approach.label}</Label>
          <div>
            <h2 className="big">{t.approach.h}</h2>
            <p className="lead">{t.approach.p}</p>
            <Btn onClick={quote}>{t.getInTouch}</Btn>
          </div>
        </section>

        {TRENDS.length > 0 && <Trends t={t} rtl={rtl} />}

        <section id="values" className="wrap">
          <div className="head"><h2 className="title"><Title p={t.values.title} /></h2><p>{t.values.p}</p></div>
          <div className="bento">
            <article className="card c-craft"><img src={craft} alt="" /><div><h3>{t.values.craft[0]}</h3><p>{t.values.craft[1]}</p></div></article>
            <article className="card c-qual"><img src={quality} alt="" /><div><h3>{t.values.quality[0]}</h3><p>{t.values.quality[1]}</p></div></article>
            <article className="card"><img src={precision} alt="" /><div><h3>{t.values.precision[0]}</h3><p>{t.values.precision[1]}</p></div></article>
            <article className="card"><img src={durability} alt="" /><div><h3>{t.values.durability[0]}</h3><p>{t.values.durability[1]}</p></div></article>
          </div>
        </section>

        <section id="projects">
          <div className="wrap head"><h2 className="title"><Title p={t.projects.title} /></h2><p>{t.projects.p}</p></div>
          <div className="marquee" aria-label={t.projects.gallery}>
            <ul className="track">
              {track.map((src, i) => <li key={i} aria-hidden={i >= PROJECT_IMGS.length}><img src={src} alt={i < PROJECT_IMGS.length ? t.projects.alts[i] : ''} loading="lazy" /></li>)}
            </ul>
          </div>
          <div className="wrap stats">
            {t.stats.map(([title, n, d], i) => <div key={i} className={`stat ${i === 0 ? 'stat-on' : ''}`}><h3>{title}</h3><strong>{n}</strong><p>{d}</p></div>)}
          </div>
          <div className="center"><a className="btn" href={`${site.whatsapp}?text=${encodeURIComponent(t.projects.waMsg)}`} target="_blank" rel="noreferrer">{t.projects.viewAll}</a></div>
        </section>

        <section id="materials" className="wrap split">
          <Label>{t.materials.label}</Label>
          <div>
            <h2 className="big">{t.materials.h}</h2>
            <p className="lead">{lead1} <b>{lead2}</b> {lead3} <b>{lead4}</b></p>
            <ul className="brands">{BRANDS.map(([src, n]) => <li key={n}><img src={src} alt={n} loading="lazy" /></li>)}</ul>
            <div className="row"><Btn onClick={quote}>{t.getInTouch}</Btn><WaPill site={site} /></div>
          </div>
        </section>

        {TESTIMONIALS.length > 0 && (
          <section id="testimonials" className="wrap">
            <div className="head"><h2 className="title"><Title p={t.testimonials.title} /></h2><p>{t.testimonials.p}</p></div>
            <div ref={qRef} className={`quotes ${qSeen ? 'in' : ''}`}>
              {TESTIMONIALS.map((item, i) => {
                const r = rtl && item.ur ? { ...item, ...item.ur } : item;
                return (
                  <figure key={i} className={`quote ${i === 0 ? 'quote-on' : ''}`} style={{ '--i': i }}>
                    <Quote />
                    <blockquote>{r.quote}</blockquote>
                    <div className="who"><Avatar name={r.name} photo={item.photo} /><figcaption><strong>{r.name}</strong>{r.detail && <span>{r.detail}</span>}</figcaption></div>
                    {projectLink(item.projectUrl) && (
                      <a className="btn" href={projectLink(item.projectUrl)} {...(/^https?:/.test(item.projectUrl) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
                        {t.testimonials.viewProject} <ArrowUpRight />
                      </a>
                    )}
                  </figure>
                );
              })}
            </div>
          </section>
        )}

        <section className="wrap">
          <div className="cta" style={{ '--bg': `url(${ctaBg})` }}>
            <h2>{t.cta.h}</h2>
            <p>{t.cta.p}</p>
            <button className="btn btn-white" onClick={quote}>{t.cta.btn}</button>
          </div>
        </section>

        <section id="contact" className="wrap contact">
          <p className="tag"><b>{t.contact.tagBold}</b> {t.contact.tag}</p>
          <div className="info">
            <dl>
              <dt>{t.contact.call}</dt><dd><a href={`tel:${PHONE.replace(/\s/g, '')}`}><Num>{PHONE}</Num></a></dd>
              <dt>{t.contact.email}</dt><dd><a href={`mailto:${EMAIL}`}><Num>{EMAIL}</Num></a></dd>
              <dd className="faint">{t.contact.address}</dd>
            </dl>
            <div><span className="faint">{t.contact.follow}</span>
              <ul className="follow">
                <li><a href={site.instagram} target="_blank" rel="noreferrer">{t.contact.instagram}</a></li>
                <li><a href={site.whatsapp} target="_blank" rel="noreferrer">{t.contact.whatsapp}</a></li>
                <li><a href={site.facebook} target="_blank" rel="noreferrer">{t.contact.facebook}</a></li>
              </ul>
            </div>
          </div>
        </section>
</>
        )}
      </main>

      <footer id="expertise">
        <div className="wrap">
          <h2 className="title"><Title p={{ ...t.footer.title, bold: t.footer.title.bold }} /></h2>
          <div className="fgrid">
            <h3>{t.footer.quick}</h3>
            <ul>{t.footer.links.map(([label, href]) => <li key={href}><a href={h(href)}>{label}</a></li>)}</ul>
            {t.footer.areas.map((col, i) => <ul key={i}>{col.map((x) => <li key={x}>{x}</li>)}</ul>)}
            <ul><li><Num>{PHONE}</Num></li><li><Num>{EMAIL}</Num></li><li>{t.contact.address}</li></ul>
          </div>
          <div className="fbar">
            <img src={logoWhite} alt="TGW" className="logo" />
            <div className="fright">
            <div className="social">
              <a href={site.facebook} target="_blank" rel="noreferrer"><Facebook />{t.contact.facebook}</a>
              <a href={site.instagram} target="_blank" rel="noreferrer"><Instagram />{t.contact.instagram}</a>
              <a href={site.whatsapp} target="_blank" rel="noreferrer"><img src={waIcon} alt="" width="20" height="20" />{t.contact.whatsapp}</a>
            </div>
            <div className="legal-links"><a href="/terms">{t.footer.terms}</a><a href="/privacy">{t.footer.privacy}</a><button type="button" onClick={() => setCookieView('settings')}>{t.cookie.footer}</button></div>
            </div>
          </div>
        </div>
      </footer>
      {cookieView && <CookieBanner key={cookieView} initial={cookieView} c={t.cookie} consent={consent} onSave={saveChoice} onClose={() => setCookieView(null)} />}
      <ContactModal open={open} onClose={() => setOpen(false)} services={site.services} whatsapp={site.whatsapp} t={t} />
    </>
  );
}
