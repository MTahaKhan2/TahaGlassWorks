// Cookie choices are saved in the browser. Before loading any analytics or marketing script,
// check it first, e.g.:  if (hasConsent('analytics')) { /* load script */ }
const KEY = 'tgw-cookie-consent';
export const readConsent = () => {
  try { const v = JSON.parse(localStorage.getItem(KEY)); return v && typeof v === 'object' ? v : null; } catch { return null; }
};
export const saveConsent = (c) => {
  try { localStorage.setItem(KEY, JSON.stringify({ necessary: true, preferences: !!c.preferences, analytics: !!c.analytics, savedAt: Date.now() })); } catch { /* storage can be blocked */ }
};
export const hasConsent = (key) => !!readConsent()?.[key];
