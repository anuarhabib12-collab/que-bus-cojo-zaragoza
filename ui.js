{
// ---------- icons ----------
const IC = {
  walk: '<circle cx="13" cy="4" r="2"/><path d="M10 21l2-6 3 3v3M9 12l1-4 4 1 2 3 3 1M10 8l-3 2-1 3"/>',
  bus: '<rect x="5" y="3" width="14" height="15" rx="3"/><path d="M5 11h14M8 21l1-3M16 21l-1-3"/>',
  tram: '<rect x="6" y="5" width="12" height="13" rx="3"/><path d="M9 2h6M12 2v3M6 12h12M9 21l1-3M15 21l-1-3"/>',
  road: '<path d="M5 21L9 3M19 21L15 3M12 6v2M12 11v2M12 16v2"/>',
  pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  ext: '<path d="M7 17L17 7M9 7h8v8"/>',
  chev: '<path d="M9 6l6 6-6 6"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  hist: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
  star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  swap: '<path d="M7 4v16M7 20l-3-3M7 20l3-3M17 20V4M17 4l-3 3M17 4l3 3"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  casa: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-5h4v5"/>',
  trabajo: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  me: '<path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5" fill="currentColor"/>',
  nav: '<path d="M12 2l7 19-7-4-7 4z"/>',
  flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
  moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
  back: '<path d="M15 6l-6 6 6 6"/>',
  share: '<path d="M12 3v13M7 8l5-5 5 5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
  reach: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
  near: '<circle cx="12" cy="10" r="3"/><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><path d="M3 21h18"/>'
};
const ico = (n, st) => `<svg class="i" viewBox="0 0 24 24"${st ? ` style="${st}"` : ''}>${IC[n]}</svg>`;
const mq = matchMedia('(max-width: 899px)');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const kindIc = p => p.stop ? (S[SIDX.get(p.stop)]?.m === 't' ? 't' : 'b') : '';
const badgeI = p => `<span class="badge ${lineClass(p)}">${p.m === 't' ? ico('tram') : ''}${esc(p.l)}</span>`;
const rtA = s => s.m === 't'
  ? `<a class="rt t" href="https://www.tranviasdezaragoza.es/" target="_blank" rel="noopener">${ico('clock')}Tiempo real ${ico('ext')}</a>`
  : `<a class="rt" href="https://zaragoza-pasobus.avanzagrupo.com/frm_esquemaparadatime.php?poste=${encodeURIComponent(s.id)}" target="_blank" rel="noopener">${ico('clock')}Tiempo real · poste ${esc(s.id)} ${ico('ext')}</a>`;
let POPULAR = [];

// ---------- favourites (Casa / Trabajo) ----------
const FAVK = ['casa', 'trabajo'], FAVN = { casa: 'Casa', trabajo: 'Trabajo' };
let picking = null;
const favs = () => store.get('favs', {});
function saveFav(k, p) {
  const f = favs(); f[k] = p ? { x: p.x, y: p.y, n: p.n, stop: p.stop, street: p.street } : undefined;
  store.set('favs', f); drawPins();
}
const favPlace = k => { const p = favs()[k]; return p ? { ...p, n: FAVN[k] + ' · ' + p.n, fav: k } : null; };
function startPick(k) {
  picking = k; closePop(); tab(1); renderPick();
  if (mq.matches) sheetTo('peek');
  const inp = $('d'); inp.dataset.ph = inp.placeholder; inp.placeholder = `Busca la dirección de ${k === 'casa' ? 'tu casa' : 'tu trabajo'}`;
  inp.value = ''; inp.focus();
}
function endPick() {
  picking = null;
  const inp = $('d'); if (inp.dataset.ph) inp.placeholder = inp.dataset.ph;
  for (const w of ['o', 'd']) $(w).value = state[w] ? state[w].n : '';
  if (state.o && state.d) renderOpts(); else renderHome();
}
function renderPick() {
  const k = picking, cur = favs()[k];
  $('p1').innerHTML = `<div class="pick fade"><div class="pk-ic">${ico(k)}</div>
    <h2>${k === 'casa' ? '¿Dónde está tu casa?' : '¿Dónde está tu trabajo?'}</h2>
    <p>Escribe la calle o la parada arriba, o toca el punto exacto en el mapa y pulsa «Guardar como ${FAVN[k]}».</p>
    ${cur ? `<p class="now">Ahora: <b>${esc(cur.n)}</b></p>` : ''}
    <div class="pk-row"><button class="pk-cancel" data-pk="cancel">Cancelar</button>${cur ? `<button class="pk-del" data-pk="del">Quitar ${FAVN[k].toLowerCase()}</button>` : ''}</div></div>`;
}

// ---------- live location ----------
// Only where the browser allows it (a normal web address). Inside Claude's viewer the frame refuses location, so the feature stays hidden.
const fp = document.permissionsPolicy || document.featurePolicy;
const GEO = 'geolocation' in navigator && window.isSecureContext !== false && !(fp && fp.allowsFeature && !fp.allowsFeature('geolocation')) && !(window.claude && window.parent !== window);
let me = null, watchId = null, geoWait = [];
const toXY = (lat, lon) => ({ x: (lon - LON0) * KX, y: (LAT0 - lat) * KY });
const mePlace = () => ({ x: me.x, y: me.y, n: 'Mi ubicación', live: true });
function startGeo(then) {
  if (!GEO) return;
  if (then) { if (me) return then(); geoWait.push(then); }
  if (watchId != null) return;
  $('loc').classList.add('wait');
  watchId = navigator.geolocation.watchPosition(pos => {
    const first = !me, p = toXY(pos.coords.latitude, pos.coords.longitude);
    me = { x: p.x, y: p.y, acc: Math.min(pos.coords.accuracy || 30, 2000) };
    $('loc').classList.remove('wait'); $('loc').classList.add('on');
    if (first && Math.hypot(me.x, me.y) > 25000) toast('Parece que no estás en Zaragoza: las rutas pueden no tener sentido');
    drawMe();
    if (nav) { navAuto(); renderNav(); if (nav && nav.follow) { const s = nav.steps[nav.i]; if (s.k !== 'end') { const v = vis(), sc = view.s; if (dist(toMap((v.l + v.r) / 2, (v.t + v.b) / 2), me) > 80) flyTo(me.x, me.y, Math.min(sc, 1.5)); } } }
    else if (first && !state.o && !state.d && state.tab === 1) renderHome();
    const w = geoWait; geoWait = []; w.forEach(f => f());
    // follow the person: if a route starts at "Mi ubicación", move the origin and recompute when they've moved
    for (const k of ['o', 'd']) if (state[k] && state[k].live && dist(state[k], me) > 60) {
      state[k] = mePlace();
      if (state.o && state.d) { const sel = state.sel; state.opts = options(state.o, state.d); state.sel = Math.min(sel, Math.max(0, state.opts.length - 1)); if (state.tab === 1) renderOpts(); drawRoute(); }
      else drawPins();
    }
  }, err => {
    $('loc').classList.remove('wait', 'on');
    if (watchId != null) navigator.geolocation.clearWatch(watchId); watchId = null; geoWait = [];
    toast(err.code === 1 ? 'No has dado permiso para usar tu ubicación' : 'No se pudo obtener tu ubicación');
  }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 });
}
function drawMe() {
  const g = $('gMe'); if (!me) { g.innerHTML = ''; return; }
  if (!g.firstChild) g.innerHTML = `<circle class="acc"/><g class="medot"><circle r="14" class="halo"/><circle r="9" fill="#fff" style="filter:drop-shadow(0 1px 3px rgba(0,0,0,.35))"/><circle r="6.5" fill="#1a73e8"/></g>`;
  const a = g.querySelector('.acc'); a.setAttribute('cx', me.x); a.setAttribute('cy', me.y); a.setAttribute('r', me.acc);
  updatePins();
}
if (GEO) {
  $('locg').hidden = false;
  $('loc').addEventListener('click', () => startGeo(() => flyTo(me.x, me.y, Math.min(view.s, 1.6))));
}

// quick route to a favourite: from my live location, else from the other favourite
const quickCache = new Map();
function favQuick(k) {
  const f = favs()[k]; if (!f) return null;
  const other = FAVK.find(x => x !== k), of = favs()[other];
  const from = me ? mePlace() : of ? favPlace(other) : null;
  if (!from || dist(from, f) < 150) return null;
  nightCheck();
  const key = [k, Math.round(from.x / 50), Math.round(from.y / 50), Math.round(f.x), Math.round(f.y), $('mw').value, $('nt').checked, NIGHT_ONLY].join('|');
  if (!quickCache.has(key)) {
    const r = options(from, f)[0];
    quickCache.set(key, r ? { r, from, fromN: me ? 'tu ubicación' : FAVN[other].toLowerCase(), chain: r.k ? r.legs.filter(l => l.t === 'ride').map(l => badgeI(l.p)).join('<i>›</i>') : ico('walk') + ' a pie' } : null);
  }
  return quickCache.get(key);
}

// ---------- places ----------
function recent() { return store.get('recent', []); }
function pushRecent(p) {
  if (!p || p.fav || p.live) return;
  const r = recent().filter(x => x.n !== p.n); r.unshift({ x: p.x, y: p.y, n: p.n, stop: p.stop, street: p.street });
  store.set('recent', r.slice(0, 5));
}
function setPlace(which, p, keepView) {
  if (picking && p) { const k = picking; saveFav(k, p); closePop(); endPick(); toast(`${FAVN[k]} guardado: ${p.n}`); return; }
  state[which] = p;
  $(which).value = p ? p.n : '';
  $(which + 'c').hidden = !p;
  closePop();
  if (p) pushRecent(p);
  drawPins();
  if (state.tab === 3) { renderReach(); if (!keepView) reachFit(); }
  else if (state.o && state.d) run(keepView);
  else {
    state.opts = []; drawRoute(); renderHome();
    if (p && !keepView) flyTo(p.x, p.y, Math.min(view.s, 2.2));
  }
  snapshot();
}

function choose(w, place) {
  if (place === 'me') return startGeo(() => setPlace(w, mePlace(), false));
  setPlace(w, place);
}
// ---------- suggestions (shared box) ----------
const box = $('sug');
let cur = null, items = [], act = -1;
function rowHtml(it, i) {
  const k = it.kind, ic = k === 'me' ? 'me' : FAVK.includes(k) ? k : k === 'street' ? 'road' : k === 'b' ? 'bus' : k === 't' ? 'tram' : k === 'recent' ? 'hist' : 'star';
  const cls = k === 'me' ? 'me' : k === 'b' ? 'b' : k === 't' ? 't' : FAVK.includes(k) ? 'fv' : '';
  return `<button role="option" data-i="${i}"><span class="ic ${cls}">${ico(ic)}</span><span><span class="t1">${esc(it.n)}</span><span class="t2">${esc(it.sub)}</span></span></button>`;
}
function showSug() {
  const q = $(cur).value.trim();
  let html = '';
  if (q) {
    const nq = norm(q), fv = picking ? [] : FAVK.filter(k => favs()[k] && k.startsWith(nq.slice(0, 4)) && nq.length >= 2).map(k => ({ kind: k, n: FAVN[k], sub: favs()[k].n, place: favPlace(k) }));
    items = fv.concat(search(q).map(it => it.kind === 'Calle'
      ? { kind: 'street', n: it.n, sub: 'Calle', place: it.place }
      : { kind: it.kind === 'Tranvía' ? 't' : 'b', n: it.place.n.replace(/ · poste \d+$/, '').replace(/ \(tranvía\)$/, ''), sub: it.kind === 'Tranvía' ? 'Parada de tranvía' : 'Parada de bus · poste ' + it.place.stop, place: it.place }));
    html = items.map(rowHtml).join('') || `<div class="none">No encuentro «${esc(q)}». Prueba con el nombre de la calle o toca el mapa.</div>`;
  } else {
    const fv = picking ? [] : FAVK.filter(k => favs()[k]).map(k => ({ kind: k, n: FAVN[k], sub: favs()[k].n, place: favPlace(k) }));
    const rc = recent().filter(p => !p.fav).map(p => ({ kind: 'recent', n: p.n, sub: 'Reciente', place: p }));
    const pp = POPULAR.filter(p => !rc.some(r => r.n === p.n)).slice(0, 5).map(p => ({ kind: 'pop', n: p.n.replace(/ \(tranvía\)$| · poste \d+$/, ''), sub: 'Destino popular', place: p }));
    const mr = GEO && !picking ? [{ kind: 'me', n: 'Mi ubicación', sub: me ? 'Se actualiza mientras te mueves' : 'Usar el GPS de este dispositivo', place: 'me' }] : [];
    items = mr.concat(fv, rc, pp);
    let i0 = 0; const sec = (t, a) => { const h = a.length ? `<h4>${t}</h4>` + a.map((it, i) => rowHtml(it, i + i0)).join('') : ''; i0 += a.length; return h; };
    html = (mr.length ? rowHtml(mr[0], 0) : '') + ((i0 = mr.length), '') + sec('Tus sitios', fv) + sec('Recientes', rc) + sec('Populares', pp);
  }
  act = -1; box.innerHTML = html; box.classList.toggle('on', !!html);
  if (mq.matches) { const f = $(cur).closest('.f').getBoundingClientRect(), s = $('search').getBoundingClientRect(); box.style.top = (f.bottom - s.top + 6) + 'px'; } else box.style.top = '';
}
for (const w of ['o', 'd']) {
  const inp = $(w);
  inp.addEventListener('input', showSug);
  inp.addEventListener('focus', () => { cur = w; inp.select(); showSug(); if (mq.matches) sheetTo('peek'); });
  inp.addEventListener('blur', () => setTimeout(() => { if (document.activeElement !== $('o') && document.activeElement !== $('d')) box.classList.remove('on'); if (state[w] && !picking) inp.value = state[w].n; }, 150));
  inp.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault(); act = Math.max(0, Math.min(items.length - 1, act + (e.key === 'ArrowDown' ? 1 : -1)));
      box.querySelectorAll('button').forEach((c, i) => c.classList.toggle('act', i === act));
      box.querySelectorAll('button')[act]?.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      const it = items[act < 0 ? 0 : act]; if (it) { choose(w, it.place); box.classList.remove('on'); inp.blur(); }
    } else if (e.key === 'Escape') { box.classList.remove('on'); inp.blur(); }
  });
  $(w + 'c').addEventListener('click', () => { setPlace(w, null); inp.focus(); });
}
box.addEventListener('pointerdown', e => e.preventDefault());
box.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !cur) return;
  choose(cur, items[+b.dataset.i].place); box.classList.remove('on'); $(cur).blur();
});
$('sw').addEventListener('click', () => {
  $('sw').classList.toggle('spin');
  const o = state.o; state.o = state.d; state.d = o;
  for (const w of ['o', 'd']) { $(w).value = state[w] ? state[w].n : ''; $(w + 'c').hidden = !state[w]; }
  drawPins(); if (state.o && state.d) run(true); else renderHome(); snapshot();
});
$('mw').addEventListener('change', () => { store.set('mw', $('mw').value); if (state.tab === 3) renderReach(); else if (state.o && state.d) run(true); });
$('nt').addEventListener('change', () => { store.set('nt', $('nt').checked); if (state.tab === 3) renderReach(); else if (state.o && state.d) run(true); });

// ---------- route results ----------
function run(keepView) {
  nightCheck();
  state.opts = options(state.o, state.d); state.sel = 0;
  tab(1); renderOpts(); drawRoute();
  if (mq.matches) sheetTo('half');
  if (!keepView) fitRoute();
}
// ---------- departure / arrival time ----------
const hm = ms => new Date(ms).toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
function whenTarget() { // Date ms for the chosen clock time, today or tomorrow
  const w = state.when; if (!w || w.mode === 'now' || !w.t) return Date.now();
  const [h, m] = w.t.split(':').map(Number), d = new Date(); d.setHours(h, m, 0, 0);
  if (d.getTime() < Date.now() - 30 * 60000) d.setDate(d.getDate() + 1);
  return d.getTime();
}
const baseMs = r => state.when && state.when.mode === 'arr' ? whenTarget() - (r ? r.total : 0) * 60000 : whenTarget();
const clockR = (r, min) => hm(baseMs(r) + min * 60000);
const clock = min => hm(Date.now() + min * 60000);
function nightCheck() { // the hour the trip happens decides which network runs
  const h = new Date(whenTarget()).getHours() + new Date(whenTarget()).getMinutes() / 60;
  NIGHT_ONLY = h < 5.5; state.late = h >= 23 && !NIGHT_ONLY;
}
function whenLabel() {
  const w = state.when; if (!w || w.mode === 'now') return 'Salir ahora';
  const t = whenTarget(), tom = new Date(t).getDate() !== new Date().getDate();
  return (w.mode === 'arr' ? 'Llegar antes de ' : 'Salir a las ') + hm(t) + (tom ? ' (mañana)' : '');
}
function renderHome() {
  const nL = new Set(P.map(p => p.l + p.m)).size, nS = S.length, nT = S.filter(s => s.m === 't').length;
  const rc = recent().filter(p => !p.fav);
  const chip = (p, i, src) => `<button class="chip" data-src="${src}" data-i="${i}">${ico(src === 'r' ? 'hist' : (kindIc(p) === 't' ? 'tram' : 'pin'))}${esc(p.n.replace(/ \(tranvía\)$| · poste \d+$/, ''))}</button>`;
  $('p1').innerHTML = `<div class="hello fade">
    <h2>${state.o ? 'Ahora, ¿a dónde vas?' : state.d ? '¿Desde dónde sales?' : '¿A dónde vamos hoy?'}</h2>
    <p>Busca una calle o una parada, o toca cualquier punto del mapa.</p>
    ${me ? `<button class="chip nearme" data-nearme="1">${ico('near')}Paradas cerca de mí</button>` : ''}
    <div class="sec">Tus sitios</div><div class="favs">${FAVK.map(k => { const f = favs()[k], q = f && favQuick(k); return `<div class="fav${f ? '' : ' unset'}"><button class="fav-go" data-fav="${k}"><span class="fic">${ico(k)}</span><span><span class="t1">${q ? (k === 'casa' ? 'Ir a casa' : 'Ir al trabajo') : FAVN[k]}</span><span class="t2">${f ? esc(f.n) : 'Añadir'}</span></span>${q ? `<span class="eta"><b class="num">${Math.round(q.r.total)}<small>min</small></b><span class="ch">${q.chain}</span><span class="from">desde ${esc(q.fromN)}</span></span>` : ''}</button>${f ? `<button class="fav-ed" data-edit="${k}" aria-label="Cambiar ${FAVN[k].toLowerCase()}">${ico('edit')}</button>` : ''}</div>`; }).join('')}</div>
    ${rc.length ? `<div class="sec">Recientes</div><div class="chips">${rc.map((p, i) => chip(p, i, 'r')).join('')}</div>` : ''}
    <div class="sec">Destinos populares</div><div class="chips">${POPULAR.map((p, i) => chip(p, i, 'p')).join('')}</div>
    <div class="stats"><div class="stat"><b class="num">${nS}</b><span>paradas</span></div><div class="stat"><b class="num">${nL}</b><span>líneas</span></div><div class="stat"><b class="num">${nT}</b><span>paradas de tranvía</span></div></div>
    <p class="note">Datos abiertos del Ayuntamiento de Zaragoza (red de febrero de 2025). Los tiempos son estimaciones; usa los enlaces de tiempo real antes de salir.</p></div>`;
}
function timeline(r) {
  let t = 0; const rows = [];
  const row = (cls, tm, html, c) => rows.push(`<li class="${cls}"${c ? ` style="--c:${c}"` : ''}><span class="tm">${tm == null ? '' : clockR(r, tm)}</span><span class="rail"><span class="dot"></span></span><div class="tx">${html}</div></li>`);
  row('first', 0, `<b>Salida</b><div class="s2">${esc(state.o.n)}</div>`);
  r.legs.forEach((l, i) => {
    if (l.t === 'walk') {
      if (l.m >= 20 || (l.start && l.end)) row('walk', null, `<div class="walkrow">${ico('walk')}Camina ${fmtMin(l.min)} · ${fmtM(l.m * DETOUR)}${l.end ? '' : ` hasta <b style="color:var(--ink)">${esc(l.to.n)}</b>`}</div>`);
      t += l.min;
    } else {
      const p = l.p, b = S[p.si[l.bi]], a = S[p.si[l.ai]], nst = l.ai - l.bi, c = lineColor(p);
      const board = t + l.wait;
      const mid = p.si.slice(l.bi + 1, l.ai).map(j => `<li>${esc(S[j].n)}</li>`).join('');
      row('ride', board, `${badgeI(p)} <span style="color:var(--mute)">dirección</span> <b>${esc(p.to)}</b>
        <div style="margin-top:4px">Sube en <b>${esc(b.n)}</b></div>
        <div class="s2">Espera media ~${fmtMin(l.wait)} ${rtA(b)}</div>
        <details><summary>${ico('chev')}${nst} ${nst === 1 ? 'parada' : 'paradas'} · ${fmtMin(l.min)}</summary>${mid ? `<ol>${mid}</ol>` : ''}</details>`, c);
      t = board + l.min;
      row('', t, `Bájate en <b>${esc(a.n)}</b>`, c);
    }
  });
  row('last', r.total, `<b>Llegada</b><div class="s2">${esc(state.d.n)}</div>`);
  return `<ol class="tl">${rows.join('')}</ol>`;
}
function detail(r) {
  return `<div class="go"><button class="startnav" data-nav="1">${ico('nav')}Empezar ruta</button><button class="sharebtn" data-share="1" aria-label="Compartir trayecto">${ico('share')}</button></div>${timeline(r)}`;
}
function renderOpts() {
  const o = state.opts;
  const warn = NIGHT_ONLY ? `<div class="warn">${ico('moon')}<span>De madrugada solo circulan los <b>búhos</b>; el tranvía y las líneas de día no (aprox. de 0:00 a 5:30). Días y horarios pueden variar: compruébalo antes de salir.</span></div>`
    : state.late ? `<div class="warn">${ico('moon')}<span>Son los últimos servicios del día: comprueba que tu línea sigue circulando. A partir de medianoche funcionan los búhos.</span></div>` : '';
  if (!o.length) {
    $('p1').innerHTML = `${warn}<div class="empty fade"><h2>No encuentro ruta</h2><p>No hay paradas a menos de ${fmtM(+$('mw').value)} de alguno de los dos puntos. Sube la distancia a pie${$('nt').checked ? '' : ' o activa los búhos si viajas de noche'}.</p></div>`;
    return;
  }
  const fastest = Math.min(...o.map(r => r.total));
  const fewest = Math.min(...o.filter(r => r.k).map(r => r.k));
  const html = o.map((r, i) => {
    const rides = r.legs.filter(l => l.t === 'ride');
    const walkT = r.legs.filter(l => l.t === 'walk').reduce((a, l) => a + l.m, 0);
    const tag = r.total === fastest ? 'Más rápida' : (r.k === fewest && r.k > 0 && o.find(x => x.total === fastest).k > r.k ? 'Menos transbordos' : (r.k === 0 ? 'Solo a pie' : ''));
    let bar = '';
    for (const l of r.legs) {
      if (l.t === 'walk') { if (l.m >= 20 || (l.start && l.end)) bar += `<span class="w" style="flex:${Math.max(l.min, 2)}">${l.min >= 4 ? ico('walk') : ''}</span>`; }
      else bar += `<span style="flex:${l.wait + l.min};background:${lineColor(l.p)}">${l.p.m === 't' ? 'L1' : esc(l.p.l)}</span>`;
    }
    let t0 = 0; for (const l of r.legs) { if (l.t === 'walk') t0 += l.min; else { t0 += l.wait; break; } }
    const first = rides[0];
    const leave = first ? `${ico('clock')}Sale ${clockR(r, t0)} de ${esc(S[first.p.si[first.bi]].n)}` : `${ico('walk')}Todo el camino andando`;
    const tr = r.k > 1 ? `${r.k - 1} ${r.k === 2 ? 'transbordo' : 'transbordos'}` : (r.k === 1 ? 'Directo' : '');
    return `<div class="opt${i === state.sel ? ' sel' : ''}"><button data-i="${i}" aria-expanded="${i === state.sel}">
      <div class="oh"><div>${tag ? `<span class="tag">${tag}</span><br>` : ''}<span class="big">${Math.round(r.total)}<small>min</small></span></div>
      <div class="when"><b class="num">${clockR(r, 0)} → ${clockR(r, r.total)}</b><br>${tr ? tr + ' · ' : ''}${fmtM(walkT * DETOUR)} a pie</div></div>
      <div class="bar">${bar}</div>
      <div class="meta"><span>${leave}</span></div></button>
      <div class="more"><div>${i === state.sel ? detail(r) : ''}</div></div></div>`;
  }).join('');
  $('p1').innerHTML = `${warn}<div>${html}</div><p class="note">Horas estimadas con la espera media en cada parada. Comprueba el tiempo real con el botón de cada subida.</p>`;
}
$('p1').addEventListener('click', e => {
  const pk = e.target.closest('[data-pk]');
  if (pk) { if (pk.dataset.pk === 'del') { const k = picking; saveFav(k, null); toast(`${FAVN[k]} eliminado`); } endPick(); return; }
  const ed = e.target.closest('[data-edit]'); if (ed) return startPick(ed.dataset.edit);
  const fg = e.target.closest('[data-fav]');
  if (fg) {
    const k = fg.dataset.fav, p = favPlace(k); if (!p) return startPick(k);
    const q = favQuick(k);
    if (q && !state.o && !state.d) { state.o = q.from; $('o').value = q.from.n; $('oc').hidden = false; }
    setPlace(state.d && !state.o ? 'o' : 'd', p); return;
  }
  if (e.target.closest('[data-nearme]')) return me && showNearby(mePlace());
  const c = e.target.closest('.chip');
  if (c) { const list = c.dataset.src === 'r' ? recent() : POPULAR; const p = list[+c.dataset.i]; if (p) setPlace(state.d && !state.o ? 'o' : 'd', p); return; }
  if (e.target.closest('[data-nav]')) return startNav();
  if (e.target.closest('[data-share]')) return shareTrip(state.opts[state.sel]);
  const nb = e.target.closest('[data-near]'); if (nb) { const s = S[+nb.dataset.near]; flyTo(s.x, s.y, Math.min(view.s, 1.2)); stopPop(s); if (mq.matches) sheetTo('peek'); return; }
  if (e.target.closest('[data-nearback]')) { state.near = null; drawNearRing(); state.o && state.d ? renderOpts() : renderHome(); return; }
  const b = e.target.closest('.opt>button'); if (!b) return;
  const i = +b.dataset.i; if (i === state.sel) return;
  state.sel = i;
  document.querySelectorAll('#p1 .opt').forEach((el, j) => {
    el.classList.toggle('sel', j === i); el.firstElementChild.setAttribute('aria-expanded', j === i);
    el.querySelector('.more>div').innerHTML = j === i ? detail(state.opts[j]) : '';
  });
  drawRoute(); fitRoute(); snapshot();
  setTimeout(() => document.querySelectorAll('#p1 .opt')[i]?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'nearest' }), 80);
});

// ---------- lines tab ----------
function lineGroups() {
  const by = new Map();
  for (const p of P) { const k = p.l + p.m; if (!by.has(k)) by.set(k, []); by.get(k).push(p); }
  const all = [...by.values()].sort((a, b) => a[0].l.localeCompare(b[0].l, 'es', { numeric: true }));
  return [
    ['Tranvía', all.filter(g => g[0].m === 't')],
    ['Bus urbano', all.filter(g => g[0].m === 'b' && !g[0].night && !/^(Ci|C\d|ES)/.test(g[0].l))],
    ['Circulares y especiales', all.filter(g => /^(Ci|C\d|ES)/.test(g[0].l))],
    ['Búhos nocturnos', all.filter(g => g[0].night)]
  ];
}
function renderLines(anim) {
  const groups = lineGroups();
  let html = groups.map(([t, gs]) => `<div class="lgroup"><div class="sec">${t}</div><div class="lgrid">${gs.map(g => `<button class="badge ${lineClass(g[0])}" data-k="${esc(g[0].l + g[0].m)}" aria-pressed="${state.line === g[0].l + g[0].m}">${esc(g[0].l)}</button>`).join('')}</div></div>`).join('');
  let det = '';
  if (state.line) {
    const g = groups.flatMap(x => x[1]).find(g => g[0].l + g[0].m === state.line);
    const p = g[Math.min(state.dir, g.length - 1)];
    det = `<div class="ldet" id="ldet" style="--c:${lineColor(p)}"><h2>${badgeI(p)}<span>${esc(p.name)}</span></h2>
      <div class="meta"><span>${ico(p.m === 't' ? 'tram' : 'bus')}${p.m === 't' ? 'Tranvía' : 'Autobús'}</span><span>${(p.len / 1000).toFixed(1).replace('.', ',')} km</span><span>${ico('clock')}~${Math.round(p.cum[p.cum.length - 1])} min de punta a punta</span><span>${p.si.length} paradas</span></div>
      <div class="seg">${g.map((q, i) => `<button data-dir="${i}" aria-pressed="${i === state.dir}">${ico('arrow')}Hacia ${esc(q.to)}</button>`).join('')}</div>
      <ol class="slist">${p.si.map(j => `<li><button data-s="${j}"><span>${esc(S[j].n)}</span><small>${S[j].m === 'b' ? esc(S[j].id) : ''}</small></button></li>`).join('')}</ol></div>`;
  }
  $('p2').innerHTML = (state.line ? det : '') + html;
  if (!anim) $('ldet')?.style.setProperty('animation', 'none');
}
$('p2').addEventListener('click', e => {
  const t = e.target.closest('button'); if (!t) return;
  if (t.dataset.k) { state.line = state.line === t.dataset.k ? null : t.dataset.k; state.dir = 0; renderLines(true); drawLine(true); $('body').scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); if (mq.matches && state.line) sheetTo('half'); }
  else if (t.dataset.dir) { state.dir = +t.dataset.dir; renderLines(false); drawLine(false); }
  else if (t.dataset.s) { const s = S[+t.dataset.s]; flyTo(s.x, s.y, 1.4); stopPop(s); if (mq.matches) sheetTo('peek'); }
  snapshot();
});
function tab(n) {
  for (const i of [1, 2, 3]) { $('t' + i).setAttribute('aria-selected', i === n); $('p' + i).hidden = i !== n; }
  $('tabs').dataset.t = n;
  state.tab = n;
  if (n === 2) { renderLines(false); drawLine(false); $('gRoute').innerHTML = ''; } else { $('gHi').innerHTML = ''; drawRoute(); }
  if (n === 3) renderReach(); else $('gIso').innerHTML = '';
  wrap.classList.toggle('iso', n === 3);
  drawPins();
}
$('t1').addEventListener('click', () => { if (!sheetMoved && state.tab !== 1) { closePop(); tab(1); fitRoute(); } });
$('t2').addEventListener('click', () => { if (!sheetMoved && state.tab !== 2) { closePop(); tab(2); if (mq.matches) sheetTo('half'); if (state.line) drawLine(true); } });
$('t3').addEventListener('click', () => { if (!sheetMoved && state.tab !== 3) { closePop(); tab(3); if (mq.matches) sheetTo('half'); reachFit(); } });

// ---------- map ----------
const svg = $('map'), wrap = $('mw2');
const NS = 'http://www.w3.org/2000/svg';
const view = { cx: 0, cy: 0, s: 20 };
let W = 300, H = 300, bounds;
const pathOf = arrs => arrs.map(g => { let d = 'M' + g[0] + ' ' + g[1]; for (let i = 2; i < g.length; i += 2) d += 'L' + g[i] + ' ' + g[i + 1]; return d; }).join('');
const mk = (tag, attrs, style) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (style) e.setAttribute('style', style); return e; };
const line = (d, col, w, extra) => mk('path', Object.assign({ d, fill: 'none', 'vector-effect': 'non-scaling-stroke', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, extra || {}), `stroke:${col};stroke-width:${w}px`);

function drawBase() {
  const gs = $('gStreets'), by = [[], [], [], [], []];
  ST.forEach(s => by[s.c] && by[s.c].push(...s.g));
  gs.appendChild(line(pathOf(by[2].concat(by[1])), 'var(--st-edge)', 5.5));
  gs.appendChild(line(pathOf(by[4]), 'var(--st-c)', 1.5, { class: 'minor' }));
  gs.appendChild(line(pathOf(by[3]), 'var(--st-c)', 2.2, { class: 'minor' }));
  gs.appendChild(line(pathOf(by[2]), 'var(--st-b)', 3.6));
  gs.appendChild(line(pathOf(by[1]), 'var(--st-a)', 4.6));
  const net = $('gNet');
  net.appendChild(line(pathOf(P.filter(p => p.m === 'b' && !p.night).flatMap(p => p.g)), 'var(--net)', 2.4));
  net.appendChild(line(pathOf(P.filter(p => p.m === 't').flatMap(p => p.g)), 'var(--tram)', 4));
  const gst = $('gStops'), dots = a => a.map(s => `M${s.x} ${s.y}h.01`).join('');
  const bus = S.filter(s => s.m === 'b'), tr = S.filter(s => s.m === 't');
  const bg = mk('g', { id: 'busDots' });
  bg.appendChild(line(dots(bus), 'var(--faint)', 6.5)); bg.appendChild(line(dots(bus), 'var(--card)', 3.2));
  gst.appendChild(bg);
  gst.appendChild(line(dots(tr), 'var(--tram)', 10)); gst.appendChild(line(dots(tr), 'var(--card)', 4.5));
  const xs = S.map(s => s.x), ys = S.map(s => s.y);
  bounds = { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
}
function vis() {
  if (nav) {
    const t = $('navtop').getBoundingClientRect(), c = $('navcard').getBoundingClientRect();
    return mq.matches ? { l: 10, t: t.bottom + 10, r: W - 60, b: c.top - 10 } : { l: c.right + 16, t: 60, r: W - 76, b: H - 20 };
  }
  if (mq.matches) {
    const sr = $('search').getBoundingClientRect();
    return { l: 10, t: sr.bottom + 10, r: W - 60, b: sheetTop() - 10 };
  }
  const sd = document.querySelector('.side').getBoundingClientRect();
  return { l: sd.right + 16, t: 60, r: W - 76, b: H - 20 };
}
function size() {
  W = innerWidth; H = innerHeight;
  if (mq.matches) layoutSheet();
  apply();
}
function apply() {
  svg.setAttribute('viewBox', `${view.cx - W * view.s / 2} ${view.cy - H * view.s / 2} ${W * view.s} ${H * view.s}`);
  $('busDots').style.display = view.s < 6 ? '' : 'none';
  svg.querySelectorAll('.minor').forEach(e => e.style.display = view.s < 11 ? '' : 'none');
  updatePins(); placePop(); queueLabels();
}
let anim = 0, inertia = 0;
function animateTo(t, dur) {
  cancelAnimationFrame(anim); cancelAnimationFrame(inertia);
  if (reduce || dur === 0) { Object.assign(view, t); apply(); return; }
  dur = dur || 650;
  const f = { ...view }, t0 = performance.now(), ls0 = Math.log(f.s), ls1 = Math.log(t.s);
  const dist0 = Math.hypot(t.cx - f.cx, t.cy - f.cy);
  // zoom out a little in the middle on long flights
  const bump = Math.min(1.2, dist0 / (Math.max(f.s, t.s) * Math.min(W, H)) * 0.6);
  const step = now => {
    const k = Math.min(1, (now - t0) / dur), e = k < .5 ? 4 * k * k * k : 1 - (-2 * k + 2) ** 3 / 2;
    view.cx = f.cx + (t.cx - f.cx) * e; view.cy = f.cy + (t.cy - f.cy) * e;
    view.s = Math.exp(ls0 + (ls1 - ls0) * e + bump * Math.sin(Math.PI * e));
    apply(); if (k < 1) anim = requestAnimationFrame(step);
  };
  anim = requestAnimationFrame(step);
}
function fitBox(x0, y0, x1, y1, pad, dur) {
  pad = pad == null ? 40 : pad;
  const v = vis(), w = Math.max(80, v.r - v.l - pad * 2), h = Math.max(80, v.b - v.t - pad * 2);
  const s = Math.min(40, Math.max((x1 - x0) / w, (y1 - y0) / h, 0.9));
  animateTo({ s, cx: (x0 + x1) / 2 - ((v.l + v.r) / 2 - W / 2) * s, cy: (y0 + y1) / 2 - ((v.t + v.b) / 2 - H / 2) * s }, dur);
}
function fitAll(dur) { const t = S.filter(s => s.m === 't'), xs = t.map(s => s.x), ys = t.map(s => s.y); fitBox(Math.min(...xs) - 2200, Math.min(...ys) - 600, Math.max(...xs) + 2200, Math.max(...ys) + 600, 10, dur); }
function flyTo(x, y, s) {
  const v = vis();
  animateTo({ s, cx: x - ((v.l + v.r) / 2 - W / 2) * s, cy: y - ((v.t + v.b) / 2 - H / 2) * s });
}
const toMap = (px, py) => ({ x: view.cx + (px - W / 2) * view.s, y: view.cy + (py - H / 2) * view.s });
const toScr = (x, y) => ({ x: (x - view.cx) / view.s + W / 2, y: (y - view.cy) / view.s + H / 2 });
function zoomAt(f, px, py, animated) {
  const a = toMap(px, py), s = Math.min(60, Math.max(0.5, view.s * f));
  const t = { s, cx: a.x - (px - W / 2) * s, cy: a.y - (py - H / 2) * s };
  if (animated) animateTo(t, 320); else { Object.assign(view, t); apply(); }
}
const vc = () => { const v = vis(); return [(v.l + v.r) / 2, (v.t + v.b) / 2]; };
$('zi').addEventListener('click', () => zoomAt(1 / 1.8, ...vc(), true));
$('zo').addEventListener('click', () => zoomAt(1.8, ...vc(), true));
$('zf').addEventListener('click', () => fitAll());
svg.addEventListener('wheel', e => { e.preventDefault(); cancelAnimationFrame(anim); zoomAt(Math.exp(e.deltaY * (e.deltaMode ? 0.05 : 0.0018)), e.clientX, e.clientY); }, { passive: false });
const ptrs = new Map(); let moved = 0, pinch0 = null, vel = { x: 0, y: 0, t: 0 };
svg.addEventListener('pointerdown', e => {
  cancelAnimationFrame(anim); cancelAnimationFrame(inertia);
  svg.setPointerCapture(e.pointerId); ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); moved = 0; vel = { x: 0, y: 0, t: performance.now() };
  if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch0 = Math.hypot(a.x - b.x, a.y - b.y); }
  svg.classList.add('drag');
});
svg.addEventListener('pointermove', e => {
  const p = ptrs.get(e.pointerId); if (!p) return;
  const dx = e.clientX - p.x, dy = e.clientY - p.y;
  if (ptrs.size === 1) {
    const now = performance.now(), dt = Math.max(1, now - vel.t);
    vel = { x: .7 * (dx / dt) + .3 * vel.x, y: .7 * (dy / dt) + .3 * vel.y, t: now };
    view.cx -= dx * view.s; view.cy -= dy * view.s; moved += Math.abs(dx) + Math.abs(dy); p.x = e.clientX; p.y = e.clientY; apply();
  } else if (ptrs.size === 2) {
    p.x = e.clientX; p.y = e.clientY; const [a, b] = [...ptrs.values()];
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (pinch0) zoomAt(pinch0 / d, (a.x + b.x) / 2, (a.y + b.y) / 2);
    pinch0 = d; moved = 99; vel = { x: 0, y: 0, t: performance.now() };
  }
});
const up = e => {
  const had = ptrs.has(e.pointerId); ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch0 = null;
  if (ptrs.size) return;
  svg.classList.remove('drag');
  if (had && moved < 6 && e.type === 'pointerup') return tap(e.clientX, e.clientY);
  if (!reduce && performance.now() - vel.t < 60 && Math.hypot(vel.x, vel.y) > .15) {
    let vx = vel.x, vy = vel.y, last = performance.now();
    const step = now => {
      const dt = now - last; last = now; const k = Math.pow(.94, dt / 16);
      vx *= k; vy *= k; view.cx -= vx * dt * view.s; view.cy -= vy * dt * view.s; apply();
      if (Math.hypot(vx, vy) > .02) inertia = requestAnimationFrame(step);
    };
    inertia = requestAnimationFrame(step);
  }
};
svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);

function tap(px, py) {
  const m = toMap(px, py), lim = 18 * view.s;
  let best = null, bd = lim;
  for (const s of S) { if (s.m === 'b' && view.s >= 6) continue; const d = dist(s, m); if (d < bd) { bd = d; best = s; } }
  if (best) return stopPop(best);
  const st = nearestStreet(m.x, m.y), rm = reachAt(m);
  openPop(m.x, m.y, `<div class="hd"><span class="ic">${ico('pin')}</span><div><h3>${st ? esc(st) : 'Punto del mapa'}</h3><div class="sub">${rm != null ? `Llegas en unos <b>${Math.round(rm)} min</b> desde ${esc(reachOrigin().n)}` : 'Punto elegido en el mapa'}</div></div></div>`,
    { x: m.x, y: m.y, n: st || 'Punto del mapa', street: st });
}
function stopPop(s) {
  const t = s.m === 't';
  openPop(s.x, s.y, `<div class="hd"><span class="ic ${t ? 't' : 'b'}">${ico(t ? 'tram' : 'bus')}</span><div><h3>${esc(s.n)}</h3><div class="sub">${t ? 'Parada de tranvía' : 'Parada de bus · poste ' + esc(s.id)}</div></div></div>
    <div class="lines">${stopLines[s.i].map(badgeI).join('')}</div>${rtA(s)}`, placeFromStop(s));
}
let pop = null;
function openPop(x, y, html, place) {
  closePop();
  pop = { x, y, place, el: document.createElement('div') };
  pop.el.className = 'pop'; pop.el.setAttribute('role', 'dialog');
  pop.el.innerHTML = `<button class="x" aria-label="Cerrar">${ico('x')}</button>${html}
    ${picking ? `<div class="row one"><button class="b-d" data-w="d">${ico(picking)}Guardar como ${FAVN[picking]}</button></div>`
    : `<div class="row"><button class="b-o" data-w="o">Desde aquí</button><button class="b-d" data-w="d">Hasta aquí</button></div>
    <div class="savefav">Guardar como <button data-sf="casa">${ico('casa')}Casa</button><button data-sf="trabajo">${ico('trabajo')}Trabajo</button></div>
    <div class="savefav more2"><button data-pa="near">${ico('near')}Paradas cerca</button><button data-pa="reach">${ico('reach')}¿Hasta dónde llego?</button></div>`}`;
  pop.el.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('x')) return closePop();
    if (b.dataset.pa) { const p = pop.place; closePop(); if (b.dataset.pa === 'near') showNearby(p); else { state.reachFrom = p; tab(3); if (mq.matches) sheetTo('half'); reachFit(); } return; }
    if (b.dataset.sf) { const k = b.dataset.sf, p = pop.place; saveFav(k, p); closePop(); if (!state.o && !state.d) renderHome(); toast(`${FAVN[k]} guardado: ${p.n}`); return; }
    if (b.dataset.w) setPlace(b.dataset.w, pop.place, true);
  });
  document.body.appendChild(pop.el); placePop();
  const pt = toScr(x, y), v = vis();
  if (pt.x < v.l || pt.x > v.r || pt.y < v.t + 40 || pt.y > v.b) flyTo(x, y, view.s);
}
function placePop() {
  if (!pop) return;
  const p = toScr(pop.x, pop.y), w = pop.el.offsetWidth, h = pop.el.offsetHeight, v = vis();
  let t = p.y - h - 20; if (t < v.t) t = p.y + 20;
  pop.el.style.left = Math.max(v.l, Math.min(v.r + 50 - w, p.x - w / 2)) + 'px';
  pop.el.style.top = Math.max(v.t, Math.min(Math.max(v.t, v.b - h), t)) + 'px';
}
function closePop() { if (pop) { pop.el.remove(); pop = null; } }
addEventListener('keydown', e => { if (e.key === 'Escape') { if (picking && !pop) endPick(); closePop(); } });
let toastT = 0;
function toast(msg) {
  let el = $('toast'); if (!el) { el = document.createElement('div'); el.id = 'toast'; el.className = 'toast'; el.setAttribute('role', 'status'); document.body.appendChild(el); }
  el.textContent = msg; el.style.bottom = mq.matches ? (innerHeight - sheetTop() + 14) + 'px' : ''; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2600);
}

// pins: built once per change, repositioned on every frame
function pinEl(x, y, inner) { return `<g data-x="${x}" data-y="${y}"><g class="drop">${inner}</g></g>`; }
function drawPins() {
  let h = '';
  if (state.tab === 1 && state.opts.length) {
    const r = state.opts[state.sel];
    for (const l of r.legs) if (l.t === 'ride') for (const s of [S[l.p.si[l.bi]], S[l.p.si[l.ai]]])
      h += pinEl(s.x, s.y, `<circle r="7.5" style="fill:var(--card);stroke:${lineColor(l.p)};stroke-width:4"/>`);
  }
  const fv = favs();
  for (const k of FAVK) if (fv[k] && !(state.d && state.d.fav === k) && !(state.o && state.o.fav === k))
    h += pinEl(fv[k].x, fv[k].y, `<circle r="13" fill="#fff" style="filter:drop-shadow(0 2px 4px rgba(0,0,0,.3))"/><circle r="10.5" fill="#3949ab"/><g transform="translate(-7 -7) scale(.58)" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${IC[k]}</g>`);
  if (state.tab === 3 && state.reachFrom) h += pinEl(state.reachFrom.x, state.reachFrom.y, `<circle r="11" fill="#fff" style="filter:drop-shadow(0 2px 4px rgba(0,0,0,.35))"/><circle r="7" fill="#0e3d7e"/><circle r="2.6" fill="#fff"/>`);
  if (state.o && !state.o.live) h += pinEl(state.o.x, state.o.y, `<circle r="11" fill="#fff" style="filter:drop-shadow(0 2px 4px rgba(0,0,0,.35))"/><circle r="7" fill="#121418"/><circle r="2.6" fill="#fff"/>`);
  if (state.d && !state.d.live) h += pinEl(state.d.x, state.d.y, `<path d="M0 0C-3-9-14-14-14-25a14 14 0 0 1 28 0c0 11-11 16-14 25z" fill="#e1251b" stroke="#fff" stroke-width="2.5" style="filter:drop-shadow(0 3px 5px rgba(0,0,0,.3))"/><circle cy="-25" r="5" fill="#fff"/>`);
  $('gPins').innerHTML = h; updatePins();
}
function updatePins() {
  const md = me && $('gMe').querySelector('.medot'); if (md) md.setAttribute('transform', `translate(${me.x} ${me.y}) scale(${view.s})`);
  for (const g of $('gPins').children) g.setAttribute('transform', `translate(${g.dataset.x} ${g.dataset.y}) scale(${view.s})`);
}
function drawRoute() {
  const g = $('gRoute'); g.innerHTML = '';
  const on = state.opts.length && state.tab === 1;
  wrap.classList.toggle('focus', !!(on || (state.tab === 2 && state.line)));
  if (on) {
    const r = state.opts[state.sel]; let delay = 0;
    for (const l of r.legs) {
      if (l.t === 'walk') {
        if (l.m < 5) continue;
        g.appendChild(line(`M${l.from.x} ${l.from.y}L${l.to.x} ${l.to.y}`, 'var(--walk)', 3.2, { 'stroke-dasharray': '0.1 7', class: 'leg', style: `animation-delay:${delay}s` }));
      } else {
        const d = pathOf(l.p.g.slice(l.bi, l.ai));
        const grp = mk('g', { class: 'leg', style: `animation-delay:${delay}s` });
        grp.appendChild(line(d, 'var(--card)', 11)); grp.appendChild(line(d, lineColor(l.p), 6.5));
        g.appendChild(grp);
      }
      delay += .12;
    }
  }
  drawPins(); runVehicle();
}
function fitRoute() {
  if (!state.opts.length) return;
  const pts = [state.o, state.d];
  for (const l of state.opts[state.sel].legs) if (l.t === 'ride') l.p.si.slice(l.bi, l.ai + 1).forEach(i => pts.push(S[i]));
  const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
  fitBox(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), 36);
}
function drawLine(fit) {
  const g = $('gHi'); g.innerHTML = '';
  wrap.classList.toggle('focus', !!state.line);
  if (!state.line) return;
  const ps = P.filter(p => p.l + p.m === state.line), p = ps[Math.min(state.dir, ps.length - 1)], c = lineColor(p);
  const d = pathOf(p.g), dots = p.si.map(i => `M${S[i].x} ${S[i].y}h.01`).join('');
  const grp = mk('g', { class: 'leg' });
  grp.appendChild(line(d, 'var(--card)', 11)); grp.appendChild(line(d, c, 6.5));
  grp.appendChild(line(dots, c, 12)); grp.appendChild(line(dots, 'var(--card)', 5.5));
  g.appendChild(grp);
  if (fit) { const xs = p.si.map(i => S[i].x), ys = p.si.map(i => S[i].y); fitBox(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), 30); }
}

// ---------- bottom sheet (mobile) ----------
const sheet = $('sheet');
let sheetPos = 'peek', sheetH = 0, sheetY = 0, sheetMoved = false;
function snaps() { return { full: 0, half: Math.max(0, sheetH - Math.round(H * .5)), peek: Math.max(0, sheetH - 236) }; }
function sheetTop() { return mq.matches ? H - (sheetH - sheetY) : H; }
function layoutSheet() {
  const sb = $('search').getBoundingClientRect().bottom;
  sheetH = Math.round(H - sb - 12);
  sheet.style.setProperty('--sheet-h', sheetH + 'px');
  document.documentElement.style.setProperty('--ctrl-top', (sb + 10) + 'px');
  setSheetY(snaps()[sheetPos]);
}
function setSheetY(y) {
  sheetY = y; sheet.style.setProperty('--y', y + 'px');
  $('body').style.paddingBottom = mq.matches ? (y + 28) + 'px' : '';
  $('ctrl').style.opacity = mq.matches && sheetTop() < $('search').getBoundingClientRect().bottom + 110 ? '0' : '';
}
function sheetTo(pos) { if (!mq.matches) return; sheetPos = pos; setSheetY(snaps()[pos]); setTimeout(placePop, 420); }
{
  let y0 = 0, s0 = 0, lastY = 0, lastT = 0, v = 0, id = null;
  const g = $('grab');
  g.addEventListener('pointerdown', e => { if (!mq.matches) return; id = e.pointerId; y0 = lastY = e.clientY; s0 = sheetY; lastT = performance.now(); v = 0; sheetMoved = false; });
  g.addEventListener('pointermove', e => {
    if (e.pointerId !== id) return;
    const dy = e.clientY - y0;
    if (!sheetMoved && Math.abs(dy) > 6) { sheetMoved = true; g.setPointerCapture(id); sheet.classList.add('dragging'); }
    if (!sheetMoved) return;
    const now = performance.now(); v = (e.clientY - lastY) / Math.max(1, now - lastT); lastY = e.clientY; lastT = now;
    setSheetY(Math.max(0, Math.min(sheetH - 90, s0 + dy)));
  });
  const end = e => {
    if (e.pointerId !== id) return; id = null;
    if (!sheetMoved) { if (e.target.closest('.handle') || e.target === g) sheetTo(sheetPos === 'peek' ? 'half' : sheetPos === 'half' ? 'full' : 'peek'); return; }
    sheet.classList.remove('dragging');
    const proj = sheetY + v * 220, sn = snaps();
    sheetTo(Object.keys(sn).reduce((a, b) => Math.abs(sn[b] - proj) < Math.abs(sn[a] - proj) ? b : a));
    setTimeout(() => sheetMoved = false, 50);
  };
  g.addEventListener('pointerup', end); g.addEventListener('pointercancel', end);
}
mq.addEventListener('change', () => { sheet.style.removeProperty('--y'); $('body').style.paddingBottom = ''; size(); });

// ---------- nearby stops ----------
function showNearby(p) {
  state.near = p; tab(1);
  const list = S.map(s => ({ s, d: dist(s, p) })).filter(x => x.d <= 450).sort((a, b) => a.d - b.d).slice(0, 12);
  const rows = list.map(({ s, d }) => {
    const pats = P.filter(q => q.si.includes(s.i) && q.si[q.si.length - 1] !== s.i && (!q.night || $('nt').checked || NIGHT_ONLY));
    const dirs = pats.map(q => `<span class="dirl">${badgeI(q)}<span>${esc(q.to)}</span></span>`).join('');
    return `<li><button data-near="${s.i}"><span class="ic ${s.m === 't' ? 't' : 'b'}">${ico(s.m === 't' ? 'tram' : 'bus')}</span><span class="nn"><b>${esc(s.n)}</b><small>${fmtM(d * DETOUR)} · ${fmtMin(walkMin(d))} a pie${s.m === 'b' ? ' · poste ' + esc(s.id) : ''}</small></span></button><div class="dirs">${dirs || '<span class="dirl">Final de línea</span>'}</div>${rtA(s)}</li>`;
  }).join('');
  $('p1').innerHTML = `<div class="nearv fade"><button class="backl" data-nearback="1">${ico('back')}Volver</button>
    <h2>Paradas cerca</h2><p class="sub2">${esc(p.n)}</p>
    ${list.length ? `<ol class="nearl">${rows}</ol>` : '<p class="empty">No hay paradas a menos de 450 m.</p>'}</div>`;
  drawNearRing();
  const xs = list.map(x => x.s.x).concat(p.x), ys = list.map(x => x.s.y).concat(p.y);
  fitBox(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), 50);
  if (mq.matches) sheetTo('half');
}
function drawNearRing() {
  const g = $('gNear'); g.innerHTML = '';
  if (!state.near) return;
  g.innerHTML = `<circle cx="${state.near.x}" cy="${state.near.y}" r="450" class="nearc"/>`;
}

// ---------- share a trip ----------
function tripText(r) {
  const L = [`De ${state.o.n} a ${state.d.n}`, `${Math.round(r.total)} min · salida ${clockR(r, 0)}, llegada ~${clockR(r, r.total)}`, ''];
  let t = 0, n = 1;
  for (const l of r.legs) {
    if (l.t === 'walk') { if (l.m >= 20 || (l.start && l.end)) L.push(`${n++}. Camina ${fmtMin(l.min)} (${fmtM(l.m * DETOUR)}) hasta ${l.end ? 'el destino' : l.to.n}`); t += l.min; }
    else {
      const p = l.p, b = S[p.si[l.bi]], a = S[p.si[l.ai]], board = t + l.wait, k = l.ai - l.bi;
      L.push(`${n++}. Coge ${p.m === 't' ? 'el tranvía L1' : 'el bus ' + p.l} dirección ${p.to} en ${b.n} (hacia las ${clockR(r, board)})`);
      L.push(`   Bájate en ${a.n} tras ${k} ${k === 1 ? 'parada' : 'paradas'}`);
      t = board + l.min;
    }
  }
  L.push('', 'Horas estimadas: comprueba el tiempo real de la parada antes de salir.');
  return L.join('\n');
}
async function shareTrip(r) {
  if (!r) return;
  const text = tripText(r);
  if (navigator.share && !window.claude) { try { await navigator.share({ title: 'Mi trayecto en bus', text }); return; } catch (e) { if (e && e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text); toast('Trayecto copiado: pégalo donde quieras'); }
  catch (e) { openShareBox(text); }
}
function openShareBox(text) {
  closePop();
  const d = document.createElement('div'); d.className = 'sharebox'; d.setAttribute('role', 'dialog');
  d.innerHTML = `<div class="sbin"><h3>Compartir trayecto</h3><p>Selecciona el texto y cópialo.</p><textarea readonly rows="9"></textarea><button class="wok">Cerrar</button></div>`;
  d.querySelector('textarea').value = text;
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('.wok')) d.remove(); });
  document.body.appendChild(d); d.querySelector('textarea').select();
}

// ---------- vehicle running along the chosen route ----------
let vehAnim = 0;
function runVehicle() {
  cancelAnimationFrame(vehAnim); $('gVeh').innerHTML = '';
  if (reduce || nav || state.tab !== 1 || !state.opts.length) return;
  const r = state.opts[state.sel], legs = r.legs.filter(l => l.t === 'ride');
  if (!legs.length) return;
  const runs = legs.map(l => {
    const pts = []; for (const g of l.p.g.slice(l.bi, l.ai)) for (let i = 0; i < g.length; i += 2) pts.push([g[i], g[i + 1]]);
    const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return { l, pts, cum, len: cum[cum.length - 1] || 1 };
  });
  const total = runs.reduce((a, x) => a + x.len, 0), dur = Math.min(9000, Math.max(3500, total / 1.6)), pause = 900;
  const g = $('gVeh');
  g.innerHTML = `<g class="veh"><circle r="12" fill="#fff" style="filter:drop-shadow(0 2px 4px rgba(0,0,0,.35))"/><circle r="9.5" class="vb"/><g transform="translate(-6.5 -6.5) scale(.54)" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" class="vi"></g></g>`;
  const veh = g.firstChild, vb = veh.querySelector('.vb'), vi = veh.querySelector('.vi');
  let t0 = performance.now(), lastRun = -1;
  const step = now => {
    const k = ((now - t0) % (dur + pause)) / dur;
    if (k > 1) { veh.style.opacity = 0; vehAnim = requestAnimationFrame(step); return; }
    veh.style.opacity = 1;
    let d = k * total, ri = 0; while (ri < runs.length - 1 && d > runs[ri].len) d -= runs[ri++].len;
    const run = runs[ri];
    if (ri !== lastRun) { lastRun = ri; vb.style.fill = lineColor(run.l.p); vi.innerHTML = IC[run.l.p.m === 't' ? 'tram' : 'bus']; }
    let i = 1; while (i < run.cum.length - 1 && run.cum[i] < d) i++;
    const a = run.pts[i - 1], b = run.pts[i], seg = run.cum[i] - run.cum[i - 1] || 1, f = Math.min(1, Math.max(0, (d - run.cum[i - 1]) / seg));
    veh.setAttribute('transform', `translate(${a[0] + (b[0] - a[0]) * f} ${a[1] + (b[1] - a[1]) * f}) scale(${view.s})`);
    vehAnim = requestAnimationFrame(step);
  };
  vehAnim = requestAnimationFrame(step);
}

// ---------- "¿Hasta dónde llego?" (reach map) ----------
const BANDS = [10, 20, 30, 45];
let reachCache = null;
function reachOrigin() { return state.reachFrom || state.o || (me ? mePlace() : null) || favPlace('casa'); }
function reachData() {
  const o = reachOrigin(); if (!o) return null;
  nightCheck();
  const key = [Math.round(o.x), Math.round(o.y), $('mw').value, $('nt').checked, NIGHT_ONLY].join('|');
  if (!reachCache || reachCache.key !== key) reachCache = { key, o, t: reach(o, +$('mw').value, $('nt').checked || NIGHT_ONLY) };
  return reachCache;
}
function reachAt(m) {            // minutes to an arbitrary point, if the reach map is on
  if (state.tab !== 3) return null;
  const R = reachData(); if (!R) return null;
  let best = walkMin(dist(R.o, m));
  for (let i = 0; i < S.length; i++) { if (R.t[i] >= best) continue; const d = dist(S[i], m); if (d < 600) best = Math.min(best, R.t[i] + walkMin(d)); }
  return best <= 60 ? best : null;
}
function renderReach() {
  const R = reachData(), max = state.reachMax || 30;
  const g = $('gIso'); g.innerHTML = '';
  if (!R) {
    $('p3').innerHTML = `<div class="reachv fade"><h2>¿Hasta dónde llego?</h2><p class="sub2">Elige un punto de partida: escríbelo en «Desde», o toca el mapa y pulsa «¿Hasta dónde llego?».</p></div>`;
    return;
  }
  const bands = BANDS.filter(b => b <= max), counts = bands.map(b => 0);
  const circ = (x, y, r) => `M${(x - r).toFixed(0)} ${y.toFixed(0)}a${r.toFixed(0)} ${r.toFixed(0)} 0 1 0 ${(2 * r).toFixed(0)} 0a${r.toFixed(0)} ${r.toFixed(0)} 0 1 0 ${(-2 * r).toFixed(0)} 0`;
  const k = WALK / DETOUR;
  for (let bi = bands.length - 1; bi >= 0; bi--) {
    const T = bands[bi]; let d = circ(R.o.x, R.o.y, Math.min(T * k, +$('mw').value + 300));
    for (let i = 0; i < S.length; i++) if (R.t[i] < T) d += circ(S[i].x, S[i].y, Math.min(550, (T - R.t[i]) * k));
    g.appendChild(mk('path', { d, class: 'b' + bi, 'fill-rule': 'nonzero' }));
  }
  for (let i = 0; i < S.length; i++) { const bi = bands.findIndex(b => R.t[i] < b); if (bi >= 0) counts[bi]++; }
  let acc = 0;
  const rows = bands.map((b, i) => { acc += counts[i]; return `<li><span class="sw b${i}"></span><span>Hasta <b>${b} min</b></span><span class="cnt">${acc} paradas</span></li>`; }).join('');
  $('p3').innerHTML = `<div class="reachv fade">
    <h2>¿Hasta dónde llego?</h2><p class="sub2">Desde <b>${esc(R.o.n)}</b>, en bus, tranvía y andando${NIGHT_ONLY ? ' (de madrugada, solo búhos)' : ''}.</p>
    <div class="wseg rseg" role="radiogroup" aria-label="Tiempo máximo">${[10, 20, 30, 45].map(b => `<button role="radio" data-rm="${b}" aria-checked="${b === max}">${b} min</button>`).join('')}</div>
    <ol class="rleg">${rows}</ol>
    <p class="note">Toca cualquier punto del mapa para ver cuánto tardarías en llegar. Estimación con la espera media de cada línea${state.when && state.when.mode !== 'now' ? ' y la hora elegida' : ''}.</p>
    ${state.reachFrom ? `<button class="backl" data-rreset="1">${ico('back')}Volver a usar mi origen</button>` : ''}</div>`;
  drawPins();
}
function reachFit() {
  const R = reachData(); if (!R) return;
  const T = state.reachMax || 30, pts = [R.o];
  for (let i = 0; i < S.length; i++) if (R.t[i] < T) pts.push(S[i]);
  const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
  fitBox(Math.min(...xs) - 300, Math.min(...ys) - 300, Math.max(...xs) + 300, Math.max(...ys) + 300, 20);
}
$('p3').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.rm) { state.reachMax = +b.dataset.rm; renderReach(); reachFit(); snapshot(); }
  if (b.dataset.rreset) { state.reachFrom = null; renderReach(); reachFit(); }
});

// ---------- street labels ----------
let LBL = [], lblQ = 0;
const shortName = n => n.replace(/^Calle /, 'C/ ').replace(/^Avenida /, 'Av. ').replace(/^Paseo /, 'P.º ').replace(/^Plaza /, 'Pl. ').replace(/^Camino /, 'Cno. ').replace(/^Carretera /, 'Ctra. ');
function buildLabels() {
  for (const s of ST) {
    if (s.c > 3) continue;
    const name = shortName(s.n);
    for (const g of s.g) {
      let L = 0; const seg = [];
      for (let i = 2; i < g.length; i += 2) { const d = Math.hypot(g[i] - g[i - 2], g[i + 1] - g[i - 1]); seg.push(d); L += d; }
      if (L < 110) continue;
      let acc = 0, k = 0; while (k < seg.length - 1 && acc + seg[k] < L / 2) acc += seg[k++];
      const x0 = g[2 * k], y0 = g[2 * k + 1], x1 = g[2 * k + 2], y1 = g[2 * k + 3], t = seg[k] ? (L / 2 - acc) / seg[k] : 0;
      let a = Math.atan2(y1 - y0, x1 - x0) * 180 / Math.PI; if (a > 90) a -= 180; if (a < -90) a += 180;
      LBL.push({ x: x0 + (x1 - x0) * t, y: y0 + (y1 - y0) * t, a, n: name, L, c: s.c, w: name.length * 6.1 + 8 });
    }
  }
  LBL.sort((p, q) => p.c - q.c || q.L - p.L);
}
function queueLabels() { if (!lblQ) lblQ = requestAnimationFrame(() => { lblQ = 0; renderLabels(); }); }
function renderLabels() {
  const g = $('gLabels'); if (!g) return;
  if (view.s > 3.2) { if (g.firstChild) g.innerHTML = ''; return; }
  const x0 = view.cx - W * view.s / 2, y0 = view.cy - H * view.s / 2, x1 = x0 + W * view.s, y1 = y0 + H * view.s;
  const boxes = [], seen = new Map(); let out = '', n = 0;
  for (const l of LBL) {
    if (l.x < x0 || l.x > x1 || l.y < y0 || l.y > y1) continue;
    if (l.L / view.s < l.w * 0.9) continue;                       // street too short on screen for its name
    const p = toScr(l.x, l.y), r = l.a * Math.PI / 180, hw = (Math.abs(Math.cos(r)) * l.w + Math.abs(Math.sin(r)) * 14) / 2, hh = (Math.abs(Math.sin(r)) * l.w + Math.abs(Math.cos(r)) * 14) / 2;
    const b = [p.x - hw, p.y - hh, p.x + hw, p.y + hh];
    if (boxes.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1])) continue;
    const prev = seen.get(l.n); if (prev && prev.some(q => Math.hypot(q.x - p.x, q.y - p.y) < 260)) continue;
    boxes.push(b); (prev || seen.set(l.n, []).get(l.n)).push(p);
    out += `<text transform="translate(${l.x.toFixed(1)} ${l.y.toFixed(1)}) rotate(${l.a.toFixed(1)}) scale(${view.s})" class="c${l.c}">${esc(l.n)}</text>`;
    if (++n >= 70) break;
  }
  g.innerHTML = out;
}

// ---------- "En ruta" (step-by-step navigation) ----------
let nav = null, navTimer = 0;
function navSteps(r) {
  const st = []; let t = 0;
  r.legs.forEach(l => {
    if (l.t === 'walk') {
      if (l.m >= 20 || (l.start && l.end)) st.push({ k: 'walk', t0: t, t1: t + l.min, from: l.from, target: l.to, end: !!l.end, m: l.m });
      t += l.min;
    } else {
      const p = l.p, b = S[p.si[l.bi]], a = S[p.si[l.ai]], board = t + l.wait;
      st.push({ k: 'wait', t0: t, t1: board, l, p, target: b });
      st.push({ k: 'ride', t0: board, t1: board + l.min, l, p, target: a });
      t = board + l.min;
    }
  });
  st.push({ k: 'end', t0: r.total, t1: r.total, target: state.d });
  return st;
}
function startNav() {
  const r = state.opts[state.sel]; if (!r) return;
  closePop(); box.classList.remove('on');
  nav = { r, steps: navSteps(r), i: 0, started: Date.now(), follow: true, alerted: {} };
  document.body.classList.add('navon'); $('nav').hidden = false; cancelAnimationFrame(vehAnim); $('gVeh').innerHTML = ''; $('ctrl').style.opacity = '';
  if (GEO) startGeo();
  renderNav(); navFit();
  clearInterval(navTimer); navTimer = setInterval(() => { if (nav) { navAuto(); renderNav(); } }, 15000);
  snapshot();
}
function exitNav() {
  nav = null; clearInterval(navTimer);
  document.body.classList.remove('navon'); $('nav').hidden = true; if (mq.matches) { size(); sheetTo('half'); }
  drawRoute(); fitRoute(); snapshot();
}
function navGo(d) {
  if (!nav) return;
  nav.i = Math.max(0, Math.min(nav.steps.length - 1, nav.i + d)); nav.follow = true;
  renderNav(); navFit(); snapshot();
}
function rideProgress(s) {   // index of the stop we're at along the ride (GPS, else by the clock)
  const { l, p } = s;
  if (me) {
    let bi = -1, bd = 140;
    for (let i = l.bi; i <= l.ai; i++) { const d = dist(S[p.si[i]], me); if (d < bd) { bd = d; bi = i; } }
    if (bi >= 0) return { i: bi, gps: true };
  }
  if (!state.when || state.when.mode === 'now') {
    const el = (Date.now() - nav.started) / 60000 - s.t0;
    let i = l.bi; while (i < l.ai && p.cum[i + 1] - p.cum[l.bi] <= el) i++;
    return { i, gps: false };
  }
  return { i: l.bi, gps: false };
}
function navAuto() {           // advance by itself when GPS shows the step is done
  if (!nav || !me) return;
  const s = nav.steps[nav.i];
  if (s.k === 'walk' && dist(me, s.target) < 35) return navGo(1);
  if (s.k === 'wait') { const pr = rideProgress(nav.steps[nav.i + 1]); if (pr.gps && pr.i > s.l.bi) return navGo(1); }
  if (s.k === 'ride') {
    const pr = rideProgress(s);
    if (pr.gps && s.l.ai - pr.i <= 1 && !nav.alerted[nav.i]) { nav.alerted[nav.i] = 1; try { navigator.vibrate?.([200, 100, 200]); } catch (e) {} toast(`Bájate en la próxima: ${s.target.n}`); }
    if (dist(me, s.target) < 45) { toast(`Bájate aquí: ${s.target.n}`); return navGo(1); }
  }
}
function renderNav() {
  if (!nav) return;
  const s = nav.steps[nav.i], r = nav.r, last = nav.i === nav.steps.length - 1;
  const at = min => clockR(r, min);
  let ic = '', t1 = '', t2 = '', body = '', next = 'Siguiente', alert = false;
  if (s.k === 'walk') {
    const left = me ? dist(me, s.target) : s.m;
    ic = `<span class="nic">${ico('walk')}</span>`;
    t1 = s.end ? 'Camina hasta tu destino' : `Camina hasta ${esc(s.target.n)}`;
    t2 = `${me ? 'Te quedan ' : ''}${fmtM(left * DETOUR)} · ${fmtMin(walkMin(left))}`;
    const nx = nav.steps[nav.i + 1];
    body = nx && nx.k === 'wait' ? `<p class="nb">Después coges ${badgeI(nx.p)} dirección <b>${esc(nx.p.to)}</b>.</p>${rtA(nx.target)}` : `<p class="nb">Llegada prevista a las <b>${at(r.total)}</b>.</p>`;
    next = s.end ? 'He llegado' : 'Ya estoy en la parada';
  } else if (s.k === 'wait') {
    const due = baseMs(r) + s.t1 * 60000, mins = Math.round((due - Date.now()) / 60000);
    ic = badgeI(s.p);
    t1 = `Espera el ${s.p.m === 't' ? 'tranvía' : s.p.l} dirección ${esc(s.p.to)}`;
    t2 = `En ${esc(s.target.n)}${s.target.m === 'b' ? ' · poste ' + esc(s.target.id) : ''}`;
    body = `<div class="count"><b class="num">${hm(due)}</b><span>${mins > 0 ? `paso estimado en ~${mins} min` : 'debería pasar ya'} · espera media ${fmtMin(s.l.wait)}</span></div>${rtA(s.target)}`;
    next = 'Ya he subido';
  } else if (s.k === 'ride') {
    const pr = rideProgress(s), left = s.l.ai - pr.i, p = s.p;
    alert = left <= 1;
    ic = badgeI(p);
    t1 = left <= 0 ? `Bájate aquí: ${esc(s.target.n)}` : left === 1 ? `Bájate en la próxima: ${esc(s.target.n)}` : `Bájate en ${esc(s.target.n)}`;
    t2 = left > 1 ? `Quedan ${left} paradas · ~${fmtMin(p.cum[s.l.ai] - p.cum[pr.i])}${pr.gps ? '' : ' (estimado)'}` : 'Prepárate para bajar';
    const up = p.si.slice(pr.i + 1, s.l.ai + 1).slice(0, 5);
    body = `<ol class="nstops" style="--c:${lineColor(p)}">${up.map((j, k) => `<li${p.si.indexOf(j) === s.l.ai ? ' class="off"' : ''}>${esc(S[j].n)}${p.si.indexOf(j) === s.l.ai ? '<em>Bájate</em>' : ''}</li>`).join('')}${s.l.ai - pr.i > 5 ? `<li class="more">y ${s.l.ai - pr.i - 5} más hasta tu parada</li>` : ''}</ol>`;
    next = 'Ya he bajado';
  } else {
    ic = `<span class="nic ok">${ico('flag')}</span>`;
    t1 = 'Has llegado'; t2 = esc(state.d.n);
    body = `<p class="nb">Trayecto de unos ${Math.round(r.total)} min. ¡Buen día!</p>`;
  }
  const totalT = r.total || 1;
  const segs = nav.steps.filter(x => x.k !== 'end').map((x, k) => `<span class="${x.k}${nav.steps.indexOf(x) < nav.i ? ' done' : nav.steps.indexOf(x) === nav.i ? ' cur' : ''}" style="flex:${Math.max(x.t1 - x.t0, totalT * .04)};${x.p ? `--c:${lineColor(x.p)}` : ''}"></span>`).join('');
  const remain = Math.max(0, Math.round(totalT - s.t0));
  $('navtop').className = 'navtop' + (alert ? ' alert' : '') + (s.k === 'end' ? ' done' : '');
  $('navtop').innerHTML = `${ic}<div><div class="nt1">${t1}</div><div class="nt2">${t2}</div></div>`;
  $('navcard').innerHTML = `<div class="nhd"><div><b class="big">${at(r.total)}</b><span>llegada</span></div><div class="nrem">${s.k === 'end' ? '' : `<b class="num">${remain}</b> min restantes`}</div><button class="nx" data-n="exit" aria-label="Salir del modo en ruta">${ico('x')}</button></div>
    <div class="nprog">${segs}</div>
    <div class="nbody">${body}</div>
    <div class="nbtns"><button data-n="prev" aria-label="Paso anterior"${nav.i ? '' : ' disabled'}>${ico('back')}</button>${last ? `<button class="pri" data-n="exit">Terminar</button>` : `<button class="pri" data-n="next">${next}</button>`}</div>`;
  drawNavHi();
  if (mq.matches) document.documentElement.style.setProperty('--nav-b', ($('navcard').offsetHeight + 12) + 'px');
}
function drawNavHi() {          // emphasise the current step on the map
  const g = $('gHi'); g.innerHTML = '';
  if (!nav) return;
  const s = nav.steps[nav.i];
  if (s.k === 'ride') {
    const d = pathOf(s.p.g.slice(s.l.bi, s.l.ai)), grp = mk('g', { class: 'leg' });
    grp.appendChild(line(d, lineColor(s.p), 12, { opacity: .35 })); g.appendChild(grp);
  }
  const t = s.target, c = mk('g', { class: 'navring' });
  c.innerHTML = `<circle cx="${t.x}" cy="${t.y}" r="${16 * view.s}" class="ring"/>`; g.appendChild(c);
}
function navFit() {
  if (!nav) return;
  const s = nav.steps[nav.i];
  if (me && nav.follow && s.k !== 'end') {
    const pts = [me, s.target]; const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
    return fitBox(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), 60);
  }
  let pts;
  if (s.k === 'walk') pts = [s.from, s.target];
  else if (s.k === 'ride') pts = s.p.si.slice(s.l.bi, s.l.ai + 1).map(i => S[i]);
  else pts = [s.target];
  const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
  if (pts.length === 1) return flyTo(pts[0].x, pts[0].y, 1.1);
  fitBox(Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys), 50);
}
$('nav').addEventListener('click', e => {
  const b = e.target.closest('[data-n]'); if (!b) return;
  const a = b.dataset.n;
  if (a === 'exit') exitNav(); else if (a === 'prev') navGo(-1); else navGo(1);
});
svg.addEventListener('pointerdown', () => { if (nav) nav.follow = false; });

// ---------- departure-time picker ----------
function renderWhen() {
  $('whenl').textContent = whenLabel();
  $('whenb').classList.toggle('set', !!(state.when && state.when.mode !== 'now'));
}
function openWhen() {
  const w = state.when || { mode: 'now' };
  const now = new Date(Date.now() + 10 * 60000), dt = w.t || `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  $('whenpop').innerHTML = `<div class="wseg" role="radiogroup" aria-label="Cuándo">${[['now', 'Ahora'], ['dep', 'Salir a las'], ['arr', 'Llegar antes de']].map(([m, t]) => `<button role="radio" data-m="${m}" aria-checked="${w.mode === m}">${t}</button>`).join('')}</div>
    <div class="wrow"${w.mode === 'now' ? ' hidden' : ''}><label for="wt">Hora</label><input type="time" id="wt" value="${dt}"><div class="wq">${[0, 15, 30, 60].map(m => `<button data-q="${m}">${m ? '+' + (m < 60 ? m + ' min' : '1 h') : 'Ya'}</button>`).join('')}</div></div>
    <button class="wok" data-ok="1">Listo</button>`;
  $('whenpop').classList.add('on'); $('whenpop').dataset.mode = w.mode;
}
function closeWhen(apply) {
  const p = $('whenpop');
  if (apply) {
    const m = p.dataset.mode, t = $('wt') ? $('wt').value : '';
    state.when = m === 'now' || !t ? { mode: 'now' } : { mode: m, t };
    renderWhen(); quickCache.clear();
    if (state.tab === 3) renderReach(); else if (state.o && state.d) run(true); else renderHome();
    snapshot();
  }
  p.classList.remove('on');
}
$('whenb').addEventListener('click', () => $('whenpop').classList.contains('on') ? closeWhen(false) : openWhen());
$('whenpop').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const p = $('whenpop');
  if (b.dataset.m) { p.dataset.mode = b.dataset.m; p.querySelectorAll('[data-m]').forEach(x => x.setAttribute('aria-checked', x === b)); p.querySelector('.wrow').hidden = b.dataset.m === 'now'; }
  else if (b.dataset.q) { const d = new Date(Date.now() + +b.dataset.q * 60000); $('wt').value = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; }
  else if (b.dataset.ok) closeWhen(true);
});
addEventListener('pointerdown', e => { if ($('whenpop').classList.contains('on') && !e.target.closest('#whenpop,#whenb')) closeWhen(false); });

// ---------- state across reloads ----------
function snapshot() {
  window.claude?.hot?.snapshot?.(() => ({ o: state.o, d: state.d, sel: state.sel, tab: state.tab, line: state.line, dir: state.dir, view: { ...view }, sheet: sheetPos, reachMax: state.reachMax, reachFrom: state.reachFrom, when: state.when, nav: nav ? { i: nav.i, started: nav.started } : null }));
}
addEventListener('claude:export', e => {
  if (!state.opts.length) return;
  e.detail.setRows('#p1', state.opts.map(r => ({ 'Minutos': Math.round(r.total), 'Líneas': r.legs.filter(l => l.t === 'ride').map(l => l.p.l).join(' > ') || 'a pie', 'A pie': fmtM(r.legs.filter(l => l.t === 'walk').reduce((a, l) => a + l.m, 0) * DETOUR) })));
});

async function start(saved) {
  saved = saved || {};
  $('mw').value = store.get('mw', '700'); $('nt').checked = store.get('nt', false);
  try { await load(); } catch (err) { $('ldp').textContent = '— no se pudo cargar. Recarga la página.'; return; }
  POPULAR = ['Plaza España', 'Plaza del Pilar - Murallas', 'Estación Delicias / Acceso Llegadas', 'Puerto Venecia / Teatro Malibrán', 'Campus Río Ebro', 'Romareda']
    .map(n => S.find(s => s.n === n) || S.find(s => s.n.startsWith(n))).filter(Boolean).map(placeFromStop);
  drawBase(); buildLabels();
  state.when = saved.when || { mode: 'now' }; renderWhen(); nightCheck();
  state.tab = 1; sheetPos = saved.sheet || 'peek';
  addEventListener('resize', size); size();
  if (saved.o && saved.o.live && !GEO) saved.o = null;
  if (saved.d && saved.d.live && !GEO) saved.d = null;
  if (saved.o) { state.o = saved.o; $('o').value = saved.o.n; $('oc').hidden = false; }
  if (saved.d) { state.d = saved.d; $('d').value = saved.d.n; $('dc').hidden = false; }
  if (saved.line) { state.line = saved.line; state.dir = saved.dir || 0; }
  if (state.o && state.d) {
    state.opts = options(state.o, state.d); state.sel = Math.min(saved.sel || 0, Math.max(0, state.opts.length - 1));
    renderOpts();
  } else renderHome();
  state.reachMax = saved.reachMax || 30; state.reachFrom = saved.reachFrom || null;
  tab(saved.tab === 2 || saved.tab === 3 ? saved.tab : 1);
  if (saved.view) { Object.assign(view, saved.view); apply(); }
  else if (state.opts.length) { fitAll(0); fitRoute(); }
  else { fitAll(0); }
  if (mq.matches) sheetTo(sheetPos);
  if (GEO) {
    const live = (state.o && state.o.live) || (state.d && state.d.live);
    navigator.permissions?.query({ name: 'geolocation' }).then(st => {
      if (st.state === 'granted') startGeo(() => { if (!state.o && !state.d) setPlace('o', mePlace(), true); });
      else if (live) startGeo();
    }).catch(() => { if (live) startGeo(); });
  }
  if (saved.nav && state.opts.length) { startNav(); nav.i = Math.min(saved.nav.i, nav.steps.length - 1); nav.started = saved.nav.started; renderNav(); navFit(); }
  $('ld').classList.add('out'); setTimeout(() => $('ld').remove(), 600);
}
if ('serviceWorker' in navigator && !window.claude && /^https?:$/.test(location.protocol)) addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data ?? {});
}
