import { track } from '@lab/core/track';
import { FILTERS, TEMPLATES, YEAR, daysIn, fromLunar, fxCache, loadFont, mk, photoFx, render } from './engine.js';
import { PEOPLE } from './people.js';
import { initGallery, rpc, visitor } from './gallery.js';

const APP = 'photo-calendar', KEY = APP + ':state';
const $ = (id) => document.getElementById(id);

/* ───────── 크기: mm 는 종이, px 는 화면 ───────── */
const PAPER = { a4: ['A4', 210, 297], a3: ['A3 벽걸이', 297, 420], a5: ['A5', 148, 210], b5: ['B5', 182, 257], desk: ['탁상 달력', 210, 150], p46: ['사진 4×6인치', 102, 152], p57: ['사진 5×7인치', 127, 178], sq: ['정사각형', 200, 200], custom: ['직접 입력', 210, 297] };
const dpr = window.devicePixelRatio || 1, sw = Math.round(Math.min(screen.width, screen.height) * dpr), sh = Math.round(Math.max(screen.width, screen.height) * dpr);
const isPhone = matchMedia('(pointer:coarse)').matches && Math.min(screen.width, screen.height) < 600;
const PHONE = [...(isPhone ? [[`이 휴대폰 (${sw}×${sh})`, sw, sh]] : []), ['아이폰 (1206×2622)', 1206, 2622], ['아이폰 프로 맥스 (1320×2868)', 1320, 2868], ['갤럭시 (1080×2340)', 1080, 2340], ['갤럭시 울트라 (1440×3120)', 1440, 3120]];
const PC = [...(isPhone ? [] : [[`이 화면 (${sh}×${sw})`, sh, sw]]), ['풀HD (1920×1080)', 1920, 1080], ['QHD (2560×1440)', 2560, 1440], ['4K (3840×2160)', 3840, 2160], ['맥북 16:10 (2880×1800)', 2880, 1800], ['울트라와이드 (3440×1440)', 3440, 1440]];
const PRE = { 원본: [0, 0, 0, 0], 화사하게: [12, 6, 18, 4], 따뜻하게: [4, 0, 8, 38], 시원하게: [4, 4, 4, -38], 선명하게: [0, 26, 24, 0], 파스텔: [20, -26, -14, 8], 빈티지: [6, -20, -34, 30], 흑백: [0, 12, -100, 0] };
const EMO = [...'🎂🎉🎁❤️💕⭐🌟🌸🌷🌻🍀🍁❄️⛄🎄🌙☀️🌈☁️🐑🐶🐱🐰🧸👶👨‍👩‍👧💍✈️🏖️🏕️⚽🎓📚☕🍰🥂👑🎀😊😍🥳'.matchAll(/\p{Extended_Pictographic}\uFE0F?(\u200D\p{Extended_Pictographic}\uFE0F?)*/gu)].map((m) => m[0]);

/* ───────── 상태 ───────── */
const S = { view: 'paper', tpl: 'mini', fxn: 'auto', month: 1, size: 'a4', land: false, cw: 210, ch: 297, alpha: 100, ah: 100, aw: 100, fx: 100, white: false, fit: 'full', names: true, lunar: false, mon: false, f: [0, 0, 0, 0], pos: {}, marks: [], deco: {}, sample: 'ai', v: 0, margin: 0, phone: 0, pc: 0 };
try { Object.assign(S, JSON.parse(localStorage.getItem(KEY) ?? '{}')); } catch { /* 저장소를 못 쓰면 기본값 */ }
/* 저장해 둔 값에 없어진 프레임이나 크기가 있으면 기본값으로 */
function tidy() {
  if (S.tpl !== 'bymonth' && !TEMPLATES.some((t) => t.id === S.tpl)) S.tpl = 'mini';
  if (S.v < 2) { S.sample = 'ai'; S.v = 2; }
  if (S.v < 3) { if (S.alpha === 92) S.alpha = 100; S.v = 3; }
  if (!PEOPLE[S.sample] && S.sample !== 'ai') S.sample = 'woman';
  if (!PAPER[S.size]) S.size = 'a4';
  if (!['paper', 'phone', 'pc'].includes(S.view)) S.view = 'paper';
  if (!PHONE[S.phone]) S.phone = 0;
  if (!PC[S.pc]) S.pc = 0;
  if (!FILTERS.some((f) => f[0] === S.fxn)) S.fxn = 'auto';
}
tidy();
const fxNow = () => (S.fxn === 'auto' ? T().fx || 'none' : S.fxn);
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* 무시 */ } };
/* 'bymonth': 1월엔 1월 프레임, 2월엔 2월 프레임 */
const T = (m = S.month) => TEMPLATES.find((t) => (S.tpl === 'bymonth' ? t.mon === (m || 1) : t.id === S.tpl));
const photos = {}; // 0=모든 달, 1~12=그 달만. {img, small, id}
let gal = null, aiPhoto = null, sel = null, live = false, undo = [], uid = 1;

const dbp = new Promise((ok) => { try { const r = indexedDB.open(APP, 2); r.onupgradeneeded = () => { for (const n of ['p', 'g']) if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n); }; r.onsuccess = () => { r.result.onversionchange = () => r.result.close(); ok(r.result); }; r.onerror = r.onblocked = () => ok(null); } catch { ok(null); } });
/* p: 지금 작업 중인 사진, g: 내 갤러리 */
const idb = async (mode, f, store = 'p') => { const d = await dbp; if (!d) return; return new Promise((ok) => { try { const t = d.transaction(store, mode), r = f(t.objectStore(store)); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => ok(); } catch { ok(); } }); };

function toast(s) { $('msg').textContent = s; $('msg').hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => ($('msg').hidden = true), 3800); }
const fitTo = (img, max) => { const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, s = Math.min(1, max / Math.max(w, h)), c = mk(w * s, h * s); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c; };
const loadImg = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
const toBlob = (c, type = 'image/jpeg', q = 0.93) => new Promise((ok, no) => c.toBlob((b) => (b ? ok(b) : no(new Error('blob'))), type, q));
async function readFile(file, max) { const u = URL.createObjectURL(file); try { return fitTo(await loadImg(u), max); } finally { URL.revokeObjectURL(u); } }
const entry = (img) => ({ img, small: fitTo(img, 1500), id: 'u' + uid++ });

const samples = {};
function photoOf(m) {
  const p = photos[m] || photos[0] || (m === 0 && Object.values(photos)[0]);
  if (p) return p;
  if (S.sample === 'ai' && aiPhoto) return aiPhoto;
  const name = S.sample === 'ai' ? 'woman' : S.sample, k = name + (m || 4);
  if (!samples[k]) { const c = PEOPLE[name](m || 4); samples[k] = { img: c, small: c, id: 's' + k }; }
  return samples[k];
}
const hasOwn = () => Object.keys(photos).length > 0;

/* 밝기·대비·채도·따뜻함 */
const adjCache = new Map();
function adjust(p, small) {
  const src = small ? p.small : p.img, [b, c, s, w] = S.f; if (!(b || c || s || w)) return src;
  const k = [p.id, small, ...S.f].join(); if (adjCache.has(k)) return adjCache.get(k);
  const o = mk(src.width, src.height), g = o.getContext('2d', { willReadFrequently: true }); g.drawImage(src, 0, 0);
  const d = g.getImageData(0, 0, o.width, o.height), p8 = d.data, C = c < 0 ? 1 + c / 140 : 1 + c / 70, St = 1 + s / 100, B = b * 0.9, R = w * 0.42;
  for (let i = 0; i < p8.length; i += 4) { const r = p8[i], q = p8[i + 1], z = p8[i + 2], l = r * 0.3 + q * 0.59 + z * 0.11; p8[i] = (l + (r - l) * St - 128) * C + 128 + B + R; p8[i + 1] = (l + (q - l) * St - 128) * C + 128 + B + R * 0.15; p8[i + 2] = (l + (z - l) * St - 128) * C + 128 + B - R; }
  g.putImageData(d, 0, 0); adjCache.set(k, o); if (adjCache.size > 3) adjCache.delete(adjCache.keys().next().value); return o;
}

/* ───────── 꾸미기 ───────── */
const items = (m = S.month) => S.deco[m] || [];
const isEmo = (it) => it.k === 'e';
const boxes = new WeakMap();
function drawDeco(g, W, H, m) {
  const u = Math.min(W, H);
  for (const it of items(m)) {
    const px = it.size / 100 * u; g.save(); g.translate(it.x * W, it.y * H); g.rotate(it.rot * Math.PI / 180);
    g.font = isEmo(it) ? `${px}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif` : `${px}px "${it.font}","Gowun Dodum",sans-serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
    if (!isEmo(it)) { const [r, q, b] = [1, 3, 5].map((i) => parseInt(it.col.slice(i, i + 2), 16)); g.strokeStyle = r * 3 + q * 6 + b > 1500 ? 'rgba(30,15,12,.8)' : 'rgba(255,255,255,.92)'; g.lineWidth = px * 0.14; g.strokeText(it.t, 0, 0); g.fillStyle = it.col; } else g.fillStyle = '#000';
    g.fillText(it.t, 0, 0); boxes.set(it, [g.measureText(it.t).width / 2 / u + 0.012, it.size / 170 + 0.012]);
    if (it === sel && g.canvas === $('cv')) { const [a, b] = boxes.get(it); g.setLineDash([u * 0.012, u * 0.008]); g.strokeStyle = '#c92a1b'; g.lineWidth = u * 0.004; g.strokeRect(-a * u, -b * u, a * 2 * u, b * 2 * u); }
    g.restore();
  }
}
const pushUndo = () => { undo.push(JSON.stringify(S.deco)); if (undo.length > 30) undo.shift(); $('undo').disabled = false; };

/* ───────── 그리기 ───────── */
function marksMap() { const o = {}; for (const k of S.marks) for (const [m, d] of k.lun ? fromLunar(k.m, k.d) : [[k.m, k.d]]) { const id = m + '-' + d; o[id] = o[id] ? o[id] + '·' + k.t : k.t; } return o; }
/* 손대지 않은 사진은, 가로 화면이면 아래쪽이 달력에 가리므로 위쪽을 보여 준다 */
const posOf = (m, wide) => S.pos[m] || [100, 50, wide ? 14 : 50];
const opts = (m, t = T(m), x = {}, wide = false) => { const p = posOf(m, wide); return { T: t, month: m, alpha: S.alpha / 100, ah: S.ah / 100, aw: S.aw / 100, white: S.white, fxn: S.fxn, fx: S.fx / 100, live, phone: S.view === 'phone', fit: S.fit, mon: S.mon, lunar: S.lunar, names: S.names, marks: marksMap(), zoom: p[0] / 100, px: p[1] / 100, py: p[2] / 100, ...x }; };
/* 미리보기 비율 = 저장 비율. 화면용이면 그 화면의 픽셀 비율을 쓰고, 종이로 뽑을 때만 긴 변을 297mm로 본다 */
const scr = () => (S.view === 'phone' ? PHONE[S.phone] : S.view === 'pc' ? PC[S.pc] : null);
function mm() { const v = scr(); if (v) { const k = 297 / Math.max(v[1], v[2]); return [Math.round(v[1] * k * 10) / 10, Math.round(v[2] * k * 10) / 10]; } let [, w, h] = PAPER[S.size]; if (S.size === 'custom') [w, h] = [S.cw, S.ch]; return S.land ? [h, w] : [w, h]; }
const curPos = () => { const [a, b] = mm(); return posOf(S.month, a > b * 1.15); };
function draw(c, W, H, m, small, x) { const p = photoOf(m); render(c, W, H, adjust(p, small), p.id + S.f, opts(m, T(m), x, W > H * 1.15)); drawDeco(c.getContext('2d'), W, H, m); return c; }
const labels = () => S.marks.map((m) => m.t).join('') + Object.values(S.deco).flat().map((i) => i.t).join('');
async function fonts(all) { const L = labels(); await Promise.all((all && S.tpl === 'bymonth' ? TEMPLATES.filter((t) => t.mon) : [T()]).map((t) => loadFont(t, L))); await Promise.all([...new Set(Object.values(S.deco).flat().map((i) => i.font).filter(Boolean))].map((f) => document.fonts.load(`20px "${f}"`, labels()).catch(() => 0))); }

let queued = 0, seq = 0;
function paint() {
  if (queued) return; queued = 1; if (!live) $('busy').classList.add('on');
  const go = async () => { const n = ++seq; queued = 0; requestAnimationFrame(placeGrip); const [a, b] = mm(), k = 1300 / Math.max(a, b); draw($('cv'), Math.round(a * k), Math.round(b * k), S.month, true); $('busy').classList.remove('on'); if (live) return; await fonts(); if (n === seq) draw($('cv'), Math.round(a * k), Math.round(b * k), S.month, true); };
  live ? requestAnimationFrame(go) : setTimeout(go, 30);
}
/* 달력 윗변 손잡이: 끌어서 달력 높이를 바꾼다 */
function placeGrip() { const c = $('cv'), a = c.area, g = $('grip'); if (!a) return; g.style.left = c.offsetLeft + (a[0] + a[2] / 2) * c.offsetWidth + 'px'; g.style.top = c.offsetTop + a[1] * c.offsetHeight + 'px'; g.hidden = false; }
new ResizeObserver(placeGrip).observe($('wrap'));
let gy = null;
$('grip').onpointerdown = (e) => { e.preventDefault(); const a = $('cv').area; gy = { y: e.clientY, ah: S.ah, h: a[3] * $('cv').offsetHeight }; $('grip').setPointerCapture(e.pointerId); };
$('grip').onpointermove = (e) => { if (!gy) return; S.ah = Math.round(Math.min(170, Math.max(65, gy.ah * (gy.h + gy.y - e.clientY) / gy.h))); live = true; refresh(); };
$('grip').onpointerup = $('grip').onpointercancel = () => { if (!gy) return; gy = null; live = false; refresh(true); };
/* 템플릿 견본: 내 사진이 있으면 내 사진으로 */
let thumbRun = 0;
function thumbs() {
  clearTimeout(thumbs.t);
  thumbs.t = setTimeout(async () => { const run = ++thumbRun, m = S.month || 1, src = fitTo(adjust(photoOf(m), true), 460), key = 't' + photoOf(m).id + S.f;
    for (const [id] of FILTERS) { await new Promise((r) => setTimeout(r, 6)); if (run !== thumbRun) return; const c = $('fxs').querySelector(`[data-x=${id}] canvas`), g = c.getContext('2d'), x = id === 'auto' ? T().fx : id, q = (x && photoFx(src, key, x, 240, 240, 240, { zoom: 1.15, px: 0.5, py: 0.12 })); if (q) g.drawImage(q, 0, 0, 240, 240); else { const s = Math.max(240 / src.width, 240 / src.height) * 1.15, w = src.width * s, h = src.height * s; g.drawImage(src, (240 - w) / 2, (240 - h) * 0.12, w, h); } }
    for (const t of TEMPLATES) { await new Promise((r) => setTimeout(r, 8)); if (run !== thumbRun) return; const c = $('tpls').querySelector(`[data-t=${t.id}] canvas`); const go = () => render(c, 270, 360, src, key, opts(t.mon || m, t, { fx: 1, alpha: Math.max(0.6, S.alpha / 100), marks: {}, names: false, lunar: false, white: false })); go(); loadFont(t).then(() => run === thumbRun && go()); }
    /* 달마다 자동: 네 달을 모아 보여 준다 */
    const g = $('tpls').querySelector('[data-t=bymonth] canvas').getContext('2d'); [1, 4, 8, 12].forEach((n, i) => g.drawImage($('tpls').querySelector(`[data-t=m${n}] canvas`), (i % 2) * 135, (i >> 1) * 180, 135, 180)); }, 250);
}
const refresh = (th) => { gal?.mark(); save(); sync(); paint(); if (th) thumbs(); };

/* ───────── 화면 맞추기 ───────── */
const press = (el, on) => el.setAttribute('aria-pressed', on);
const setR = (id, v, unit = '') => { $(id).value = v; $(id).parentElement.querySelector('output').textContent = v + unit; };
function sync() {
  $('months').querySelectorAll('button').forEach((b, i) => { press(b, i === S.month); b.classList.toggle('own', !!photos[i]); });
  $('tpls').querySelectorAll('button').forEach((b) => press(b, b.dataset.t === S.tpl)); $('tdesc').textContent = `지금 고른 프레임: ${S.tpl === 'bymonth' ? '달마다 자동 (' + T().name + ')' : T().name}`; $('fxs').querySelectorAll('button').forEach((b) => press(b, b.dataset.x === S.fxn));
  document.querySelectorAll('[data-white]').forEach((b) => press(b, +b.dataset.white === +S.white)); document.querySelectorAll('[data-fit]').forEach((b) => press(b, b.dataset.fit === S.fit));
  $('smp').querySelectorAll('button').forEach((b) => press(b, b.dataset.s === S.sample));
  setR('alpha', S.alpha, '%'); setR('ah', S.ah, '%'); setR('aw', S.aw, '%'); $('aReset').disabled = S.ah === 100 && S.aw === 100; setR('fx', S.fx, '%'); $('fx').disabled = fxNow() === 'none';
  ['b', 'c', 's', 'w'].forEach((k, i) => setR(k, S.f[i])); $('presets').querySelectorAll('button').forEach((b) => press(b, PRE[b.textContent].join() === S.f.join()));
  const p = curPos(); setR('zoom', p[0], '%'); setR('px', Math.round(p[1])); setR('py', Math.round(p[2])); $('rPos').disabled = !S.pos[S.month]; $('rAll').disabled = !Object.keys(S.pos).length; $('rPos').textContent = S.month ? `${S.month}월 사진 처음으로` : '연간 사진 처음으로'; $('tip').hidden = !!S.tip;
  for (const k of ['names', 'lunar', 'mon']) $(k).checked = S[k];
  $('oneT').textContent = S.month ? `${S.month}월 사진만 바꾸기` : '연간 사진만 바꾸기'; $('samples').hidden = hasOwn(); $('clear').hidden = !hasOwn();
  $('size').value = S.size; $('cust').hidden = S.size !== 'custom'; $('cw').value = S.cw; $('ch').value = S.ch; const [a, b] = mm(); $('turn').textContent = a > b ? '세로로 돌리기' : '가로로 돌리기'; $('turn').disabled = a === b || !!scr(); $('paper').textContent = `${a}×${b}mm`; document.querySelectorAll('[data-view]').forEach((x) => press(x, x.dataset.view === S.view)); $('fitHint').textContent = S.view === 'paper' ? '미리보기를 그대로 줄여 담고, 남는 곳은 같은 색으로 채워요. 화면을 꽉 채우려면 미리보기 위에서 휴대폰이나 PC를 고르세요.' : '미리보기에 보이는 그대로 저장돼요.'; $('margin').value = S.margin;
  if (sel && !items().includes(sel)) sel = null; $('edit').hidden = !sel;
  if (sel) { $('eT').textContent = sel.t; setR('eSize', sel.size); setR('eRot', sel.rot, '°'); $('eColL').hidden = $('eFont').hidden = isEmo(sel); if (!isEmo(sel)) { $('eCol').value = sel.col; $('eFont').value = sel.font; } }
  $('marks').replaceChildren(...S.marks.map((k, i) => { const li = document.createElement('li'), t = document.createElement('span'), x = document.createElement('button'); const sol = k.lun ? fromLunar(k.m, k.d).map(([m, d]) => `${m}월 ${d}일`).join(', ') : ''; t.textContent = `${k.lun ? '음력 ' : ''}${k.m}월 ${k.d}일 ${k.t}${k.lun ? (sol ? ` (양력 ${sol})` : ' (2027년에 없음)') : ''}`; x.textContent = '지우기'; x.setAttribute('aria-label', k.t + ' 지우기'); x.onclick = () => { S.marks.splice(i, 1); refresh(); }; li.append(t, x); return li; }));
}

/* ───────── 조작 연결 ───────── */
const btn = (t, f, d = {}) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; Object.assign(b.dataset, d); b.onclick = f; return b; };
$('months').append(...['연간', ...Array.from({ length: 12 }, (_, i) => i + 1 + '월')].map((t, i) => btn(t, () => { S.month = i; sel = null; refresh(true); })));
const tile = (id, name) => { const b = btn('', () => { S.tpl = id; refresh(S.fxn === 'auto'); }, { t: id }), s = document.createElement('span'); s.textContent = name; const c = mk(270, 360); c.setAttribute('aria-hidden', 'true'); b.append(c, s); return b; };
for (const [k, title] of [['month', '월별'], ['season', '계절'], ['style', '스타일']]) { const h = document.createElement('h3'), d = document.createElement('div'); h.textContent = title; d.className = 'grid'; d.setAttribute('role', 'group'); d.setAttribute('aria-label', title + ' 프레임'); if (k === 'month') d.append(tile('bymonth', '달마다 자동')); d.append(...TEMPLATES.filter((t) => (t.group || 'style') === k).map((t) => tile(t.id, t.name))); $('tpls').append(h, d); }
$('next').onclick = () => { const i = TEMPLATES.indexOf(T()); S.tpl = TEMPLATES[(i + 1) % TEMPLATES.length].id; refresh(S.fxn === 'auto'); };
$('fxs').append(...FILTERS.map(([id, name]) => { const b = btn('', () => { S.fxn = id; refresh(true); }, { x: id }), s = document.createElement('span'); s.textContent = name; const c = mk(240, 240); c.setAttribute('aria-hidden', 'true'); b.append(c, s); return b; }));
const addSample = (k, t) => $('smp').append(btn(t, () => { S.sample = k; refresh(true); }, { s: k }));
[['ai', 'AI 인물'], ['woman', '지우'], ['man', '도윤'], ['couple', '커플'], ['hanbok', '한복'], ['scene', '사계절 풍경']].forEach((a) => addSample(...a));
$('presets').append(...Object.entries(PRE).map(([k, v]) => btn(k, () => { S.f = [...v]; refresh(true); })));
const range = (id, f, th) => { $(id).oninput = (e) => { f(+e.target.value); refresh(th); }; };
range('alpha', (v) => (S.alpha = v));
for (const k of ['ah', 'aw']) { $(k).oninput = (e) => { S[k] = +e.target.value; live = true; refresh(); }; $(k).onchange = () => { live = false; refresh(true); }; }
$('aReset').onclick = () => { S.ah = S.aw = 100; refresh(true); }; range('fx', (v) => (S.fx = v)); ['b', 'c', 's', 'w'].forEach((k, i) => range(k, (v) => (S.f[i] = v), true));
['zoom', 'px', 'py'].forEach((k, i) => { $(k).oninput = (e) => { const p = [...curPos()]; p[i] = +e.target.value; S.pos[S.month] = p; live = true; refresh(); }; $(k).onchange = () => { live = false; refresh(true); }; });
document.querySelectorAll('[data-white]').forEach((b) => (b.onclick = () => { S.white = b.dataset.white === '1'; refresh(); }));
document.querySelectorAll('[data-fit]').forEach((b) => (b.onclick = () => { S.fit = b.dataset.fit; refresh(true); }));
for (const k of ['names', 'lunar', 'mon']) $(k).onchange = (e) => { S[k] = e.target.checked; refresh(k === 'mon'); };

async function setPhoto(slot, file) { const c = await readFile(file, 3200), b = await toBlob(c, 'image/jpeg', 0.92); photos[slot] = entry(c); await idb('readwrite', (s) => s.put(b, slot)); }
async function take(files, one) {
  files = [...files].filter((f) => f.type.startsWith('image/') || /\.(jpe?g|png|webp|heic|heif|gif)$/i.test(f.name)); if (!files.length) return; let bad = 0; $('busy').classList.add('on');
  if (one) { await setPhoto(S.month, files[0]).catch(() => bad++); delete S.pos[S.month]; }
  else if (files.length === 1) { await setPhoto(0, files[0]).then(async () => { for (let i = 1; i < 13; i++) { delete photos[i]; await idb('readwrite', (s) => s.delete(i)); } S.pos = {}; }).catch(() => bad++); }
  else { let i = 1; for (const f of files) { if (i > 12) break; try { await setPhoto(i, f); delete S.pos[i]; i++; } catch { bad++; } } if (files.length > 12) toast('앞에서부터 12장만 넣었어요.'); if (S.month >= i) S.month = 1; }
  if (bad) toast(`${bad}장은 이 브라우저에서 열 수 없는 형식이에요. JPG나 PNG로 바꿔 주세요.`); if (hasOwn()) track(APP, 'photo'); refresh(true);
}
$('files').onchange = async (e) => { const f = [...e.target.files]; e.target.value = ''; await take(f); }; $('one').onchange = async (e) => { const f = [...e.target.files]; e.target.value = ''; await take(f, true); };
addEventListener('dragover', (e) => e.preventDefault()); addEventListener('drop', (e) => { e.preventDefault(); if (e.target.id !== 'iImg') take(e.dataTransfer.files); });
$('clear').onclick = async () => { for (const k in photos) delete photos[k]; S.pos = {}; await idb('readwrite', (s) => s.clear()); refresh(true); toast('이 브라우저에 있던 사진을 모두 지웠어요.'); };

const FN = [['Jua', '주아'], ['Gaegu', '개구쟁이'], ['Nanum Pen Script', '나눔 펜'], ['Nanum Brush Script', '나눔 붓'], ['Gowun Batang', '고운 바탕'], ['Black Han Sans', '검은 고딕'], ['Do Hyeon', '도현'], ['Bagel Fat One', '베이글'], ['Song Myung', '송명']]; $('eFont').append(...FN.map(([f, n]) => new Option(n, f)));
function add(it) { pushUndo(); const n = items().length; sel = { x: 0.5 + ((n % 3) - 1) * 0.18, y: 0.2 + (n % 4) * 0.06, rot: 0, ...it }; (S.deco[S.month] ||= []).push(sel); refresh(); }
$('addTxt').onclick = () => { const t = $('txt').value.trim(); if (!t) return $('txt').focus(); add({ k: 't', t, size: 9, col: '#c92a1b', font: 'Jua' }); $('txt').value = ''; }; $('txt').onkeydown = (e) => e.key === 'Enter' && !e.isComposing && $('addTxt').click();
$('emo').append(...EMO.map((e) => btn(e, () => add({ k: 'e', t: e, size: 12 }))));
const ed = (id, f) => { $(id).onpointerdown = pushUndo; $(id).oninput = (e) => { if (sel) { f(e.target.value); refresh(); } }; }; ed('eSize', (v) => (sel.size = +v)); ed('eRot', (v) => (sel.rot = +v)); ed('eCol', (v) => (sel.col = v)); ed('eFont', (v) => (sel.font = v));
$('eDel').onclick = () => { pushUndo(); S.deco[S.month] = items().filter((i) => i !== sel); sel = null; refresh(); };
$('eAll').onclick = () => { pushUndo(); for (let m = 1; m <= 12; m++) if (m !== S.month) (S.deco[m] ||= []).push({ ...sel }); refresh(); toast('1월부터 12월까지 똑같이 넣었어요.'); };
$('undo').onclick = () => { if (!undo.length) return; S.deco = JSON.parse(undo.pop()); sel = null; $('undo').disabled = !undo.length; refresh(); };

/* 미리보기에서 끌기: 꾸미기 위면 꾸미기, 아니면(마우스) 사진 */
const cv = $('cv'); let drag = null;
const at = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
function hit(x, y) { const u = Math.min(cv.width, cv.height), W = cv.width / u, H = cv.height / u; return [...items()].reverse().find((it) => { const b = boxes.get(it); if (!b) return; const a = -it.rot * Math.PI / 180, dx = (x - it.x) * W, dy = (y - it.y) * H; return Math.abs(dx * Math.cos(a) - dy * Math.sin(a)) < Math.max(b[0], 0.05) && Math.abs(dx * Math.sin(a) + dy * Math.cos(a)) < Math.max(b[1], 0.05); }); }
const clampN = (v, a, b) => Math.min(b, Math.max(a, v));
/* 사진이 움직일 수 있는 여유(px). 0이면 그 방향으로는 딱 맞아서 못 움직인다 */
function room(zoom) { const im = photoOf(S.month).small, f = cv.photo, s = Math.max(f.w / im.width, f.h / im.height) * zoom / 100; return [im.width * s - f.w, im.height * s - f.h]; }
function movePhoto(p, dx, dy, zoom = p[0]) { const [ex, ey] = room(zoom), k = (v, d, e) => (e > 2 ? Math.round(clampN(v - d / e * 100, 0, 100) * 10) / 10 : v); S.pos[S.month] = [Math.round(zoom), k(p[1], dx * cv.width, ex), k(p[2], dy * cv.height, ey)]; }
function moveItem(d, x, y) { d.it.x = clampN(x + d.dx, 0, 1); d.it.y = clampN(y + d.dy, 0, 1); }
const grab = (x, y) => { const h = hit(x, y); if (sel !== (h || null)) { sel = h || null; refresh(); } if (h) { pushUndo(); return { it: h, dx: h.x - x, dy: h.y - y }; } return { x, y, p: curPos() }; };
const drop = () => { drag = null; cv.classList.remove('drag'); if (live) { live = false; refresh(true); } };
const moving = () => { live = true; $('tip').hidden = true; S.tip = 1; refresh(); };
/* 마우스 */
cv.onpointerdown = (e) => { if (e.pointerType === 'touch' || e.button) return; drag = grab(...at(e)); cv.setPointerCapture(e.pointerId); cv.classList.add('drag'); };
cv.onpointermove = (e) => { if (!drag || e.pointerType === 'touch') return; const [x, y] = at(e); if (drag.it) moveItem(drag, x, y); else { if (!live && Math.hypot(x - drag.x, y - drag.y) < 0.004) return; movePhoto(drag.p, x - drag.x, y - drag.y); } moving(); };
cv.onpointerup = cv.onpointercancel = (e) => { if (e.pointerType !== 'touch' && drag) drop(); };
/* 손가락: 한 손가락은 옮기기, 두 손가락은 확대. 사진이 움직일 수 없는 방향이거나 달력 위를 쓸면 화면이 스크롤된다 */
const spread = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY), mid = (t) => at({ clientX: (t[0].clientX + t[1].clientX) / 2, clientY: (t[0].clientY + t[1].clientY) / 2 });
cv.addEventListener('touchstart', (e) => {
  const t = e.touches;
  if (t.length === 2) { e.preventDefault(); const [x, y] = mid(t); drag = { pinch: spread(t), x, y, p: curPos() }; return; }
  if (t.length > 1) return; const [x, y] = at(t[0]), a = cv.area, on = x > a[0] && x < a[0] + a[2] && y > a[1]; drag = grab(x, y); if (drag.it) e.preventDefault(); else if (on) drag = null;
}, { passive: false });
cv.addEventListener('touchmove', (e) => {
  if (!drag) return; const t = e.touches;
  if (drag.pinch) { if (t.length < 2) return; e.preventDefault(); const [x, y] = mid(t); movePhoto(drag.p, x - drag.x, y - drag.y, clampN(drag.p[0] * spread(t) / drag.pinch, 100, 300)); return moving(); }
  const [x, y] = at(t[0]); if (drag.it) { e.preventDefault(); moveItem(drag, x, y); return moving(); }
  if (!drag.on) { const dx = Math.abs(x - drag.x) * cv.offsetWidth, dy = Math.abs(y - drag.y) * cv.offsetHeight; if (Math.max(dx, dy) < 3) return; const [ex, ey] = room(drag.p[0]); if (!e.cancelable || (dy > dx ? ey : ex) <= 2) { drag = null; return; } drag.on = true; }
  e.preventDefault(); movePhoto(drag.p, x - drag.x, y - drag.y); moving();
}, { passive: false });
for (const n of ['touchend', 'touchcancel']) cv.addEventListener(n, (e) => { if (drag && !e.touches.length) drop(); else if (drag?.pinch) drag = null; });
$('rPos').onclick = () => { delete S.pos[S.month]; refresh(true); }; $('rAll').onclick = () => { S.pos = {}; refresh(true); toast('모든 달의 사진 위치와 크기를 처음으로 되돌렸어요.'); };
cv.onkeydown = (e) => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (sel && d) { e.preventDefault(); sel.x += d[0] * 0.01; sel.y += d[1] * 0.01; refresh(); } else if (sel && (e.key === 'Delete' || e.key === 'Backspace')) $('eDel').click(); };

$('mm').append(...Array.from({ length: 12 }, (_, i) => new Option(i + 1 + '월', i + 1))); $('md').append(...Array.from({ length: 31 }, (_, i) => new Option(i + 1 + '일', i + 1)));
$('addMark').onclick = () => { const m = +$('mm').value, d = +$('md').value, t = $('ml').value.trim(), lun = $('mlun').checked; if (!t) return $('ml').focus(); if (lun ? d > 30 : d > daysIn(m)) return toast('없는 날짜예요. 날짜를 확인해 주세요.'); S.marks.push({ m, d, t, lun }); S.marks.sort((a, b) => a.m - b.m || a.d - b.d); $('ml').value = ''; if (S.month) S.month = lun ? fromLunar(m, d)[0]?.[0] ?? S.month : m; refresh(true); };
$('ml').onkeydown = (e) => e.key === 'Enter' && !e.isComposing && $('addMark').click();

$('size').append(...Object.entries(PAPER).map(([k, [t, w, h]]) => new Option(k === 'custom' ? t : `${t} (${w}×${h}mm)`, k)));
$('size').onchange = (e) => { S.size = e.target.value; S.land = false; S.view = 'paper'; refresh(true); }; $('turn').onclick = () => { S.land = !S.land; refresh(); };
for (const k of ['cw', 'ch']) $(k).onchange = (e) => { S[k] = Math.min(900, Math.max(50, Math.round(+e.target.value) || 210)); S.land = false; refresh(); };
$('margin').onchange = (e) => { S.margin = +e.target.value; save(); };
for (const [id, L] of [['phone', PHONE], ['pc', PC]]) { $(id).append(...L.map(([t], i) => new Option(t, i))); $(id).value = S[id]; $(id).onchange = (e) => { S[id] = +e.target.value; refresh(); }; }
document.querySelectorAll('[data-view]').forEach((b) => (b.onclick = () => { S.view = b.dataset.view; refresh(true); }));

/* ───────── 저장 · 인쇄 ───────── */
const mname = (m) => (m ? `${m}월` : '연간');
/* 앱 안 브라우저(카톡·인스타 등)는 파일 저장을 막는 일이 많아 따로 안내한다 */
const UA = navigator.userAgent, inApp = /KAKAOTALK|Instagram|FBAN|FBAV|NAVER\(inapp|Line\/|DaumApps|everytimeApp|; wv\)/i.test(UA) || (/iPhone|iPad/.test(UA) && !/Safari\//.test(UA));
const touch = isPhone || /iPhone|iPad|Android/.test(UA) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(UA));
const appName = /KAKAOTALK/i.test(UA) ? '카카오톡' : /Instagram/i.test(UA) ? '인스타그램' : /NAVER/i.test(UA) ? '네이버 앱' : /FBAN|FBAV/.test(UA) ? '페이스북' : '이 앱';
let out = null;
const dataUrl = (b) => new Promise((ok, no) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = no; f.readAsDataURL(b); });
/* 만든 파일을 먼저 보여 준다. 휴대폰은 여기서 다시 눌러야 공유 창이 확실히 열린다 */
async function give(blob, name) {
  if (out) URL.revokeObjectURL(out.u);
  const pdf = blob.type === 'application/pdf', u = URL.createObjectURL(blob); out = { u, f: new File([blob], name, { type: blob.type }) };
  $('oImg').hidden = pdf; if (!pdf) $('oImg').src = touch ? await dataUrl(blob) : u; else $('oImg').removeAttribute('src');
  $('oLink').href = u; $('oLink').download = name;
  const can = touch && navigator.canShare?.({ files: [out.f] }); $('oShare').hidden = !can; $('oLink').classList.toggle('hot', !can); $('oLink').hidden = inApp; $('oOut').classList.toggle('hot', inApp && !can);
  $('oOut').hidden = !inApp;
  $('oTip').textContent = inApp ? `${appName} 안에서는 파일 저장이 막혀 있어요. ${pdf ? '' : '이미지를 길게 눌러 저장해 보고, 안 되면 '}기본 브라우저로 열어 주세요. 옮겨 가면 사진은 다시 넣어야 해요.` : touch ? (pdf ? '아래 버튼을 눌러 저장하세요.' : '아래 버튼을 누르거나, 이미지를 길게 눌러 사진에 저장하세요.') : '다운로드 폴더를 확인해 주세요. 파일이 없으면 아래 버튼을 다시 누르거나, 이미지를 오른쪽 클릭해 저장하세요.';
  if (pdf && !touch) $('oTip').textContent = '다운로드 폴더를 확인해 주세요. 파일이 없으면 아래 버튼을 다시 눌러 주세요.';
  $('out').showModal(); if (!touch) $('oLink').click();
}
$('oShare').onclick = async () => { try { await navigator.share({ files: [out.f] }); } catch (e) { if (e.name !== 'AbortError') $('oLink').click(); } };
$('oClose').onclick = () => $('out').close();
async function leave(say) {
  if (window.openOutside()) return;
  const here = location.href.split('#')[0]; try { await navigator.clipboard.writeText(here); say('주소를 복사했어요. 사파리를 열어 주소창에 붙여 넣어 주세요.'); } catch { say('사파리에서 이 주소를 열어 주세요: ' + here); }
}
$('oOut').onclick = () => leave((t) => ($('oTip').textContent = t)); $('inOut').onclick = () => leave(toast);
if (inApp) { $('inT').textContent = `${appName} 안에서는 파일을 저장할 수 없어요.`; $('inapp').hidden = false; }
async function run(b, ev, f) { const t = b.textContent; document.querySelectorAll('#side button').forEach((x) => (x.disabled = true)); try { b.textContent = '만드는 중'; await Promise.race([fonts(true), new Promise((r) => setTimeout(r, 5000))]); await new Promise((r) => setTimeout(r, 40)); await f((s) => (b.textContent = s)); track(APP, ev); } catch (e) { console.error(e); toast('만들지 못했어요. 크기를 줄여 다시 해 주세요.'); } finally { document.querySelectorAll('#side button').forEach((x) => (x.disabled = false)); b.textContent = t; $('undo').disabled = !undo.length; sync(); } }
const big = (m, W, H, x) => { const c = draw(mk(1, 1), W, H, m, false, x); fxCache.clear(); return c; };
const paperPx = (dpi) => { const v = scr(); if (v && dpi >= 300) return [v[1], v[2]]; const [a, b] = mm(), k = Math.min(dpi / 25.4, 4000 / Math.max(a, b)); return [Math.round(a * k), Math.round(b * k)]; };
/* 미리보기를 통째로 줄여 W×H 안에 담는다. 새로 배치하지 않으므로 사진과 프레임이 함께 줄어든다.
   남는 자리는 가장자리 색을 부드럽게 늘려 채운다 */
function fitInto(m, W, H) {
  const [a, b] = mm(), k = Math.min(W / a, H / b); let w = Math.round(a * k), h = Math.round(b * k); if (W - w < W * 0.015) w = W; if (H - h < H * 0.015) h = H;
  const c = big(m, w, h); if (w === W && h === H) return c;
  const o = mk(W, H), g = o.getContext('2d'), x = Math.round((W - w) / 2), y = Math.round((H - h) / 2), n = Math.max(2, Math.round(Math.min(w, h) * 0.012));
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  const shrink = (sx, sy, sw, sh, tw, th) => { let q = mk(Math.min(sw, tw * 12), Math.min(sh, th * 12)); q.getContext('2d').drawImage(c, sx, sy, sw, sh, 0, 0, q.width, q.height); while (q.width > tw || q.height > th) { const z = mk(Math.max(tw, q.width / 2), Math.max(th, q.height / 2)); z.getContext('2d').drawImage(q, 0, 0, z.width, z.height); q = z; } return q; };
  /* side: 0 위, 1 아래, 2 왼쪽, 3 오른쪽. 가장자리가 한 색이면 그 색, 사진이면 뒤집어 흐린 사진 */
  const fill = (side, dx, dy, dw, dh) => {
    const v = side < 2, strip = v ? [0, side ? h - n : 0, w, n] : [side === 3 ? w - n : 0, 0, n, h], t = shrink(...strip, v ? 16 : 1, v ? 1 : 16), px = t.getContext('2d').getImageData(0, 0, t.width, t.height).data;
    let lo = 255, hi = 0; for (let i = 0; i < px.length; i += 4) { const l = (px[i] * 3 + px[i + 1] * 6 + px[i + 2]) / 10; lo = Math.min(lo, l); hi = Math.max(hi, l); }
    if (hi - lo < 14 || side === 1) { g.drawImage(shrink(...strip, 1, 1), dx, dy, dw, dh); return; }
    const q = shrink(...(v ? [0, 0, w, Math.min(h * 0.45, dh)] : [side === 3 ? Math.max(w * 0.55, w - dw) : 0, 0, Math.min(w * 0.45, dw), h]), v ? 14 : 8, v ? 8 : 14);
    g.save(); g.beginPath(); g.rect(dx, dy, dw, dh); g.clip(); g.translate(v ? dx : dx + dw, v ? dy + dh : dy); g.scale(v ? 1 : -1, v ? -1 : 1); g.drawImage(q, 0, 0, dw, dh); g.restore();
  };
  if (y > 0) { fill(0, 0, 0, W, y + 1); fill(1, 0, y + h - 1, W, H - y - h + 1); } else { fill(2, 0, 0, x + 1, H); fill(3, x + w - 1, 0, W - x - w + 1, H); }
  g.drawImage(c, x, y); return o;
}
$('dPhone').onclick = (e) => run(e.target, 'save-phone', async () => { const [, w, h] = PHONE[S.phone]; await give(await toBlob(fitInto(S.month, w, h)), `${YEAR} ${mname(S.month)} 휴대폰 배경화면.jpg`); });
$('dPc').onclick = (e) => run(e.target, 'save-pc', async () => { const [, w, h] = PC[S.pc]; await give(await toBlob(fitInto(S.month, w, h)), `${YEAR} ${mname(S.month)} PC 배경화면.jpg`); });
$('dImg').onclick = (e) => run(e.target, 'save-image', async () => { await give(await toBlob(big(S.month, ...paperPx(300))), `${YEAR} ${mname(S.month)} 달력.jpg`); });
$('dPdf').onclick = (e) => run(e.target, 'save-pdf', async (say) => { const { jsPDF } = await import('jspdf'), [a, b] = mm(), d = S.margin; const o = a > b ? 'l' : 'p', pdf = new jsPDF({ unit: 'mm', format: [a, b], orientation: o }); for (let m = 1; m <= 12; m++) { say(`${m}월 만드는 중`); await new Promise((r) => setTimeout(r, 20)); if (m > 1) pdf.addPage([a, b], o); const c = big(m, ...paperPx(200)), k = Math.min((a - 2 * d) / a, (b - 2 * d) / b); pdf.addImage(c.toDataURL('image/jpeg', 0.9), 'JPEG', a * (1 - k) / 2, b * (1 - k) / 2, a * k, b * k); c.width = 1; } await give(pdf.output('blob'), `${YEAR} 사진 달력 12개월.pdf`); });
const print = (b, ms) => run(b, 'print', async (say) => {
  const [a, h] = mm(), st = $('pstyle') || document.head.appendChild(Object.assign(document.createElement('style'), { id: 'pstyle' })); st.textContent = `@page{size:${a}mm ${h}mm;margin:0}@media print{#print div{width:${a}mm;height:${h - 0.2}mm;padding:${S.margin}mm}}`;
  $('print').querySelectorAll('img').forEach((i) => URL.revokeObjectURL(i.src)); $('print').replaceChildren();
  for (const m of ms) { say(`${mname(m)} 만드는 중`); await new Promise((r) => setTimeout(r, 20)); const c = big(m, ...paperPx(ms.length > 1 ? 200 : 300)), u = URL.createObjectURL(await toBlob(c)); c.width = 1; const i = await loadImg(u), d = document.createElement('div'); i.alt = ''; await i.decode().catch(() => 0); d.append(i); $('print').append(d); }
  if (inApp || typeof window.print !== 'function') return toast('이 앱 안에서는 인쇄할 수 없어요. 크롬이나 사파리에서 열어 주세요.');
  window.print();
});
$('pOne').onclick = (e) => print(e.target, [S.month]); $('pAll').onclick = (e) => print(e.target, Array.from({ length: 12 }, (_, i) => i + 1));

/* ───────── 템플릿 의견 ───────── */
let shot = null;
$('iImg').onchange = async (e) => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { let c = await readFile(f, 1100), q = 0.82; shot = c.toDataURL('image/jpeg', q); while (shot.length > 380000) { c = fitTo(c, Math.max(c.width, c.height) * 0.8); shot = c.toDataURL('image/jpeg', (q -= 0.05)); } $('shot').src = shot; $('shot').hidden = $('iNo').hidden = false; } catch { toast('이 이미지는 열 수 없어요. JPG나 PNG로 넣어 주세요.'); } };
$('iNo').onclick = () => { shot = null; $('shot').hidden = $('iNo').hidden = true; };
$('form').onsubmit = async (e) => {
  e.preventDefault(); $('iSend').disabled = true; $('iMsg').textContent = '보내는 중이에요.';
  try { await rpc('send_idea', { p_style: $('iStyle').value.trim(), p_body: $('iBody').value.trim(), p_image: shot, p_visitor: visitor() }); e.target.reset(); $('iNo').click(); $('iMsg').textContent = '잘 받았어요. 고맙습니다!'; track(APP, 'idea'); }
  catch (x) { $('iMsg').textContent = x.message === 'TOO_MANY' ? '의견을 많이 보내 주셨네요. 잠시 뒤에 다시 보내 주세요.' : '지금은 보내지 못했어요. 적은 내용은 그대로 있으니 잠시 뒤 다시 눌러 주세요.'; } finally { $('iSend').disabled = false; }
};
async function inbox() {
  const on = location.hash === '#ideas'; $('inbox').hidden = !on; if (!on) return; $('inbox').scrollIntoView(); $('inMsg').textContent = '불러오는 중이에요.';
  const { supabase } = await import('@lab/core'); gal.review(supabase); const { data, error } = await supabase.from('photo_calendar_ideas').select('*').order('created_at', { ascending: false }).limit(100);
  if (error || !data.length) { $('box').replaceChildren(); $('inMsg').textContent = error ? '의견함을 열지 못했어요. 통계 페이지에서 운영자로 로그인한 뒤 다시 열어 주세요.' : '보이는 의견이 없어요. 운영자 계정이라면 통계 페이지에서 로그인했는지 확인해 주세요.'; return; }
  $('inMsg').textContent = `최근 의견 ${data.length}개`; $('box').replaceChildren(...data.map((d) => { const li = document.createElement('li'), b = document.createElement('b'), p = document.createElement('span'), s = document.createElement('small'); b.textContent = d.style; p.textContent = d.body; s.textContent = new Date(d.created_at).toLocaleString('ko-KR'); li.append(b, p); if (/^data:image\/jpeg;base64,/.test(d.image || '')) { const i = new Image(); i.src = d.image; i.alt = '참고 이미지'; li.append(i); } li.append(s); return li; }));
}
addEventListener('hashchange', inbox);

async function loadPhotos() {
  const ks = (await idb('readonly', (s) => s.getAllKeys())) || []; let n = 0;
  for (const k of ks) { const b = await idb('readonly', (s) => s.get(k)); if (b) try { photos[k] = entry(await readFile(b, 3200)); n++; } catch { /* 깨진 사진은 건너뛴다 */ } }
  return n;
}
gal = initGallery({
  S, idb, toast,
  hasMarks: () => S.marks.length > 0,
  async compose(m, max, hide) { await Promise.race([fonts(), new Promise((r) => setTimeout(r, 5000))]); const [a, b] = mm(), k = max / Math.max(a, b), keep = sel; sel = null; const o = draw(mk(1, 1), Math.round(a * k), Math.round(b * k), m, true, hide ? { marks: {} } : {}); sel = keep; return o; },
  async restore(state, ph) { const { tip, phone, pc } = S; Object.assign(S, state, { tip, phone, pc }); tidy(); sel = null; undo = []; $('undo').disabled = true; for (const k in photos) delete photos[k]; await idb('readwrite', (s) => { s.clear(); let r; for (const k in ph) r = s.put(ph[k], +k); return r; }); await loadPhotos(); refresh(true); },
  use(frame, filter) { S.tpl = frame; S.fxn = filter; tidy(); refresh(true); },
});

/* 시작 */
(async () => {
  sync(); inbox();
  /* 예시 인물: Higgsfield Soul 2.0 으로 만든 가상 인물. 파일만 바꾸면 예시가 바뀐다 */
  try { aiPhoto = entry(fitTo(await loadImg('./sample-person.jpg'), 1600)); } catch { /* 못 불러오면 그림 인물로 */ }
  paint(); thumbs();
  const n = await loadPhotos(); if (n) refresh(true);
})();
