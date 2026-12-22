'use strict';
/* Bucle, cámara, efectos, interfaz y sonido. */
const $ = id => document.getElementById(id), cv = $('c'), main = cv.getContext('2d');
g = main;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const INK = '#2a1024', CREAM = '#fff3d2', GOLD = '#ffc648';

/* ---------- Efectos: tres niveles (pequeño, medio, grande) para que nada compita con un golpe ---------- */
let parts = [], trauma = 0, freeze = 0; const cam = {look:0, y:0, lag:0};
const add = o => parts.length < 260 && parts.push({vx:0, vy:0, g:0, a:0, va:0, l:.6, L:o.l || .6, ...o});     // x mundo, y altura
const rnd = (a, b) => a + Math.random() * (b - a);
function dust(x, y, n, k = 1){ const T = THEMES[S.L.theme]; for (let i = 0; i < n; i++) add({t:'dust', x:x + rnd(-10, 10), y:y + 3, vx:rnd(-90, 60) * k, vy:rnd(8, 55), s:rnd(12, 24) * k, l:rnd(.35, .7), c:T.earth[6 + (i & 1)]}); }
function shards(x, y, cols, n, k = 1){ for (let i = 0; i < n; i++) add({t:'shard', x, y, vx:rnd(-190, 330) * k, vy:rnd(60, 460) * k, g:1100, s:rnd(7, 17), a:rnd(0, 6), va:rnd(-9, 9), l:.9, c:cols[i % cols.length]}); }
function ring(x, y, c, s){ add({t:'ring', x, y, s, l:.4, c}); }
function moveParts(dt){
  trauma = Math.max(0, trauma - dt * 1.7);
  for (const q of parts){ q.x += q.vx * dt; q.y += q.vy * dt; q.vy -= q.g * dt; q.a += q.va * dt; q.l -= dt; if (q.t === 'dust'){ q.s += 34 * dt; q.vx *= 1 - 2 * dt; } }
  parts = parts.filter(q => q.l > 0);
}
function drawParts(cx, gy){
  for (const q of parts){
    const x = q.x - cx, y = gy - q.y, u = q.l / q.L;
    if (q.t === 'dust') glow(q.c, x, y, q.s, u * .75, q.s * .7);
    else if (q.t === 'ring'){ g.globalAlpha = u; g.strokeStyle = q.c; g.lineWidth = 6 * u + 1; g.beginPath(); g.ellipse(x, y, q.s * (1.25 - u), q.s * (1.25 - u) * .28, 0, 0, TAU); g.stroke(); g.globalAlpha = 1; }
    else if (q.t === 'flash'){ glow(CREAM, x, y, q.s * (1.6 - u), u * .9); for (let n = 0; n < 9; n++){ const a = n / 9 * TAU + .3, d = (1 - u) * 80 + 26; dab(n % 2 ? CREAM : HOT, x + Math.cos(a) * d, y + Math.sin(a) * d, 44 * u + 12, 13 * u + 3, a); } }
    else if (q.t === 'spark') glow(q.c, x, y, q.s * u + 2, u);
    else dab(q.c, x, y, q.s * 1.7, q.s * .8, q.a, Math.min(1, u * 2));
  }
}
function effects(e){
  const x = S.x, y = S.y, T = THEMES[S.L.theme]; SFX[e]?.();
  if (e === 'jump'){ S.jumpT = S.t; dust(x - 8, y, 4); ring(x, y, T.rim, 34); }
  if (e === 'slow'){ shards(x + 14, y + 14, [T.leaf[4], T.leaf[6], T.leaf[2]], 9, .55); }
  if (e === 'mock') S.madT = S.t + 1.3;                       // Pompón sigue furioso un momento
  if (e === 'mocked') trauma = Math.max(trauma, .3);
  if (e === 'slide') dust(x + 16, y, 7);
  if (e === 'drop'){ dust(x, y, 5); SFX.slide(); }
  if (e === 'land'){ S.landT = S.t; S.landK = clamp(-(S.fallV || 0) / 900, .5, 1.4); dust(x, y, 5 + S.landK * 5 | 0); if (S.landK > 1.1){ trauma = Math.max(trauma, .28); ring(x, y, T.rim, 60); } }
  if (e === 'tambor' || e === 'toldo'){ S.jumpT = S.t; ring(x, y, '#7ff0e6', 110); ring(x, y, CREAM, 70); for (let k = 0; k < 14; k++) add({t:'spark', x:x + rnd(-30, 30), y, vx:rnd(-80, 160), vy:rnd(120, 420), g:500, s:9, l:.6, c:k % 2 ? '#7ff0e6' : GOLD}); trauma = Math.max(trauma, .2); }
  if (e === 'corn') for (let k = 0; k < 9; k++) add({t:'spark', x:x + 12, y:y + 50, vx:rnd(-40, 330), vy:rnd(-90, 200), s:9, l:.5, c:k % 2 ? GOLD : CREAM});
  if (e === 'smash'){ shards(x - S.gap + 90, 34, [T.leaf[4], T.stone[5], T.earth[4]], 10, .7); dust(x - S.gap + 90, 0, 6, 1.6); trauma = Math.max(trauma, .24); }
  if (e === 'hit' || e === 'fall'){ add({t:'flash', x:x + 14, y:y + 52, s:80, l:.3}); shards(x, y + 40, [CREAM, HOT, T.stone[5]], 14); trauma = .75; freeze = .07; }
  if (e === 'splat'){ shards(x, y + 70, ['#b9d66a', '#e6f2a0', '#7fa344'], 18); trauma = .55; freeze = .05; }
}
function outro(dt){
  S.out += dt; S.t += dt; S.spit = null; S.inv = 0; S.y = Math.max(0, S.y - 560 * dt); S.air = S.y > 0; S.vy = -300;
  if (S.over === 'win'){ S.stum = 0; S.ox = Math.min(236, (S.ox || 0) + S.L.v * dt); S.ax = Math.min(S.gap - 120, (S.ax || 0) + S.L.v * dt * Math.max(0, 1 - S.out / 1.2)); }
  else { S.stum = 1; S.ax = Math.min(S.gap - 128, (S.ax || 0) + 60 * dt); S.bite = S.out < 1 ? Math.sin(S.out * Math.PI) : 0; if (S.out > .5 && !S.hat){ S.hat = true; shards(S.x, 80, ['#a8242a', '#fbf8f0'], 12); trauma = .6; } }
}

/* ---------- Interfaz pintada ---------- */
const COB = sprite(44, 60, () => { const r = rng(8); g.translate(22, 30); for (const s of [-1, 1]) mass(new Path2D(`M0 26Q${s * 20} 16 ${s * 15} -8Q${s * 9} 2 0 6z`), [-20, -8, 40, 34], ramp('#1f4a34', '#5f9a48', '#dcee8a'), r, {s:9}); const p = egg(0, -4, 9.500, 20); mass(p, [-10, -24, 20, 40], ramp('#b5651f', '#ffc23e', '#fff2ae'), r, {s:8, ang:0, lit:(u, v) => .3 + u * .5 + (1 - v) * .2}); g.save(); g.clip(p); for (let y = -22; y < 14; y += 5) for (let x = -7; x < 9; x += 4.500) glow('#fffbe0', x + (y / 5 & 1) * 2, y, 2.6, .9); g.restore(); }, 3);
const ICON = [sprite(50, 50, () => { g.translate(18, 29); g.scale(.38, .38); beastHead(0, 0, 0); }, 3), sprite(50, 50, () => { g.translate(25, 27); killaHead(0, 0); }, 3)];
function cob(x, y, s, rot = 0){ g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); put(COB, -22, -30); g.restore(); }
const BAR = sprite(330, 56, () => { const r = rng(12); mass(soft([4, 28, 14, 6, 90, 3, 220, 6, 316, 10, 327, 28, 312, 47, 200, 51, 80, 52, 12, 48], r, 5), [2, 2, 326, 52], ramp('#1a0c20', '#3a1a34', '#5e2c44'), r, {s:24, ang:.03, n:70}); }, 2);
const CLOTHBG = sprite(620, 735, () => {                     // estandarte tejido para pausa y resultados
  const r = rng(77), p = new Path2D('M34 -10L586 -10Q576 220 590 640L450 612L310 690L170 612L30 640Q44 220 34 -10z'); mass(p, [26, -10, 568, 702], ramp('#2a0f2a', '#7a1f3a', '#a8323e'), r, {s:52, ang:1.55, n:900, lit:(u, v) => .35 + Math.sin(u * 14) * .16 - v * .1});
  g.save(); g.clip(p); weave(0, 26, 620, 34, '#f6dfae', '#1f7f8c'); weave(0, 66, 620, 14, GOLD, '#7a1f3a'); g.save(); g.globalAlpha = .9; weave(0, 548, 620, 34, '#1f7f8c', '#f6dfae'); g.restore(); line(GOLD, 4, 58, 92, 58, 536); line(GOLD, 4, 562, 92, 562, 536); for (let y = 118; y < 530; y += 46){ chakana('#f6dfae', 58, y, 12); chakana('#f6dfae', 562, y, 12); } g.restore();
  for (let k = 0; k < 21; k++){ const u = k / 20, x = 34 + u * 552, y = 640 - 28 * Math.sin(Math.min(1, u * 4) * 1.57) * (u < .25 ? 1 : 0) + (u >= .25 && u <= .75 ? 50 - Math.abs(u - .5) * 312 : 0) - (u > .75 ? (1 - u) * 112 : 0); line(k % 2 ? GOLD : '#f6dfae', 4, x, y - 4, x + r() * 8 - 4, y + 34 + r() * 12); }
}, 1.1);
const slabArt = (R, n) => sprite(360, 74, () => mass(soft([3, 38, 10, 8, 110, 4, 250, 7, 350, 5, 357, 36, 346, 67, 230, 70, 90, 68, 9, 66], rng(n), 5), [2, 2, 356, 70], R, rng(n), {s:34, ang:.02, n:46, lit:(u, v) => .9 - v * .5}), 2);
const paper = [];                                            // conserva las telas ya decodificadas: el panel cae sin espera
for (const [k, c] of [['--tela', CLOTHBG], ['--tinta', slabArt(ramp('#c98a34', '#f0c060', '#ffeaa8'), 5)], ['--tinta2', slabArt(ramp('#f0a040', '#ffdc78', '#fffbe0'), 6)]]) { const url = c.toDataURL(); $('game').style.setProperty(k, `url(${url})`); const im = new Image(); im.src = url; im.decode(); paper.push(im); }

function hud(){
  const L = S.L, T = THEMES[L.theme], low = S.en < 25;
  put(BAR, 22, 18); cob(52, 45, .82, .25);
  for (let k = 0; k < 12; k++){ const f = clamp(S.en / 100 * 12 - k, 0, 1), x = 88 + k * 19.500, y = 46 + Math.sin(k * 1.3) * 1.5; ball('#12081a', x, y, 8, 10.500); if (f > 0){ ball(low ? '#ff5a4e' : k % 2 ? '#ffb52e' : '#ffcb4e', x, y, 7 * f, 9.500 * f); ball('#fff6cc', x + 2, y - 4, 2.2 * f, 2.8 * f); } }
  { const c = S.mockCd, p = new Path2D('M360 42Q360 26 379 26Q398 26 398 42Q398 56 384 57L374 66L374 57Q360 56 360 42z'); curve(INK, 6, p); g.fillStyle = c ? '#6d4a5e' : CREAM; g.fill(p);      // grosería lista
    if (c){ g.save(); g.clip(p); g.fillStyle = '#b99a78'; const h = 40 * (1 - c / MOCK_WAIT); g.fillRect(358, 66 - h, 42, h); g.restore(); }
    g.save(); g.fillStyle = INK; g.font = '900 21px Georgia,serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('#!', 379, 42); g.restore(); }
  // quipu: cuerda con un nudo por zona
  const x0 = 440, x1 = 850, at = u => [lerp(x0, x1, u), 40 + Math.sin(u * Math.PI) * 11], cord = new Path2D(); for (let k = 0; k <= 30; k++) cord.lineTo(...at(k / 30)); curve(INK, 11, cord); curve('#e9c98a', 4.500, cord);
  for (let k = 0; k <= S.zones.length; k++){ const u = k < S.zones.length ? S.zones[k].x / S.len : 1, [x, y] = at(u), done = S.x / S.len >= u; line(INK, 7, x, y, x, y + 21); line(done ? GOLD : '#b99a78', 3, x, y, x, y + 21); ball(INK, x, y + 8, 7, 6); ball(done ? GOLD : '#b99a78', x, y + 8, 4.500, 3.800); }
  const f = clamp(S.x / S.len, 0, 1), [ax, ay] = at(Math.max(-.03, f - S.gap / 400 * .11 - .012)), [kx, ky] = at(f); ball(INK, ax, ay, 17); ball('#d8b27a', ax, ay, 14.500); put(ICON[0], ax - 25, ay - 25); ball(INK, kx, ky, 17); ball('#e8b45a', kx, ky, 15); put(ICON[1], kx - 25, ky - 25);
  // estrellas en juego y mazorcas
  g.save(); g.translate(W - 22, 18); g.scale(-.66, 1); put(BAR, 0, 0); g.restore(); const n = starsFor(S.hits);
  for (let k = 0; k < 3; k++){ chakana(INK, W - 208 + k * 33, 46, 17); chakana(k < n ? GOLD : '#6d4a5e', W - 208 + k * 33, 46, 12.500); }
  cob(W - 100, 46, .66, .2); g.font = '700 23px "Palatino Linotype",Palatino,Georgia,serif'; g.fillStyle = CREAM; g.fillText(S.got, W - 82, 54);
  if (S.gap < 200 && !S.over) glow('#e0203c', 0, H * .6, 520, (200 - S.gap) / 80 * (.4 + Math.sin(S.t * 9) * .1), 460);      // Pompón encima
  const big = (s, y, z, a) => { const w = textW(s, z); g.globalAlpha = a; letters(s, W / 2 - w / 2, y + 3, z, INK, null, .34); letters(s, W / 2 - w / 2, y, z, '#f0b548', CREAM); g.globalAlpha = 1; };
  if (S.t < 0){ const u = mod(S.t, 1); big(capital(L.name), 104, 62, Math.min(1, (S.t + COUNT) * 4)); big(String(Math.ceil(-S.t)), 226 - (1 - Math.min(1, u * 6)) * 20, 120 + (1 - Math.min(1, u * 6)) * 40, Math.min(1, (1 - u) * 5)); }
  else if (S.t < .8 && !S.over) big('¡CORRE!', 92, 96, Math.min(1, (.8 - S.t) * 4));
}
const capital = t => t.toUpperCase(), starsFor = h => h === 0 ? 3 : h <= 2 ? 2 : 1;

/* ---------- Escena ---------- */
function camera(dt){
  const k = r => 1 - Math.exp(-dt * r); S.lag *= 1 - k(7); S.dy *= 1 - k(20);
  cam.look += ((S.sprint ? 46 : 0) - cam.look) * k(3); cam.y += (Math.max(0, S.y - 90) * .42 - cam.y) * k(S.air ? 2.5 : 5);
  const bx = S.x - S.gap + (S.ax || 0); let up = 0; S.leap = false;          // Pompón trepa las estructuras y salta los huecos
  for (const o of S.obs){ if (o.x > bx + 120) break; if (o.k === 'bloque' && bx + 90 > o.x && bx - 60 < o.x + o.w) up = Math.max(up, o.y1); if (o.k === 'hueco' && bx + 100 > o.x && bx - 100 < o.x + o.w){ up = Math.max(up, 90); S.leap = true; } }
  S.by = (S.by || 0) + (up - (S.by || 0)) * k(6);
}
function draw(){
  const k = cv.width / W, w = world(S.L), {T} = w, cx = S.x - PX - cam.look - S.lag, gy = G + cam.y, end = S.len - cx, st = calm ? 0 : trauma * trauma;
  g = main; g.setTransform(k, 0, 0, k, 0, 0); g.globalAlpha = 1; backdrop(w, cx, cam.y, S.t);
  g.save(); if (st) g.translate(Math.sin(S.t * 71) * 15 * st, Math.sin(S.t * 97) * 11 * st);
  // el orden da la profundidad: casas y bloques, suelo, resto
  const near = S.obs.filter(o => o.x - cx < W + 260 && o.x + o.w - cx > -260);
  if (end < W + 300) tambo(end + 90, gy, T, w);
  for (const o of near) if ('techo puente bloque'.includes(o.k)) obstacle(o, o.x - cx, gy, S, T);
  ground(S, w, cx, gy);
  for (const o of near) if (o.k === 'pilar') obstacle(o, o.x - cx, gy, S, T);
  for (const o of near) if (!'techo puente bloque pilar hueco mata'.includes(o.k)) obstacle(o, oxAt(o, S.x, S.L.v) - cx, gy, S, T);
  for (const c of S.corn){ const x = c.x - cx, y = gy - c.y + Math.sin(S.t * 4 + c.x) * 5; if (!c.got && x > -40 && x < W + 40){ glow(GOLD, x, y, 44, .55); cob(x, y, .78, Math.sin(S.t * 2.4 + c.x) * .28); } }
  const px = PX + cam.look + S.lag, ax = px - S.gap + (S.ax || 0), ky = gy - S.y + S.dy, by = gy - (S.by || 0);
  const scene = f => { if (S.intro?.[f] && S.x < 900){ g.save(); g.translate(-cx - PX, gy); S.intro[f](S.t + COUNT); g.restore(); } };       // la escena de entrada se queda atrás al correr
  scene('back');
  if (S.over !== 'lose' && !S.hide) alpaca(S, ax, by);
  if (!S.clip && !(S.t < 0 && S.slide)) shadow(px + (S.ox || 0), cx, gy, T);
  if (S.over !== 'win' || (S.ox || 0) < 236){ g.save(); if (S.clip){ const [x, y, w, h] = S.clip; g.beginPath(); g.rect(x, gy + y, w, h); g.clip(); } killa(S, px + (S.ox || 0), ky); g.restore(); }
  scene('front');
  for (const o of near) if (o.k === 'mata') obstacle(o, o.x - cx, gy, S, T);      // delante: tapa las piernas
  if (S.over === 'lose') alpaca(S, ax, by);
  if (S.spit && S.spit.wait <= 0){ const x = px - S.spit.d, y = gy - 71 + Math.sin(S.t * 20) * 4; glow('#d7f08a', x, y, 58, .7); for (let n = 0; n < 7; n++) dab(n % 2 ? '#a9c95a' : '#e9f7ae', x - n * 11, y + Math.sin(S.t * 30 + n) * 4, 38 - n * 3, 22 - n * 2.4, 0, 1 - n * .1); }
  drawParts(cx, gy);
  if (S.sprint) for (let n = 0; n < 9; n++){ const q = mod(S.t * 1700 + n * 233, 900); dab(CREAM, px + 190 - q, ky - 8 - n * 14, 150, 5 + n % 3 * 3, 0, .4); }
  g.restore();
  for (let n = 0; n < (T.cold ? 80 : 30); n++){                 // aire: polen, brasas, luciérnagas o nieve
    const z = 1 + n % 4, s = T.cold ? 1 : T.night ? -1 : .25, x = mod(n * 197 - cx * .22 * z - S.t * 26 * z * (T.cold ? 2.5 : 1), W + 40) - 20, y = mod(n * 97 + S.t * s * (26 + z * 20) + Math.sin(S.t + n) * 14, H); glow(T.mote, x, y, T.cold ? z * 2.4 : z * 2.6 + 2, T.cold ? .9 : .45 + Math.sin(S.t * 3 + n) * .35);
  }
  for (let n = Math.floor((cx * 1.35 - 500) / 1150); n < (cx * 1.35 + W) / 1150; n++) if (n > 0){ const x = n * 1150 + jit(n) * 420 - cx * 1.35; put(w.fore[n & 1], x, H - 212 + jit(n + 9) * 60 + cam.y); }
  put(w.lens, 0, 0); hud();
}
const jit = n => Math.abs(Math.sin(n * 127.1) * 43758.5) % 1;
function shadow(px, cx, gy, T){ let f = 0; for (const o of S.obs){ if (o.x > S.x + 20) break; if (o.act !== 'hurt' && o.act !== 'gap' && S.x > o.x && S.x < o.x + o.w && o.y1 <= S.y + 2) f = Math.max(f, o.y1); if (o.act === 'gap' && S.x > o.x && S.x < o.x + o.w && !f) return; } const h = S.y - f; glow(T.dark, px, gy - f + 2, 42 - h * .06, clamp(.85 - h / 330, .15, .85), 8); }
let tamboArt;
function tambo(x, y, T, w){                                    // meta: la casa de postas
  if (tamboArt?.w0 !== w){ tamboArt = sprite(420, 400, () => { g.translate(210, 380); g.scale(1.25, 1.25); PROPS.casa[2](T, rng(6)); }); tamboArt.w0 = w; }
  put(tamboArt, x - 60, y - 376); glow(GOLD, x + 150, y - 50, 90, .75); line(T.dark, 9, x - 60, y, x - 60, y - 250); line(GOLD, 3, x - 58, y, x - 58, y - 250);
  const f = n => Math.sin(S.t * 7 + n) * 6, p = new Path2D(`M${x - 58} ${y - 248}Q${x - 20} ${y - 262 + f(0)} ${x + 34} ${y - 246 + f(1)}L${x + 14} ${y - 214 + f(1)}L${x + 36} ${y - 182 + f(1)}Q${x - 20} ${y - 196 + f(0)} ${x - 58} ${y - 180}z`); g.fillStyle = '#c8323c'; g.fill(p); g.save(); g.clip(p); weave(x - 60, y - 224, 110, 18, '#f6dfae', '#1f7f8c'); g.restore();
}

/* ---------- Portada: la cordillera como mapa ---------- */
const TRAIL = [[150, 452], [372, 398], [606, 436], [838, 344], [1042, 232]];
let mapBg, mapOn;
const mapRun = {...newRun(0), t:0, v:370};
function paintMap(){
  const T = {...THEMES.terrazas, sky:['#3b2a66', '#a8507a', '#f59a68', '#ffdf9e'], sun:[770, 300, 62, '#fff4cf'], haze:'#f7b98a', rim:'#ffe6a8', dark:'#1f1638', far:ramp('#7a4f86', '#c97c88', '#ffd2a0'), mid:ramp('#4a3270', '#94587e', '#f0a27e'), near:ramp('#2c2154', '#5a3a66', '#c87a68'), snow:1}, r = rng(42);
  inkW = 0; mapBg = sprite(W, H, () => {
    const sk = sprite(W, H, () => skyLayer(T, r), 1), far = sprite(TW, H, () => peaks(T, T.far, r, 6, 260, 470, 1), 1), mid = sprite(TW, H, () => peaks(T, T.mid, r, 8, 150, 270, 0), 1); put(sk, 0, 0); put(far, -520, 10); put(mid, -300, 62);
    const M2 = {...T, ...Object.fromEntries(['leaf', 'stone', 'earth', 'wall', 'roof'].map(k => [k, haze(T[k], '#7a3f6e', .4)]))};
    const mini = (fn, D, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); fn(D, r); g.restore(); };
    const isle = (x, y, w) => { const p = soft([x - w * 2.6, H + 60, x - w * 1.5, y + 84, x - w * .8, y + 12, x - w * .3, y - 8, x + w * .4, y - 9, x + w * .9, y + 6, x + w * 1.5, y + 80, x + w * 2.6, H + 60], r, 8); mass(p, [x - w * 2.4, y - 10, w * 4.8, H - y], haze(T.near, '#c0607e', .12 + (482 - y) / 560), r, {s:36, n:420, ang:u => u < .5 ? -.5 : .5, rim:T.rim, rw:2, lit:(u, v) => .7 - v * .9 + u * .25}); };
    const road = new Path2D(`M-20 520Q60 480 ${TRAIL[0]}Q270 380 ${TRAIL[1]}Q490 440 ${TRAIL[2]}Q740 430 ${TRAIL[3]}Q930 300 ${TRAIL[4]}`);
    isle(1060, 262, 150); mini(MARKS.portada, M2, 1120, 262, .3); isle(850, 372, 150); mini(MARKS.glaciar, {...M2, haze:'#d9b6d8'}, 885, 384, .2); isle(610, 462, 165); mini(MARKS.puenteviejo, M2, 660, 462, .36); isle(372, 426, 160); mini(MARKS.pueblo, M2, 420, 428, .3); isle(140, 482, 170); mini(MARKS.andenes, M2, 215, 474, .3);
    curve(K, 13, road); curve('#ffd98a', 5, road);
    const f = x => 588 + Math.sin(x / 190) * 9, p = new Path2D(); p.moveTo(-70, H + 70); for (let x = -70; x < W + 70; x += 12) p.lineTo(x, f(x)); p.lineTo(W + 70, H + 70); mass(p, [-70, 575, W + 140, 170], ramp('#140e2c', '#352048', '#6a3a58'), r, {s:38, ang:.04, rim:T.rim, rw:5, lit:(u, v) => .8 - v});
    for (let x = 0; x < W; x += 7) blade(['#1f1438', '#4a2a50', '#d98a62'][r() * 2.3 | 0], x, f(x) + 6, 8 + r() * 17, r() * 14 - 5, 2);
    const D = {...T, ...Object.fromEntries(['leaf', 'stone', 'earth', 'wall', 'roof'].map(k => [k, haze(T[k], '#1f1438', .72)]))}; mini(PROPS.agave[2], D, 60, 640, 1.2); mini(PROPS.agave[2], D, 1130, 636, 1.35);
    const v = g.createLinearGradient(0, 0, 640, 300); v.addColorStop(0, '#2a1450d0'); v.addColorStop(1, '#2a145000'); rect(v, 0, 0, W, H);
  }, 1.6);
  inkW = 2.6; const node = R => sprite(92, 92, () => { glow('#1a0c20', 46, 48, 45, .9); mass(egg(46, 46, 33), [13, 13, 66, 66], R, r, {s:18, n:40, ang:(u, v) => Math.atan2(v - .5, u - .5) + 1.57, lit:(u, v) => .8 - v * .6}); g.strokeStyle = '#ffe6a8'; g.lineWidth = 3; g.setLineDash([9, 5]); g.beginPath(); g.arc(46, 46, 28, 0, TAU); g.stroke(); }, 2);
  mapOn = [node(ramp('#2a1a3c', '#4c3458', '#7a5670')), node(ramp('#7a1f3a', '#d8343c', '#ff9a5e'))];
}
function drawMap(t){
  if (!mapBg) paintMap();
  const k = cv.width / W; g = main; g.setTransform(k, 0, 0, k, 0, 0); g.globalAlpha = 1; put(mapBg, 0, 0);
  TRAIL.forEach(([x, y], i) => { const open = !i || stars[i - 1]; if (open && !stars[i]) glow(GOLD, x, y, 74 + Math.sin(t * 3) * 8, .75); put(mapOn[open ? 1 : 0], x - 46, y - 46); });
  for (let n = 0; n < 26; n++) glow('#ffe2a0', mod(n * 197 + t * (8 + n % 5 * 5), W), mod(n * 97 - t * (5 + n % 4 * 4), H), 4 + n % 4 * 2, .4 + Math.sin(t * 2 + n) * .3);
  Object.assign(mapRun, {t, x:t * 330}); 
  g.save(); g.translate(1012, 600); g.scale(.72, .72); glow('#1f1638', 0, 2, 44, .8, 8); killa(mapRun, 0, 0); g.restore(); g.save(); g.translate(822, 604); g.scale(.56, .56); alpaca(mapRun, 0, 0); g.restore();
}

/* ---------- Sonido ---------- */
let ac, out, hiss, muted = false;
function audio(){
  if (ac) return ac.resume();
  ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createDynamicsCompressor(); out.connect(ac.destination);
  hiss = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
function env(node, t, vol, at){ const v = ac.createGain(); v.gain.setValueAtTime(.0001, at); v.gain.exponentialRampToValueAtTime(vol, at + .008); v.gain.exponentialRampToValueAtTime(.0001, at + t); node.connect(v).connect(out); node.start(at); node.stop(at + t); }
function beep(f, t = .1, type = 'triangle', vol = .05, to = f, wait = 0){
  if (!ac || muted) return; const o = ac.createOscillator(), n = ac.currentTime + wait; o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(to, n + t); env(o, t, vol, n);
}
function noise(t, vol, hz, q = .8){                            // golpe seco, polvo, tela
  if (!ac || muted) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = hiss; f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = q; s.connect(f); const v = ac.createGain(), n = ac.currentTime; v.gain.setValueAtTime(vol, n); v.gain.exponentialRampToValueAtTime(.0001, n + t); f.connect(v).connect(out); s.start(n, Math.random() * .2, t);
}
const SFX = {
  mock:() => { [330, 262, 330, 196].forEach((f, n) => beep(f, .11, 'sawtooth', .07, f * .8, n * .12)); noise(.3, .08, 500); }, mocked:() => { beep(120, .5, 'sawtooth', .12, 60); beep(660, .2, 'triangle', .08, 1320, .1); },
  count:() => beep(440, .16, 'triangle', .12), go:() => { beep(880, .35, 'triangle', .13); beep(440, .35, 'sine', .08); },
  tambor:() => { beep(130, .4, 'sine', .3, 55); noise(.12, .12, 400); beep(520, .3, 'triangle', .05, 1040); }, toldo:() => { noise(.2, .16, 900); beep(300, .3, 'sine', .12, 760); },
  slide:() => noise(.38, .12, 700), slow:() => { noise(.22, .14, 2600); noise(.3, .08, 1500); },
  jump:() => { noise(.1, .07, 1400); beep(330, .16, 'triangle', .07, 640); }, land:() => { noise(.09, .1 * (S.landK || 1), 260); beep(110, .1, 'sine', .1, 60); },
  hit:() => { noise(.22, .25, 500); beep(170, .28, 'sawtooth', .06, 55); }, fall:() => { noise(.3, .18, 300); beep(480, .45, 'triangle', .1, 70); }, corn:() => { beep(784, .14, 'triangle', .08); beep(1175, .2, 'sine', .06, 1175, .06); },
  warn:() => { beep(740, .1, 'square', .03); beep(740, .14, 'square', .03, 740, .16); }, spit:() => noise(.25, .18, 1800), splat:() => { noise(.25, .25, 700); beep(140, .25, 'sine', .1, 50); }, smash:() => { noise(.18, .13, 340); beep(80, .16, 'sine', .12, 40); },
  win:() => [523, 659, 784, 1047].forEach((f, n) => { beep(f, .3, 'triangle', .1, f, n * .11); beep(f / 2, .4, 'sine', .07, f / 2, n * .11); }), lose:() => { beep(330, .8, 'triangle', .11, 82); noise(.5, .1, 200); },
};
// melodía al azar sobre una pentatónica; cada nivel tiene su tono y su pulso
const SCALE = [1, 1.189, 1.335, 1.498, 1.782, 2, 2.378]; let beatT = 0, beatN = 0, note = 3;
function music(dt){
  if ((beatT -= dt) > 0) return;
  const root = [220, 247, 196, 185, 220][S.i]; beatT += [.2, .185, .2, .19, .165][S.i];
  if (beatN % 4 === 0) beep(95, .16, 'sine', .15, 45); if (beatN % 2) noise(.04, .025, 5200);
  if (beatN % 16 === 0) beep(root / 2, .9, 'sine', .06); if (S.gap < 200 && beatN % 2 === 0) beep(70, .1, 'sine', .14, 48);
  if (beatN % 8 !== 7 && Math.random() < .7){ note = clamp(note + (Math.random() * 5 | 0) - 2, 0, 6); beep(root * SCALE[note], .26, 'triangle', .05); beep(root * SCALE[note] * 2, .12, 'sine', .015); }
  beatN++;
}

/* ---------- Menús y controles ---------- */
let S = newRun(0), mode = 'menu', held = 'play', stars = [];
try { const a = JSON.parse(localStorage.getItem('killa')); if (Array.isArray(a)) stars = a.map(n => Math.min(3, Math.max(0, n | 0))); } catch {}
const inp = {j:false, d:false, s:false, b:false, jump:false, duck:false, mock:false};

function heading(text, size, two){                            // rótulo a pincel; el texto real queda para lectores de pantalla
  const lines = two ? text.split('|') : [text], w = Math.max(...lines.map(l => textW(l, size))) + size * .5, h = lines.length * size * 1.45 + size * .35;
  const c = sprite(w, h, () => lines.forEach((l, i) => { const x = two ? size * .25 : (w - textW(l, size)) / 2, y = size * (.38 + i * 1.45); letters(l, x, y + size * .05, size, INK, null, .34); letters(l, x, y, size, '#f0a838', CREAM); }), 2);
  $('title').replaceChildren(c, text.replace('|', ' ')); c.style.width = w / 12 + 'cqw';
}
function panel(title, msg, buttons, map){
  $('panel').className = map ? 'map' : ''; heading(title, map ? 78 : 40, map); $('msg').textContent = msg;
  $('btns').replaceChildren(...buttons.map(([label, fn, sub, off]) => {
    const b = document.createElement('button'); b.textContent = label; b.disabled = !!off; b.onclick = fn;
    if (sub){ const s = document.createElement('small'); s.textContent = sub; b.append(s); }
    return b;
  }));
  $('panel').hidden = false; ($('btns').querySelector('button:enabled') || document.body).focus();
}
function menu(){
  mode = 'menu';
  panel('¡CORRE, KILLA!', 'Lleva el mensaje al tambo antes de que te alcance Pompón. ↑ o espacio: saltar. ↓: deslizarse o bajar de un techo. →: correr más; gasta energía y las mazorcas la recargan. ←: hacerle una grosería (se acerca, pero te da energía). P: pausa. M: sonido.',
    LEVELS.map((L, i) => { const off = i && !stars[i - 1]; return [String(i + 1), () => start(i), L.name + ' ' + (off ? '(cerrado)' : '★'.repeat(stars[i] || 0) + '☆'.repeat(3 - (stars[i] || 0))), off]; }), true);
  [...$('btns').children].forEach((b, i) => { b.style.left = TRAIL[i][0] / W * 100 + '%'; b.style.top = TRAIL[i][1] / H * 100 + '%'; });
}
function start(i){
  audio(); S = newRun(i); parts = []; trauma = freeze = 0; Object.assign(cam, {look:0, y:0}); inp.j = inp.d = inp.s = inp.b = inp.jump = inp.duck = inp.mock = false; $('panel').hidden = true; document.activeElement.blur();
  mode = 'load'; const n = capital(S.L.name), w = textW(n, 90); g = main; const k = cv.width / W; g.setTransform(k, 0, 0, k, 0, 0); g.globalAlpha = 1; rect('#120d1c', 0, 0, W, H); letters(n, W / 2 - w / 2, H / 2 - 45, 90, '#f0b548', CREAM);
  setTimeout(() => { const L = S.L, T = world(L).T; for (const o of S.obs) if (PAINT[o.k]) artOf(o, L, T); introStart(); mode = 'intro'; }, 40);     // pinta todo antes de correr, sin tirones
}
function pause(){
  if (mode === 'pause'){ mode = held; $('panel').hidden = true; }
  else if (mode === 'play' || mode === 'intro'){ held = mode; mode = 'pause'; panel('PAUSA', 'Pompón también está tomando aire.', [['Seguir', pause], ['Reiniciar', () => start(S.i)], ['Niveles', menu]]); }
}
function finish(){
  mode = 'end'; const food = `Mazorcas: ${S.got} de ${S.corn.length}.`;
  if (S.over === 'lose') return panel('¡TE ALCANZÓ!', 'Pompón se comió el mensaje. Corre más cuando tengas energía y busca las rutas altas: guardan más mazorcas.', [['Reintentar', () => start(S.i)], ['Niveles', menu]]);
  const n = starsFor(S.hits), last = S.i === LEVELS.length - 1;
  stars[S.i] = Math.max(stars[S.i] || 0, n);
  try { localStorage.setItem('killa', JSON.stringify(stars)); } catch {}
  panel(last ? '¡ENTREGADO!' : '¡AL TAMBO!', `${'★'.repeat(n)}${'☆'.repeat(3 - n)}  Golpes: ${S.hits}. ${food}` + (last ? ' El mensaje decía: «Por favor, devuelvan a mi alpaca».' : ''),
    [...(last ? [] : [['Siguiente nivel', () => start(S.i + 1)]]), ['Repetir', () => start(S.i)], ['Niveles', menu]]);
}

const KEYS = {ArrowUp:'j', Space:'j', KeyW:'j', ArrowDown:'d', KeyS:'d', ArrowRight:'s', KeyD:'s', ArrowLeft:'b', KeyA:'b'};
const press = k => { if (k === 'j' && !inp.j) inp.jump = true; if (k === 'd' && !inp.d) inp.duck = true; if (k === 'b' && !inp.b) inp.mock = true; inp[k] = true; };
addEventListener('keydown', e => {
  if (e.code === 'KeyM') muted = !muted;
  if (e.code === 'KeyP' || e.code === 'Escape') pause();
  if ((mode === 'play' || mode === 'intro') && KEYS[e.code]){ e.preventDefault(); if (!e.repeat) press(KEYS[e.code]); }
});
addEventListener('keyup', e => { if (KEYS[e.code]) inp[KEYS[e.code]] = false; });
addEventListener('blur', () => { if (mode === 'play' || mode === 'intro') pause(); });
for (const b of document.querySelectorAll('[data-k]')){
  b.onpointerdown = e => { e.preventDefault(); press(b.dataset.k); };
  b.onpointerup = b.onpointercancel = b.onpointerleave = () => inp[b.dataset.k] = false;
}
new ResizeObserver(() => { cv.width = Math.min(1920, Math.round(cv.clientWidth * devicePixelRatio)); cv.height = Math.round(cv.width * 9 / 16); if (mode === 'menu') drawMap(0); else if (mode !== 'load') draw(); }).observe(cv);

let last = 0, acc = 0;
function frame(now){
  const dt = clamp((now - last) / 1000, 0, .05); last = now;
  if (mode === 'play'){
    if (freeze > 0) freeze -= dt;
    else for (acc += dt; acc >= 1 / 120; acc -= 1 / 120){ if (S.air) S.fallV = S.vy; step(S, inp, 1 / 120); }
    for (const e of S.ev.splice(0)) effects(e);
    if (!S.air && Math.random() < dt * (S.sprint ? 34 : 9)) dust(S.x - 14, S.y, 1, .7);
    if (S.slide > 0 && Math.random() < dt * 60) dust(S.x + 34, S.y, 1);
    if (S.slow && Math.random() < dt * 22) shards(S.x + 10, S.y + 18, [THEMES[S.L.theme].leaf[4], THEMES[S.L.theme].leaf[6]], 1, .4);
    if (Math.random() < dt * 18) dust(S.x - S.gap + rnd(-90, 80), S.by || 0, 1, 1.6);
    camera(dt); moveParts(dt); music(dt); draw();
    if (S.over){ mode = 'outro'; S.out = 0; SFX[S.over](); }
  } else if (mode === 'intro'){
    if (introStep(dt)){ mode = 'play'; acc = 0; inp.jump = inp.duck = inp.mock = false; }
    const by = S.by; camera(dt); cam.y = 0; if (mode === 'intro' && by) S.by = by;
    if (!S.still && !S.hide && Math.random() < dt * 18) dust(S.ax - S.gap + rnd(-90, 80), 0, 1, 1.6);
    moveParts(dt); draw();
  } else if (mode === 'outro'){
    outro(dt); camera(dt); moveParts(dt); draw();
    if (S.out > 1.9) finish();
  } else if (mode === 'menu') drawMap(now / 1000);
  requestAnimationFrame(frame);
}
menu(); requestAnimationFrame(frame);
