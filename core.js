// ---------- utilities ----------
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/n\.?\s?º/g, ' ').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
const LON0 = -0.89, LAT0 = 41.65, KX = 111320 * Math.cos(LAT0 * Math.PI / 180), KY = 110950;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const WALK = 75, DETOUR = 1.3;               // m/min, street detour factor
const walkMin = m => m * DETOUR / WALK;
const SPEED = { b: 210, t: 320 };             // m/min incl. stops
const fmtMin = m => m < 1 ? '1 min' : Math.round(m) + ' min';
const fmtM = m => m >= 1000 ? (m / 1000).toFixed(1).replace('.', ',') + ' km' : Math.round(m / 10) * 10 + ' m';
const store = {
  get(k, d) { try { const v = localStorage.getItem('zgzbus-' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('zgzbus-' + k, JSON.stringify(v)); } catch (e) {} }
};

let NIGHT_ONLY = false; // set by the UI when the trip is in the small hours
let S = [], P = [], ST = [], SIDX = new Map(), NB = [], stopLines = [];
const state = { o: null, d: null, opts: [], sel: 0, line: null, dir: 0 };

function waitFor(p) {
  if (p.m === 't') return 4;
  if (p.night) return 15;
  if (/^(Ci|C|ES)/.test(p.l)) return 9;
  if (/^5[4-9]$/.test(p.l)) return 7;
  return 5;
}
const lineClass = p => p.m === 't' ? 't' : (p.night ? 'n' : '');
const lineColor = p => p.m === 't' ? 'var(--tram)' : (p.night ? 'var(--night)' : 'var(--red)');
const badge = p => `<span class="badge ${lineClass(p)}">${esc(p.l)}</span>`;
const rtLink = (s, p) => s.m === 't'
  ? `<a href="https://www.tranviasdezaragoza.es/" target="_blank" rel="noopener">Tiempo real del tranvía</a>`
  : `<a href="https://zaragoza-pasobus.avanzagrupo.com/frm_esquemaparadatime.php?poste=${encodeURIComponent(s.id)}" target="_blank" rel="noopener">Tiempo real en el poste ${esc(s.id)}</a>`;

// ---------- load ----------
async function load() {
  const r = await fetch('red.json');
  const reader = r.body && r.body.getReader ? r.body.getReader() : null;
  let txt;
  if (reader) {
    const chunks = []; let n = 0;
    for (;;) { const { done, value } = await reader.read(); if (done) break; chunks.push(value); n += value.length; $('ldp').textContent = Math.round(n / 1024) + ' KB'; const lb = $('ldbar'); if (lb) lb.style.width = Math.min(100, n / 4000) + '%'; }
    txt = new TextDecoder().decode(await new Blob(chunks).arrayBuffer());
  } else txt = await r.text();
  const data = JSON.parse(txt);
  S = data.stops; S.forEach((s, i) => { SIDX.set(s.id, i); s.i = i; s.k = norm(s.n + ' ' + (s.m === 'b' ? s.id : 'tranvia')); });
  P = data.patterns;
  P.forEach((p, pi) => {
    p.i = pi; p.si = p.s.map(id => SIDX.get(id));
    p.cum = [0]; for (const h of p.h) p.cum.push(p.cum[p.cum.length - 1] + h / SPEED[p.m]);
    p.len = p.h.reduce((a, b) => a + b, 0);
  });
  ST = data.streets; ST.forEach(s => {
    s.k = norm(s.n);
    let best = null, bl = -1; // midpoint of longest piece
    for (const g of s.g) { let L = 0; for (let i = 2; i < g.length; i += 2) L += Math.hypot(g[i] - g[i - 2], g[i + 1] - g[i - 1]); if (L > bl) { bl = L; best = g; } }
    const k = Math.floor(best.length / 4) * 2; s.x = best[k]; s.y = best[k + 1];
  });
  stopLines = S.map(() => []);
  P.forEach(p => p.si.forEach(i => { if (!stopLines[i].some(q => q.l === p.l)) stopLines[i].push(p); }));
  stopLines.forEach(a => a.sort((x, y) => (x.m === 't' ? -1 : 0) - (y.m === 't' ? -1 : 0) || x.l.localeCompare(y.l, 'es', { numeric: true })));
  // walking neighbours for transfers (<= 400 m)
  NB = S.map(() => []);
  for (let i = 0; i < S.length; i++) for (let j = i + 1; j < S.length; j++) {
    const d = dist(S[i], S[j]);
    if (d <= 400) { const w = walkMin(d); NB[i].push([j, w]); NB[j].push([i, w]); }
  }
}

// ---------- routing (frequency-based RAPTOR) ----------
function plan(o, d, maxWalk, night, exclude) {
  const n = S.length, K = 3, INF = 1e9;
  const arr = [], ride = [], rp = [], ap = [];
  for (let k = 0; k <= K; k++) { arr.push(new Float64Array(n).fill(INF)); ride.push(new Float64Array(n).fill(INF)); rp.push(new Array(n)); ap.push(new Array(n)); }
  for (let i = 0; i < n; i++) { const m = dist(o, S[i]); if (m <= maxWalk) { arr[0][i] = walkMin(m); ap[0][i] = m; } }
  const pats = P.filter(p => (night || !p.night) && (!NIGHT_ONLY || p.night) && !(exclude && exclude.has(p.l + p.m)));
  for (let k = 1; k <= K; k++) {
    for (const p of pats) {
      const w = waitFor(p) + (k > 1 ? 1 : 0);
      let bt = INF, bi = -1;
      for (let i = 0; i < p.si.length; i++) {
        const s = p.si[i];
        if (bi >= 0) { const t = bt + p.cum[i]; if (t < ride[k][s] - 1e-9) { ride[k][s] = t; rp[k][s] = [p, bi, i]; } }
        const a = arr[k - 1][s];
        if (a < INF) { const c = a + w - p.cum[i]; if (c < bt) { bt = c; bi = i; } }
      }
    }
    arr[k].set(ride[k]);
    for (let s = 0; s < n; s++) if (ride[k][s] < INF) for (const [j, w] of NB[s]) {
      const t = ride[k][s] + w; if (t < arr[k][j]) { arr[k][j] = t; ap[k][j] = s; }
    }
  }
  const res = [];
  for (let k = 1; k <= K; k++) {
    let best = INF, bs = -1, bw = 0;
    for (let s = 0; s < n; s++) if (ride[k][s] < INF) {
      const m = dist(S[s], d); if (m > maxWalk) continue;
      const t = ride[k][s] + walkMin(m); if (t < best) { best = t; bs = s; bw = m; }
    }
    if (bs < 0) continue;
    // reconstruct
    const legs = []; let cur = bs;
    legs.push({ t: 'walk', from: S[bs], to: d, m: bw, min: walkMin(bw), end: true });
    for (let kk = k; kk >= 1; kk--) {
      const [p, bi, ai] = rp[kk][cur];
      const b = p.si[bi];
      legs.unshift({ t: 'ride', p, bi, ai, wait: waitFor(p) + (kk > 1 ? 1 : 0), min: p.cum[ai] - p.cum[bi], m: p.h.slice(bi, ai).reduce((x, y) => x + y, 0) });
      if (kk - 1 === 0) { legs.unshift({ t: 'walk', from: o, to: S[b], m: ap[0][b], min: walkMin(ap[0][b]), start: true }); cur = b; }
      else if (arr[kk - 1][b] < ride[kk - 1][b] - 1e-9) {
        const f = ap[kk - 1][b]; const m = dist(S[f], S[b]);
        legs.unshift({ t: 'walk', from: S[f], to: S[b], m, min: walkMin(m), transfer: true }); cur = f;
      } else cur = b;
    }
    res.push({ k, total: best, legs });
  }
  return res;
}

function options(o, d) {
  const maxWalk = +$('mw').value, night = $('nt').checked || NIGHT_ONLY;
  const direct = dist(o, d), dw = walkMin(direct);
  const out = [];
  const sig = r => r.legs.filter(l => l.t === 'ride').map(l => l.p.l + l.p.m + l.p.d).join('>');
  const consider = list => {
    let bestFewer = Infinity;
    for (const r of list) {
      if (r.total < bestFewer - 2 * (r.k > 1 ? 1 : 0)) {
        if (!out.some(x => sig(x) === sig(r))) out.push(r);
      }
      bestFewer = Math.min(bestFewer, r.total);
    }
  };
  const first = plan(o, d, maxWalk, night);
  consider(first);
  // alternatives: forbid the first line of the best options, one at a time
  const score = r => r.total + 3 * (r.k - 1);
  const sorted = first.slice().sort((a, b) => score(a) - score(b));
  const ex = new Set();
  for (const r of sorted.slice(0, 2)) {
    const p = r.legs.find(l => l.t === 'ride').p; ex.add(p.l + p.m);
    consider(plan(o, d, maxWalk, night, new Set(ex)));
  }
  out.sort((a, b) => score(a) - score(b));
  let list = out.slice(0, 4);
  const best = list.length ? list[0].total : Infinity;
  if (dw <= 35 || dw < best) list.push({ k: 0, total: dw, legs: [{ t: 'walk', from: o, to: d, m: direct, min: dw, start: true, end: true }] });
  list.sort((a, b) => score(a) - score(b));
  if (dw < best - 3) list = [list.find(x => x.k === 0), ...list.filter(x => x.k)];
  return list;
}

// ---------- places & search ----------
function placeFromStop(s) { return { x: s.x, y: s.y, n: s.n + (s.m === 't' ? ' (tranvía)' : ' · poste ' + s.id), stop: s.id }; }
function nearestStreet(x, y) {
  let best = 1e18, nm = null;
  for (const s of ST) for (const g of s.g) for (let i = 0; i < g.length; i += 2) {
    const d = (g[i] - x) ** 2 + (g[i + 1] - y) ** 2; if (d < best) { best = d; nm = s.n; }
  }
  return best < 150 * 150 ? nm : null;
}
const STOPW = new Set(['de', 'del', 'la', 'las', 'los', 'el', 'y', 'a', 'en', 'calle', 'c', 'av', 'avenida', 'paseo', 'p', 'plaza', 'pl']);
function search(q) {
  const all = norm(q).split(' ').filter(Boolean); if (!all.length) return [];
  const t = all.filter(w => !STOPW.has(w)).length ? all.filter(w => !STOPW.has(w)) : all;
  const need = t.length <= 2 ? t.length : t.length - 1;
  const score = k => { let n = 0; for (const w of t) if (k.includes(w)) n++; return n; };
  const pos = k => (k.startsWith(t[0]) ? 0 : 0.5) + (k.includes(t.join(' ')) ? -0.5 : 0);
  const out = [];
  for (const s of ST) { const n = score(s.k); if (n >= need) out.push({ kind: 'Calle', n: s.n, r: (t.length - n) * 2 + pos(s.k) - 0.3 * (4 - s.c) / 4, place: { x: s.x, y: s.y, n: s.n, street: s.n } }); }
  for (const s of S) { const n = s.id === q.trim() ? t.length + 1 : score(s.k); if (n >= need) out.push({ kind: s.m === 't' ? 'Tranvía' : 'Parada', n: s.n + (s.m === 'b' ? ' · ' + s.id : ''), r: (s.id === q.trim() ? -9 : (t.length - n) * 2 + pos(s.k)) + (s.m === 't' ? -0.3 : 0.1), place: placeFromStop(s) }); }
  return out.sort((a, b) => a.r - b.r || a.n.length - b.n.length).slice(0, 9);
}

// ---------- reach: best minutes to every stop from one point (for the "¿Hasta dónde llego?" map) ----------
function reach(o, maxWalk, night) {
  const n = S.length, K = 3, INF = 1e9, best = new Float64Array(n).fill(INF);
  let prev = new Float64Array(n).fill(INF);
  for (let i = 0; i < n; i++) { const m = dist(o, S[i]); if (m <= maxWalk) { prev[i] = walkMin(m); best[i] = prev[i]; } }
  const pats = P.filter(p => (night || !p.night) && (!NIGHT_ONLY || p.night));
  for (let k = 1; k <= K; k++) {
    const ride = new Float64Array(n).fill(INF);
    for (const p of pats) {
      const w = waitFor(p) + (k > 1 ? 1 : 0); let bt = INF;
      for (let i = 0; i < p.si.length; i++) {
        const s = p.si[i];
        if (bt < INF) { const t = bt + p.cum[i]; if (t < ride[s]) ride[s] = t; }
        if (prev[s] < INF) { const c = prev[s] + w - p.cum[i]; if (c < bt) bt = c; }
      }
    }
    const next = ride.slice();
    for (let s = 0; s < n; s++) if (ride[s] < INF) for (const [j, w] of NB[s]) { const t = ride[s] + w; if (t < next[j]) next[j] = t; }
    for (let s = 0; s < n; s++) if (next[s] < best[s]) best[s] = next[s];
    prev = next;
  }
  return best;
}
