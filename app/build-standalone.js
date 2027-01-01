// בונה את "עורך דוח חודשי.html" – קובץ HTML יחיד שעובד בלי שרת ובלי אינטרנט.
// להריץ מחדש אחרי שינוי בעיצוב (template/) או בתמונות:  node app/build-standalone.js
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), T = p => path.join(ROOT, 'template', p);
const b64 = (file, mime) => `data:${mime};base64,` + fs.readFileSync(file).toString('base64');

const fonts = { hebrew: b64(T('fonts/heebo-hebrew.woff2'), 'font/woff2'), latin: b64(T('fonts/heebo-latin.woff2'), 'font/woff2') };
const images = {};
for (const f of ['saar6.jpg', 'submarine.jpg']) images['images/' + f] = b64(T('images/' + f), 'image/jpeg');

const emblem = b64(T('images/emblem.webp'), 'image/webp'); // the department's emblem, in the header of every version
// branch logos: not in the photo picker; the editor puts them into the templates in place of their paths
const logos = {};
for (const f of ['logo-logistics.webp', 'logo-supply.webp', 'logo-readiness.webp', 'logo-quality.webp', 'logo-planning.webp', 'logo-command.webp']) logos['images/' + f] = b64(T('images/' + f), 'image/webp');

// page numbers for the two-page version (browser print has no footer template)
const pageNums = '@page { @bottom-center { content: counter(pages) " / " counter(page); font-family: Arial; font-size: 8px; color: #8A94A3; } }\n</style>';
// the landscape matrix is the same template, with class "land" on <html>
const landscape = t => t.replace('<html ', '<html class="land" ').replace('@page { size: A4;', '@page { size: A4 landscape;');
const templates = {
  one: fs.readFileSync(T('template-onepage.html'), 'utf8'),
  two: fs.readFileSync(T('template.html'), 'utf8').replace('</style>', pageNums),
  matrix: fs.readFileSync(T('template-matrix.html'), 'utf8'),
  matrixwide: landscape(fs.readFileSync(T('template-matrix.html'), 'utf8')),
  wide: fs.readFileSync(T('template-landscape.html'), 'utf8'),
};
// static Heebo weights, embedded into PDFs so the text stays real text
const pdfFonts = {};
for (const w of [300, 400, 700, 800, 900]) pdfFonts[w] = fs.readFileSync(T(`fonts/pdf/heebo-${w}.ttf`)).toString('base64');
const sample = JSON.parse(fs.readFileSync(path.join(__dirname, 'sample-content.json'), 'utf8'));

const assets = 'const ASSETS = ' + JSON.stringify({ fonts, images, emblem, logos, templates, sample, pdfFonts }).replace(/</g, '\\u003c') + ';';
const fontFace = `@font-face { font-family: 'Heebo'; font-weight: 100 900; src: url(${fonts.hebrew}) format('woff2'); unicode-range: U+0590-05FF, U+200C-2010, U+20AA, U+FB1D-FB4F; }
@font-face { font-family: 'Heebo'; font-weight: 100 900; src: url(${fonts.latin}) format('woff2'); unicode-range: U+0000-00FF, U+2000-206F; }`;

const out = fs.readFileSync(path.join(__dirname, 'standalone-src.html'), 'utf8')
  .replaceAll('__ICON__', () => b64(path.join(ROOT, 'icons', 'icon.svg'), 'image/svg+xml')).replace('/*__FONTFACE__*/', () => fontFace).replace('/*__ASSETS__*/', () => assets);
const dest = path.join(ROOT, 'עורך דוח חודשי.html');
fs.writeFileSync(dest, out, 'utf8');
fs.writeFileSync(path.join(ROOT, 'index.html'), out, 'utf8'); // same editor, served by GitHub Pages at the site root
console.log('נבנה:', dest, Math.round(out.length / 1024) + 'KB');
