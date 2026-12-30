/* 내 갤러리(이 브라우저에만)와 자랑 갤러리(모두에게 공개) */
import { track } from '@lab/core/track';
import { TEMPLATES } from './engine.js';

const APP = 'photo-calendar', MINE = APP + ':shared', $ = (id) => document.getElementById(id);
const api = import.meta.env.VITE_SUPABASE_URL, anon = import.meta.env.VITE_SUPABASE_ANON_KEY;
export async function rpc(fn, args) {
  const r = await fetch(`${api}/rest/v1/rpc/photo_calendar_${fn}`, { method: 'POST', headers: { apikey: anon, 'Content-Type': 'application/json' }, body: JSON.stringify(args) });
  if (!r.ok) throw new Error((await r.json().catch(() => ({}))).message || 'FAIL');
  const t = await r.text(); return t ? JSON.parse(t) : null;
}
export function visitor() { let v; try { v = localStorage.getItem('lab:visitor'); if (!v) { v = crypto.randomUUID(); localStorage.setItem('lab:visitor', v); } } catch { v = visitor.v ||= crypto.randomUUID(); } return v; }
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const btn = (t, f, c = '') => el('button', { type: 'button', textContent: t, onclick: f, className: c });
const safeImg = (s) => (/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(s || '') ? s : '');
const frameName = (id) => (id === 'bymonth' ? '달마다 자동' : TEMPLATES.find((t) => t.id === id)?.name || '');
const mine = () => { try { return JSON.parse(localStorage.getItem(MINE) ?? '[]'); } catch { return []; } };
const setMine = (l) => { try { localStorage.setItem(MINE, JSON.stringify(l)); } catch { /* 저장소가 없으면 이번만 */ } };

/* c: { S, idb, toast, compose(m, max, 기념일빼기), restore(state, photos), use(frame, filter), hasMarks() } */
export function initGallery(c) {
  /* ── 내 갤러리 ── */
  let dirty = false, urls = [];
  const mark = () => { dirty = true; };
  async function saveWork(quiet) {
    const cv = await c.compose(c.S.month, 640, false), thumb = await new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.85)), photos = {};
    for (const k of (await c.idb('readonly', (s) => s.getAllKeys())) || []) photos[k] = await c.idb('readonly', (s) => s.get(k));
    const ok = await c.idb('readwrite', (s) => s.put({ at: Date.now(), thumb, state: JSON.stringify(c.S), photos }, crypto.randomUUID()), 'g');
    if (!ok) { c.toast('저장 공간이 모자라거나 이 브라우저가 저장을 막고 있어요. 오래된 달력을 지우고 다시 해 주세요.'); return false; }
    navigator.storage?.persist?.().catch(() => 0); dirty = false; track(APP, 'gallery-save'); if (!quiet) c.toast('내 갤러리에 저장했어요.'); await showMine(); return true;
  }
  async function openWork(id) {
    if (dirty) { const a = await ask('지금 만들던 달력은 어떻게 할까요?', '저장하지 않고 열면 지금 작업은 사라져요.', ['저장하고 열기', '그냥 열기']); if (a < 0 || (a === 0 && !(await saveWork(true)))) return; }
    const w = await c.idb('readonly', (s) => s.get(id), 'g'); if (!w) return; await c.restore(JSON.parse(w.state), w.photos); dirty = false; scrollTo({ top: 0 }); c.toast('다시 열었어요. 이어서 고칠 수 있어요.');
  }
  async function showMine() {
    const ks = (await c.idb('readonly', (s) => s.getAllKeys(), 'g')) || [], l = []; for (const id of ks) { const w = await c.idb('readonly', (s) => s.get(id), 'g'); if (w) l.push({ id, at: w.at, thumb: w.thumb, tpl: JSON.parse(w.state).tpl }); }
    urls.forEach((u) => URL.revokeObjectURL(u)); urls = []; l.sort((a, b) => b.at - a.at); $('myNone').hidden = l.length > 0;
    $('my').replaceChildren(...l.map((w) => { const u = URL.createObjectURL(w.thumb); urls.push(u); const name = frameName(w.tpl), d = new Date(w.at).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' }), open = btn('', () => openWork(w.id), 'pic'); open.append(el('img', { src: u, alt: `${name} 달력 다시 열기`, loading: 'lazy' })); return el('li', {}, open, el('p', { textContent: name }), el('small', { textContent: d + ' 저장' }), el('div', { className: 'row' }, btn('이어서 만들기', () => openWork(w.id), 'grow'), btn('지우기', async () => { if ((await ask('이 달력을 지울까요?', '지우면 되돌릴 수 없어요.', ['지우기'])) === 0) { await c.idb('readwrite', (s) => s.delete(w.id), 'g'); showMine(); } }))); }));
  }
  /* 묻는 창: 고른 단추 번호, 닫으면 -1 */
  const ask = (title, body, choices) => new Promise((ok) => { let a = -1; $('askT').textContent = title; $('askB').textContent = body; $('askC').replaceChildren(...choices.map((t, i) => btn(t, () => { a = i; $('ask').close(); }, i ? '' : 'hot')), btn('취소', () => $('ask').close())); $('ask').onclose = () => ok(a); $('ask').showModal(); });

  /* ── 올리기 ── */
  let shot = null;
  async function preview() { $('shBtn').disabled = true; const cv = await c.compose(c.S.month, 1100, $('shHide').checked); let q = 0.84, i = cv.toDataURL('image/jpeg', q); while (i.length > 310000 && q > 0.3) i = cv.toDataURL('image/jpeg', (q -= 0.08)); const t = document.createElement('canvas'), k = 420 / Math.max(cv.width, cv.height); t.width = cv.width * k; t.height = cv.height * k; const g = t.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, t.width, t.height); let r = 0.8, th = t.toDataURL('image/jpeg', r); while (th.length > 58000 && r > 0.2) th = t.toDataURL('image/jpeg', (r -= 0.1)); shot = { i, th }; $('shImg').src = i; $('shBtn').disabled = false; }
  const openShare = async () => { $('shMsg').textContent = ''; $('shHideL').hidden = !c.hasMarks(); $('shHide').checked = c.hasMarks(); $('shOk').checked = false; $('share').showModal(); await preview(); };
  $('shHide').onchange = preview; $('shNo').onclick = () => $('share').close();
  $('shForm').onsubmit = async (e) => {
    e.preventDefault(); if (!shot) return; $('shBtn').disabled = true; $('shMsg').textContent = '올리는 중이에요.'; const token = crypto.randomUUID(), title = $('shTitle').value.trim();
    try { await rpc('share', { p_title: title, p_nick: $('shNick').value.trim(), p_frame: c.S.tpl, p_filter: c.S.fxn, p_thumb: shot.th, p_image: shot.i, p_visitor: visitor(), p_token: token }); setMine([{ token, title, at: Date.now() }, ...mine()]); track(APP, 'share-gallery'); $('shForm').reset(); $('share').close(); c.toast('올렸어요. 확인이 끝나면 자랑 갤러리에 보여요.'); showShared(); $('mineBox').scrollIntoView({ block: 'center' }); }
    catch (x) { $('shMsg').textContent = { TOO_MANY: '오늘 올릴 수 있는 만큼 올렸어요. 내일 다시 올려 주세요.', FULL: '갤러리가 가득 찼어요. 조금 뒤에 다시 올려 주세요.' }[x.message] || '지금은 올리지 못했어요. 잠시 뒤 다시 눌러 주세요.'; }
    finally { $('shBtn').disabled = false; }
  };
  async function showShared() {
    const l = mine(); $('mineBox').hidden = !l.length; if (!l.length) return; let st = null; try { st = await rpc('mine', { p_tokens: l.slice(0, 50).map((x) => x.token) }); } catch { /* 연결이 안 되면 상태만 비운다 */ }
    $('mineL').replaceChildren(...l.map((x) => { const s = st?.find((y) => y.token === x.token), t = !st ? '상태를 불러오지 못했어요' : !s ? '내려간 달력이에요' : s.status === 'ok' ? `공개 중 · 좋아요 ${s.likes}` : '확인을 기다리는 중'; return el('li', {}, el('span', {}, el('b', { textContent: x.title }), ' ', el('small', { textContent: t })), btn(st && !s ? '목록에서 빼기' : '지우기', async () => { if (!(st && !s) && (await ask('자랑 갤러리에서 지울까요?', '다른 사람에게 더는 보이지 않아요. 되돌릴 수 없어요.', ['지우기'])) !== 0) return; try { await rpc('unshare', { p_token: x.token }); setMine(mine().filter((y) => y.token !== x.token)); showShared(); load(true); } catch { c.toast('지우지 못했어요. 잠시 뒤 다시 해 주세요.'); } })); }));
  }

  /* ── 자랑 갤러리 ── */
  let sort = 'new', off = 0, busy = false;
  async function load(reset) {
    if (busy) return; busy = true; if (reset) off = 0; $('more').disabled = true;
    try {
      const l = await rpc('gallery_list', { p_sort: sort, p_offset: off, p_visitor: visitor() }); if (reset) $('wall').replaceChildren(); $('wall').append(...l.map(card)); off += l.length; $('more').hidden = l.length < 12; $('wallMsg').textContent = off ? '' : '아직 올라온 달력이 없어요. 첫 번째로 자랑해 보세요.';
    } catch (x) { if (reset) $('wall').replaceChildren(); $('more').hidden = true; $('wallMsg').textContent = /could not find/i.test(x.message) ? '자랑 갤러리를 준비하고 있어요. 곧 열려요.' : '자랑 갤러리를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.'; }
    busy = false; $('more').disabled = false;
  }
  const heart = (d) => { const b = btn('', async () => { b.disabled = true; try { d.likes = await rpc('like', { p_id: d.id, p_visitor: visitor() }); d.liked = !d.liked; if (d.liked) track(APP, 'gallery-like'); d.draw.forEach((f) => f()); } catch { c.toast('지금은 누를 수 없어요. 잠시 뒤 다시 해 주세요.'); } b.disabled = false; }, 'heart'), f = () => { b.textContent = `${d.liked ? '♥' : '♡'} ${d.likes}`; b.setAttribute('aria-pressed', d.liked); b.setAttribute('aria-label', `좋아요 ${d.likes}`); }; (d.draw ||= []).push(f); f(); return b; };
  function card(d) { const open = btn('', () => view(d), 'pic'); open.append(el('img', { src: safeImg(d.thumb), alt: d.title, loading: 'lazy' })); return el('li', {}, open, el('p', { textContent: d.title }), el('div', { className: 'meta' }, el('small', { textContent: d.nick || '익명' }), heart(d))); }
  async function view(d) {
    $('vT').textContent = d.title; $('vN').textContent = `${d.nick || '익명'} · ${frameName(d.frame)} 프레임`; $('vImg').src = safeImg(d.thumb); $('vImg').alt = d.title;
    $('vA').replaceChildren(btn('이 프레임으로 만들기', () => { $('view').close(); c.use(d.frame, d.filter); scrollTo({ top: 0 }); }, 'hot grow'), heart(d));
    $('vR').onclick = async () => { try { await rpc('report', { p_id: d.id, p_visitor: visitor() }); c.toast('신고를 받았어요. 확인할게요.'); $('view').close(); } catch { c.toast('신고를 보내지 못했어요. 잠시 뒤 다시 해 주세요.'); } };
    $('view').showModal(); try { const i = safeImg(await rpc('gallery_image', { p_id: d.id })); if (i && $('vT').textContent === d.title) $('vImg').src = i; } catch { /* 작은 그림으로 둔다 */ }
  }
  $('vX').onclick = () => $('view').close(); $('more').onclick = () => load();
  document.querySelectorAll('[data-sort]').forEach((b) => (b.onclick = () => { sort = b.dataset.sort; document.querySelectorAll('[data-sort]').forEach((x) => x.setAttribute('aria-pressed', x === b)); load(true); }));
  $('gSave').onclick = async (e) => { e.target.disabled = true; try { await saveWork(); } catch { c.toast('저장하지 못했어요. 잠시 뒤 다시 해 주세요.'); } e.target.disabled = false; }; for (const id of ['gShare', 'gShare2', 'qShare']) $(id).onclick = openShare; $('oBrag').onclick = () => { $('out').close(); openShare(); }; $('qSave').onclick = () => $('get').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' });
  showMine(); showShared();
  /* 갤러리가 화면 가까이 왔을 때만 불러온다 */
  new IntersectionObserver((e, o) => { if (e.some((x) => x.isIntersecting)) { o.disconnect(); load(true); } }, { rootMargin: '400px' }).observe($('gallery'));

  /* ── 운영자 확인 ── */
  async function review(supabase) {
    const { data, error } = await supabase.rpc('photo_calendar_admin_list'); if (error) { $('rvMsg').textContent = '자랑 갤러리 목록을 열지 못했어요. 운영자 로그인과 SQL 적용을 확인해 주세요.'; $('rv').replaceChildren(); return; }
    const w = data.filter((d) => d.status === 'wait').length; $('rvMsg').textContent = data.length ? `확인할 달력 ${w}개, 공개 중 ${data.length - w}개` : '올라온 달력이 없어요.';
    const act = async (id, ok) => { const { error: x } = await supabase.rpc('photo_calendar_review', { p_id: id, p_ok: ok }); if (x) return c.toast('처리하지 못했어요.'); review(supabase); load(true); };
    $('rv').replaceChildren(...data.map((d) => el('li', {}, el('img', { src: safeImg(d.image), alt: d.title }), el('p', { textContent: d.title }), el('small', { textContent: `${d.nick || '익명'} · ${d.status === 'wait' ? (d.reports ? `신고 ${d.reports}건` : '확인 대기') : `공개 중 · 좋아요 ${d.likes}`}` }), el('div', { className: 'row' }, ...(d.status === 'wait' ? [btn('공개', () => act(d.id, true), 'hot grow')] : []), btn('삭제', async () => { if ((await ask('이 달력을 삭제할까요?', '되돌릴 수 없어요.', ['삭제'])) === 0) act(d.id, false); }, 'grow')))));
  }
  return { mark, review };
}
