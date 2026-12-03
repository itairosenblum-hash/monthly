// שרת מקומי לעורך הסיכום החודשי – ללא תלויות חיצוניות (Node.js בלבד)
// הפעלה: node app/server.js   (או לחיצה כפולה על קובץ ה-bat)
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawn, exec } = require('child_process');

const PORT = 8765;
const ROOT = path.resolve(__dirname, '..');
const TPL = path.join(ROOT, 'template');
const IMG = path.join(TPL, 'images');
const DATA = path.join(ROOT, 'data', 'content.json');
const OUT = path.join(ROOT, 'PDF');
const ARCH = path.join(ROOT, 'archive');
for (const d of [path.dirname(DATA), OUT, ARCH, IMG]) fs.mkdirSync(d, { recursive: true });
if (!fs.existsSync(DATA)) fs.copyFileSync(path.join(__dirname, 'sample-content.json'), DATA); // first run: start from the sample

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp',
  '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.pdf': 'application/pdf' };
const IMG_EXT = ['.jpg', '.jpeg', '.png', '.webp'];

const readData = () => JSON.parse(fs.readFileSync(DATA, 'utf8'));
const safeName = s => String(s || '').replace(/"/g, '״').replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, ' ').trim() || 'ללא-שם';
const send = (res, code, body, type = 'application/json; charset=utf-8') => {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(typeof body === 'string' || Buffer.isBuffer(body) ? body : JSON.stringify(body));
};
const readBody = req => new Promise((ok, bad) => { const c = []; req.on('data', d => c.push(d)); req.on('end', () => ok(Buffer.concat(c))); req.on('error', bad); });
const inside = (base, p) => { const r = path.resolve(base, p); return r.startsWith(base + path.sep) || r === base ? r : null; };
const serveFile = (res, file) => fs.readFile(file, (e, buf) => e ? send(res, 404, 'לא נמצא', 'text/plain; charset=utf-8')
  : send(res, 200, buf, MIME[path.extname(file).toLowerCase()] || 'application/octet-stream'));
const openPath = p => exec(`start "" "${p}"`, { shell: 'cmd.exe' });

// ---------- PDF via headless Edge/Chrome + DevTools protocol ----------
function findBrowser() {
  const pf = process.env['ProgramFiles'] || 'C:\\Program Files', pf86 = process.env['ProgramFiles(x86)'] || 'C:\\Program Files (x86)', la = process.env['LOCALAPPDATA'] || '';
  const c = [path.join(pf86, 'Microsoft\\Edge\\Application\\msedge.exe'), path.join(pf, 'Microsoft\\Edge\\Application\\msedge.exe'),
    path.join(pf, 'Google\\Chrome\\Application\\chrome.exe'), path.join(pf86, 'Google\\Chrome\\Application\\chrome.exe'),
    path.join(la, 'Google\\Chrome\\Application\\chrome.exe'), '/usr/bin/google-chrome', '/usr/bin/chromium',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'];
  return c.find(p => p && fs.existsSync(p));
}

async function makePdf(onePage) {
  const exe = findBrowser();
  if (!exe) throw new Error('לא נמצא דפדפן Edge או Chrome במחשב');
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'taol-pdf-'));
  const proc = spawn(exe, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
    '--remote-debugging-port=0', `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
  try {
    // the browser writes its DevTools port into the profile folder (works for Edge and Chrome)
    const portFile = path.join(profile, 'DevToolsActivePort');
    let wsUrl = null;
    for (let i = 0; i < 200 && !wsUrl; i++) {
      await new Promise(r => setTimeout(r, 100));
      try { const [port, p] = fs.readFileSync(portFile, 'utf8').trim().split(/\s+/); if (port && p) wsUrl = `ws://127.0.0.1:${port}${p}`; } catch (e) {}
    }
    if (!wsUrl) throw new Error('הדפדפן לא עלה בזמן');
    const ws = new WebSocket(wsUrl);
    await new Promise((ok, bad) => { ws.onopen = ok; ws.onerror = () => bad(new Error('אין חיבור לדפדפן')); });
    let id = 0; const pending = new Map(), waiters = [];
    ws.onmessage = ev => {
      const m = JSON.parse(ev.data);
      if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); m.error ? p.bad(new Error(m.error.message)) : p.ok(m.result); }
      else if (m.method) waiters.filter(w => w.method === m.method).forEach(w => w.ok(m.params));
    };
    const cmd = (method, params = {}, sessionId) => new Promise((ok, bad) => {
      const i = ++id; pending.set(i, { ok, bad }); ws.send(JSON.stringify({ id: i, method, params, sessionId }));
    });
    const waitFor = method => new Promise(ok => waiters.push({ method, ok }));

    const { targetId } = await cmd('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await cmd('Target.attachToTarget', { targetId, flatten: true });
    await cmd('Page.enable', {}, sessionId);
    const loaded = waitFor('Page.loadEventFired');
    await cmd('Page.navigate', { url: `http://localhost:${PORT}/template/${onePage ? 'template-onepage.html' : 'template.html'}` }, sessionId);
    await loaded;
    await cmd('Runtime.evaluate', { expression: 'document.fonts.ready.then(() => new Promise(r => setTimeout(r, 600)))', awaitPromise: true }, sessionId);
    await cmd('Emulation.setEmulatedMedia', { media: 'print' }, sessionId);
    const opts = { printBackground: true, preferCSSPageSize: true, paperWidth: 8.27, paperHeight: 11.69 };
    if (onePage) Object.assign(opts, { displayHeaderFooter: false, pageRanges: '1' });
    else Object.assign(opts, { displayHeaderFooter: true, headerTemplate: '<span></span>',
      footerTemplate: '<div style="width:100%;font-size:8px;color:#8A94A3;text-align:center;font-family:Arial"><span class="pageNumber"></span> / <span class="totalPages"></span></div>' });
    const { data } = await cmd('Page.printToPDF', opts, sessionId);
    await Promise.race([cmd('Browser.close'), new Promise(r => setTimeout(r, 1500))]).catch(() => {});
    ws.close();
    return Buffer.from(data, 'base64');
  } finally {
    proc.kill();
    setTimeout(() => fs.rm(profile, { recursive: true, force: true }, () => {}), 4000);
  }
}

// ---------- routes ----------
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://localhost:${PORT}`);
    const p = decodeURIComponent(url.pathname);

    if (p === '/' || p === '/index.html') return serveFile(res, path.join(__dirname, 'editor.html'));

    // the templates load content.js – serve it live from content.json
    if (p === '/template/content.js') return send(res, 200, 'window.DATA = ' + fs.readFileSync(DATA, 'utf8') + ';', MIME['.js']);
    if (p.startsWith('/template/')) { const f = inside(TPL, p.slice(10)); return f ? serveFile(res, f) : send(res, 403, {}); }

    if (p === '/api/content' && req.method === 'GET') return send(res, 200, fs.readFileSync(DATA, 'utf8'));
    if (p === '/api/content' && req.method === 'PUT') {
      const obj = JSON.parse((await readBody(req)).toString('utf8'));
      fs.writeFileSync(DATA, JSON.stringify(obj, null, 2), 'utf8');
      return send(res, 200, { ok: true });
    }

    if (p === '/api/images' && req.method === 'GET')
      return send(res, 200, fs.readdirSync(IMG).filter(f => IMG_EXT.includes(path.extname(f).toLowerCase())).map(f => 'images/' + f));
    if (p === '/api/images' && req.method === 'POST') {
      let name = safeName(url.searchParams.get('name'));
      if (!IMG_EXT.includes(path.extname(name).toLowerCase())) return send(res, 400, { error: 'רק קבצי JPG / PNG / WEBP' });
      fs.writeFileSync(path.join(IMG, name), await readBody(req));
      return send(res, 200, { ok: true, path: 'images/' + name });
    }

    if (p === '/api/pdf' && req.method === 'POST') {
      const one = url.searchParams.get('mode') === 'one';
      const d = readData();
      const pdf = await makePdf(one);
      const file = path.join(OUT, safeName(`סיכום חודשי ${d.department || ''} ${d.month || ''}${one ? ' - עמוד אחד' : ''}`) + '.pdf');
      fs.writeFileSync(file, pdf);
      fs.writeFileSync(path.join(ARCH, safeName(d.month) + '.json'), JSON.stringify(d, null, 2), 'utf8');
      if (url.searchParams.get('open') !== '0') openPath(file);
      return send(res, 200, { ok: true, file, kb: Math.round(pdf.length / 1024) });
    }
    if (p === '/api/open-folder' && req.method === 'POST') { openPath(OUT); return send(res, 200, { ok: true }); }

    if (p === '/api/archive' && req.method === 'GET')
      return send(res, 200, fs.readdirSync(ARCH).filter(f => f.endsWith('.json')).map(f => f.slice(0, -5)));
    if (p.startsWith('/api/archive/') && req.method === 'GET') {
      const f = inside(ARCH, p.slice(13) + '.json'); return f && fs.existsSync(f) ? send(res, 200, fs.readFileSync(f, 'utf8')) : send(res, 404, {});
    }

    send(res, 404, 'לא נמצא', 'text/plain; charset=utf-8');
  } catch (e) {
    console.error(e);
    send(res, 500, { error: e.message });
  }
});

server.on('error', e => {
  if (e.code === 'EADDRINUSE') { console.log('העורך כבר פתוח – פותח את הדפדפן.'); openPath(`http://localhost:${PORT}`); setTimeout(() => process.exit(0), 500); }
  else throw e;
});
server.listen(PORT, '127.0.0.1', () => {
  console.log(`עורך הסיכום החודשי פועל: http://localhost:${PORT}`);
  console.log('כדי לסגור – לסגור את החלון הזה.');
  if (!process.argv.includes('--no-open')) openPath(`http://localhost:${PORT}`);
});
