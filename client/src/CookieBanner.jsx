import { useEffect, useState } from 'react';
import { Close } from './Icons.jsx';
import cookie from './assets/images/cookie.webp';

const Switch = ({ on, onChange, disabled, label }) => (
  <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} className="switch" onClick={() => onChange(!on)} />
);

// Slides up from the bottom. "banner" = first question, "settings" = per-category choices.
export default function CookieBanner({ initial, c, consent, onSave, onClose }) {
  const [panel, setPanel] = useState(initial);
  const [prefs, setPrefs] = useState({ preferences: !!consent?.preferences, analytics: !!consent?.analytics });
  const [leaving, setLeaving] = useState(false);

  const finish = (fn) => { setLeaving(true); setTimeout(fn, 320); };
  const choose = (choice) => finish(() => onSave(choice));
  const dismiss = () => finish(onClose);

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && dismiss();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const rows = [[c.necessary, null], [c.preferencesCat, 'preferences'], [c.analyticsCat, 'analytics']];

  return (
    <div className={`cookie ${leaving ? 'out' : ''}`} role="dialog" aria-modal="false" aria-labelledby="cookie-title">
      <div className="cookie-card">
        <div className="cookie-art" style={{ '--cookie': `url(${cookie})` }} aria-hidden="true" />
        <button type="button" className="cookie-x" onClick={dismiss} aria-label={c.close}><Close /></button>
        {panel === 'banner' ? (
          <div className="cookie-body">
            <h2 id="cookie-title">{c.title}</h2>
            <p>{c.text}</p>
            <div className="cookie-actions">
              <button type="button" className="c-btn c-primary" onClick={() => choose({ preferences: true, analytics: true })}>{c.accept}</button>
              <button type="button" className="c-btn c-soft" onClick={() => setPanel('settings')}>{c.settings}</button>
              <button type="button" className="c-btn c-text" onClick={() => choose({ preferences: false, analytics: false })}>{c.decline}</button>
            </div>
          </div>
        ) : (
          <div className="cookie-body">
            <h2 id="cookie-title">{c.settingsTitle}</h2>
            <p>{c.settingsText}</p>
            <div className="crows">
              {rows.map(([[name, desc], key]) => (
                <div className="crow" key={name}>
                  <div><strong>{name}</strong><span>{desc}</span></div>
                  <Switch label={name} on={key ? prefs[key] : true} disabled={!key} onChange={(v) => setPrefs((p) => ({ ...p, [key]: v }))} />
                </div>
              ))}
            </div>
            <div className="cookie-actions">
              <button type="button" className="c-btn c-primary" onClick={() => choose(prefs)}>{c.save}</button>
              <button type="button" className="c-btn c-soft" onClick={() => choose({ preferences: true, analytics: true })}>{c.acceptAll}</button>
              <button type="button" className="c-btn c-text" onClick={() => setPanel('banner')}>{c.back}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
