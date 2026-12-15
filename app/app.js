'use strict';
/* Music Bingo Host. Runs fully in the browser; data is kept in localStorage. */

const SCOPES = [
  'user-read-playback-state', 'user-modify-playback-state', 'user-read-currently-playing',
  'playlist-read-private', 'playlist-read-collaborative',
].join(' ');
const REDIRECT_URI = location.origin + location.pathname;
const LS = 'spotifyBingo.';

const $ = (id) => document.getElementById(id);
const load = (k, d) => { try { const v = localStorage.getItem(LS + k); return v ? JSON.parse(v) : d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(LS + k, JSON.stringify(v));
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const state = {
  auth: load('auth', null),            // {access, refresh, expires}
  playlist: load('playlist', null),    // {id, name, tracks:[{id,uri,name,artists,img,ms,album,year,...}]}
  played: load('played', []),          // [{id, name, artists, at}]
  cards: load('cards', null),          // {size, free, label, heading, list:[{n, cells:[id|null]}], tracks:{id:{name,artists}}}
  settings: load('settings', { clipSeconds: 30, startOffset: 0, autoNext: false, hideTitle: false, device: '' }),
  current: null,
  timer: null,
  claims: new Set(),
};

/* ---------------- Auth (PKCE) ---------------- */
function randomString(n) {
  const a = new Uint8Array(n); crypto.getRandomValues(a);
  return Array.from(a, (b) => 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'[b % 62]).join('');
}
async function sha256b64url(s) {
  const h = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  return btoa(String.fromCharCode(...new Uint8Array(h))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
async function login() {
  const clientId = $('clientId').value.trim();
  if (!clientId) return msg('setupMsg', t('msg.needClientId'), 'err');
  save('clientId', clientId);
  const verifier = randomString(64);
  const st = randomString(16);
  sessionStorage.setItem('pkce_verifier', verifier);
  sessionStorage.setItem('pkce_state', st);
  const p = new URLSearchParams({
    client_id: clientId, response_type: 'code', redirect_uri: REDIRECT_URI, scope: SCOPES,
    code_challenge_method: 'S256', code_challenge: await sha256b64url(verifier), state: st,
  });
  location.href = 'https://accounts.spotify.com/authorize?' + p;
}
async function tokenRequest(params) {
  const r = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: load('clientId', ''), ...params }),
  });
  const j = await r.json();
  if (!r.ok) throw new Error(j.error_description || j.error || t('msg.tokenError'));
  state.auth = { access: j.access_token, refresh: j.refresh_token || state.auth?.refresh, expires: Date.now() + (j.expires_in - 60) * 1000 };
  save('auth', state.auth);
}
async function handleRedirect() {
  const q = new URLSearchParams(location.search);
  if (!q.has('code') && !q.has('error')) return;
  history.replaceState(null, '', REDIRECT_URI);
  if (q.get('error')) return msg('setupMsg', t('msg.loginDenied', { e: q.get('error') }), 'err');
  if (q.get('state') !== sessionStorage.getItem('pkce_state')) return msg('setupMsg', t('msg.stateMismatch'), 'err');
  try {
    await tokenRequest({ grant_type: 'authorization_code', code: q.get('code'), redirect_uri: REDIRECT_URI, code_verifier: sessionStorage.getItem('pkce_verifier') });
    msg('setupMsg', t('msg.loggedIn'), 'ok');
  } catch (e) { msg('setupMsg', t('msg.loginFailed', { e: e.message }), 'err'); }
}
async function ensureToken() {
  if (!state.auth) throw new Error(t('msg.notLoggedIn'));
  if (Date.now() > state.auth.expires) await tokenRequest({ grant_type: 'refresh_token', refresh_token: state.auth.refresh });
  return state.auth.access;
}
function logout() { state.auth = null; localStorage.removeItem(LS + 'auth'); renderAuth(); }

async function api(path, opts = {}, retry = true) {
  const token = await ensureToken();
  const r = await fetch(path.startsWith('http') ? path : 'https://api.spotify.com/v1' + path, {
    ...opts, headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json', ...(opts.headers || {}) },
  });
  if (r.status === 401 && retry) { state.auth.expires = 0; return api(path, opts, false); }
  if (r.status === 429 && retry) {
    await new Promise((res) => setTimeout(res, (+r.headers.get('Retry-After') || 2) * 1000));
    return api(path, opts, false);
  }
  if (r.status === 204 || r.status === 202) return null;
  const text = await r.text();
  const j = text ? (() => { try { return JSON.parse(text); } catch { return null; } })() : null;
  if (!r.ok) {
    const m = j?.error?.message || text || r.statusText;
    const err = new Error(friendlyError(r.status, m)); err.status = r.status; throw err;
  }
  return j;
}
function friendlyError(status, m) {
  if (status === 404 && /device/i.test(m)) return t('err.noDevice');
  if (status === 403 && /premium/i.test(m)) return t('err.premium');
  if (status === 403) return t('err.forbidden', { m });
  return `${m} (${status})`;
}

/* ---------------- Playlist ---------------- */
function parsePlaylistId(s) {
  s = s.trim();
  const m = s.match(/playlist[/:]([A-Za-z0-9]{10,})/);
  return m ? m[1] : (/^[A-Za-z0-9]{10,}$/.test(s) ? s : null);
}
async function loadPlaylist(id) {
  msg('setupMsg', t('pl.loading'));
  try {
    const meta = await api(`/playlists/${id}?fields=id,name,images,owner(id,display_name),collaborative`);
    const tracks = [];
    let url = null;
    // Newer endpoint (/items) with a fallback to the older one (/tracks), except on 403.
    for (const ep of ['items', 'tracks']) {
      try { await api(`/playlists/${id}/${ep}?limit=1`); url = `/playlists/${id}/${ep}?limit=100`; break; }
      catch (e) {
        if (e.status === 403) {
          const me = await api('/me').catch(() => null);
          const owner = meta.owner?.display_name || meta.owner?.id || t('pl.someoneElse');
          if (me && meta.owner?.id !== me.id) throw new Error(t('pl.notOwner', { name: meta.name, owner }));
          throw new Error(t('pl.forbidden'));
        }
        if (ep === 'tracks') throw e;
      }
    }
    while (url) {
      const page = await api(url);
      for (const it of page.items) {
        const tr = it.item || it.track;
        if (!tr || tr.type !== 'track' || tr.is_local || !tr.id) continue;
        if (tracks.some((x) => x.id === tr.id)) continue;
        tracks.push({
          id: tr.id, uri: tr.uri, name: tr.name, ms: tr.duration_ms,
          artists: (tr.artists || []).map((a) => a.name).join(', '),
          img: tr.album?.images?.at(-1)?.url || tr.album?.images?.[0]?.url || '',
          album: tr.album?.name || '', year: (tr.album?.release_date || '').slice(0, 4),
          albumType: tr.album?.album_type || '', artistIds: (tr.artists || []).map((a) => a.id).filter(Boolean),
        });
      }
      url = page.next;
      msg('setupMsg', t('pl.loadingN', { n: tracks.length }));
    }
    state.playlist = { id: meta.id, name: meta.name, tracks };
    save('playlist', state.playlist);
    autoMatch();
    msg('setupMsg', t('pl.loaded', { name: meta.name, n: tracks.length }), 'ok');
    renderAll();
  } catch (e) { msg('setupMsg', t('pl.failed', { e: e.message }), 'err'); }
}
async function listMyPlaylists() {
  const ul = $('myPlaylists'); ul.innerHTML = `<li class="muted">${esc(t('pl.listLoading'))}</li>`;
  try {
    let url = '/me/playlists?limit=50'; const all = [];
    while (url && all.length < 200) { const p = await api(url); all.push(...p.items.filter(Boolean)); url = p.next; }
    const me = await api('/me').catch(() => null);
    const usable = (p) => !me || p.owner?.id === me.id || p.collaborative;
    all.sort((a, b) => usable(b) - usable(a));
    ul.innerHTML = all.map((p) => `<li class="clickable" data-id="${esc(p.id)}"><span>${esc(p.name)}${usable(p) ? ''
      : ` <span class="no small">${esc(t('pl.notLoadable', { owner: p.owner?.display_name || p.owner?.id || t('pl.other') }))}</span>`}</span>
      <span class="muted">${p.items?.total ?? p.tracks?.total ?? ''}</span></li>`).join('') || `<li class="muted">${esc(t('pl.none'))}</li>`;
  } catch (e) { ul.innerHTML = ''; msg('setupMsg', e.message, 'err'); }
}

/* ---------------- Playback ---------------- */
async function refreshDevices() {
  try {
    const { devices } = await api('/me/player/devices');
    const sel = $('deviceSelect');
    sel.innerHTML = `<option value="">${esc(t('host.chooseDevice'))}</option>` + devices.map((d) =>
      `<option value="${esc(d.id)}" ${d.id === state.settings.device || (!state.settings.device && d.is_active) ? 'selected' : ''}>${esc(d.name)} (${esc(d.type)})${d.is_active ? ' ●' : ''}</option>`).join('');
    if (!sel.value && devices.length === 1) sel.value = devices[0].id;
    state.settings.device = sel.value; save('settings', state.settings);
    if (!devices.length) msg('hostMsg', t('dev.none'), 'err');
  } catch (e) { msg('hostMsg', e.message, 'err'); }
}
const deviceQS = () => (state.settings.device ? '?device_id=' + encodeURIComponent(state.settings.device) : '');

function remaining() {
  if (!state.playlist) return [];
  const done = new Set(state.played.map((p) => p.id));
  return state.playlist.tracks.filter((x) => !done.has(x.id));
}
async function playTrack(tr, record) {
  const pos = Math.max(0, Math.min((+state.settings.startOffset || 0) * 1000, (tr.ms || 0) - 15000));
  await api('/me/player/play' + deviceQS(), { method: 'PUT', body: JSON.stringify({ uris: [tr.uri], position_ms: pos }) });
  state.current = tr;
  if (record) {
    state.played.push({ id: tr.id, name: tr.name, artists: tr.artists, at: Date.now() });
    save('played', state.played);
  }
  startTimer();
  renderHost();
}
let busy = false;
async function nextTrack() {
  if (busy) return; busy = true;
  try {
    if (!state.playlist) throw new Error(t('play.needPlaylist'));
    const left = remaining();
    if (!left.length) throw new Error(t('play.allPlayed'));
    const tr = left[Math.floor(Math.random() * left.length)];
    await playTrack(tr, true);
    msg('hostMsg', '');
  } catch (e) { msg('hostMsg', e.message, 'err'); }
  finally { busy = false; }
}
async function pause() { stopTimer(); try { await api('/me/player/pause' + deviceQS(), { method: 'PUT' }); } catch (e) { msg('hostMsg', e.message, 'err'); } }
async function resume() { try { await api('/me/player/play' + deviceQS(), { method: 'PUT' }); } catch (e) { msg('hostMsg', e.message, 'err'); } }
async function replay() { if (state.current) try { await playTrack(state.current, false); } catch (e) { msg('hostMsg', e.message, 'err'); } }

function startTimer() {
  stopTimer();
  const secs = +state.settings.clipSeconds || 0;
  if (!secs) return;
  const start = Date.now();
  state.timer = setInterval(async () => {
    const f = (Date.now() - start) / (secs * 1000);
    $('timerFill').style.width = Math.min(100, f * 100) + '%';
    if (f >= 1) {
      stopTimer(true);
      if (state.settings.autoNext) await nextTrack(); else await pause();
    }
  }, 250);
}
function stopTimer(keepBar) { clearInterval(state.timer); state.timer = null; if (!keepBar) $('timerFill').style.width = '0'; }

/* ---------------- Cards ---------------- */
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const r = new Uint32Array(1); crypto.getRandomValues(r);
    const j = r[0] % (i + 1); [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
function generateCards() {
  if (!state.playlist) return msg('cardsMsg', t('cards.needPlaylist'), 'err');
  const size = +$('cardSize').value, count = Math.max(1, Math.min(500, +$('cardCount').value || 1));
  const free = $('freeCenter').checked && size === 5;
  const needed = size * size - (free ? 1 : 0);
  const pool = state.playlist.tracks;
  if (pool.length < needed) return msg('cardsMsg', t('cards.tooFew', { needed, have: pool.length }), 'err');
  if (state.cards && !confirm(t('cards.replace'))) return;
  const list = [], seen = new Set();
  for (let n = 1; n <= count; n++) {
    let ids, key, tries = 0;
    do { ids = shuffle(pool).slice(0, needed).map((x) => x.id); key = [...ids].sort().join(); } while (seen.has(key) && ++tries < 20);
    seen.add(key);
    if (free) ids.splice(Math.floor((size * size) / 2), 0, null);
    list.push({ n, cells: ids });
  }
  const tracks = {};
  pool.forEach((x) => { tracks[x.id] = { name: x.name, artists: x.artists }; });
  state.cards = { size, free, label: $('cardLabel').value, heading: $('cardHeading').value.trim(), playlist: state.playlist.name, list, tracks };
  save('cards', state.cards);
  msg('cardsMsg', t('cards.done', { count, size }), 'ok');
  renderCards();
}
function cellLabel(id, label) {
  if (id === null) return `<b>${esc(t('free'))}</b>`;
  const x = state.cards.tracks[id] || { name: '?', artists: '' };
  if (label === 'title') return esc(x.name);
  if (label === 'artist') return esc(x.artists);
  return `${esc(x.name)}<div class="a">${esc(x.artists)}</div>`;
}
function cardHtml(card) {
  const c = state.cards;
  return `<div class="pcard"><h3><span>${esc(c.heading || t('cards.defaultHeading'))}</span><span>#${card.n}</span></h3>
    <div class="pgrid" style="grid-template-columns:repeat(${c.size},1fr)">
      ${card.cells.map((id) => `<div class="pcell ${id === null ? 'free' : ''}">${cellLabel(id, c.label)}</div>`).join('')}
    </div></div>`;
}
function renderCards() {
  const c = state.cards;
  if (!c) { $('cardsPreview').innerHTML = ''; $('printArea').innerHTML = ''; return; }
  $('cardsPreview').innerHTML = c.list.map(cardHtml).join('');
  $('printArea').innerHTML = c.list.map((card) => cardHtml(card).replace('class="pcard"', 'class="pcard half"')).join('');
  $('checkCardNr').max = c.list.length;
}

/* ---------------- Check ---------------- */
function lines(size) {
  const L = [];
  for (let r = 0; r < size; r++) L.push({ kind: 'row', cells: [...Array(size)].map((_, c) => r * size + c) });
  for (let c = 0; c < size; c++) L.push({ kind: 'col', cells: [...Array(size)].map((_, r) => r * size + c) });
  L.push({ kind: 'diag', cells: [...Array(size)].map((_, i) => i * size + i) });
  L.push({ kind: 'diag', cells: [...Array(size)].map((_, i) => i * size + (size - 1 - i)) });
  return L;
}
function checkCard() {
  const c = state.cards, out = $('checkResult');
  if (!c) { out.className = 'result nowin'; out.textContent = t('check.noCards'); $('checkGrid').innerHTML = ''; renderOverview(); return; }
  const nr = +$('checkCardNr').value;
  const card = c.list.find((x) => x.n === nr);
  if (!card) { out.className = 'result nowin'; out.textContent = t('check.noSuchCard', { nr, max: c.list.length }); $('checkGrid').innerHTML = ''; renderOverview(); return; }
  if (state.claimsCard !== nr) { state.claims = new Set(); state.claimsCard = nr; }
  const played = playedIds();
  const hit = card.cells.map((id) => isHit(id, played));
  const pattern = $('winPattern').value;
  const done = lines(c.size).filter((l) => l.cells.every((i) => hit[i]));
  const rows = done.filter((l) => l.kind === 'row');
  let win = false; const winCells = new Set();
  if (pattern === 'row') { win = rows.length >= 1; rows.forEach((l) => l.cells.forEach((i) => winCells.add(i))); }
  if (pattern === 'line') { win = done.length >= 1; done.forEach((l) => l.cells.forEach((i) => winCells.add(i))); }
  if (pattern === 'tworows') { win = rows.length >= 2; rows.forEach((l) => l.cells.forEach((i) => winCells.add(i))); }
  if (pattern === 'full') { win = hit.every(Boolean); if (win) hit.forEach((_, i) => winCells.add(i)); }
  const nHit = hit.filter(Boolean).length - (c.free ? 1 : 0);
  const misses = [...state.claims].filter((i) => !hit[i]).length;
  out.className = 'result ' + (win ? 'win' : 'nowin');
  out.textContent = t(win ? 'check.win' : 'check.nowin', { nr }) + t('check.stats', {
    hit: nHit, total: card.cells.length - (c.free ? 1 : 0), misses: misses ? t('check.misses', { n: misses }) : '',
  });
  $('checkGrid').innerHTML = `<div class="bgrid" style="grid-template-columns:repeat(${c.size},1fr)">` + card.cells.map((id, i) => {
    const cls = ['bcell', id === null ? 'free' : hit[i] ? 'hit' : '', winCells.has(i) ? 'winline' : '',
      state.claims.has(i) ? 'claimed' : '', state.claims.has(i) && !hit[i] ? 'miss' : ''].join(' ');
    const x = id === null ? null : c.tracks[id];
    return `<div class="${cls}" data-i="${i}">${id === null ? esc(t('free')) : `${esc(x?.name)}<div class="a">${esc(x?.artists)}</div>`}</div>`;
  }).join('') + '</div>';
  renderOverview();
}
function playedIds() { return new Set(state.played.map((p) => p.id)); }
/* A card square counts as played if its song (or, for imported cards, the playlist song it is linked to) was played. */
function isHit(id, played) {
  if (id === null) return true;
  if (played.has(id)) return true;
  const linked = state.cards?.tracks?.[id]?.trackId;
  return !!linked && played.has(linked);
}
function computeStandings() {
  const c = state.cards; if (!c) return [];
  const played = playedIds(), pattern = $('winPattern').value;
  return c.list.map((card) => {
    const hit = card.cells.map((id) => isHit(id, played));
    return { card, hit, ...cardProgress(card, c.size, hit, pattern) };
  });
}
function renderStandings() {
  const box = $('hostStandings');
  const rows = computeStandings();
  if (!rows.length) { box.innerHTML = ''; return; }
  const nums = (n) => rows.filter((r) => r.missing === n).map((r) => '#' + r.card.n);
  const count = (n) => nums(n).length;
  const parts = [`${esc(t('st.title'))} ${t('ov.summary', { win: `<b>${count(0)}</b>`, one: `<b>${count(1)}</b>`, two: `<b>${count(2)}</b>` })}`];
  if (count(0)) parts.push(`<b>${esc(t('st.bingo', { list: nums(0).join(', ') }))}</b>`);
  if (count(1)) parts.push(`<span class="near">${esc(t('st.near1', { list: nums(1).join(', ') }))}</span>`);
  box.innerHTML = parts.join('<br>');
  box.title = t('st.open');
}

/* ---------------- Imported cards ---------------- */
function normTitle(s) {
  return cleanTitle(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim();
}
function artistWords(s) {
  return new Set(normTitle(s).split(' ').filter((w) => w.length > 2 && !['the', 'and', 'feat'].includes(w)));
}
/* Link every imported card song to a song in the loaded playlist (by title, then artist). Manual links are kept. */
function autoMatch() {
  const c = state.cards, pl = state.playlist;
  if (!c?.imported || !pl) return;
  const byTitle = pl.tracks.map((x) => ({ x, nt: normTitle(x.name), aw: artistWords(x.artists) }));
  for (const song of Object.values(c.tracks)) {
    if (song.manual) continue;
    const nt = normTitle(song.name), aw = artistWords(song.artists);
    const artistOk = (cand) => [...aw].some((w) => cand.aw.has(w));
    const exact = byTitle.filter((cand) => cand.nt === nt);
    const loose = byTitle.filter((cand) => nt.length >= 5 && cand.nt.length >= 5 && (cand.nt.startsWith(nt) || nt.startsWith(cand.nt)));
    const pick = exact.find(artistOk) || loose.find(artistOk) || exact[0] || null;
    song.trackId = pick ? pick.x.id : null;
  }
  save('cards', state.cards);
}
function importCards(text) {
  let data;
  try { data = JSON.parse(text); } catch { throw new Error(t('cards.badFile')); }
  if (data?.format !== 'music-bingo-cards' || !Array.isArray(data.cards) || !data.cards.length) throw new Error(t('cards.badFile'));
  const size = +data.size || Math.round(Math.sqrt(data.cards[0].cells.length));
  const tracks = {}, keyToId = new Map();
  const list = data.cards.map((card, i) => ({
    n: +card.n || i + 1,
    cells: card.cells.map((cell) => {
      if (!cell) return null;
      const key = normTitle(cell.title) + '|' + normTitle(cell.artist);
      if (!keyToId.has(key)) {
        const id = 'imp:' + keyToId.size;
        keyToId.set(key, id);
        tracks[id] = { name: cell.title, artists: cell.artist || '', trackId: cell.spotifyId || null, manual: !!cell.spotifyId };
      }
      return keyToId.get(key);
    }),
  }));
  state.cards = { size, free: list[0].cells.includes(null), label: 'both', heading: data.name || '', imported: true, list, tracks };
  autoMatch();
  save('cards', state.cards);
  return { count: list.length, name: data.name || '' };
}
function exportCards() {
  const c = state.cards; if (!c) return msg('cardsMsg', t('cards.needCards'), 'err');
  const cell = (id) => {
    if (id === null) return null;
    const x = c.tracks[id] || {};
    const spotifyId = c.imported ? x.trackId : id;
    return { title: x.name, artist: x.artists, ...(spotifyId ? { spotifyId } : {}) };
  };
  const data = { format: 'music-bingo-cards', version: 1, name: c.heading || t('cards.defaultHeading'), size: c.size, free: !!c.free,
    cards: c.list.map((card) => ({ n: card.n, cells: card.cells.map(cell) })) };
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' }));
  a.download = (data.name || 'bingo-cards').replace(/[^\w\- ]+/g, '') + '.json'; a.click();
}
function renderMatch() {
  const c = state.cards, panel = $('matchPanel');
  panel.hidden = !c?.imported;
  if (!c?.imported) return;
  const pl = state.playlist;
  const songs = Object.entries(c.tracks).sort((a, b) => a[1].name.localeCompare(b[1].name));
  const linked = songs.filter(([, x]) => x.trackId && pl?.tracks.some((tr) => tr.id === x.trackId)).length;
  $('matchSummary').innerHTML = pl ? esc(t('match.summary', { ok: linked, total: songs.length })) : `<span class="no">${esc(t('match.needPlaylist'))}</span>`;
  const options = (pl?.tracks || []).slice().sort((a, b) => a.name.localeCompare(b.name))
    .map((tr) => `<option value="${esc(tr.id)}">${esc(tr.name)} — ${esc(tr.artists)}</option>`).join('');
  const played = playedIds();
  $('matchTable').innerHTML = songs.map(([id, x]) => {
    const ok = x.trackId && pl?.tracks.some((tr) => tr.id === x.trackId);
    const status = isHit(id, played) ? `<span class="yes">✓ ${esc(t('match.played'))}</span>`
      : ok ? '' : `<button class="small" data-mark="${esc(id)}">${esc(t('match.markPlayed'))}</button>`;
    return `<tr class="${ok ? '' : 'unlinked'}"><td>${esc(x.name)}<div class="a">${esc(x.artists)}</div></td>
      <td><select data-link="${esc(id)}"><option value="">${esc(t('match.none'))}</option>${options}</select></td><td>${status}</td></tr>`;
  }).join('');
  $('matchTable').querySelectorAll('select[data-link]').forEach((sel) => { sel.value = c.tracks[sel.dataset.link].trackId || ''; });
}

/* How far is a card from a bingo with the given pattern? Returns {missing, need:Set of cell indexes still needed}. */
function cardProgress(card, size, hit, pattern) {
  const L = lines(size).map((l) => ({ ...l, miss: l.cells.filter((i) => !hit[i]) }));
  const rows = L.filter((l) => l.kind === 'row').sort((a, b) => a.miss.length - b.miss.length);
  let need = [];
  if (pattern === 'row') need = rows[0].miss;
  if (pattern === 'line') need = L.reduce((best, l) => (l.miss.length < best.miss.length ? l : best)).miss;
  if (pattern === 'tworows') need = [...rows[0].miss, ...rows[1].miss];
  if (pattern === 'full') need = card.cells.map((_, i) => i).filter((i) => !hit[i]);
  return { missing: need.length, need: new Set(need) };
}
function renderOverview() {
  const c = state.cards, box = $('overview');
  if (!c) { box.innerHTML = `<p class="muted small">${esc(t('check.noCards'))}</p>`; $('ovSummary').innerHTML = ''; return; }
  const rows = computeStandings();
  if ($('ovSort').checked) rows.sort((a, b) => a.missing - b.missing || a.card.n - b.card.n);
  const count = (n) => rows.filter((r) => r.missing === n).length;
  $('ovSummary').innerHTML = t('ov.summary', { win: `<b>${count(0)}</b>`, one: `<b>${count(1)}</b>`, two: `<b>${count(2)}</b>` });
  const selected = +$('checkCardNr').value;
  box.innerHTML = rows.map(({ card, hit, missing, need }) => {
    const cls = missing === 0 ? 'win' : missing === 1 ? 'near1' : missing === 2 ? 'near2' : '';
    const badge = missing === 0 ? t('ov.bingo') : t('ov.toGo', { n: missing });
    return `<div class="mcard ${cls} ${card.n === selected ? 'selected' : ''}" data-n="${card.n}">
      <div class="mhead"><span>#${card.n}</span><span class="badge">${esc(badge)}</span></div>
      <div class="mgrid" style="grid-template-columns:repeat(${c.size},1fr)">${card.cells.map((id, i) =>
        `<i class="${id === null ? 'free' : hit[i] ? 'hit' : need.has(i) ? 'need' : ''}"${id ? ` title="${esc(c.tracks[id]?.name)} – ${esc(c.tracks[id]?.artists)}"` : ''}></i>`).join('')}</div></div>`;
  }).join('');
}
function renderLookup() {
  const q = $('lookup').value.trim().toLowerCase();
  const ul = $('lookupResults');
  if (!q) { ul.innerHTML = ''; return; }
  const pool = state.playlist?.tracks || [];
  const idx = new Map(state.played.map((p, i) => [p.id, i + 1]));
  const res = pool.filter((x) => (x.name + ' ' + x.artists).toLowerCase().includes(q)).slice(0, 50);
  ul.innerHTML = res.map((x) => `<li><span><b>${esc(x.name)}</b><br><span class="muted small">${esc(x.artists)}</span></span>
    ${idx.has(x.id) ? `<span class="yes">${esc(t('check.playedAs', { n: idx.get(x.id) }))}</span>` : `<span class="no">${esc(t('check.notPlayed'))}</span>`}</li>`).join('')
    || `<li class="muted">${esc(t('check.nothing'))}</li>`;
}

/* ---------------- Background info ---------------- */
const infoCache = new Map();
function cleanTitle(s) {
  return s.replace(/\s+-\s+.*$/, '').replace(/\s*[([].*?[)\]]/g, '').trim();
}
async function wikiSearch(lang, query, mustContain) {
  const u = `https://${lang}.wikipedia.org/w/api.php?action=query&list=search&format=json&origin=*&srlimit=5&srsearch=` + encodeURIComponent(query);
  const r = await fetch(u); if (!r.ok) return null;
  const hits = (await r.json()).query?.search || [];
  const norm = (x) => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]/g, '');
  const hit = hits.find((h) => norm(h.title).includes(norm(mustContain)));
  if (!hit) return null;
  const s = await fetch(`https://${lang}.wikipedia.org/api/rest_v1/page/summary/` + encodeURIComponent(hit.title.replace(/ /g, '_')));
  if (!s.ok) return null;
  const j = await s.json();
  if (j.type === 'disambiguation' || !j.extract) return null;
  return { title: j.title, text: j.extract, img: j.thumbnail?.source || '', url: j.content_urls?.desktop?.page || '', lang };
}
async function fetchInfo(tr) {
  const title = cleanTitle(tr.name), artist = (tr.artists || '').split(',')[0].trim();
  const info = { song: null, artist: null, spotify: {} };
  // Spotify details (album, year) when they were not in the stored playlist yet.
  if (!tr.album) {
    try {
      const full = await api('/tracks/' + tr.id);
      Object.assign(tr, { album: full.album?.name || '', year: (full.album?.release_date || '').slice(0, 4), albumType: full.album?.album_type || '' });
    } catch { /* optional */ }
  }
  if (tr.artistIds?.[0]) {
    try {
      const g = await api('/artists/' + tr.artistIds[0]);
      info.spotify.genres = (g?.genres || []).slice(0, 4).join(', ');
    } catch { /* optional */ }
  }
  for (const lang of [...new Set([LANG, 'en'])]) {
    try { info.song ||= await wikiSearch(lang, `${title} ${artist}`, title); } catch {}
    try { info.artist ||= await wikiSearch(lang, artist, artist); } catch {}
    if (info.song && info.artist) break;
  }
  if (info.song && info.artist && info.song.title === info.artist.title) info.song = null;
  return info;
}
function wikiHtml(w, heading) {
  return `<div class="wiki">${w.img ? `<img src="${esc(w.img)}" alt="">` : ''}<div>
    <h3>${esc(heading)}: ${esc(w.title)}</h3><p>${esc(w.text)}</p>
    ${w.url ? `<a href="${esc(w.url)}" target="_blank" rel="noopener" class="small">${esc(t('info.readMore'))} (${w.lang})</a>` : ''}</div></div>`;
}
async function showInfo(tr) {
  state.infoFor = tr.id;
  const body = $('infoBody');
  body.innerHTML = `<p class="muted small">${esc(t('info.loading'))}</p>`;
  const key = tr.id + '|' + LANG;
  let info = infoCache.get(key);
  if (!info) { info = await fetchInfo(tr); infoCache.set(key, info); }
  if (state.infoFor !== tr.id) return; // another song started meanwhile
  const facts = [
    ['info.title', tr.name], ['info.artist', tr.artists],
    ['info.album', tr.album && `${tr.album}${tr.albumType === 'single' ? ' ' + t('info.single') : ''}`],
    ['info.year', tr.year], ['info.duration', tr.ms ? `${Math.floor(tr.ms / 60000)}:${String(Math.round(tr.ms / 1000) % 60).padStart(2, '0')}` : ''],
    ['info.genres', info.spotify.genres],
  ].filter(([, v]) => v);
  body.innerHTML = `<div><dl class="facts">${facts.map(([k, v]) => `<dt>${esc(t(k))}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
      ${info.song ? '<div style="margin-top:14px">' + wikiHtml(info.song, t('info.aboutSong')) + '</div>' : `<p class="muted small" style="margin-top:14px">${esc(t('info.noSong'))}</p>`}</div>
    <div>${info.artist ? wikiHtml(info.artist, t('info.aboutArtist')) : `<p class="muted small">${esc(t('info.noArtist'))}</p>`}</div>`;
}

/* ---------------- Render ---------------- */
function msg(id, text, kind) { const el = $(id); el.textContent = text; el.className = 'msg' + (kind ? ' ' + kind : ''); }
function renderAuth() {
  $('authStatus').textContent = t(state.auth ? 'auth.connected' : 'auth.disconnected');
  $('authStatus').style.color = state.auth ? 'var(--accent)' : '';
}
function renderHost() {
  const total = state.playlist?.tracks.length || 0;
  $('playlistName').textContent = state.playlist?.name || t('host.noPlaylist');
  $('progressCount').textContent = `${state.played.length} / ${total}`;
  $('playedCount').textContent = state.played.length;
  const cur = state.current;
  $('nowTitle').textContent = cur ? cur.name : '—';
  $('nowArtist').textContent = cur ? cur.artists : '';
  $('nowArt').style.backgroundImage = cur?.img ? `url("${cur.img}")` : '';
  const curIdx = cur ? state.played.findIndex((p) => p.id === cur.id) : -1;
  $('nowNr').textContent = curIdx >= 0 ? `· #${curIdx + 1}` : '';
  $('nowPlaying').classList.toggle('hidden-title', !!state.settings.hideTitle);
  $('playedList').classList.toggle('hide-latest', !!state.settings.hideTitle);
  $('infoBody').classList.toggle('hidden-title', !!state.settings.hideTitle);
  $('infoBody').style.display = state.settings.showInfo === false ? 'none' : '';
  if (cur && cur.id !== state.infoFor && state.settings.showInfo !== false) showInfo(cur);
  const q = $('playedFilter').value.trim().toLowerCase();
  $('playedList').innerHTML = state.played.map((p, i) => ({ p, i })).reverse()
    .filter(({ p }) => !q || (p.name + ' ' + p.artists).toLowerCase().includes(q))
    .map(({ p, i }) => `<li><span class="nr">${i + 1}</span><span class="t"><b>${esc(p.name)}</b><span>${esc(p.artists)}</span></span>
      <span class="time">${new Date(p.at).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' })}</span>
      <button class="rm" title="${esc(t('host.remove'))}" data-i="${i}">✕</button></li>`).join('');
  if ($('tab-check').classList.contains('active')) checkCard();
  if ($('tab-cards').classList.contains('active')) renderMatch();
  renderStandings();
}
function renderAll() { renderAuth(); renderHost(); renderCards(); renderOverview(); renderMatch(); }

function renderLanguage() {
  applyI18n();
  $('redirectUri').textContent = REDIRECT_URI;
  $('langSelect').value = LANG;
  renderAll();
  if ($('tab-check').classList.contains('active')) checkCard();
  renderLookup();
  if (state.current && state.settings.showInfo !== false) { state.infoFor = null; showInfo(state.current); }
}

function exportCsv() {
  const rows = [['#', t('info.title'), t('info.artist'), t('info.time')]]
    .concat(state.played.map((p, i) => [i + 1, p.name, p.artists, new Date(p.at).toLocaleString(locale())]));
  const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' }));
  a.download = `${t('csv.filename')}-${new Date().toISOString().slice(0, 10)}.csv`; a.click();
}

/* ---------------- Events ---------------- */
function bind() {
  $('langSelect').innerHTML = Object.entries(LANGS).map(([k, v]) => `<option value="${k}">${v.label}</option>`).join('');
  $('langSelect').onchange = (e) => { setLang(e.target.value); renderLanguage(); };

  document.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((x) => x.classList.toggle('active', x === b));
    document.querySelectorAll('.tabpane').forEach((p) => p.classList.toggle('active', p.id === 'tab-' + b.dataset.tab));
    if (b.dataset.tab === 'check') checkCard();
    if (b.dataset.tab === 'cards') renderMatch();
  }));
  $('clientId').value = load('clientId', '');
  $('btnLogin').onclick = login;
  $('btnLogout').onclick = logout;
  $('btnLoadPlaylist').onclick = () => {
    const id = parsePlaylistId($('playlistInput').value);
    if (!id) return msg('setupMsg', t('pl.invalid'), 'err');
    if (state.played.length && state.playlist?.id !== id && !confirm(t('pl.switch'))) return;
    loadPlaylist(id);
  };
  $('btnMyPlaylists').onclick = listMyPlaylists;
  $('myPlaylists').onclick = (e) => { const li = e.target.closest('li[data-id]'); if (li) { $('playlistInput').value = li.dataset.id; $('btnLoadPlaylist').click(); } };

  $('btnNext').onclick = nextTrack;
  $('btnPause').onclick = pause;
  $('btnResume').onclick = resume;
  $('btnReplay').onclick = replay;
  $('btnDevices').onclick = refreshDevices;
  $('deviceSelect').onchange = (e) => { state.settings.device = e.target.value; save('settings', state.settings); };
  const s = state.settings;
  $('clipSeconds').value = s.clipSeconds; $('startOffset').value = s.startOffset; $('autoNext').checked = s.autoNext; $('hideTitle').checked = s.hideTitle;
  ['clipSeconds', 'startOffset'].forEach((k) => $(k).onchange = (e) => { s[k] = +e.target.value; save('settings', s); });
  $('showInfo').checked = s.showInfo !== false;
  ['autoNext', 'hideTitle', 'showInfo'].forEach((k) => $(k).onchange = (e) => { s[k] = e.target.checked; save('settings', s); renderHost(); });

  $('playedFilter').oninput = renderHost;
  $('playedList').onclick = (e) => {
    const b = e.target.closest('.rm'); if (!b) return;
    const p = state.played[+b.dataset.i];
    if (confirm(t('played.removeConfirm', { name: p.name }))) { state.played.splice(+b.dataset.i, 1); save('played', state.played); renderHost(); }
  };
  $('btnExport').onclick = exportCsv;
  $('btnNewGame').onclick = () => {
    if (!confirm(t('game.newConfirm'))) return;
    state.played = []; state.current = null; save('played', []); stopTimer(); renderHost();
  };

  $('btnCheck').onclick = checkCard;
  $('checkCardNr').onkeydown = (e) => { if (e.key === 'Enter') checkCard(); };
  $('winPattern').onchange = () => { save('pattern', $('winPattern').value); checkCard(); renderStandings(); };
  $('winPattern').value = load('pattern', 'row');
  $('checkGrid').onclick = (e) => {
    const cell = e.target.closest('.bcell'); if (!cell) return;
    const i = +cell.dataset.i; state.claims.has(i) ? state.claims.delete(i) : state.claims.add(i); checkCard();
  };
  $('lookup').oninput = renderLookup;
  $('ovSort').onchange = renderOverview;
  $('overview').onclick = (e) => {
    const m = e.target.closest('.mcard'); if (!m) return;
    $('checkCardNr').value = m.dataset.n; checkCard();
    $('checkResult').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  $('btnGenerate').onclick = generateCards;
  $('btnImport').onclick = () => { if (!state.cards || confirm(t('cards.replace'))) $('importFile').click(); };
  $('importFile').onchange = async (e) => {
    const f = e.target.files[0]; e.target.value = ''; if (!f) return;
    try {
      const r = importCards(await f.text());
      $('cardSize').value = state.cards.size; $('cardHeading').value = state.cards.heading; $('cardCount').value = state.cards.list.length;
      msg('cardsMsg', t('cards.imported', { count: r.count, name: r.name }), 'ok');
      renderAll();
    } catch (err) { msg('cardsMsg', t('cards.importFailed', { e: err.message }), 'err'); }
  };
  $('btnExportCards').onclick = exportCards;
  $('matchTable').onchange = (e) => {
    const sel = e.target.closest('select[data-link]'); if (!sel) return;
    const song = state.cards.tracks[sel.dataset.link];
    song.trackId = sel.value || null; song.manual = true;
    save('cards', state.cards); renderAll();
  };
  $('matchTable').onclick = (e) => {
    const b = e.target.closest('button[data-mark]'); if (!b) return;
    const song = state.cards.tracks[b.dataset.mark];
    state.played.push({ id: b.dataset.mark, name: song.name, artists: song.artists, at: Date.now() });
    save('played', state.played); renderAll();
  };
  $('hostStandings').onclick = () => document.querySelector('.tab[data-tab="check"]').click();
  $('btnPrint').onclick = () => { if (!state.cards) return msg('cardsMsg', t('cards.needCards'), 'err'); window.print(); };
  if (state.cards) {
    $('cardSize').value = state.cards.size; $('freeCenter').checked = state.cards.free || state.cards.size !== 5;
    $('cardLabel').value = state.cards.label; $('cardHeading').value = state.cards.heading || ''; $('cardCount').value = state.cards.list.length;
  }

  document.addEventListener('keydown', (e) => {
    if (e.target.matches('input, select, textarea')) return;
    if (!$('tab-host').classList.contains('active')) return;
    if (e.key === 'n' || e.key === 'ArrowRight') nextTrack();
    if (e.key === ' ') { e.preventDefault(); state.timer ? pause() : resume(); }
  });
  // Keep several open windows in sync (e.g. host screen + a second window for checking).
  window.addEventListener('storage', (e) => {
    if (!e.key?.startsWith(LS)) return;
    if (e.key === LS + 'lang') { LANG = load('lang', 'en'); renderLanguage(); return; }
    state.played = load('played', []); state.cards = load('cards', null); state.playlist = load('playlist', null);
    renderAll();
  });
}

(async function init() {
  if (location.hostname === 'localhost') {
    // Spotify no longer accepts 'localhost' as a redirect URI; use 127.0.0.1 instead.
    location.replace(location.href.replace('//localhost', '//127.0.0.1')); return;
  }
  bind();
  renderLanguage();
  await handleRedirect();
  renderAll();
  if (!state.auth || !state.playlist) document.querySelector('.tab[data-tab="setup"]').click();
  else refreshDevices();
})();
