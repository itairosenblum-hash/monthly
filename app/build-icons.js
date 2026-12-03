// מפיק את קובצי האייקון (PNG בכמה גדלים + icon.ico) מתוך icons/icon.svg בעזרת Edge/Chrome במצב headless.
// הרצה:  node app/build-icons.js
const fs = require('fs'), path = require('path'), os = require('os'), { spawn } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), DIR = path.join(ROOT, 'icons');
const svg = fs.readFileSync(path.join(DIR, 'icon.svg'), 'utf8');
const PNG = { 'icon-180.png': 180, 'icon-192.png': 192, 'icon-512.png': 512 };
const ICO = [16, 24, 32, 48, 64, 128, 256];

function findBrowser() {
  const c = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome', '/usr/bin/chromium'];
  return c.find(p => fs.existsSync(p));
}

(async () => {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'taol-icon-'));
  spawn(findBrowser(), ['--headless=new', '--disable-gpu', '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'], { stdio: 'ignore' });
  let ws;
  for (let i = 0; i < 200 && !ws; i++) {
    await new Promise(r => setTimeout(r, 100));
    try { const [port, p] = fs.readFileSync(path.join(profile, 'DevToolsActivePort'), 'utf8').trim().split(/\s+/); if (port && p) ws = new WebSocket(`ws://127.0.0.1:${port}${p}`); } catch (e) {}
  }
  await new Promise(r => ws.onopen = r);
  let id = 0; const pend = new Map();
  ws.onmessage = e => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { if (m.error) console.error(m.error.message); pend.get(m.id)(m.result || {}); pend.delete(m.id); } };
  const cmd = (method, params = {}, sessionId) => new Promise(r => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
  const { targetId } = await cmd('Target.createTarget', { url: 'about:blank' });
  const { sessionId: s } = await cmd('Target.attachToTarget', { targetId, flatten: true });
  await cmd('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } }, s);

  const shot = async size => {
    await cmd('Emulation.setDeviceMetricsOverride', { width: size, height: size, deviceScaleFactor: 1, mobile: false }, s);
    const html = `<html><body style="margin:0;background:transparent"><img src="data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}" style="width:${size}px;height:${size}px;display:block"></body></html>`;
    await cmd('Page.navigate', { url: 'data:text/html;base64,' + Buffer.from(html).toString('base64') }, s);
    await new Promise(r => setTimeout(r, 300));
    const { data } = await cmd('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: size, height: size, scale: 1 } }, s);
    return Buffer.from(data, 'base64');
  };

  for (const [name, size] of Object.entries(PNG)) fs.writeFileSync(path.join(DIR, name), await shot(size));
  // raw RGBA pixels, drawn by the browser on a canvas
  const rgba = async size => {
    const r = await cmd('Runtime.evaluate', { awaitPromise: true, returnByValue: true, expression: `(async () => {
      const img = new Image(); img.src = 'data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}'; await img.decode();
      const c = document.createElement('canvas'); c.width = c.height = ${size}; const x = c.getContext('2d');
      x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, ${size}, ${size});
      const d = x.getImageData(0, 0, ${size}, ${size}).data; let s = ''; for (let i = 0; i < d.length; i++) s += String.fromCharCode(d[i]); return btoa(s);
    })()` }, s);
    return Buffer.from(r.result.value, 'base64');
  };
  // classic 32-bit DIB entry (what Explorer reliably shows for small sizes)
  const dib = (size, px) => {
    const hdr = Buffer.alloc(40); hdr.writeUInt32LE(40, 0); hdr.writeInt32LE(size, 4); hdr.writeInt32LE(size * 2, 8);
    hdr.writeUInt16LE(1, 12); hdr.writeUInt16LE(32, 14); hdr.writeUInt32LE(size * size * 4, 20);
    const bits = Buffer.alloc(size * size * 4);
    for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
      const si = (y * size + x) * 4, di = ((size - 1 - y) * size + x) * 4;
      bits[di] = px[si + 2]; bits[di + 1] = px[si + 1]; bits[di + 2] = px[si]; bits[di + 3] = px[si + 3];
    }
    const mask = Buffer.alloc(Math.ceil(size / 32) * 4 * size);
    return Buffer.concat([hdr, bits, mask]);
  };
  const imgs = [];
  for (const size of ICO) imgs.push({ size, png: size >= 256 ? await shot(size) : dib(size, await rgba(size)) });

  // ICO container: BMP entries for 16–128, PNG for 256
  const head = Buffer.alloc(6 + 16 * imgs.length);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(imgs.length, 4);
  let off = head.length;
  imgs.forEach((im, i) => {
    const o = 6 + 16 * i;
    head.writeUInt8(im.size >= 256 ? 0 : im.size, o); head.writeUInt8(im.size >= 256 ? 0 : im.size, o + 1);
    head.writeUInt8(0, o + 2); head.writeUInt8(0, o + 3); head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6);
    head.writeUInt32LE(im.png.length, o + 8); head.writeUInt32LE(off, o + 12); off += im.png.length;
  });
  fs.writeFileSync(path.join(DIR, 'icon.ico'), Buffer.concat([head, ...imgs.map(i => i.png)]));
  await cmd('Browser.close');
  console.log('icons written to', DIR);
  process.exit(0);
})();
