// Runs after `vite build`. Fails the build if the public bundle contains anything that looks like a secret.
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve(process.cwd(), 'dist');
const problems = [];
const patterns = [
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'private key'],
  [/AKIA[0-9A-Z]{16}/, 'AWS access key'],
  [/gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{20,}/, 'GitHub token'],
  [/sk-[A-Za-z0-9]{32,}/, 'API secret key'],
  [/xox[baprs]-[A-Za-z0-9-]{10,}/, 'Slack token'],
  [/AIza[0-9A-Za-z_-]{35}/, 'Google API key'],
  [/(mongodb(\+srv)?|postgres(ql)?|mysql):\/\/[^\s"']+:[^\s"']+@/, 'database URL with password'],
];
// Values of secret-looking server variables must never appear in the bundle
const secretValues = Object.entries(process.env)
  .filter(([k, v]) => /PASS|SECRET|TOKEN|PRIVATE|API_?KEY/i.test(k) && v && v.length >= 8)
  .map(([k, v]) => [k, v]);

function walk(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) { walk(p); continue; }
    if (f.name.endsWith('.map')) problems.push(`${p}: source map published`);
    if (!/\.(js|css|html|json|svg|txt)$/.test(f.name)) continue;
    const text = fs.readFileSync(p, 'utf8');
    for (const [re, label] of patterns) if (re.test(text)) problems.push(`${p}: looks like a ${label}`);
    for (const [k, v] of secretValues) if (text.includes(v)) problems.push(`${p}: contains the value of ${k}`);
  }
}
if (fs.existsSync(dist)) walk(dist);
if (problems.length) { console.error('\nSECURITY CHECK FAILED:\n' + problems.join('\n')); process.exit(1); }
console.log('Security check passed: no secrets or source maps in the public build.');
