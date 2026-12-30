/* 탁자위의 마을 3D — 탁자 자랑하기 · 다른 탁자 구경하기
   - 링크 공유: 마을을 압축해 주소 뒤(#v=…)에 담는다. 서버가 없어도 된다.
   - 서버(Supabase, js/config.js): 짧은 주소(?t=아이디), 구경하기 목록, 좋아요. 마을은 2단계부터 저절로 목록에 올라간다 */
'use strict';

const CFG = window.TV_CONFIG || {};
const SRV = !!(CFG.SUPA_URL && CFG.SUPA_KEY);
const GOD_KEY = 'tv_god', TOKEN_KEY = 'tv_token', MYID_KEY = 'tv_table_id';
const store = {
  get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
};
window.VISIT = null; // 남의 탁자에 놀러 와 있으면 { god, name, id }

/* ───────── 압축 ───────── */
const b64u = u8 => b64(u8).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => unb64(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));
async function streamBytes(u8, stream) { return new Uint8Array(await new Response(new Blob([u8]).stream().pipeThrough(stream)).arrayBuffer()); }
async function pack(obj) { return b64u(await streamBytes(new TextEncoder().encode(JSON.stringify(obj)), new CompressionStream('deflate-raw'))); }
// 남이 만든 데이터는 화면에 HTML로 들어가므로, 글자와 칸 이름에서 태그가 될 수 있는 기호를 모양만 비슷한 글자로 바꾼다 (연대기의 <b>만 남긴다)
const SAFE_CH = { '<': '＜', '>': '＞', '&': '＆', '"': '”', "'": '’', '`': '‘' };
const safeStr = s => s.replace(/[<>&"'`]/g, c => SAFE_CH[c]).replace(/＜(\/?)b＞/g, '<$1b>');
function safeData(v) {
  if (typeof v === 'string') return safeStr(v);
  if (Array.isArray(v)) return v.map(safeData);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).filter(([k]) => k !== '__proto__').map(([k, x]) => [safeStr(k), safeData(x)]));
  return v;
}
async function unpack(s) { return safeData(JSON.parse(new TextDecoder().decode(await streamBytes(unb64u(s), new DecompressionStream('deflate-raw'))))); }

/* ───────── 서버 ───────── */
// 새 publishable 키(sb_publishable_…)는 apikey 머리말에만, 옛 anon 키(eyJ…)는 Authorization에도 넣는다
const hdr = () => CFG.SUPA_KEY.startsWith('eyJ') ? { apikey: CFG.SUPA_KEY, Authorization: `Bearer ${CFG.SUPA_KEY}` } : { apikey: CFG.SUPA_KEY };
async function rpc(fn, body) {
  const res = await fetch(`${CFG.SUPA_URL.replace(/\/$/, '')}/rest/v1/rpc/${fn}`, {
    method: 'POST', headers: { ...hdr(), 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${fn} ${res.status}`);
  return res.json();
}
const LIST_N = 40;
async function listTables(order, from = 0) {
  const q = order === 'recent' ? 'updated_at.desc' : 'level.desc,pop.desc,updated_at.desc';
  const res = await fetch(`${CFG.SUPA_URL.replace(/\/$/, '')}/rest/v1/table_list?select=id,god,name,level,pop,days,thumb,visits,likes&order=${q}&limit=${LIST_N}&offset=${from}`, {
    headers: hdr(),
  });
  if (!res.ok) throw new Error('list ' + res.status);
  return res.json();
}
function token() {
  let t = store.get(TOKEN_KEY);
  if (!t) { const a = new Uint8Array(18); crypto.getRandomValues(a); t = b64u(a); store.set(TOKEN_KEY, t); }
  return t;
}

/* ───────── 미리보기 그림 ───────── */
function thumbnail() {
  try {
    const keep = { ...C3 }; Object.assign(C3, { tx: V.cx, ty: V.cy + 10, dist: C3.fitD * (.3 + Math.min(.35, W.level * .013)), pitch: .82 }); camApply();
    renderer.render(scene, camera); Object.assign(C3, keep); camApply();
    const src = renderer.domElement, c = document.createElement('canvas'); c.width = 320; c.height = 200;
    const k = Math.max(c.width / src.width, c.height / src.height), w = src.width * k, h = src.height * k;
    c.getContext('2d').drawImage(src, (c.width - w) / 2, (c.height - h) / 2, w, h);
    return c.toDataURL('image/jpeg', .72);
  } catch (e) { return null; }
}

/* ───────── 내 탁자 올리기 ───────── */
const NO_NAME = '이름 없는 영주'; // 서버에는 늘 이대로 올리고, 보는 사람의 말로 바꿔 보여 준다
const lordName = g => !g || g === NO_NAME ? tr(NO_NAME) : g;
function godName() { return (store.get(GOD_KEY) || '').trim(); }
function shareData() { const d = snapshot(); d.god = godName() || NO_NAME; return d; }
async function uploadMine(withThumb = true) {
  if (!SRV || window.VISIT) return null;
  const d = shareData(), body = {
    p_id: store.get(MYID_KEY) || null, p_token: token(), p_god: d.god.slice(0, 12), p_name: V.name.slice(0, 20), p_level: W.level,
    p_pop: popNow(), p_days: W.dayNum, p_data: await pack(d), p_thumb: withThumb ? thumbnail() : null,
  };
  // 서버가 아직 30까지만 받으면(400) 30으로 낮춰 다시 올린다
  const id = await rpc('save_table', body).catch(e => { if (body.p_level > 30 && / 400$/.test(e.message)) return rpc('save_table', { ...body, p_level: 30 }); throw e; });
  store.set(MYID_KEY, id);
  return id;
}
// 누르지 않아도 구경하기 목록에 올라간다: 들어와서 1분 뒤, 그 뒤로 5분마다. 막 시작한 빈 탁자(1단계)는 빼고, 진짜 사이트에서만
const AUTO_UP = SRV && (/(^|\.)5bunman\.kr$/.test(location.hostname) || !!window.TV_AUTO);
let upT = 60;
function autoUpload(dt) {
  if (!AUTO_UP || window.VISIT || W.wiped || (upT -= dt) > 0) return;
  upT = 300; if (W.level >= 1) uploadMine().catch(e => console.warn('탁자 올리기 실패', e));
}

async function shareLink() {
  if (SRV) { const id = await uploadMine(); return `${location.origin}${location.pathname}?t=${id}`; }
  return `${location.origin}${location.pathname}#v=${await pack(shareData())}`;
}
// 창을 열어 둔 동안은 시간이 멈춘다
const overlayOpen = () => !$('#galOv').classList.contains('hide') || !$('#shareOv').classList.contains('hide');
function overlay(id, on) { $(id).classList.toggle('hide', !on); paused = document.hidden || overlayOpen(); }
function openShare() {
  if (window.VISIT) return;
  overlay('#galOv', false);
  $('#godName').value = godName();
  $('#shMsg').textContent = tr(SRV ? '링크를 받은 사람은 지금 이 마을에 놀러 올 수 있어요.' : '링크를 받은 사람은 지금 이 마을의 모습 그대로 놀러 올 수 있어요.');
  overlay('#shareOv', true);
}
async function doShare() {
  const nm = $('#godName').value.trim().slice(0, 12);
  if (!nm) { $('#shMsg').textContent = tr('영주의 이름을 적어 주세요.'); $('#godName').focus(); return; }
  store.set(GOD_KEY, nm);
  const btn = $('#shGo'); btn.disabled = true; $('#shMsg').textContent = tr('탁자를 포장하는 중…');
  try {
    const url = await shareLink();
    const text = K('🏝️ {g}의 탁자 「{v}」에 놀러 오세요 ({l} · 인구 {p}명)', { g: nm, v: V.name, l: eraName(ST()), p: popNow() });
    if (navigator.share && matchMedia('(pointer:coarse)').matches) { await navigator.share({ title: tr('탁자위의 마을'), text, url }).catch(() => {}); $('#shMsg').textContent = tr('보냈어요!'); }
    else { await navigator.clipboard.writeText(`${text}\n${url}`); $('#shMsg').textContent = tr('📋 링크를 복사했어요. 친구에게 붙여 넣어 보세요.'); }
  } catch (e) { console.warn(e); $('#shMsg').textContent = tr('포장하다 실패했어요. 잠시 뒤 다시 눌러 주세요.'); }
  btn.disabled = false;
}

/* ───────── 구경하기 목록 ───────── */
// 이름을 적거나 고치면 목록의 내 마을에도 바로 바꿔 준다
async function renameLord() {
  const nm = $('#galName').value.trim().slice(0, 12); if (nm === godName()) return;
  store.set(GOD_KEY, nm); if (!store.get(MYID_KEY) && !(AUTO_UP && W.level >= 1)) return;
  try { await uploadMine(); if (!$('#galOv').classList.contains('hide')) openGallery($('#galOv [data-order].on').dataset.order); } catch (e) { console.warn('이름 바꾸기 실패', e); }
}
let galN = 0;
async function openGallery(order = 'top', from = 0) {
  if (!SRV) return;
  const run = ++galN;
  const ov = $('#galOv'), list = $('#galList'); overlay('#galOv', true);
  $('#galMe').classList.toggle('hide', !!window.VISIT); $('#galName').value = godName(); $('#galMore').classList.add('hide');
  ov.querySelectorAll('[data-order]').forEach(b => b.classList.toggle('on', b.dataset.order === order));
  if (!from) list.innerHTML = `<p class="empty">${tr('불러오는 중…')}</p>`;
  try {
    const rows = await listTables(order, from), me = store.get(MYID_KEY); if (run !== galN) return;
    if (!from) list.innerHTML = rows.length ? '' : `<p class="empty">${tr('아직 아무 마을도 없어요.')}</p>`;
    for (const r of rows) {
      const a = document.createElement('a'); a.className = 'gcard' + (r.id === me ? ' me' : ''); a.href = `?t=${encodeURIComponent(r.id)}`;
      const img = document.createElement('div'); img.className = 'gimg'; if (r.thumb && /^data:image\/jpeg;base64,/.test(r.thumb)) img.style.backgroundImage = `url("${r.thumb}")`;
      const lv = document.createElement('span'); lv.className = 'glv'; lv.textContent = `${K('{n}단계', { n: r.level + 1 })} ${eraName(r.level + 1)}`; img.appendChild(lv);
      const b = document.createElement('b'); b.textContent = r.name;
      const s = document.createElement('small'); s.textContent = `${K('{n}의 탁자', { n: lordName(r.god) })} · ${K('인구 {n}', { n: r.pop })} · 👀 ${r.visits} · ❤️ ${r.likes}`;
      a.append(img, b, s); list.appendChild(a);
    }
    const more = $('#galMore'); more.classList.toggle('hide', rows.length < LIST_N); more.onclick = () => { more.classList.add('hide'); openGallery(order, from + LIST_N); };
  } catch (e) { if (run === galN) list.innerHTML = `<p class="empty">${tr('목록을 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.')}</p>`; }
}

/* ───────── 놀러 가기 (주소 읽기) ───────── */
async function readVisit() {
  const q = new URLSearchParams(location.search).get('t');
  const h = location.hash.startsWith('#v=') ? location.hash.slice(3) : null;
  try {
    if (q && SRV) {
      const r = safeData(await rpc('visit_table', { p_id: q }));
      if (!r) return { error: tr('그런 탁자는 없어요. 주인이 치웠나 봐요.') };
      const d = await unpack(r.data);
      if (q === store.get(MYID_KEY)) return { mine: true };
      return { data: d, info: { god: lordName(r.god), name: r.name, id: r.id, likes: r.likes, visits: r.visits } };
    }
    if (h) { const d = await unpack(h); return { data: d, info: { god: lordName(d.god), name: d.V.name } }; }
  } catch (e) { console.warn(e); return { error: tr('탁자를 펼치지 못했어요. 링크가 잘렸을 수 있어요.') }; }
  return null;
}
function enterVisit(info) {
  window.VISIT = info;
  $('#vbName').textContent = `${K('{n}의 탁자', { n: info.god })} ${qt(info.name)}`;
  $('#visitBar').classList.remove('hide');
  $('#vbLike').classList.toggle('hide', !(SRV && info.id));
  document.body.classList.add('visiting'); buildTools();
}
// 구경 중에 사람을 콕 누르면 손을 흔들며 인사한다 (들거나 던지지는 못한다)
function greetGuest(e) { if (e.kind !== 'p') return; if (free(e)) e.cheer = 1.2; SFX.tick(); say(e, tr(pick(['손님이다!', '어느 마을에서 오셨어요?', '우리 영주님 친구인가 봐', '어서 오세요~'])), 2.2, true); }
async function likeIt() {
  const v = window.VISIT; if (!v || !v.id || v.liked) return;
  v.liked = true; $('#vbLike').classList.add('done');
  try { const n = await rpc('like_table', { p_id: v.id }); toast(K('❤️ 마음을 남겼어요<small>{g}님의 탁자 좋아요 {n}개</small>', { g: v.god, n })); } catch (e) { toast('마음이 전해지지 않았어요 🥲'); }
  for (const p of W.people) if (!p.gone && !p.inside && R() < .4) say(p, pick(['손님이 하트를 줬어!', '고마워요~', '❤']), 2);
}
function initShareUI() {
  $('#shGo').addEventListener('click', doShare);
  $('#shClose').addEventListener('click', () => overlay('#shareOv', false));
  $('#galClose').addEventListener('click', () => overlay('#galOv', false));
  document.querySelectorAll('#galOv [data-order]').forEach(b => b.addEventListener('click', () => openGallery(b.dataset.order)));
  document.querySelectorAll('[data-gallery]').forEach(b => { b.classList.toggle('hide', !SRV); b.addEventListener('click', () => openGallery()); });
  $('#galName').addEventListener('change', renameLord);
  $('#vbLike').addEventListener('click', likeIt);
}
