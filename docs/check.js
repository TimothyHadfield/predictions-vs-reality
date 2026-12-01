// Run from the repo root: NODE_PATH=<folder with jsdom>/node_modules node docs/check.js [app.js]
const fs = require('fs'), path = require('path'), { JSDOM } = require('jsdom');
const html = fs.readFileSync('index.html', 'utf8');
const w = new JSDOM(html.replace(/<script[^>]*src="([^"]+)"[^>]*><\/script>/g, (m, s) => '<script>' + fs.readFileSync(s === 'app.js' && process.argv[2] || s, 'utf8').replace(/<\/script/g, '<\/script') + '</script>'), { runScripts: 'dangerously', url: 'http://localhost/' }).window;
w.document.addEventListener('DOMContentLoaded', () => setTimeout(() => {
  let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m); } };
  const d = w.document, eras = [...d.querySelectorAll('.era-node')];
  ok(eras.length === 6, '6 eras');
  eras.forEach((e, i) => { ok(e.tabIndex === 0, `era ${i + 1} reachable by keyboard`); e.dispatchEvent(new w.KeyboardEvent('keydown', { key: i % 2 ? ' ' : 'Enter', bubbles: true })); ok(e.getAttribute('aria-selected') === 'true', `era ${i + 1} opens from the keyboard`); });
  const accent = () => d.querySelector('.game-card').style.getPropertyValue('--card-accent'), before = accent();
  d.querySelector('#themeToggle').click(); const after = accent();
  ok(after === w.eval('sectorColor(gameState.order[gameState.idx].sector)'), `game card follows the theme: ${before} -> ${after}`);
  for (let i = 0; i < 30 && d.querySelector('.game-btn'); i++) { d.querySelector('.game-btn').click(); w.Element.prototype.scrollIntoView = () => {}; d.querySelector('.game-next').click(); }
  ok(!!d.querySelector('.game-done'), 'the whole game plays to the result'); d.querySelector('#themeToggle').click();
  console.log(`${n} checks, ${bad} failed`); process.exit(bad ? 1 : 0);
}, 50));
