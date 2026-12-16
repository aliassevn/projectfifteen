'use strict';
/* Karaoke screen: follows what the host window plays (via BroadcastChannel) and shows synced lyrics from LRCLIB. */

const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const OFFSET_KEY = 'spotifyBingo.karaokeOffset';

const ks = {
  track: null, progress: 0, playing: false, ts: 0, showTitle: true, titleOverride: null,
  lyrics: null,        // { synced: [{time, text}] } | { plain: '...' } | { instrumental: true } | { none: true }
  loadingFor: null, current: -1,
  offset: +(localStorage.getItem(OFFSET_KEY) || 0), // ms; positive = lyrics earlier
};
const cache = new Map();

function cleanTitle(s) {
  return String(s || '').replace(/\s+-\s+.*$/, '').replace(/\s*[([].*?[)\]]/g, '').trim();
}
function position() {
  return ks.progress + (ks.playing ? Date.now() - ks.ts : 0) + ks.offset;
}

/* ---------- Lyrics lookup (https://lrclib.net) ---------- */
function parseLrc(lrc) {
  const out = [];
  for (const raw of lrc.split(/\r?\n/)) {
    const stamps = [...raw.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g)];
    if (!stamps.length) continue;
    const text = raw.replace(/\[[^\]]*\]/g, '').trim();
    for (const m of stamps) out.push({ time: (+m[1] * 60 + +m[2]) * 1000, text });
  }
  return out.sort((a, b) => a.time - b.time);
}
function toLyrics(rec) {
  if (!rec) return null;
  if (rec.instrumental) return { instrumental: true };
  if (rec.syncedLyrics) return { synced: parseLrc(rec.syncedLyrics) };
  if (rec.plainLyrics) return { plain: rec.plainLyrics };
  return null;
}
async function getJson(url) {
  const r = await fetch(url);
  return r.ok ? r.json() : null;
}
async function findLyrics(track) {
  const title = cleanTitle(track.name), artist = track.artists.split(',')[0].trim(), secs = Math.round(track.ms / 1000);
  const base = 'https://lrclib.net/api/';
  // 1. Exact match on title, artist, album and duration.
  const exact = await getJson(base + 'get?' + new URLSearchParams({ track_name: title, artist_name: artist, album_name: track.album || '', duration: secs })).catch(() => null);
  if (toLyrics(exact)) return toLyrics(exact);
  // 2. Search: prefer synced lyrics with (almost) the same duration.
  for (const params of [{ track_name: title, artist_name: artist }, { q: `${title} ${artist}` }]) {
    const list = await getJson(base + 'search?' + new URLSearchParams(params)).catch(() => null);
    if (!Array.isArray(list) || !list.length) continue;
    const close = (x) => Math.abs((x.duration || 0) - secs) <= 4;
    const pick = list.find((x) => x.syncedLyrics && close(x)) || list.find((x) => x.syncedLyrics) || list.find((x) => x.plainLyrics) || list.find((x) => x.instrumental);
    if (toLyrics(pick)) return toLyrics(pick);
  }
  return { none: true };
}
async function loadLyrics(track) {
  ks.loadingFor = track.id;
  ks.lyrics = null; ks.current = -1;
  render();
  let lyr = cache.get(track.id);
  if (!lyr) { lyr = await findLyrics(track).catch(() => ({ none: true })); cache.set(track.id, lyr); }
  if (ks.loadingFor !== track.id) return; // another song started meanwhile
  ks.lyrics = lyr;
  render();
}

/* ---------- Rendering ---------- */
function render() { renderHeader(); renderBody(); }
function renderHeader() {
  const showTitle = ks.titleOverride ?? ks.showTitle;
  $('title').textContent = showTitle && ks.track ? cleanTitle(ks.track.name) || ks.track.name : '';
  $('artist').textContent = showTitle && ks.track ? ks.track.artists : '';
  $('help').textContent = t('kar.help');
  $('source').textContent = t('kar.source');
  document.title = t('kar.title') + ' – Music Bingo Host';
}
function renderBody() {
  const L = ks.lyrics;
  const status = !ks.track ? t('kar.waiting') : !L ? t('kar.searching') : L.none ? t('kar.none') : L.instrumental ? t('kar.instrumental') : '';
  $('status').textContent = status;
  $('status').classList.toggle('hidden', !status);
  $('lines').classList.toggle('hidden', !L?.synced);
  $('plain').classList.toggle('hidden', !L?.plain);
  if (L?.synced) {
    $('lines').innerHTML = L.synced.map((l, i) => `<div class="line ${l.text ? '' : 'gap'}" data-i="${i}">${l.text ? esc(l.text) : '♪'}</div>`).join('');
    ks.current = -1;
  }
  if (L?.plain) $('plain').textContent = L.plain + '\n\n(' + t('kar.plain') + ')';
}
function tick() {
  const L = ks.lyrics;
  if (L?.synced?.length) {
    const pos = position();
    let i = -1;
    for (let k = 0; k < L.synced.length && L.synced[k].time <= pos; k++) i = k;
    const nodes = $('lines').children;
    if (i !== ks.current) {
      ks.current = i;
      [...nodes].forEach((n, k) => { n.classList.toggle('current', k === i); n.classList.toggle('past', k < i); });
      const target = nodes[Math.max(0, i)];
      if (target) $('lines').style.transform = `translateY(${-(target.offsetTop + target.offsetHeight / 2)}px)`;
    }
    if (i >= 0 && nodes[i]) {
      const start = L.synced[i].time, end = L.synced[i + 1]?.time ?? start + 4000;
      const fill = Math.max(0, Math.min(100, ((pos - start) / Math.max(1, end - start)) * 100));
      nodes[i].style.setProperty('--fill', fill.toFixed(1) + '%');
    }
  } else if (L?.plain && ks.track) {
    const el = $('plain'), stage = $('stage');
    const frac = Math.max(0, Math.min(1, position() / ks.track.ms));
    el.style.transform = `translateY(${-frac * Math.max(0, el.scrollHeight - stage.clientHeight * 0.6)}px)`;
  }
}
function toast(text) {
  $('toast').textContent = text; $('toast').classList.add('show');
  clearTimeout(toast.t); toast.t = setTimeout(() => $('toast').classList.remove('show'), 1600);
}

/* ---------- Sync with the host window ---------- */
const channel = 'BroadcastChannel' in window ? new BroadcastChannel('music-bingo') : null;
channel?.addEventListener('message', (e) => {
  const d = e.data;
  if (d?.type !== 'state') return;
  if (d.lang && d.lang !== LANG) { LANG = d.lang; document.documentElement.lang = LANG; render(); }
  const changed = (d.track?.id || null) !== (ks.track?.id || null);
  Object.assign(ks, { track: d.track, progress: d.progress, playing: d.playing, ts: d.ts, showTitle: d.showTitle });
  if (changed) { if (ks.track) loadLyrics(ks.track); else { ks.lyrics = null; render(); } }
  else renderHeader();
});
channel?.postMessage({ type: 'hello' });

document.addEventListener('keydown', (e) => {
  if (e.key === 'f' || e.key === 'F') {
    if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.();
  }
  if (e.key === 't' || e.key === 'T') { ks.titleOverride = !(ks.titleOverride ?? ks.showTitle); renderHeader(); }
  if (e.key === '+' || e.key === '=' || e.key === '-' || e.key === '_') {
    ks.offset += (e.key === '+' || e.key === '=') ? 250 : -250;
    localStorage.setItem(OFFSET_KEY, String(ks.offset));
    toast(t('kar.offset', { s: (ks.offset > 0 ? '+' : '') + (ks.offset / 1000).toFixed(2) }));
  }
});
document.addEventListener('dblclick', () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()));

render();
setInterval(tick, 100);
if (!channel) $('status').textContent = 'BroadcastChannel is not supported in this browser.';
