'use strict';
/* Pinceles: color plano, sombra dura y tinta. Todo el arte se dibuja al cargar. */
const W = 1200, H = 675, G = 540, PX = 520, TAU = Math.PI * 2, TW = 2400;   // lienzo, suelo, x de Killa, ancho de mosaico
let g;                                              // contexto activo; sprite() lo cambia un momento

const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(lerp(v, B[i], clamp(t, 0, 1))).toString(16).padStart(2, '0')).join(''); };
const at = (stops, t) => { const f = clamp(t, 0, 1) * (stops.length - 1), i = Math.min(stops.length - 2, f | 0); return mix(stops[i], stops[i + 1], f - i); };
const ramp = (...stops) => Array.from({length:8}, (_, i) => at(stops, i / 7));      // de sombra a luz
const haze = (R, c, t) => R.map(q => mix(q, c, t));

function sprite(w, h, fn, k = 1.5){
  const c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k);
  const old = g; g = c.getContext('2d'); g.scale(k, k); fn(); g = old; c.w = w; c.h = h; return c;
}
const put = (sp, x, y) => g.drawImage(sp, x, y, sp.w, sp.h);

/* ---------- Trazos ---------- */
const pts = (...a) => { const p = new Path2D(); for (let i = 0; i < a.length; i += 2) p.lineTo(a[i], a[i + 1]); p.closePath(); return p; };
const BR = Array.from({length:5}, (_, n) => sprite(160, 48, () => {      // pincelada plana de bordes limpios
  const r = rng(900 + n), q = []; for (let k = 0; k <= 8; k++) q.push(4 + k * 19, 6 + r() * 7 + Math.abs(k - 4) ** 2 * .7); for (let k = 8; k >= 0; k--) q.push(4 + k * 19, 42 - r() * 7 - Math.abs(k - 4) ** 2 * .7);
  g.fillStyle = '#fff'; g.fill(pts(...q));
}, 2));
const SOFT = sprite(64, 64, () => { const q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, '#fff'); q.addColorStop(.4, '#ffffff80'); q.addColorStop(.7, '#ffffff26'); q.addColorStop(.94, '#ffffff00'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); }, 1);
const tints = new Map();
function tint(m, c){
  let T = tints.get(m); if (!T) tints.set(m, T = new Map());
  let s = T.get(c); if (s) return s;
  s = sprite(m.w, m.h, () => { put(m, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = c; g.fillRect(0, 0, m.w, m.h); }, 1);
  T.set(c, s); return s;
}
let brushN = 0;
function dab(c, x, y, len, wid, rot = 0, a = 1){
  g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha *= a;
  g.drawImage(tint(BR[brushN++ % 5], c), -len / 2, -wid / 2, len, wid); g.restore();
}
function glow(c, x, y, rad, a = 1, ry = rad){ g.save(); g.globalAlpha *= a; g.drawImage(tint(SOFT, c), x - rad, y - ry, rad * 2, ry * 2); g.restore(); }

/* ---------- Siluetas ---------- */
const rect = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
const ball = (c, x, y, rx, ry = rx, rot = 0) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill(); };
const line = (c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (let i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); };
const curve = (c, w, d) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(d instanceof Path2D ? d : new Path2D(d)); };
const egg = (x, y, rx, ry = rx, rot = 0) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, TAU); return p; };
// contorno orgánico: pasa cerca de los puntos, con curvas y un leve temblor de mano
function soft(a, r, amp = 0){
  const q = []; for (let i = 0; i < a.length; i += 2) q.push([a[i] + (r ? (r() - .5) * amp : 0), a[i + 1] + (r ? (r() - .5) * amp : 0)]);
  const p = new Path2D(), n = q.length, m = i => [(q[i][0] + q[(i + 1) % n][0]) / 2, (q[i][1] + q[(i + 1) % n][1]) / 2];
  p.moveTo(...m(n - 1)); for (let i = 0; i < n; i++) p.quadraticCurveTo(...q[i], ...m(i)); p.closePath(); return p;
}
// bloque de piedra con esquinas gastadas; la cima queda plana porque se pisa
function slab(x, y, w, h, r, q = 5){
  const j = () => r() * q; return pts(x + j(), y + j() * .5, x + w * .3, y, x + w * .7, y, x + w - j(), y + j() * .5, x + w, y + h * .4, x + w - j() * .7, y + h, x + j() * .7, y + h, x, y + h * .5);
}

// Color plano, una sombra de borde duro y tinta. inkW = 0 en los fondos: solo lo jugable lleva contorno.
const K = typeof THEME !== 'undefined' ? THEME.colors.ink : '#080914'; let inkW = 2.6;
function cel(ps, [c, sh], d = 4, w = inkW){                  // varias formas = una sola silueta
  if (w){ g.strokeStyle = K; g.lineWidth = w * 1.6; g.lineJoin = g.lineCap = 'round'; for (const p of ps) g.stroke(p); }
  g.fillStyle = sh; for (const p of ps) g.fill(p);
  const u = new Path2D(); for (const p of ps) u.addPath(p); g.save(); g.clip(u); g.translate(d, -d * .7); g.fillStyle = c; for (const p of ps) g.fill(p); g.restore();
}
function mass(p, [x, y, w, h], R, r, o = {}){
  const d = o.d ?? clamp(Math.min(w, h) * .2, 1.5, 26), s = o.s || 24;
  g.save(); g.clip(p); rect(R[2], x - 6, y - 6, w + 12, h + 12); g.save(); g.translate(d, -d * .6); g.fillStyle = R[5]; g.fill(p); g.clip(p);
  for (let k = 0, n = Math.min(26, w * h / (s * s * 9) | 0); k < n; k++) dab(R[r() < .6 ? 4 : 6], x + r() * w, y + r() * h, s * (1.4 + r() * 1.6), s * (.16 + r() * .2), typeof o.ang === 'function' ? o.ang(r(), r()) : o.ang ?? -.2);
  g.restore(); g.restore();
  if (o.rim && !o.flat){ g.save(); g.globalAlpha = .55; curve(o.rim, o.rw || 1.8, p); g.restore(); }
  if (inkW && !o.flat) curve(K, Math.min(inkW, 1 + Math.min(w, h) * .05), p);
}
// follaje: mata dentada en tres tonos
function foliage(x, y, w, h, R, r, n = 60, s = 16){
  const m = clamp(Math.round(n / 6), 4, 13), b = Array.from({length:m}, (_, k) => { const a = k / m * TAU + r() * .5; return [x + Math.cos(a) * w * .62, y + Math.sin(a) * h * .5, w * (.34 + r() * .16), h * (.5 + r() * .24)]; }); b.push([x, y, w * .66, h * .7]);
  const leafy = ([cx, cy, rx, ry]) => { const p = new Path2D(), q = 9, f = r(); for (let k = 0; k < q * 2; k++){ const a = (k / 2 + f) / q * TAU, z = k % 2 ? .8 : 1.12 + r() * .12; p.lineTo(cx + Math.cos(a) * rx * z, cy + Math.sin(a) * ry * z); } p.closePath(); return p; };
  const ps = b.map(leafy); if (inkW){ g.strokeStyle = K; g.lineWidth = Math.min(inkW * 2, w * .16); g.lineJoin = 'round'; ps.forEach(p => g.stroke(p)); }
  g.fillStyle = R[2]; ps.forEach(p => g.fill(p));
  for (const [c, k, dx, dy] of [[R[4], .74, .12, -.2], [R[6], .36, .24, -.42]]){ g.fillStyle = c; for (const [cx, cy, rx, ry] of b) g.fill(leafy([cx + rx * dx, cy + ry * dy, rx * k, ry * k])); }
}
function blade(c, x, y, len, bend, w){ const ex = x + bend, ey = y - len, p = new Path2D(`M${x - w} ${y}Q${x + bend * .1 - w} ${y - len * .6} ${ex} ${ey}Q${x + bend * .3 + w} ${y - len * .5} ${x + w} ${y}z`); g.fillStyle = c; g.fill(p); }
// franja tejida: triángulos y rombos escalonados
function weave(x, y, w, h, a, b){
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); rect(a, x, y, w, h); g.fillStyle = b;
  const n = h * 1.3; for (let q = x - n; q < x + w + n; q += n) g.fill(pts(q, y + h, q + n * .17, y + h * .6, q + n * .33, y + h * .6, q + n * .5, y + h * .12, q + n * .67, y + h * .6, q + n * .83, y + h * .6, q + n, y + h));
  g.restore();
}
function chakana(c, x, y, s){ const k = s / 3; g.fillStyle = c; g.fill(pts(...[[-1,-3],[1,-3],[1,-2],[2,-2],[2,-1],[3,-1],[3,1],[2,1],[2,2],[1,2],[1,3],[-1,3],[-1,2],[-2,2],[-2,1],[-3,1],[-3,-1],[-2,-1],[-2,-2],[-1,-2]].flatMap(([a, b]) => [x + a * k, y + b * k]))); }

/* ---------- Rótulos: alfabeto propio de cantos escalonados, trazado a pincel ---------- */
const GLYPH = {A:'060210304246|0444', B:'0600304142330333|3344453606', C:'4130100105163645', D:'06003042443606', E:'40000646|0333', F:'400006|0333', G:'41301001051636454323', I:'0006', J:'3035261605', K:'0006|400346', L:'000646', M:'0600234046', N:'06004640', O:'103041453616050110', P:'06003041423303', R:'06003041423303|2346', S:'413010010213334445361605', T:'0040|2026', U:'000516364540', V:'002640', Z:'00400646', 1:'112026|1636', 2:'01103041420646', 3:'0040224344361605', '!':'0004|0606', '¡':'0000|0206', ',':'1607'};
const glyph = ch => { const c = ch === 'Ó' ? 'O' : ch, s = GLYPH[c]; return s ? s.split('|').map(q => q.match(/../g).map(d => [+d[0], +d[1]])) : null; };
const glyphW = ch => { const q = glyph(ch); return q ? Math.max(...q.flat().map(p => p[0])) : 2; };
const textW = (t, s) => [...t].reduce((a, c) => a + (glyphW(c) + 1.7) * s / 6, 0) - 1.7 * s / 6;
function letters(t, x, y, s, c, hi, thick = .2){            // x, y: esquina superior izquierda; s: alto
  const u = s / 6, r = rng(t.length * 31 + s | 0);
  for (const ch of t){
    const q = glyph(ch); if (ch === 'Ó') line(c, s * thick, x + u * 2, y - u, x + u * 2.9, y - u * 1.9);
    for (const seg of q || []){
      if (seg.length === 2 && seg[0].join() === seg[1].join()){ ball(c, x + seg[0][0] * u, y + seg[0][1] * u, s * thick * .56); continue; }
      line(c, s * thick, ...seg.flatMap(([a, b]) => [x + a * u, y + b * u]));
      if (hi) for (let i = 1; i < seg.length; i++){
        const [a, b] = [seg[i - 1], seg[i]], dx = (b[0] - a[0]) * u, dy = (b[1] - a[1]) * u, d = Math.hypot(dx, dy);
        dab(hi, x + a[0] * u + dx / 2, y + a[1] * u + dy / 2 - s * thick * .2, d * 1.1, s * thick * .5, Math.atan2(dy, dx) + (r() - .5) * .04, .9);
      }
    }
    x += (glyphW(ch) + 1.7) * u;
  }
}
