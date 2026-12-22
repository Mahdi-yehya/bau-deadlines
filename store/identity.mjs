// Builds ../noodle-identity from the shapes the app uses: node store/identity.mjs
// Logo and character come from src/components (NoodleN, Wordmark, NoodleGuy, CourseArt); colours from src/theme/tokens.ts.
import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const root = join(import.meta.dirname, '..');
const out = join(root, 'noodle-identity');
const tmp = mkdtempSync(join(tmpdir(), 'noodle-'));
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const INK = '#17151C', PAPER = '#FBF6EA', NOODLE = '#FFC43D', DEADLINE = '#2F5BFF';
const N = readFileSync(join(root, 'src/components/NoodleN.tsx'), 'utf8').match(/N_PATH =\s*'([^']+)'/)[1];

rmSync(out, { recursive: true, force: true });
for (const d of ['logo', 'app-icon', 'character', 'patterns', 'colours', 'fonts/Unbounded', 'fonts/Readex Pro']) mkdirSync(join(out, d), { recursive: true });

// Outlines of simple TrueType glyphs, so the logo needs no font installed.
const font = readFileSync(join(root, 'node_modules/@expo-google-fonts/unbounded/900Black/Unbounded_900Black.ttf'));
const T = {};
for (let i = 0; i < font.readUInt16BE(4); i++) T[font.toString('latin1', 12 + i * 16, 16 + i * 16)] = font.readUInt32BE(20 + i * 16);
const upem = font.readUInt16BE(T.head + 18), longLoca = font.readInt16BE(T.head + 50), nHM = font.readUInt16BE(T.hhea + 34);
function glyphId(code) {
  for (let i = 0; i < font.readUInt16BE(T.cmap + 2); i++) {
    const s = T.cmap + font.readUInt32BE(T.cmap + 8 + i * 8);
    if (font.readUInt16BE(s) !== 4) continue;
    const n = font.readUInt16BE(s + 6) / 2;
    for (let j = 0; j < n; j++) {
      if (code > font.readUInt16BE(s + 14 + j * 2)) continue;
      const start = font.readUInt16BE(s + 16 + n * 2 + j * 2), delta = font.readUInt16BE(s + 16 + n * 4 + j * 2), at = s + 16 + n * 6 + j * 2, ro = font.readUInt16BE(at);
      return ro ? (font.readUInt16BE(at + ro + (code - start) * 2) + delta) & 65535 : (code + delta) & 65535;
    }
  }
}
// Unbounded Black always swaps its e for this more open one (its "rlig" feature); the proof image at the end checks it.
const SWAPPED = { e: 1357 };
function glyph(ch, x0, size) {
  const id = SWAPPED[ch] ?? glyphId(ch.codePointAt(0)), k = size / upem;
  const loca = (i) => (longLoca ? font.readUInt32BE(T.loca + i * 4) : font.readUInt16BE(T.loca + i * 2) * 2);
  const g = T.glyf + loca(id), contours = font.readInt16BE(g);
  if (contours < 1) throw new Error(`"${ch}" is not a simple glyph`);
  const ends = Array.from({ length: contours }, (_, i) => font.readUInt16BE(g + 10 + i * 2)), count = ends.at(-1) + 1;
  let p = g + 10 + contours * 2; p += 2 + font.readUInt16BE(p);
  const flags = [];
  while (flags.length < count) { const f = font[p++]; flags.push(f); if (f & 8) for (let r = font[p++]; r--; ) flags.push(f); }
  const axis = (short, same) => { let v = 0; return flags.map((f) => { if (f & short) v += f & same ? font[p++] : -font[p++]; else if (!(f & same)) { v += font.readInt16BE(p); p += 2; } return v; }); };
  const xs = axis(2, 16), ys = axis(4, 32), f2 = (n) => +n.toFixed(2);
  const P = (q) => `${f2(x0 + q.x * k)} ${f2(-q.y * k)}`, mid = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, on: true });
  let d = '', from = 0;
  for (const end of ends) {
    let pts = []; for (let i = from; i <= end; i++) pts.push({ x: xs[i], y: ys[i], on: !!(flags[i] & 1) });
    from = end + 1;
    const s = pts.findIndex((q) => q.on);
    pts = s < 0 ? [mid(pts.at(-1), pts[0]), ...pts] : [...pts.slice(s), ...pts.slice(0, s)];
    d += `M${P(pts[0])}`;
    for (let i = 1; i <= pts.length; i++) {
      const q = pts[i % pts.length];
      if (q.on) { if (i < pts.length) d += `L${P(q)}`; continue; }
      const next = pts[(i + 1) % pts.length];
      d += `Q${P(q)} ${P(next.on ? next : mid(q, next))}`; if (next.on) i++;
    }
    d += 'Z';
  }
  return { d, advance: font.readUInt16BE(T.hmtx + Math.min(id, nHM - 1) * 4) * k };
}

// Wordmark, with the measurements of src/components/Wordmark.tsx at font size 1000.
const k = 611 / 771, letters = [];
let x = 740 * k + 20;
for (const ch of 'oodle') { const g = glyph(ch, x, 1000); letters.push(g.d); x += g.advance - 35; }
const wordmark = (color, n = color) =>
  `<g transform="translate(${-160 * k} ${18 - 923 * k}) scale(${k})"><path d="${N}" fill="none" stroke="${n}" stroke-width="290" stroke-linecap="round" stroke-linejoin="round"/></g><path fill="${color}" d="${letters.join('')}"/>`;
const WM_BOX = [-20, -790, Math.ceil(x + 55), 1010];
const mark = (c) => `<path d="${N}" fill="none" stroke="${c}" stroke-width="154" stroke-linecap="round" stroke-linejoin="round"/>`;
const svg = ([a, b, w, h], body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${a} ${b} ${w} ${h}" width="${w}" height="${h}">${body}</svg>\n`;

const jobs = [];
const save = (name, box, body, width) => {
  const text = svg(box, body); writeFileSync(join(out, `${name}.svg`), text);
  jobs.push({ name, text, w: width, h: Math.round((width * box[3]) / box[2]) });
};
save('logo/noodle-ink', WM_BOX, wordmark(INK), 2400);
save('logo/noodle-paper', WM_BOX, wordmark(PAPER), 2400);
save('logo/noodle-paper-yellow-n', WM_BOX, wordmark(PAPER, NOODLE), 2400);
for (const [n, c] of [['ink', INK], ['yellow', NOODLE], ['paper', PAPER]]) save(`logo/n-${n}`, [220, 210, 620, 890], mark(c), 1240);

const icon = readFileSync(join(root, 'assets/brand/noodle-n.svg'), 'utf8'), rounded = readFileSync(join(root, 'assets/brand/noodle-n-rounded.svg'), 'utf8');
const inner = (s) => s.replace(/^[\s\S]*?-->/, '').replace('</svg>', '').trim();
save('app-icon/noodle-icon-square', [0, 0, 1024, 1024], inner(icon), 1024);
save('app-icon/noodle-icon-rounded', [0, 0, 1024, 1024], inner(rounded), 1024);
for (const f of ['android-icon-foreground', 'android-icon-background', 'android-icon-monochrome', 'notification-icon', 'favicon']) cpSync(join(root, `assets/${f}.png`), join(out, `app-icon/${f}.png`));

// The character's faces, as in src/components/NoodleGuy.tsx.
const line = (d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="26" stroke-linecap="round" stroke-linejoin="round"/>`;
const eyes = (y, r = 32, dx = 0) => `<circle cx="${445 + dx}" cy="${y}" r="${r}" fill="${INK}"/><circle cx="${580 + dx}" cy="${y}" r="${r}" fill="${INK}"/>`;
const brows = eyes(306, 30) + line('M412 260 L462 246 M563 246 L613 260 M486 350 Q512 326 539 350');
const faces = {
  hello: eyes(284) + line('M484 328 Q512 354 541 328'),
  happy: line('M413 298 Q445 250 477 298 M548 298 Q580 250 612 298') + `<path d="M474 318 H550 Q544 362 512 362 Q480 362 474 318Z" fill="${INK}"/>`,
  thinking: eyes(278, 28, 22) + line('M502 338 H544'),
  worried: brows + `<path d="M822 250 C862 310 872 330 872 352 A50 50 0 0 1 772 352 C772 330 782 310 822 250Z" fill="${DEADLINE}" stroke="${PAPER}" stroke-width="12"/>`,
  asleep: line('M413 284 Q445 314 477 284 M548 284 Q580 314 612 284') + `<circle cx="512" cy="338" r="13" fill="${INK}"/>`,
  searching: eyes(286, 30, 22) + line('M502 338 H544'),
  reading: eyes(296, 30, 20) + line('M490 344 Q516 362 542 344'),
  puzzled: eyes(290, 32, 22) + `<circle cx="520" cy="344" r="15" fill="${INK}"/>`,
  unplugged: brows,
};
const body = [[INK, 210], [NOODLE, 150]].map(([c, w]) => `<path d="${N}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`).join('');
const guy = (m) => body + faces[m], GUY = [150, 120, 740, 1040];
for (const m in faces) save(`character/${m}`, GUY, guy(m), 1110);

// Course patterns, as in src/components/CourseArt.tsx.
function lines(p, W, H) {
  const s = [], rows = Math.ceil(H / 20) + 1;
  if (p === 'waves') for (let y = 6; y < H + 20; y += 22) { let d = `M-10 ${y}`; for (let a = -10; a < W + 20; a += 40) d += 'q10 -9 20 0t20 0'; s.push(`<path d="${d}"/>`); }
  if (p === 'dots') for (let r = 0; r < rows; r++) for (let a = r % 2 ? 10 : 0; a <= W + 20; a += 20) s.push(`<circle cx="${a}" cy="${r * 20 + 6}" r="3" fill="currentColor" stroke="none"/>`);
  if (p === 'stripes') for (let a = 0; a < W + H + 22; a += 22) s.push(`<path d="M${a - H} ${H + 4}L${a} -4"/>`);
  if (p === 'zigzag') for (let y = 8; y < H + 20; y += 24) { let d = '', up = true; for (let a = -10; a < W + 20; a += 14, up = !up) d += `${d ? 'L' : 'M'}${a} ${up ? y - 6 : y + 6}`; s.push(`<path d="${d}"/>`); }
  if (p === 'rings') for (let r = 16; r < W + 20; r += 18) s.push(`<circle cx="${W - 30}" cy="${H / 2}" r="${r}"/>`);
  if (p === 'grid') for (let r = 0; r < rows; r++) for (let a = r % 2 ? 14 : 0; a < W + 28; a += 28) s.push(`<path d="M${a - 5} ${r * 24 + 8}h10M${a} ${r * 24 + 3}v10"/>`);
  return s.join('');
}
const patterns = ['waves', 'dots', 'stripes', 'zigzag', 'rings', 'grid'];
const pattern = (p, yellow, W = 400, H = 200) => `<rect width="${W}" height="${H}" fill="${yellow ? NOODLE : INK}"/><g color="${yellow ? INK : PAPER}" opacity="${yellow ? 0.22 : 0.18}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${lines(p, W, H)}</g>`;
for (const p of patterns) for (const y of [true, false]) save(`patterns/${p}-${y ? 'yellow' : 'ink'}`, [0, 0, 400, 200], pattern(p, y), 1600);

const nm = join(root, 'node_modules/@expo-google-fonts');
for (const w of ['800ExtraBold', '900Black']) cpSync(`${nm}/unbounded/${w}/Unbounded_${w}.ttf`, join(out, `fonts/Unbounded/Unbounded_${w}.ttf`));
for (const w of ['400Regular', '500Medium', '600SemiBold', '700Bold']) cpSync(`${nm}/readex-pro/${w}/ReadexPro_${w}.ttf`, join(out, `fonts/Readex Pro/ReadexPro_${w}.ttf`));
cpSync(`${nm}/unbounded/LICENSE_FONT`, join(out, 'fonts/Unbounded/LICENSE.txt')); cpSync(`${nm}/readex-pro/LICENSE_FONT`, join(out, 'fonts/Readex Pro/LICENSE.txt'));

writeFileSync(join(out, 'colours/colours.css'), `/* noodle's colours. Four only; the dark-mode blue is the same Deadline, lightened so it stays readable. */
:root {
  --ink: ${INK};
  --paper: ${PAPER};
  --noodle: ${NOODLE};
  --deadline: ${DEADLINE};
  --deadline-dark-mode: #6586FF;
}
`);
const sw = [['Ink', INK, PAPER], ['Paper', PAPER, INK], ['Noodle', NOODLE, INK], ['Deadline', DEADLINE, '#FFFFFF']];

const css = `@font-face{font-family:U;font-weight:900;src:url("file://${nm}/unbounded/900Black/Unbounded_900Black.ttf")}
@font-face{font-family:U;font-weight:800;src:url("file://${nm}/unbounded/800ExtraBold/Unbounded_800ExtraBold.ttf")}
@font-face{font-family:R;font-weight:400;src:url("file://${nm}/readex-pro/400Regular/ReadexPro_400Regular.ttf")}
@font-face{font-family:R;font-weight:600;src:url("file://${nm}/readex-pro/600SemiBold/ReadexPro_600SemiBold.ttf")}
*{box-sizing:border-box;margin:0}body{font:400 21px/1.45 R;color:${INK};-webkit-print-color-adjust:exact}svg{display:block}`;
const pic = (box, b, style) => svg(box, b).replace('<svg ', `<svg style="${style}" `).replace(/ width="[\d.]+" height="[\d.]+">/, '>');
save.swatch = sw.map(([n, c, t]) => `<div style="background:${c};color:${t};flex:1;padding:44px"><b style="font:900 44px U">${n}</b><br>${c}</div>`).join('');
const page = (bg, fg, b) => `<section style="background:${bg};color:${fg}">${b}</section>`;
const guide = `<!doctype html><html lang="en"><meta charset="utf-8"><title>noodle identity</title><style>${css}
@page{size:1600px 1000px;margin:0}section{position:relative;width:1600px;height:1000px;padding:90px;overflow:hidden;break-after:page}section:last-child{break-after:auto}
h1{font:900 76px/1.04 U;letter-spacing:-3px}h2{font:900 26px/1.2 U}p{max-width:560px;margin-top:20px}.row{display:flex;gap:28px}.abs{position:absolute}</style>
${page(NOODLE, INK, `<div style="margin-top:210px">${pic(WM_BOX, wordmark(INK), 'width:1000px')}</div><p style="font:900 34px/1.3 U;max-width:none;margin-top:50px">Moodle, but it actually tells you things.</p><p class="abs" style="left:90px;bottom:80px">Identity guide, December 2026</p>`)}
${page(PAPER, INK, `<h1>The logo</h1><p>Always lowercase. The n is one wobbly noodle and its tail hangs below the line. The other letters stay solid.</p>
<div class="row abs" style="left:90px;right:90px;bottom:90px;height:500px">${[[INK, wordmark(PAPER, NOODLE), 'On ink: paper letters, yellow n', PAPER, 1.7], [NOODLE, wordmark(INK), 'On yellow: ink', INK, 1], ['#FFFFFF', wordmark(INK), 'On light: ink', INK, 1]].map(([b, w, t, c, f]) => `<div style="flex:${f};background:${b};color:${c};border-radius:28px;padding:40px;display:flex;flex-direction:column;justify-content:space-between">${pic(WM_BOX, w, 'width:100%;margin-top:70px')}<span>${t}</span></div>`).join('')}</div>`)}
${page('#FFFFFF', INK, `<div style="width:560px"><h1>The app icon</h1><p>The same n, with its last leg sliding off the tile. Use the square file for the App Store: Apple rounds the corners itself.</p></div>
${pic([0, 0, 1024, 1024], inner(rounded), 'position:absolute;right:90px;top:110px;width:780px')}<div class="abs row" style="left:90px;bottom:90px;align-items:flex-end">${[150, 90, 48].map((s) => pic([0, 0, 1024, 1024], inner(rounded).replaceAll('url(#r)', `url(#r${s})`).replace('id="r"', `id="r${s}"`), `width:${s}px`)).join('')}</div>`)}
${page(PAPER, INK, `<h1>The character</h1><p>The n with a face. Only his face changes. The blue drop is for real urgency, so only “worried” has it.</p>
<div class="abs" style="left:90px;right:90px;bottom:80px;display:flex;justify-content:space-between">${Object.keys(faces).map((m) => `<div style="width:140px;text-align:center;font-weight:600">${pic(GUY, guy(m), 'width:140px;margin-bottom:18px')}${m}</div>`).join('')}</div>${pic(GUY, guy('hello'), 'position:absolute;right:110px;top:70px;width:300px;transform:rotate(6deg)')}`)}
<section style="padding:0;display:flex;flex-direction:column"><div style="background:${NOODLE};flex:1.5;padding:80px 90px"><h1>Noodle</h1><p style="font-weight:600">#FFC43D</p><p>The brand: the icon, highlights and big surfaces. Never yellow text on a light background, it can’t be read.</p></div>
<div style="display:flex;flex:1.3">${[[INK, PAPER, 'Ink', INK, 'Text, outlines and the dark-mode background.', 1.2], [PAPER, INK, 'Paper', PAPER, 'The light-mode background.', 1.2], [DEADLINE, '#FFFFFF', 'Deadline', DEADLINE, 'Only what’s due soonest and the main button. In dark mode it’s #6586FF.', 1]].map(([b, c, n, h, t, f]) => `<div style="background:${b};color:${c};flex:${f};padding:56px 50px 40px 90px"><h2 style="font-size:40px">${n}</h2><p style="font-weight:600;margin-top:12px">${h}</p><p>${t}</p></div>`).join('')}</div></section>
${page(PAPER, INK, `<div style="font:900 250px/1 U;letter-spacing:-12px;margin-left:-10px">Tonight.</div><h2 style="margin-top:28px">Unbounded, Black 900 and ExtraBold 800</h2><p style="margin-top:8px">Screen titles, card titles and the next deadline. Never long text.</p>
<div class="abs" style="left:560px;right:90px;bottom:90px;border-top:4px solid ${INK};padding-top:36px"><div style="font:400 52px/1.3 R">General Physics, Assignment 6: Sound Waves. Due tonight at midnight.</div><h2 style="margin-top:28px;font:600 26px R">Readex Pro, 400 to 700</h2><p style="margin-top:8px">Everything else: body text, labels and buttons.</p></div>`)}
<section style="padding:0;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:280px 1fr 1fr"><div style="grid-column:1/4;padding:70px 90px;background:${PAPER}"><h1>Course patterns</h1><p style="max-width:none">Quiet noodle lines, always on yellow or ink. The app uses them to tell courses apart.</p></div>${patterns.map((p, i) => `<div style="position:relative;overflow:hidden">${pic([0, 0, 534, 360], pattern(p, i % 2 === 0, 534, 360), 'width:534px;height:360px')}<b style="position:absolute;left:36px;bottom:30px;padding:8px 20px;border-radius:99px;background:${i % 2 ? NOODLE : INK};color:${i % 2 ? INK : PAPER}">${p}</b></div>`).join('')}</section></html>`;
writeFileSync(join(tmp, 'guide.html'), guide);

const chrome = (...a) => execFileSync(CHROME, ['--headless=new', `--user-data-dir=${tmp}/profile`, '--hide-scrollbars', '--allow-file-access-from-files', '--force-device-scale-factor=1', '--virtual-time-budget=4000', ...a], { stdio: 'ignore' });
for (const j of jobs) {
  writeFileSync(join(tmp, 'x.html'), `<!doctype html><style>*{margin:0}svg{display:block;width:${j.w}px;height:${j.h}px}</style>${j.text}`);
  chrome('--default-background-color=00000000', `--window-size=${j.w},${j.h}`, `--screenshot=${out}/${j.name}.png`, `file://${tmp}/x.html`);
}
writeFileSync(join(tmp, 'x.html'), `<!doctype html><meta charset="utf-8"><style>${css}</style><div style="display:flex;width:1600px;height:500px;font-size:28px">${save.swatch}</div>`);
chrome('--window-size=1600,500', `--screenshot=${out}/colours/colours.png`, `file://${tmp}/x.html`);
chrome('--no-pdf-header-footer', `--print-to-pdf=${out}/noodle-identity-guide.pdf`, `file://${tmp}/guide.html`);

// Proof that the outlined logo matches the live font: black = same, colour = different.
if (process.argv[2]) {
  writeFileSync(join(tmp, 'x.html'), `<!doctype html><style>${css}</style><div style="position:relative;width:2000px;height:420px;background:#fff"><div style="position:absolute;left:0;top:0">${pic([0, -790, 4000, 1050], `<path fill="#f00" d="${letters.join('')}"/>`, 'width:1600px')}</div><div style="position:absolute;left:${(740 * k + 20) * 0.4}px;top:0;font:900 400px/1.15 U;letter-spacing:-14px;color:#0ff;mix-blend-mode:multiply" id="t">oodle<i id="b" style="display:inline-block"></i></div></div><script>document.fonts.ready.then(()=>{t.style.top=316-b.getBoundingClientRect().bottom+'px'})</script>`);
  chrome('--window-size=2000,420', `--screenshot=${process.argv[2]}`, `file://${tmp}/x.html`);
}
rmSync(tmp, { recursive: true, force: true });
