'use strict';
/* Aspecto de cada tipo de obstáculo. Las medidas vienen del nivel; aquí solo se pinta.
   Código de lectura: cima clara = se pisa, halo magenta = daña, turquesa = impulsa, arbusto = frena. */
const HOT = typeof THEME !== 'undefined' ? THEME.colors.danger : '#FF2A5F', BOOST = typeof THEME !== 'undefined' ? THEME.colors.boost : '#00F5B8', propArt = new Map();
const M = 46;                                              // margen de cada sprite para lo que sobresale

function thorns(w, h, T, r, theme){                        // superficie peligrosa según el lugar
  if (theme === 'fiesta'){ glow('#ff6a3a', w / 2, -4, w * .8, .8, 46); for (let k = 0; k < w / 3; k++) dab(['#ff5a2e', '#ffb43e', '#3a1430', '#ffe28a', '#7a1f36'][r() * 5 | 0], r() * w, -r() * h * .6, 18, 10, r() * 3); for (let k = 0; k < w / 8; k++) blade(['#ff7a34', '#ffd267'][k % 2], 5 + r() * (w - 10), 0, h * (.7 + r() * .6), r() * 10 - 5, 5); return; }
  if (theme === 'nevado'){ for (let x = 4; x < w - 4; x += 13){ const k = h * (.75 + r() * .5); mass(pts(x - 9, 3, x + r() * 8 - 4, -k, x + 10, 3), [x - 9, -k, 19, k + 3], ramp('#3a3f9a', '#8fb4ee', '#ffffff'), r, {s:10, n:9, ang:-1.3}); dab(HOT, x, -k + 5, 9, 4, -1.3, .9); } return; }
  if (theme === 'mercado'){ for (let k = 0; k < w / 6; k++){ const x = r() * (w - 8) + 4, k2 = h * (.4 + r() * .7), c = CLOTH[r() * 5 | 0]; mass(pts(x - 11, 3, x - 5 + r() * 8, -k2, x + 11, 3), [x - 11, -k2, 22, k2 + 3], ramp(mix(c, T.dark, .6), c, '#ffe4b0'), r, {s:11, n:8}); } return; }
  for (let k = 0; k < w / 7; k++){ const x = 4 + r() * (w - 8), d = (r() - .5) * 46; curve(k % 3 ? mix(T.dark, T.leaf[2], .5) : T.leaf[4], 3 + r() * 2, `M${x} 3Q${x + d * .2} ${-h * 1.3} ${clamp(x + d, 0, w)} ${-h * .25 * r()}`); }
  for (let k = 0; k < w / 3.4; k++){ const x = 4 + r() * (w - 8), y = -h * (.25 + r() * .8), a = -1.57 + (r() - .5) * 1.8; g.fillStyle = r() < .45 ? HOT : T.rim; g.fill(pts(x - 2.4, y + 1, x + Math.cos(a) * 10, y + Math.sin(a) * 10, x + 2.4, y + 1)); }
}
const PAINT = {                                            // origen: borde izquierdo, a la altura de la base
  mata(w, h, T, r, th){                                    // arbusto bajo; en la nieve lleva escarcha encima
    for (let k = 0; k < 5; k++) line(K, 3, w / 2 + (k - 2) * 4, 2, w / 2 + (k - 2) * 10, -h * .5);
    foliage(w / 2, -h * .5, w * .6, h * .62, th === 'nevado' ? ramp('#2b4a4c', '#5d8a80', '#ffffff') : th === 'fiesta' ? ramp('#1c2a3a', '#3f6a54', '#b7c468') : T.leaf, r, 48, 12);
    for (let k = 0; k < 5; k++) blade(K, 4 + k * w / 5, 3, 9 + r() * 6, r() * 10 - 5, 2);
  },
  vasija(w, h, T, r, th, look){ if (th === 'nevado'){ mass(soft([-2, 4, 0, -h * .6, w * .3, -h, w * .75, -h * .94, w + 3, -h * .45, w + 2, 4], r, 5), [0, -h, w, h + 4], T.stone, r, {s:15, rim:'#ffffff'}); return; } g.save(); g.translate(w / 2, 0); g.scale(w / 58, h / 68); jarShape(T, r, look); g.restore(); },
  monolito(w, h, T, r){
    mass(soft([-6, 6, -4, -h * .5, 2, -h * .93, w * .5, -h - 5, w - 2, -h * .92, w + 5, -h * .45, w + 6, 6], r, 4), [-6, -h - 3, w + 12, h + 8], T.stone, r, {s:18, ang:1.4, rim:T.rim});
    g.globalAlpha = .9; const c = mix(HOT, T.rim, .15); curve(c, 3.5, `M${w * .28} ${-h * .72}h${w * .44}v${h * .13}h${-w * .3}v${h * .1}h${w * .16}`); for (const y of [.36, .24]) line(c, 3.5, w * .26, -h * y, w * .74, -h * y); g.globalAlpha = 1;
  },
  espinas(w, h, T, r, th){ thorns(w, h, T, r, th); },
  roca(w, h, T, r){ g.translate(w / 2, -h / 2); const q = []; for (let k = 0; k < 9; k++){ const a = k / 9 * TAU, d = .92 + r() * .28; q.push(Math.cos(a) * w * .55 * d, Math.sin(a) * h * .56 * d); } mass(soft(q), [-w * .65, -h * .65, w * 1.3, h * 1.3], T.stone, r, {s:18, rim:T.rim}); line(HOT, 2.5, -8, -12, 2, -2, -4, 8, 6, 15); },
  bloque(w, h, T, r, th){
    // Cajas de madera / mampostería dibujadas a tinta con perspectiva 2.5D estilo Extreme Pamplona
    const isCrate = h <= 90 && th !== 'nevado';
    if (isCrate){
      const cw = Math.max(46, Math.min(72, w / Math.max(1, Math.round(w / 58))));
      for (let x = 0; x < w - 2; x += cw){
        const bw = Math.min(cw, w - x), dep = 12;
        // Tapa superior en perspectiva (clara: pisable)
        const top = pts(x, -h, x + dep, -h - 8, x + bw + dep * .5, -h - 8, x + bw, -h);
        g.fillStyle = '#d9a066'; g.fill(top); curve(K, 2.4, top);
        // Frente de caja de madera con listones y sombra cel
        const face = pts(x, -h, x + bw, -h, x + bw, 2, x, 2);
        g.fillStyle = '#9c6844'; g.fill(face);
        g.fillStyle = '#754b30'; g.fillRect(x, -h + h * .55, bw, h * .45 + 2);
        curve(K, 2.6, face);
        // Marco interno y listones verticales
        g.strokeStyle = K; g.lineWidth = 2; g.strokeRect(x + 6, -h + 6, Math.max(6, bw - 12), Math.max(6, h - 12));
        for (let lx = x + 16; lx < x + bw - 10; lx += 14) line('#52321e', 1.6, lx, -h + 7, lx, -5);
        line('#e8bc82', 2.2, x + 3, -h + 2, x + bw - 3, -h + 2);
      }
      return;
    }
    stones(0, -h, w, h + (h < 40 ? 1 : 4), T, r, h < 40 ? 24 : 34);
    for (let x = 0; x < w - 12; x += 15) dab(T.cold ? '#ffffff' : T.rim, x + 9, -h + 2.5, 28, 7, 0, .92);
    line(K, 3, 0, -h, w, -h); line(T.rim, 2.5, 2, -h + 2, w - 2, -h + 2);
    if (h > 40) for (let x = 34; x < w - 30; x += 118){ g.globalAlpha = .55; chakana(T.dark, x + 9, -h / 2 + 2, 11); g.globalAlpha = 1; }
  },
  pilar(w, h, T, r){ stones(8, -h + 16, w - 16, h + 190, T, r, 34); stones(0, -h, w, 20, T, r, 26); for (let x = 0; x < w - 10; x += 14) dab(T.cold ? '#ffffff' : T.rim, x + 9, -h + 2.5, 26, 7, 0, .92); line(T.rim, 3, 2, -h + 1, w - 2, -h + 1); if (!T.cold) for (let k = 0; k < 4; k++) curve(T.leaf[2 + k], 3, `M${8 + r() * (w - 16)} ${-h + 12}q${r() * 10 - 5} 30 ${r() * 14 - 7} ${40 + r() * 50}`); const q = g.createLinearGradient(0, -h + 60, 0, 170); q.addColorStop(0, T.dark + '00'); q.addColorStop(1, T.dark); g.save(); g.globalCompositeOperation = 'source-atop'; rect(q, 0, -h + 60, w, h + 160); g.restore(); },
  techo(w, h, T, r){                                       // casa: el alero es la cima
    const back = {...T, wall:haze(T.wall, T.haze, .1)}, R = T.roof;
    mass(slab(22, -h + 26, w - 44, h - 22, r, 4), [22, -h + 26, w - 44, h - 22], back.wall, r, {s:28, ang:.04, lit:(u, v) => .1 + u * .4 + v * .25});
    for (let x = 30; x < w - 40; x += 34) dab(T.stone[2 + (r() * 4 | 0)], x + 10, -8 - r() * 6, 44, 20, 0, .9);
    for (let x = 60; x < w - 70; x += 120){ g.fillStyle = T.night ? '#ffc868' : mix(T.wall[0], T.dark, .5); g.fill(pts(x, -h * .3, x + 4, -h * .62, x + 28, -h * .62, x + 32, -h * .3)); if (T.night) glow('#ffae4a', x + 16, -h * .46, 58, .55); else line(T.wall[7], 2.5, x + 28, -h * .62, x + 32, -h * .3); }
    for (let x = 26; x < w - 26; x += 58) line(mix(T.earth[1], T.dark, .3), 6, x, -h + 24, x + 9, -h + 42);
    const z = []; for (let k = 0; k <= w / 16; k++) z.push(w + 6 - k * (w + 12) / (w / 16 | 0), -h + 33 + r() * 12);
    mass(pts(-2, -h, w + 2, -h, ...z.map((v, i) => i % 2 ? v : clamp(v, -6, w + 6))), [-6, -h, w + 12, 46], R, r, {s:24, ang:1.45, lit:(u, v) => .95 - v * .85, rim:T.rim, rw:5});
    for (let x = 0; x < w - 12; x += 16) dab(T.cold ? '#ffffff' : R[7], x + 9, -h + 3, 30, 8, 0, .95);
  },
  puente(w, h, T, r){                                      // puente de soga: tablones y barandas
    for (const x of [6, w - 14]){ mass(slab(x, -h - 58, 10, h + 62, r, 3), [x, -h - 58, 10, h + 62], haze(T.earth, T.dark, .25), r, {s:13, ang:1.57, rim:T.rim}); }
    const n = Math.max(2, Math.round(w / 170)), s = w / n;
    for (let k = 0; k < n; k++) curve(T.earth[5], 4, `M${10 + k * s * .985} ${-h - 50}q${s * .49} 34 ${s * .985} 0`);
    for (let x = 14; x < w - 8; x += 21){ const u = ((x - 10) / (s * .985)) % 1; line(T.earth[3], 2, x, -h, x, -h - 50 + 68 * u * (1 - u)); }
    for (let x = 0; x < w - 4; x += 19) mass(slab(x, -h, Math.min(18, w - x), 13, r, 3), [x, -h, 18, 13], T.earth, r, {s:11, n:9, ang:.05, rim:T.rim, rw:3});
    line(T.dark, 5, 2, -h + 15, w - 2, -h + 15); for (let x = 0; x < w; x += 12) dab(T.earth[4 + (r() * 3 | 0)], x + 4, -h + 15, 18, 7, .5);
    for (let k = 0; k < w / 40; k++) curve(T.leaf[2 + (r() * 4 | 0)], 2, `M${r() * w} ${-h + 14}q${r() * 8 - 4} 18 ${r() * 12 - 6} ${14 + r() * 30}`);
  },
};
function artOf(o, L, T){
  const look = o.id % 3, key = [o.k, o.w | 0, o.y1 - o.y0, look].join(); let a = propArt.get(key); if (a) return a;
  const h = o.k === 'pilar' ? o.y1 : o.k === 'tejido' || o.k === 'condor' ? 0 : o.y1 - Math.max(0, o.y0), deep = o.k === 'pilar' ? 190 : 12, top = o.k === 'puente' ? 70 : 24;
  a = sprite(o.w + M * 2, h + top + deep, () => { g.translate(M, h + top); PAINT[o.k](o.w, h, T, rng(o.id * 71 + 9), L.theme, look); }, 1.5); a.oy = h + top; propArt.set(key, a); return a;
}
const CLOTHS = [0, 1, 2].map(n => sprite(72, 180, () => {   // tejido: una pieza de telar con flecos
  const r = rng(60 + n), c = CLOTH, b = c[[0, 2, 4][n]]; mass(pts(0, 0, 72, 0, 72, 166, 0, 166), [0, 0, 72, 166], ramp(mix(b, '#1a1230', .5), b, mix(b, '#ffe2a8', .35)), r, {s:20, ang:1.57, n:130});
  g.globalAlpha = .92; for (let k = 0; k < 4; k++) weave(0, 14 + k * 40, 72, 17, c[(n + k + 1) % 5], c[(n + k * 2 + 3) % 5]); for (let k = 0; k < 3; k++) chakana(c[3], 36, 43 + k * 40, 8); g.globalAlpha = 1;
  for (let x = 2; x < 72; x += 5) line(c[3], 2, x, 165, x + r() * 3 - 1.5, 178);
}, 2));

const wing = sprite(150, 90, () => { const r = rng(5), R = ramp('#15121f', '#3b3448', '#9a8ea6'); for (let k = 0; k < 9; k++){ const x = 40 + k * 11; blade(R[1 + k % 4], x, 78 - k * 3, 62 + k * 2, 14 + k * 2.5, 7); } mass(new Path2D('M8 84Q20 40 70 40Q110 44 140 60Q90 86 8 84z'), [8, 40, 132, 46], R, r, {s:16, ang:-.2, rim:'#fff0c8'}); for (let k = 0; k < 7; k++) dab('#efe6da', 56 + k * 10, 62 - k, 20, 7, -.5, .9); }, 2);

function obstacle(o, x, y, S, T){                          // x, y: borde izquierdo y nivel del suelo en pantalla
  const t = S.t, base = y - Math.max(0, o.y0);
  if (o.smash && o.k !== 'tejido') return;
  if (o.act === 'hurt'){ const f = .3 + Math.sin(t * 5 + o.id) * .07, up = o.k === 'roca' ? fallAt(o, S.x, S.L.v) : 0; glow(HOT, x + o.w / 2, y - (Math.max(o.y0, 0) + Math.min(o.y1, 130)) / 2 - up, Math.max(48, o.w * .85), f * .55, 52); }
  if (o.k === 'torito'){ torito(x + 31, y, (S.x + oxAt(o, S.x, S.L.v) * -2.2) / 300, t); return; }
  if (o.k === 'roca'){
    const up = fallAt(o, S.x, S.L.v), near = clamp((S.x - o.x + 1.8 * S.L.v) / (.6 * S.L.v), 0, 1);
    glow(T.dark, x + 27, y, 26 + near * 34, near * .9, 10); if (up >= KINDS.roca.fall){ if (near > 0) for (let k = 0; k < 6; k++){ const q = mod(t * 1.7 + k / 6, 1); ball(T.stone[5], x + 4 + k * 9, y - 440 + q * q * 440, 3.2); } return; }
    const s = artOf(o, S.L, T); g.save(); g.translate(x + 27, y - 23 - up); g.rotate(up * .012); g.drawImage(s, -M - 27, 23 - s.oy, s.w, s.h); g.restore(); return;
  }
  if (o.k === 'tejido'){
    for (const q of [x - 4, x + o.w + 4]){ line(T.dark, 9, q, y, q, y - 250); line(T.earth[5], 4, q + 2, y - 2, q + 2, y - 250); ball(T.rim, q, y - 254, 6); } line(T.earth[3], 5, x - 8, y - 240, x + o.w + 8, y - 240);
    if (!o.smash){ const e = k => y - 60 + Math.sin(t * 5 + k * .45 + o.x) * 5; line(K, 5, x + 1, y - 238, x + 1, e(0), ...Array.from({length:12}, (_, k) => [x + k * 6 + 3, e(k * 2)]).flat(), x + 73, e(24), x + 73, y - 238); }
    const s = CLOTHS[o.id % 3], tear = o.smash ? .35 : 1; for (let k = 0; k < 24; k++) g.drawImage(s, k * 6, 0, 6, 360 * tear, x + k * 3, y - 238 + Math.sin(t * 5 + k * .4) * .8, 3.4, (176 + Math.sin(t * 5 + k * .45 + o.x) * 5) * tear); return;
  }
  if (o.k === 'condor'){
    const cx = x + 42, cy = y - (o.y0 + o.y1) / 2 + Math.sin(t * 6) * 4;
    if (typeof condorSprite === 'function' && condorSprite(cx, cy, t)) return;
    const f = Math.sin(t * 9), wingAt = (dx, s, a) => { g.save(); g.translate(cx + dx, cy); g.rotate(.25); g.scale(1, s * .72); g.globalAlpha = a; g.drawImage(wing, -14, -84, 150, 90); g.restore(); };
    wingAt(6, -f * .75 + .35, .75); cel([pts(cx + 18, cy - 7, cx + 62, cy - 12, cx + 54, cy, cx + 64, cy + 9, cx + 16, cy + 9), egg(cx, cy, 33, 14, .05)], ['#4c4450', '#29222c'], 4); cel([egg(cx - 28, cy, 9, 12)], ['#f3ead8', '#b3a898'], 3); cel([egg(cx - 39, cy - 2, 11, 9)], ['#cf7a64', '#93483c'], 3); g.fillStyle = '#e8b43c'; g.fill(new Path2D(`M${cx - 45} ${cy - 7}Q${cx - 66} ${cy - 6} ${cx - 60} ${cy + 9}Q${cx - 54} ${cy + 3} ${cx - 43} ${cy + 4}z`)); curve(K, 2.2, `M${cx - 45} ${cy - 7}Q${cx - 66} ${cy - 6} ${cx - 60} ${cy + 9}Q${cx - 54} ${cy + 3} ${cx - 43} ${cy + 4}`); ball(K, cx - 41, cy - 4, 2); wingAt(-6, -f, 1); return;
  }
  if (o.k === 'tambor'){
    const q = Math.max(0, 1 - (t - (o.hitT ?? -9)) * 3.4), d = Math.sin(q * 14) * q * 9; glow(BOOST, x + 32, y - 24, 92, .62 + Math.sin(t * 4) * .12, 48);
    g.fillStyle = '#141830'; g.fill(pts(x - 4, y - 24 + d, x + 6, y + 3, x + 58, y + 3, x + 68, y - 24 + d)); g.save(); g.clip(pts(x - 4, y - 24 + d, x + 6, y + 3, x + 58, y + 3, x + 68, y - 24 + d)); weave(x - 4, y - 17 + d, 74, 14, BOOST, '#a855f7'); g.restore();
    curve(K, 3, pts(x - 4, y - 24 + d, x + 6, y + 3, x + 58, y + 3, x + 68, y - 24 + d)); curve(K, 6, egg(x + 32, y - 26 + d, 39, 10)); ball('#124a52', x + 32, y - 26 + d, 39, 10); ball('#b8fff0', x + 32, y - 27.5 + d, 34, 7.5); ball(BOOST, x + 32, y - 27.5 + d, 16, 3.6); return;
  }
  if (o.k === 'toldo'){
    const top = y - o.y1, q = Math.max(0, 1 - (t - (o.hitT ?? -9)) * 3), d = 8 + Math.sin(q * 13) * q * 24, n = Math.max(4, Math.round(o.w / 30)); glow(BOOST, x + o.w / 2, top + 8, o.w * .75, .52, 54);
    for (const p of [x + 5, x + o.w - 5]){ line(T.dark, 9, p, y, p, top); line(T.rim, 2.5, p + 2, y, p + 2, top); }
    const f = u => top + 4 * d * u * (1 - u);
    for (let k = 0; k < n; k++){ const a = k / n, b = (k + 1) / n, xa = x + a * o.w, xb = x + b * o.w, c = k % 2 ? '#1a203c' : '#00c8a8'; g.fillStyle = mix(c, T.dark, .3); g.fill(new Path2D(`M${xa} ${f(a)}L${xb} ${f(b)}V${f(b) + 24}Q${(xa + xb) / 2} ${f(b) + 38 + Math.sin(t * 4 + k) * 2} ${xa} ${f(a) + 24}z`)); g.fillStyle = c; g.fill(pts(xa, f(a), xb, f(b), xb, f(b) + 15, xa, f(a) + 15)); curve(K, 2.4, `M${xa} ${f(a)}V${f(a) + 24}Q${(xa + xb) / 2} ${f(b) + 38 + Math.sin(t * 4 + k) * 2} ${xb} ${f(b) + 24}V${f(b)}`); }
    curve(K, 7, `M${x - 3} ${top}Q${x + o.w / 2} ${top + 2 * d} ${x + o.w + 3} ${top}`); curve('#b8fff0', 3.5, `M${x - 3} ${top}Q${x + o.w / 2} ${top + 2 * d} ${x + o.w + 3} ${top}`); return;
  }
  const s = artOf(o, S.L, T); if (o.act === 'hurt') glow(T.dark, x + o.w / 2, base + 1, o.w * .8, .5, 9); put(s, x - M, base - s.oy);
}

function ground(S, w, cx, gy){                             // suelo con sus huecos
  const {T} = w, cuts = [], pits = S.obs.filter(o => o.k === 'hueco' && o.x + o.w > cx - 40 && o.x < cx + W + 40); let a = -40;
  for (const o of pits){ cuts.push([a, o.x - cx]); a = o.x + o.w - cx; } cuts.push([a, W + 40]);
  if (!T.chasm) for (const o of pits){ const x = o.x - cx, q = g.createLinearGradient(0, gy, 0, H); q.addColorStop(0, mix(T.haze, T.dark, .55)); q.addColorStop(.7, T.dark); rect(q, x - 2, gy + 4, o.w + 4, H - gy); }
  for (const [x0, x1] of cuts){ if (x1 <= x0) continue; g.save(); g.beginPath(); g.rect(x0, gy - 20, x1 - x0, 220); g.clip(); tile(w.ground, cx, gy - 20); g.restore(); }
  for (const o of pits){ const x = o.x - cx; if (T.chasm) for (const p of [x - 5, x + o.w + 5]){ line(T.dark, 13, p, gy + 60, p, gy - 48); line(T.rim, 3, p + 2, gy + 50, p + 2, gy - 48); glow(HOT, p, gy - 40, 26, .55); dab(HOT, p, gy - 40, 20, 12); } else { g.save(); g.translate(x, gy); put(w.cliff, -3, 2); g.translate(o.w, 0); g.scale(-1, 1); put(w.cliff, -3, 2); g.restore(); line(HOT, 3.5, x - 3, gy, x - 3, gy + 44); line(HOT, 3.5, x + o.w + 3, gy, x + o.w + 3, gy + 44); } }
}
