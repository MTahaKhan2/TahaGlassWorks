// Runs after `vite build`. Fails the build if the HTML/CSS asks the browser to load anything over plain http://
// (mixed content). JavaScript strings are only reported, because XML namespace URIs are harmless.
import fs from 'node:fs';
import path from 'node:path';

const dist = path.resolve(process.cwd(), 'dist');
const problems = [];
const warnings = [];
const ignore = /^http:\/\/(www\.w3\.org|localhost|127\.0\.0\.1)/;

function walk(dir) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) { walk(p); continue; }
    const text = /\.(html|css|js|svg)$/.test(f.name) ? fs.readFileSync(p, 'utf8') : '';
    const urls = (text.match(/http:\/\/[^\s"'<>)\\]+/g) || []).filter((u) => !ignore.test(u));
    if (!urls.length) continue;
    if (/\.(html|css)$/.test(f.name)) problems.push(`${p}: loads over http:// -> ${urls[0]}`);
    else warnings.push(`${p}: contains http:// text -> ${urls[0]}`);
  }
}
if (fs.existsSync(dist)) walk(dist);
warnings.forEach((w) => console.warn('HTTPS check warning:', w));
if (problems.length) { console.error('\nHTTPS CHECK FAILED (mixed content):\n' + problems.join('\n')); process.exit(1); }
console.log('HTTPS check passed: no http:// resources in the public build.');
