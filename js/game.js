'use strict';
/* Bucle, cámara, efectos Game Feel, HUD Cyberpunk, menús y sonido.
   La simulación física y balance viven intactos en js/sim.js y js/levels.js. */
const $ = id => document.getElementById(id), cv = $('c'), main = cv.getContext('2d');
g = main;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const C = THEME.colors;
const INK = C.ink, CREAM = C.text, GOLD = C.gold;

/* ---------- Efectos visuales y Game Feel ---------- */
let parts = [], floats = [], trauma = 0, freeze = 0;
const ui = { en: 40, cornPop: 0, hitFlash: 0, boostFlash: 0, hitColor: C.danger };
const cam = { look: 0, y: 0, lag: 0 };

const add = o => parts.length < 300 && parts.push({ vx: 0, vy: 0, g: 0, a: 0, va: 0, l: .6, L: o.l || .6, ...o });
const rnd = (a, b) => a + Math.random() * (b - a);
function popup(text, x, y, color = C.primary, size = 22) {
  if (floats.length < 18) floats.push({ text, x, y, color, size, l: .85, L: .85 });
}
function dust(x, y, n, k = 1) {
  const T = THEMES[S.L.theme];
  for (let i = 0; i < n; i++) add({ t: 'dust', x: x + rnd(-10, 10), y: y + 3, vx: rnd(-90, 60) * k, vy: rnd(8, 55), s: rnd(10, 20) * k, l: rnd(.32, .62), c: i % 3 ? T.earth[6] : T.rim });
}
function shards(x, y, cols, n, k = 1) {
  for (let i = 0; i < n; i++) add({ t: 'shard', x, y, vx: rnd(-210, 340) * k, vy: rnd(70, 470) * k, g: 1120, s: rnd(6, 15), a: rnd(0, 6), va: rnd(-10, 10), l: .82, c: cols[i % cols.length] });
}
function ring(x, y, c, s) { add({ t: 'ring', x, y, s, l: .42, c }); }

function moveParts(dt) {
  trauma = Math.max(0, trauma - dt * 1.85);
  ui.en += (S.en - ui.en) * (1 - Math.exp(-dt * 12));
  ui.cornPop = Math.max(0, ui.cornPop - dt * 4.5);
  ui.hitFlash = Math.max(0, ui.hitFlash - dt);
  ui.boostFlash = Math.max(0, ui.boostFlash - dt);
  for (const q of parts) {
    q.x += q.vx * dt; q.y += q.vy * dt; q.vy -= q.g * dt; q.a += q.va * dt; q.l -= dt;
    if (q.t === 'dust') { q.s += 32 * dt; q.vx *= 1 - 2 * dt; }
  }
  parts = parts.filter(q => q.l > 0);
  for (const f of floats) { f.y += 42 * dt; f.l -= dt; }
  floats = floats.filter(f => f.l > 0);
}

function drawParts(cx, gy) {
  for (const q of parts) {
    const x = q.x - cx, y = gy - q.y, u = q.l / q.L;
    if (q.t === 'dust') glow(q.c, x, y, q.s, u * .65, q.s * .65);
    else if (q.t === 'ring') {
      g.save();
      g.globalAlpha = u;
      g.strokeStyle = q.c;
      g.lineWidth = 5 * u + 1;
      g.beginPath();
      g.ellipse(x, y, q.s * (1.28 - u), q.s * (1.28 - u) * .28, 0, 0, TAU);
      g.stroke();
      g.restore();
    } else if (q.t === 'flash') {
      glow(C.text, x, y, q.s * (1.55 - u), u * .88);
      for (let n = 0; n < 10; n++) {
        const a = n / 10 * TAU + .25, d = (1 - u) * 86 + 24;
        dab(n % 2 ? C.primary : C.danger, x + Math.cos(a) * d, y + Math.sin(a) * d, 42 * u + 10, 10 * u + 2.5, a);
      }
    } else if (q.t === 'spark') {
      glow(q.c, x, y, q.s * u + 3, u * .95);
      ball(C.text, x, y, Math.max(1.5, q.s * u * .35));
    } else {
      dab(q.c, x, y, q.s * 1.65, q.s * .72, q.a, Math.min(1, u * 2));
    }
  }
  for (const f of floats) {
    const x = f.x - cx, y = gy - f.y, u = f.l / f.L;
    g.save();
    g.globalAlpha = Math.min(1, u * 2.2);
    g.font = `800 ${f.size}px ${THEME.fonts.hud}`;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.shadowColor = f.color;
    g.shadowBlur = 12;
    g.fillStyle = C.ink;
    g.fillText(f.text, x + 1.5, y + 1.5);
    g.fillStyle = f.color;
    g.fillText(f.text, x, y);
    g.restore();
  }
}

function effects(e) {
  const x = S.x, y = S.y, T = THEMES[S.L.theme];
  SFX[e]?.();
  if (e === 'jump') { S.jumpT = S.t; dust(x - 8, y, 5); ring(x, y, C.primary, 40); }
  if (e === 'slow') { shards(x + 14, y + 14, [T.leaf[4], T.leaf[6], C.boost], 9, .55); }
  if (e === 'mock') S.madT = S.t + 1.3;
  if (e === 'mocked') {
    trauma = Math.max(trauma, .32);
    ring(x, y + 48, C.secondary, 82);
    for (let k = 0; k < 10; k++) add({ t: 'spark', x, y: y + 52, vx: rnd(-140, 180), vy: rnd(30, 220), s: 10, l: .5, c: k % 2 ? C.secondary : C.primary });
    popup('BURLA +35', x, y + 115, C.secondarySoft, 22);
  }
  if (e === 'slide') { dust(x + 16, y, 7); for (let k = 0; k < 4; k++) add({ t: 'spark', x: x + 14, y: y + 4, vx: rnd(-120, -20), vy: rnd(20, 90), s: 6, l: .35, c: C.primary }); }
  if (e === 'drop') { dust(x, y, 5); SFX.slide(); }
  if (e === 'land') {
    S.landT = S.t; S.landK = clamp(-(S.fallV || 0) / 900, .5, 1.4);
    dust(x, y, 5 + S.landK * 5 | 0);
    if (S.landK > 1.05) { trauma = Math.max(trauma, .26); ring(x, y, C.primary, 66); }
  }
  if (e === 'tambor' || e === 'toldo') {
    S.jumpT = S.t;
    ring(x, y, C.boost, 120);
    ring(x, y, C.text, 72);
    for (let k = 0; k < 16; k++) add({ t: 'spark', x: x + rnd(-30, 30), y, vx: rnd(-90, 180), vy: rnd(140, 440), g: 520, s: 10, l: .58, c: k % 2 ? C.boost : C.primary });
    trauma = Math.max(trauma, .22);
    ui.boostFlash = THEME.fx.boostFlash;
    popup('IMPULSO', x, y + 95, C.boost, 22);
  }
  if (e === 'corn') {
    ui.cornPop = 1;
    for (let k = 0; k < 11; k++) add({ t: 'spark', x: x + 12, y: y + 50, vx: rnd(-50, 340), vy: rnd(-90, 220), s: 10, l: .48, c: k % 2 ? C.gold : C.primary });
    popup('+25 EN', x + 12, y + 92, C.gold, 20);
  }
  if (e === 'warn') {
    popup('↓ ¡AGÁCHATE!', x + 30, y + 132, C.dangerSoft, 24);
  }
  if (e === 'smash') {
    shards(x - S.gap + 90, 34, [C.danger, T.stone[5], C.primary], 12, .75);
    dust(x - S.gap + 90, 0, 6, 1.6);
    trauma = Math.max(trauma, .24);
  }
  if (e === 'hit' || e === 'fall') {
    add({ t: 'flash', x: x + 14, y: y + 52, s: 84, l: .3 });
    shards(x, y + 40, [C.text, C.danger, C.primary], 16);
    trauma = .72; freeze = .07;
    ui.hitFlash = THEME.fx.hitFlash; ui.hitColor = C.danger;
  }
  if (e === 'splat') {
    shards(x, y + 70, [C.spit, C.spitCore, C.danger], 18);
    trauma = .55; freeze = .05;
    ui.hitFlash = THEME.fx.hitFlash; ui.hitColor = C.spit;
  }
}

function outro(dt) {
  S.out += dt; S.t += dt; S.spit = null; S.inv = 0; S.y = Math.max(0, S.y - 560 * dt); S.air = S.y > 0; S.vy = -300;
  if (S.over === 'win') {
    S.stum = 0;
    S.ox = Math.min(236, (S.ox || 0) + S.L.v * dt);
    S.ax = Math.min(S.gap - 120, (S.ax || 0) + S.L.v * dt * Math.max(0, 1 - S.out / 1.2));
  } else {
    S.stum = 1;
    S.ax = Math.min(S.gap - 128, (S.ax || 0) + 60 * dt);
    S.bite = S.out < 1 ? Math.sin(S.out * Math.PI) : 0;
    if (S.out > .5 && !S.hat) { S.hat = true; shards(S.x, 80, [C.danger, C.primary], 14); trauma = .6; }
  }
}

/* ---------- Piezas de HUD & Coleccionables (Cyberpunk Neón) ---------- */
const COB = sprite(44, 60, () => {
  g.translate(22, 30);
  // Célula de energía Neo-Maíz: núcleo dorado brillante con pétalos holo-cian
  for (const s of [-1, 1]) {
    const leaf = new Path2D(`M0 24Q${s * 18} 14 ${s * 14} -8Q${s * 8} 4 0 8z`);
    g.fillStyle = '#0c3b4c'; g.fill(leaf);
    curve(C.primary, 2, leaf);
  }
  const core = egg(0, -4, 9.5, 19);
  const gr = g.createLinearGradient(-8, -22, 10, 16);
  gr.addColorStop(0, '#fff9d6'); gr.addColorStop(.45, C.gold); gr.addColorStop(1, '#d97706');
  g.fillStyle = gr; g.fill(core);
  curve('#fff4c2', 1.8, core);
  g.save(); g.clip(core);
  for (let y = -18; y < 12; y += 5.5) for (let x = -5; x < 7; x += 4.5) glow('#ffffff', x + (y / 5.5 & 1) * 1.8, y, 2.3, .88);
  g.restore();
}, 3);
function cob(x, y, s, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); put(COB, -22, -30); g.restore(); }

function chamferRect(x, y, w, h, cut = 10) {
  const p = new Path2D();
  p.moveTo(x + cut, y);
  p.lineTo(x + w, y);
  p.lineTo(x + w, y + h - cut);
  p.lineTo(x + w - cut, y + h);
  p.lineTo(x, y + h);
  p.lineTo(x, y + cut);
  p.closePath();
  return p;
}

function drawHudCard(x, y, w, h, borderCol = C.border, cut = 10) {
  const p = chamferRect(x, y, w, h, cut);
  g.fillStyle = C.surface;
  g.fill(p);
  g.strokeStyle = borderCol;
  g.lineWidth = 1.6;
  g.stroke(p);
  // línea superior de acento
  g.fillStyle = borderCol;
  g.fillRect(x + cut + 4, y, Math.min(48, w * .3), 2);
}

function hud() {
  const L = S.L, low = S.en < 25, pct = clamp(ui.en / 100, 0, 1);

  // 1. Superior-Izquierda: Energía + Enfriamiento de Burla
  drawHudCard(22, 18, 286, 48, low ? C.danger : C.border, 10);
  // Icono de energía
  glow(low ? C.danger : C.gold, 46, 42, 18, .45);
  cob(46, 42, .56, .2);
  // Barra de energía minimalista y segmentada
  const bx = 70, by = 33, bw = 180, bh = 18;
  g.fillStyle = 'rgba(7, 8, 15, 0.85)';
  g.fillRect(bx, by, bw, bh);
  if (pct > 0.01) {
    const fillW = Math.max(4, bw * pct);
    const barCol = low ? C.danger : C.primary;
    const gr = g.createLinearGradient(bx, by, bx + bw, by);
    if (low) { gr.addColorStop(0, '#991138'); gr.addColorStop(1, C.dangerSoft); }
    else { gr.addColorStop(0, '#0088AA'); gr.addColorStop(.65, C.primary); gr.addColorStop(1, '#E0FFFF'); }
    g.save();
    g.shadowColor = barCol;
    g.shadowBlur = low ? 10 + Math.sin(S.t * 14) * 5 : 10;
    g.fillStyle = gr;
    g.fillRect(bx, by, fillW, bh);
    g.restore();
  }
  // Divisiones de 10 celdas sutiles
  g.fillStyle = 'rgba(13, 14, 21, 0.55)';
  for (let k = 1; k < 10; k++) g.fillRect(bx + bw * k / 10, by, 1.5, bh);
  g.strokeStyle = low ? 'rgba(255,42,95,0.6)' : 'rgba(0,240,255,0.35)';
  g.lineWidth = 1;
  g.strokeRect(bx, by, bw, bh);
  // Porcentaje tabular
  g.save();
  g.font = `700 15px ${THEME.fonts.hud}`;
  g.textAlign = 'right'; g.textBaseline = 'middle';
  g.fillStyle = low ? C.dangerSoft : C.text;
  g.fillText(`${Math.round(ui.en)}%`, 296, 43);
  g.restore();

  // Dial radial de Burla (#!)
  const mx = 342, my = 42, mr = 23, ready = S.mockCd <= 0, frac = 1 - S.mockCd / MOCK_WAIT;
  g.save();
  g.fillStyle = C.surface;
  g.beginPath(); g.arc(mx, my, mr, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.14)'; g.lineWidth = 3;
  g.beginPath(); g.arc(mx, my, mr - 2.5, 0, TAU); g.stroke();
  g.strokeStyle = ready ? C.secondary : C.primaryDim;
  g.lineWidth = 3.5;
  if (ready) { g.shadowColor = C.secondary; g.shadowBlur = 10 + Math.sin(S.t * 6) * 4; }
  g.beginPath(); g.arc(mx, my, mr - 2.5, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(frac, 0, 1)); g.stroke();
  g.shadowBlur = 0;
  g.font = `800 16px ${THEME.fonts.hud}`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = ready ? C.text : C.textMuted;
  g.fillText('#!', mx, my + 1);
  g.restore();

  // 2. Superior-Centro: Track de Progreso Minimalista (Killa vs Pompón)
  drawHudCard(410, 22, 420, 40, C.border, 9);
  const x0 = 434, x1 = 804, ty = 42;
  const f = clamp(S.x / S.len, 0, 1);
  // Pista base
  line('rgba(255,255,255,0.15)', 4, x0, ty, x1, ty);
  // Pista recorrida
  g.save(); g.shadowColor = C.primary; g.shadowBlur = 8;
  line(C.primary, 4, x0, ty, lerp(x0, x1, f), ty);
  g.restore();
  // Hitos de zona (diamantes)
  for (let k = 1; k < S.zones.length; k++) {
    const u = S.zones[k].x / S.len, zx = lerp(x0, x1, u), done = f >= u;
    g.fillStyle = done ? C.primary : '#2b324d';
    g.fill(pts(zx, ty - 6, zx + 5, ty, zx, ty + 6, zx - 5, ty));
  }
  // Meta final
  glow(C.gold, x1, ty, 14, .45);
  ball(C.gold, x1, ty, 5.5);
  // Pompón (amenaza crimson)
  const af = clamp(f - S.gap / 400 * .12 - .015, -.02, 1), ax = lerp(x0, x1, af);
  glow(C.danger, ax, ty, 18, .75);
  ball(C.danger, ax, ty, 6.5);
  ball('#fff', ax, ty, 2.2);
  // Killa (corredor cian)
  const kx = lerp(x0, x1, f);
  glow(C.primary, kx, ty, 20, .85);
  ball(C.primary, kx, ty, 7);
  ball('#fff', kx, ty, 3);

  // 3. Superior-Derecha: Estrellas (Chakanas) + Coleccionables
  drawHudCard(W - 266, 18, 244, 48, C.border, 10);
  const nStars = starsFor(S.hits);
  for (let k = 0; k < 3; k++) {
    const sx = W - 236 + k * 33, sy = 42, lit = k < nStars;
    if (lit) glow(C.gold, sx, sy, 16, .35);
    chakana(lit ? C.gold : 'rgba(244,244,246,0.16)', sx, sy, 12);
  }
  // Separador vertical
  line('rgba(0,240,255,0.25)', 1.5, W - 140, 29, W - 140, 55);
  const popS = 1 + ui.cornPop * .28;
  cob(W - 116, 42, .52 * popS, .18);
  g.save();
  g.font = `700 18px ${THEME.fonts.hud}`;
  g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillStyle = ui.cornPop > .1 ? C.gold : C.text;
  g.fillText(`${S.got}/${S.corn.length}`, W - 96, 43);
  g.restore();

  // 4. Alertas de pantalla: Proximidad de Pompón + Impacto + Impulso
  if (S.gap < THEME.fx.dangerGap && !S.over) {
    const d = clamp((THEME.fx.dangerGap - S.gap) / 95, 0, 1);
    const pulse = .55 + Math.sin(S.t * 10) * .25;
    const gr = g.createLinearGradient(0, 0, 320, 0);
    gr.addColorStop(0, `rgba(255, 42, 95, ${d * .46 * pulse})`);
    gr.addColorStop(1, 'rgba(255, 42, 95, 0)');
    rect(gr, 0, 0, 320, H);
  }
  if (ui.hitFlash > 0) {
    const a = (ui.hitFlash / THEME.fx.hitFlash) * .32;
    g.save(); g.globalAlpha = a;
    const gr = g.createRadialGradient(W / 2, H / 2, H * .25, W / 2, H / 2, W * .65);
    gr.addColorStop(0, 'transparent'); gr.addColorStop(1, ui.hitColor);
    rect(gr, 0, 0, W, H);
    g.restore();
  }
  if (ui.boostFlash > 0) {
    const a = (ui.boostFlash / THEME.fx.boostFlash) * .22;
    g.save(); g.globalAlpha = a;
    const gr = g.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, W * .65);
    gr.addColorStop(0, 'transparent'); gr.addColorStop(1, C.boost);
    rect(gr, 0, 0, W, H);
    g.restore();
  }

  // 5. Cuenta regresiva neón al iniciar el nivel
  const neonBig = (txt, y, sz, alpha, col = C.primary) => {
    g.save();
    g.globalAlpha = clamp(alpha, 0, 1);
    g.font = `900 ${sz}px ${THEME.fonts.hud}`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.shadowColor = col; g.shadowBlur = 24;
    g.lineWidth = Math.max(3, sz * .06);
    g.strokeStyle = C.ink;
    g.strokeText(txt, W / 2, y);
    g.fillStyle = C.text;
    g.fillText(txt, W / 2, y);
    g.restore();
  };
  if (S.t < 0) {
    const u = mod(S.t, 1);
    const biome = THEME.biomes[L.theme];
    const introA = Math.min(1, (S.t + COUNT) * 4);
    neonBig(biome ? biome.tag : '', 106, 17, introA * .85, C.primary);
    neonBig(capital(L.name), 146, 52, introA, biome ? biome.accent : C.primary);
    neonBig(String(Math.ceil(-S.t)), 256, 114 + (1 - Math.min(1, u * 6)) * 34, Math.min(1, (1 - u) * 5), C.primary);
  } else if (S.t < .85 && !S.over) {
    neonBig('¡CORRE!', 148, 86, Math.min(1, (.85 - S.t) * 3.5), C.boost);
  }
}

const capital = t => t.toUpperCase(), starsFor = h => h === 0 ? 3 : h <= 2 ? 2 : 1;

/* ---------- Escena ---------- */
function camera(dt) {
  const k = r => 1 - Math.exp(-dt * r); S.lag *= 1 - k(7); S.dy *= 1 - k(20);
  cam.look += ((S.sprint ? 46 : 0) - cam.look) * k(3); cam.y += (Math.max(0, S.y - 90) * .42 - cam.y) * k(S.air ? 2.5 : 5);
  const bx = S.x - S.gap + (S.ax || 0); let up = 0; S.leap = false;
  for (const o of S.obs) { if (o.x > bx + 120) break; if (o.k === 'bloque' && bx + 90 > o.x && bx - 60 < o.x + o.w) up = Math.max(up, o.y1); if (o.k === 'hueco' && bx + 100 > o.x && bx - 100 < o.x + o.w) { up = Math.max(up, 90); S.leap = true; } }
  S.by = (S.by || 0) + (up - (S.by || 0)) * k(6);
}

function draw() {
  const k = cv.width / W, w = world(S.L), { T } = w, cx = S.x - PX - cam.look - S.lag, gy = G + cam.y, end = S.len - cx, st = calm ? 0 : trauma * trauma;
  g = main; g.setTransform(k, 0, 0, k, 0, 0); g.globalAlpha = 1; backdrop(w, cx, cam.y, S.t);
  g.save(); if (st) g.translate(Math.sin(S.t * 71) * THEME.fx.shakeScale * st, Math.sin(S.t * 97) * 10 * st);
  const near = S.obs.filter(o => o.x - cx < W + 260 && o.x + o.w - cx > -260);
  if (end < W + 300) tambo(end + 90, gy, T, w);
  for (const o of near) if ('techo puente bloque'.includes(o.k)) obstacle(o, o.x - cx, gy, S, T);
  ground(S, w, cx, gy);
  for (const o of near) if (o.k === 'pilar') obstacle(o, o.x - cx, gy, S, T);
  for (const o of near) if (!'techo puente bloque pilar hueco mata'.includes(o.k)) obstacle(o, oxAt(o, S.x, S.L.v) - cx, gy, S, T);
  for (const c of S.corn) {
    const x = c.x - cx, y = gy - c.y + Math.sin(S.t * 4 + c.x) * 5;
    if (!c.got && x > -40 && x < W + 40) {
      glow(C.primary, x, y, 42, .38);
      glow(C.gold, x, y, 24, .58);
      cob(x, y, .78, Math.sin(S.t * 2.4 + c.x) * .28);
    }
  }
  const px = PX + cam.look + S.lag, ax = px - S.gap + (S.ax || 0), ky = gy - S.y + S.dy, by = gy - (S.by || 0);
  const scene = f => { if (S.intro?.[f] && S.x < 900) { g.save(); g.translate(-cx - PX, gy); S.intro[f](S.t + COUNT); g.restore(); } };
  scene('back');
  if (S.over !== 'lose' && !S.hide) alpaca(S, ax, by);
  if (!S.clip && !(S.t < 0 && S.slide)) shadow(px + (S.ox || 0), cx, gy, T);
  if (S.over !== 'win' || (S.ox || 0) < 236) {
    g.save();
    if (S.clip) { const [x, y, w2, h2] = S.clip; g.beginPath(); g.rect(x, gy + y, w2, h2); g.clip(); }
    if (S.sprint) glow(C.primary, px + (S.ox || 0), ky - 46, 56, .32);
    killa(S, px + (S.ox || 0), ky);
    g.restore();
  }
  scene('front');
  for (const o of near) if (o.k === 'mata') obstacle(o, o.x - cx, gy, S, T);
  if (S.over === 'lose') alpaca(S, ax, by);
  if (S.spit && S.spit.wait <= 0) {
    const x = px - S.spit.d, y = gy - 71 + Math.sin(S.t * 20) * 4;
    glow(C.spit, x, y, 56, .72);
    for (let n = 0; n < 7; n++) dab(n % 2 ? C.spit : C.spitCore, x - n * 11, y + Math.sin(S.t * 30 + n) * 4, 38 - n * 3, 20 - n * 2.2, 0, 1 - n * .1);
  }
  drawParts(cx, gy);
  if (S.sprint) {
    for (let n = 0; n < 10; n++) {
      const q = mod(S.t * 1800 + n * 233, 900);
      dab(n % 2 ? C.primary : C.text, px + 190 - q, ky - 8 - n * 13, 160, 4 + n % 3 * 2.5, 0, .42);
    }
  }
  g.restore();
  for (let n = 0; n < (T.cold ? 80 : 32); n++) {
    const z = 1 + n % 4, s = T.cold ? 1 : T.night ? -1 : .25;
    const x = mod(n * 197 - cx * .22 * z - S.t * 26 * z * (T.cold ? 2.5 : 1), W + 40) - 20;
    const y = mod(n * 97 + S.t * s * (26 + z * 20) + Math.sin(S.t + n) * 14, H);
    glow(T.mote, x, y, T.cold ? z * 2.4 : z * 2.4 + 2, T.cold ? .85 : .42 + Math.sin(S.t * 3 + n) * .32);
  }
  for (let n = Math.floor((cx * 1.35 - 500) / 1150); n < (cx * 1.35 + W) / 1150; n++) if (n > 0) { const x = n * 1150 + jit(n) * 420 - cx * 1.35; put(w.fore[n & 1], x, H - 212 + jit(n + 9) * 60 + cam.y); }
  put(w.lens, 0, 0);
  hud();
}
const jit = n => Math.abs(Math.sin(n * 127.1) * 43758.5) % 1;
function shadow(px, cx, gy, T) { let f = 0; for (const o of S.obs) { if (o.x > S.x + 20) break; if (o.act !== 'hurt' && o.act !== 'gap' && S.x > o.x && S.x < o.x + o.w && o.y1 <= S.y + 2) f = Math.max(f, o.y1); if (o.act === 'gap' && S.x > o.x && S.x < o.x + o.w && !f) return; } const h = S.y - f; glow(T.dark, px, gy - f + 2, 42 - h * .06, clamp(.85 - h / 330, .15, .85), 8); }
let tamboArt;
function tambo(x, y, T, w) {
  if (tamboArt?.w0 !== w) { tamboArt = sprite(420, 400, () => { g.translate(210, 380); g.scale(1.25, 1.25); PROPS.casa[2](T, rng(6)); }); tamboArt.w0 = w; }
  put(tamboArt, x - 60, y - 376);
  glow(C.primary, x + 150, y - 55, 110, .65);
  glow(C.gold, x - 58, y - 248, 60, .6);
  line(C.ink, 9, x - 60, y, x - 60, y - 254); line(C.primary, 3, x - 58, y, x - 58, y - 254);
  const f = n => Math.sin(S.t * 7 + n) * 6, p = new Path2D(`M${x - 58} ${y - 248}Q${x - 20} ${y - 262 + f(0)} ${x + 34} ${y - 246 + f(1)}L${x + 14} ${y - 214 + f(1)}L${x + 36} ${y - 182 + f(1)}Q${x - 20} ${y - 196 + f(0)} ${x - 58} ${y - 180}z`);
  g.fillStyle = '#181434'; g.fill(p);
  g.save(); g.clip(p); weave(x - 60, y - 224, 110, 18, C.primary, C.secondary); g.restore();
  curve(C.primary, 2.2, p);
}

/* ---------- Portada: Cordillera Cyberpunk Neón ---------- */
const TRAIL = [[156, 452], [374, 396], [606, 434], [836, 342], [1038, 232]];
let mapBg;
const mapRun = { ...newRun(0), t: 0, v: 370 };

function paintMap() {
  const T = {
    ...THEMES.terrazas,
    sky: ['#070812', '#121330', '#2d154a', '#ff2a5f'],
    sun: [825, 250, 74, '#ff2a5f'],
    haze: '#1c1238',
    rim: '#00f0ff',
    dark: '#070812',
    far: ramp('#0d0f24', '#1f1b4d', '#5d2b7a'),
    mid: ramp('#090b1a', '#161b40', '#2b4f7a'),
    near: ramp('#070814', '#111632', '#1c3a54'),
    snow: 0,
    night: 1,
  }, r = rng(42);
  inkW = 0;
  mapBg = sprite(W, H, () => {
    const sk = sprite(W, H, () => skyLayer(T, r), 1);
    const far = sprite(TW, H, () => peaks(T, T.far, r, 6, 260, 470, 0), 1);
    const mid = sprite(TW, H, () => peaks(T, T.mid, r, 8, 150, 270, 0), 1);
    put(sk, 0, 0); put(far, -520, 10); put(mid, -300, 62);
    const M2 = { ...T, ...Object.fromEntries(['leaf', 'stone', 'earth', 'wall', 'roof'].map(k => [k, haze(T[k], '#1a1540', .35)])) };
    const mini = (fn, D, x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); fn(D, r); g.restore(); };
    const isle = (x, y, w) => {
      const p = soft([x - w * 2.6, H + 60, x - w * 1.5, y + 84, x - w * .8, y + 12, x - w * .3, y - 8, x + w * .4, y - 9, x + w * .9, y + 6, x + w * 1.5, y + 80, x + w * 2.6, H + 60], r, 8);
      mass(p, [x - w * 2.4, y - 10, w * 4.8, H - y], haze(T.near, '#2a1850', .12 + (482 - y) / 560), r, { s: 36, n: 340, ang: u => u < .5 ? -.5 : .5, rim: C.primary, rw: 2.2, lit: (u, v) => .7 - v * .9 + u * .25 });
    };
    const road = new Path2D(`M-20 520Q60 480 ${TRAIL[0]}Q270 380 ${TRAIL[1]}Q490 440 ${TRAIL[2]}Q740 430 ${TRAIL[3]}Q930 300 ${TRAIL[4]}`);
    isle(1060, 262, 150); mini(MARKS.portada, M2, 1120, 262, .3);
    isle(850, 372, 150); mini(MARKS.glaciar, { ...M2, haze: '#2d3a78' }, 885, 384, .2);
    isle(610, 462, 165); mini(MARKS.puenteviejo, M2, 660, 462, .36);
    isle(372, 426, 160); mini(MARKS.pueblo, M2, 420, 428, .3);
    isle(140, 482, 170); mini(MARKS.andenes, M2, 215, 474, .3);
    // Circuito luminoso que conecta los sectores
    g.save(); g.shadowColor = C.primary; g.shadowBlur = 18;
    curve('rgba(0, 240, 255, 0.28)', 14, road);
    curve(C.primary, 4, road);
    g.setLineDash([12, 10]);
    curve('#ffffff', 2, road);
    g.restore();

    // Base oscura + retícula holográfica synthwave
    const f = x => 588 + Math.sin(x / 190) * 8, p = new Path2D();
    p.moveTo(-70, H + 70); for (let x = -70; x < W + 70; x += 12) p.lineTo(x, f(x)); p.lineTo(W + 70, H + 70);
    mass(p, [-70, 575, W + 140, 170], ramp('#06070d', '#0f1224', '#1d2342'), r, { s: 38, ang: .04, rim: C.primary, rw: 3.5, lit: (u, v) => .8 - v });
    g.save(); g.clip(p);
    g.strokeStyle = 'rgba(0, 240, 255, 0.22)'; g.lineWidth = 1.2;
    for (let y = 594; y < H + 10; y += 16) line('rgba(0, 240, 255, 0.16)', 1, 0, y, W, y);
    for (let x = -200; x <= W + 200; x += 72) line('rgba(168, 85, 247, 0.18)', 1, x, 584, (x - W / 2) * 1.9 + W / 2, H + 10);
    g.restore();
    // Borde superior neón de la pista
    const ridge = new Path2D(); for (let x = 0; x <= W; x += 16) ridge.lineTo(x, f(x));
    curve(C.primary, 2.5, ridge);
    // Velo oscuro en esquina superior izquierda para lectura nítida del título
    const v = g.createLinearGradient(0, 0, 680, 340); v.addColorStop(0, 'rgba(7, 8, 15, 0.88)'); v.addColorStop(1, 'rgba(7, 8, 15, 0)'); rect(v, 0, 0, W, H);
  }, 1.5);
  inkW = 2.6;
}

function drawMap(t) {
  if (!mapBg) paintMap();
  const k = cv.width / W; g = main; g.setTransform(k, 0, 0, k, 0, 0); g.globalAlpha = 1; put(mapBg, 0, 0);
  // Pulso radar en nodos desbloqueados
  TRAIL.forEach(([x, y], i) => {
    const open = !i || stars[i - 1];
    if (open) {
      const pulse = mod(t * .7 + i * .22, 1);
      g.save();
      g.globalAlpha = (1 - pulse) * .65;
      g.strokeStyle = !stars[i] ? C.gold : C.primary;
      g.lineWidth = 2.5;
      g.beginPath(); g.arc(x, y, 28 + pulse * 34, 0, TAU); g.stroke();
      g.restore();
    }
  });
  for (let n = 0; n < 34; n++) {
    const col = n % 3 === 0 ? C.danger : n % 2 ? C.primary : C.secondary;
    glow(col, mod(n * 197 + t * (10 + n % 5 * 5), W), mod(n * 97 - t * (6 + n % 4 * 4), H), 3.5 + n % 4 * 1.8, .35 + Math.sin(t * 2.2 + n) * .28);
  }
  Object.assign(mapRun, { t, x: t * 330 });
  g.save(); g.translate(1012, 600); g.scale(.72, .72); glow(C.primary, 0, -40, 64, .35); glow('#060712', 0, 2, 44, .85, 8); killa(mapRun, 0, 0); g.restore();
  g.save(); g.translate(822, 604); g.scale(.56, .56); glow(C.danger, 40, -110, 90, .28); alpaca(mapRun, 0, 0); g.restore();
}

/* ---------- Sonido ---------- */
let ac, out, hiss, muted = false;
function audio() {
  if (ac) return ac.resume();
  ac = new (window.AudioContext || window.webkitAudioContext)(); out = ac.createDynamicsCompressor(); out.connect(ac.destination);
  hiss = ac.createBuffer(1, ac.sampleRate * .5, ac.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
function env(node, t, vol, at) { const v = ac.createGain(); v.gain.setValueAtTime(.0001, at); v.gain.exponentialRampToValueAtTime(vol, at + .008); v.gain.exponentialRampToValueAtTime(.0001, at + t); node.connect(v).connect(out); node.start(at); node.stop(at + t); }
function beep(f, t = .1, type = 'triangle', vol = .05, to = f, wait = 0) {
  if (!ac || muted) return; const o = ac.createOscillator(), n = ac.currentTime + wait; o.type = type; o.frequency.setValueAtTime(f, n); o.frequency.exponentialRampToValueAtTime(to, n + t); env(o, t, vol, n);
}
function noise(t, vol, hz, q = .8) {
  if (!ac || muted) return; const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = hiss; f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = q; s.connect(f); const v = ac.createGain(), n = ac.currentTime; v.gain.setValueAtTime(vol, n); v.gain.exponentialRampToValueAtTime(.0001, n + t); f.connect(v).connect(out); s.start(n, Math.random() * .2, t);
}
const SFX = {
  uiHover: () => beep(640, .04, 'sine', .02, 820),
  uiClick: () => beep(520, .08, 'triangle', .05, 880),
  mock: () => { [330, 262, 330, 196].forEach((f, n) => beep(f, .11, 'sawtooth', .07, f * .8, n * .12)); noise(.3, .08, 500); },
  mocked: () => { beep(120, .5, 'sawtooth', .12, 60); beep(660, .2, 'triangle', .08, 1320, .1); },
  count: () => beep(440, .16, 'triangle', .12),
  go: () => { beep(880, .35, 'triangle', .13); beep(440, .35, 'sine', .08); },
  tambor: () => { beep(130, .4, 'sine', .3, 55); noise(.12, .12, 400); beep(520, .3, 'triangle', .05, 1040); },
  toldo: () => { noise(.2, .16, 900); beep(300, .3, 'sine', .12, 760); },
  slide: () => noise(.38, .12, 700),
  slow: () => { noise(.22, .14, 2600); noise(.3, .08, 1500); },
  jump: () => { noise(.1, .07, 1400); beep(330, .16, 'triangle', .07, 640); },
  land: () => { noise(.09, .1 * (S.landK || 1), 260); beep(110, .1, 'sine', .1, 60); },
  hit: () => { noise(.22, .25, 500); beep(170, .28, 'sawtooth', .06, 55); },
  fall: () => { noise(.3, .18, 300); beep(480, .45, 'triangle', .1, 70); },
  corn: () => { beep(784, .14, 'triangle', .08); beep(1175, .2, 'sine', .06, 1175, .06); },
  warn: () => { beep(740, .1, 'square', .03); beep(740, .14, 'square', .03, 740, .16); },
  spit: () => noise(.25, .18, 1800),
  splat: () => { noise(.25, .25, 700); beep(140, .25, 'sine', .1, 50); },
  smash: () => { noise(.18, .13, 340); beep(80, .16, 'sine', .12, 40); },
  win: () => [523, 659, 784, 1047].forEach((f, n) => { beep(f, .3, 'triangle', .1, f, n * .11); beep(f / 2, .4, 'sine', .07, f / 2, n * .11); }),
  lose: () => { beep(330, .8, 'triangle', .11, 82); noise(.5, .1, 200); },
};
const SCALE = [1, 1.189, 1.335, 1.498, 1.782, 2, 2.378]; let beatT = 0, beatN = 0, note = 3;
function music(dt) {
  if ((beatT -= dt) > 0) return;
  const root = [220, 247, 196, 185, 220][S.i]; beatT += [.2, .185, .2, .19, .165][S.i];
  if (beatN % 4 === 0) beep(95, .16, 'sine', .15, 45); if (beatN % 2) noise(.04, .025, 5200);
  if (beatN % 16 === 0) beep(root / 2, .9, 'sine', .06); if (S.gap < 200 && beatN % 2 === 0) beep(70, .1, 'sine', .14, 48);
  if (beatN % 8 !== 7 && Math.random() < .7) { note = clamp(note + (Math.random() * 5 | 0) - 2, 0, 6); beep(root * SCALE[note], .26, 'triangle', .05); beep(root * SCALE[note] * 2, .12, 'sine', .015); }
  beatN++;
}

/* ---------- Menús, Pantallas y Controles ---------- */
let S = newRun(0), mode = 'menu', held = 'play', stars = [];
try { const a = JSON.parse(localStorage.getItem('killa')); if (Array.isArray(a)) stars = a.map(n => Math.min(3, Math.max(0, n | 0))); } catch {}
const inp = { j: false, d: false, s: false, b: false, jump: false, duck: false, mock: false };

const KEY_HINTS = [
  ['↑ / Espacio', 'Saltar'],
  ['↓', 'Deslizar / Bajar'],
  ['→', 'Correr'],
  ['←', 'Burla (+35 EN)'],
  ['P', 'Pausa'],
  ['M', 'Sonido'],
];

function renderKeys(el) {
  el.replaceChildren(...KEY_HINTS.map(([k, desc]) => {
    const item = document.createElement('span'); item.className = 'key-item';
    const kbd = document.createElement('kbd'); kbd.textContent = k;
    const tx = document.createTextNode(desc);
    item.append(kbd, tx);
    return item;
  }));
  el.hidden = false;
}

function flashTransition(fn) {
  const tr = $('transition');
  if (calm || !tr) { fn(); return; }
  tr.classList.add('on');
  setTimeout(() => { fn(); setTimeout(() => tr.classList.remove('on'), 120); }, 180);
}

function hidePanel(done) {
  const p = $('panel');
  if (p.hidden || calm) { p.hidden = true; p.classList.remove('closing'); done?.(); return; }
  p.classList.add('closing');
  setTimeout(() => { p.hidden = true; p.classList.remove('closing'); done?.(); }, 170);
}

function syncHudActions() {
  const show = mode === 'play' || mode === 'intro';
  $('hud-actions').hidden = !show;
  $('btn-mute').classList.toggle('muted', muted);
}

function panel({ title, badge = '', msg = '', buttons = [], map = false, state = '', starCount = -1, stats = null, showKeys = false }) {
  const p = $('panel');
  p.classList.remove('closing');
  p.className = map ? 'map' : 'modal';
  p.dataset.state = state;
  $('badge').textContent = badge;
  $('title').textContent = title;
  $('msg').textContent = msg;

  const sRow = $('stars-row');
  if (starCount >= 0) {
    sRow.replaceChildren(...[0, 1, 2].map(k => {
      const sp = document.createElement('span');
      sp.className = 'star-slot' + (k < starCount ? ' on' : '');
      sp.style.setProperty('--d', `${.12 + k * .13}s`);
      sp.textContent = '★';
      return sp;
    }));
    sRow.hidden = false;
  } else { sRow.hidden = true; sRow.replaceChildren(); }

  const stRow = $('stats-row');
  if (stats && stats.length) {
    stRow.replaceChildren(...stats.map(([label, val]) => {
      const chip = document.createElement('div'); chip.className = 'stat-chip';
      const s = document.createElement('span'); s.textContent = label;
      const b = document.createElement('strong'); b.textContent = val;
      chip.append(s, b);
      return chip;
    }));
    stRow.hidden = false;
  } else { stRow.hidden = true; stRow.replaceChildren(); }

  if (showKeys) renderKeys($('keys-row'));
  else { $('keys-row').hidden = true; $('keys-row').replaceChildren(); }

  $('btns').replaceChildren(...buttons.map(([label, fn, opts = {}], idx) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.disabled = !!opts.off;
    b.onclick = () => { SFX.uiClick(); fn(); };
    b.onmouseenter = () => { if (!b.disabled) SFX.uiHover(); };
    if (map) {
      b.className = 'map-node' + (opts.next ? ' next' : '');
      b.style.setProperty('--d', `${idx * .06}s`);
      b.textContent = label;
      const box = document.createElement('div'); box.className = 'node-label';
      const nm = document.createElement('span'); nm.className = 'node-name'; nm.textContent = opts.name || '';
      const st = document.createElement('span'); st.className = 'node-stars'; st.textContent = opts.sub || '';
      box.append(nm, st);
      b.append(box);
    } else {
      b.className = 'ui-btn' + (idx === 0 || opts.primary ? ' primary' : '');
      b.textContent = label;
    }
    return b;
  }));

  p.hidden = false;
  syncHudActions();
  const target = $('btns').querySelector('button.next:enabled') || $('btns').querySelector('button:enabled') || document.body;
  target.focus();
}

function menu() {
  mode = 'menu';
  const totalStars = stars.reduce((a, b) => a + (b || 0), 0);
  panel({
    badge: `PROTOCOLO CHASQUI · ★ ${totalStars}/${LEVELS.length * 3}`,
    title: '¡CORRE, KILLA!',
    msg: 'Lleva el mensaje al tambo antes de que Pompón te alcance. Recolecta células de maíz para acelerar y usa las rutas elevadas.',
    map: true,
    showKeys: true,
    buttons: LEVELS.map((L, i) => {
      const off = !!(i && !stars[i - 1]);
      const earned = stars[i] || 0;
      const next = !off && !earned;
      return [
        `0${i + 1}`,
        () => start(i),
        { off, next, name: L.name, sub: off ? 'BLOQUEADO' : '★'.repeat(earned) + '☆'.repeat(3 - earned) },
      ];
    }),
  });
  [...$('btns').children].forEach((b, i) => {
    b.style.left = TRAIL[i][0] / W * 100 + '%';
    b.style.top = TRAIL[i][1] / H * 100 + '%';
  });
}

function start(i) {
  audio();
  flashTransition(() => {
    S = newRun(i); parts = []; floats = []; trauma = freeze = 0;
    ui.en = S.en; ui.cornPop = ui.hitFlash = ui.boostFlash = 0;
    Object.assign(cam, { look: 0, y: 0 });
    inp.j = inp.d = inp.s = inp.b = inp.jump = inp.duck = inp.mock = false;
    $('panel').hidden = true;
    document.activeElement?.blur?.();
    mode = 'load';
    syncHudActions();
    g = main; const k = cv.width / W; g.setTransform(k, 0, 0, k, 0, 0); g.globalAlpha = 1;
    rect(C.bg, 0, 0, W, H);
    setTimeout(() => {
      const L = S.L, T = world(L).T;
      for (const o of S.obs) if (PAINT[o.k]) artOf(o, L, T);
      introStart();
      mode = 'intro';
      syncHudActions();
    }, 40);
  });
}

function pause() {
  if (mode === 'pause') {
    hidePanel(() => { mode = held; syncHudActions(); });
  } else if (mode === 'play' || mode === 'intro') {
    held = mode; mode = 'pause';
    panel({
      badge: `SECTOR 0${S.i + 1} · ${S.L.name}`,
      title: 'PAUSA',
      msg: 'Pompón también está recargando energía.',
      showKeys: true,
      buttons: [
        ['Reanudar', pause, { primary: true }],
        ['Reiniciar sector', () => start(S.i)],
        ['Selector de niveles', menu],
      ],
    });
  }
}

function finish() {
  mode = 'end';
  syncHudActions();
  const pctCorn = Math.round(S.got / Math.max(1, S.corn.length) * 100);
  if (S.over === 'lose') {
    return panel({
      badge: `SECTOR 0${S.i + 1} · SEÑAL INTERCEPTADA`,
      title: '¡TE ALCANZÓ!',
      state: 'lose',
      msg: 'Pompón devoró el mensaje. Acelera cuando tengas energía y aprovecha las rutas elevadas para recargar más rápido.',
      stats: [
        ['Avance', `${Math.round(clamp(S.x / S.len, 0, 1) * 100)}%`],
        ['Mazorcas', `${S.got}/${S.corn.length}`],
        ['Golpes', String(S.hits)],
      ],
      buttons: [
        ['Reintentar', () => start(S.i), { primary: true }],
        ['Selector de niveles', menu],
      ],
    });
  }
  const n = starsFor(S.hits), last = S.i === LEVELS.length - 1;
  stars[S.i] = Math.max(stars[S.i] || 0, n);
  try { localStorage.setItem('killa', JSON.stringify(stars)); } catch {}
  panel({
    badge: `SECTOR 0${S.i + 1} · TRANSMISIÓN COMPLETA`,
    title: last ? '¡ENTREGADO!' : '¡AL TAMBO!',
    state: 'win',
    starCount: n,
    stats: [
      ['Golpes', String(S.hits)],
      ['Mazorcas', `${S.got}/${S.corn.length}`],
      ['Recolección', `${pctCorn}%`],
    ],
    msg: last ? 'El mensaje decía: «Por favor, devuelvan a mi alpaca».' : `Sector «${S.L.name}» superado con éxito.`,
    buttons: [
      ...(last ? [] : [['Siguiente sector', () => start(S.i + 1), { primary: true }]]),
      ['Repetir sector', () => start(S.i), { primary: last }],
      ['Selector de niveles', menu],
    ],
  });
}

const KEYS = { ArrowUp: 'j', Space: 'j', KeyW: 'j', ArrowDown: 'd', KeyS: 'd', ArrowRight: 's', KeyD: 's', ArrowLeft: 'b', KeyA: 'b' };
const press = k => { if (k === 'j' && !inp.j) inp.jump = true; if (k === 'd' && !inp.d) inp.duck = true; if (k === 'b' && !inp.b) inp.mock = true; inp[k] = true; };

addEventListener('keydown', e => {
  if (e.code === 'KeyM') { muted = !muted; syncHudActions(); }
  if (e.code === 'KeyP' || e.code === 'Escape') pause();
  if ((mode === 'play' || mode === 'intro') && KEYS[e.code]) { e.preventDefault(); if (!e.repeat) press(KEYS[e.code]); }
});
addEventListener('keyup', e => { if (KEYS[e.code]) inp[KEYS[e.code]] = false; });
addEventListener('blur', () => { if (mode === 'play' || mode === 'intro') pause(); });

$('btn-mute').onclick = () => { muted = !muted; syncHudActions(); };
$('btn-pause').onclick = () => pause();

for (const b of document.querySelectorAll('[data-k]')) {
  b.onpointerdown = e => { e.preventDefault(); press(b.dataset.k); };
  b.onpointerup = b.onpointercancel = b.onpointerleave = () => inp[b.dataset.k] = false;
}
new ResizeObserver(() => {
  cv.width = Math.min(1920, Math.round(cv.clientWidth * devicePixelRatio));
  cv.height = Math.round(cv.width * 9 / 16);
  if (mode === 'menu') drawMap(0); else if (mode !== 'load') draw();
}).observe(cv);

let last = 0, acc = 0;
function frame(now) {
  const dt = clamp((now - last) / 1000, 0, .05); last = now;
  if (mode === 'play') {
    if (freeze > 0) freeze -= dt;
    else for (acc += dt; acc >= 1 / 120; acc -= 1 / 120) { if (S.air) S.fallV = S.vy; step(S, inp, 1 / 120); }
    for (const e of S.ev.splice(0)) effects(e);
    if (!S.air && Math.random() < dt * (S.sprint ? 36 : 9)) dust(S.x - 14, S.y, 1, .7);
    if (S.slide > 0 && Math.random() < dt * 60) dust(S.x + 34, S.y, 1);
    if (S.slow && Math.random() < dt * 22) shards(S.x + 10, S.y + 18, [THEMES[S.L.theme].leaf[4], C.boost], 1, .4);
    if (Math.random() < dt * 18) dust(S.x - S.gap + rnd(-90, 80), S.by || 0, 1, 1.6);
    camera(dt); moveParts(dt); music(dt); draw();
    if (S.over) { mode = 'outro'; S.out = 0; SFX[S.over](); }
  } else if (mode === 'intro') {
    if (introStep(dt)) { mode = 'play'; acc = 0; inp.jump = inp.duck = inp.mock = false; }
    const by = S.by; camera(dt); cam.y = 0; if (mode === 'intro' && by) S.by = by;
    if (!S.still && !S.hide && Math.random() < dt * 18) dust(S.ax - S.gap + rnd(-90, 80), 0, 1, 1.6);
    moveParts(dt); draw();
  } else if (mode === 'outro') {
    outro(dt); camera(dt); moveParts(dt); draw();
    if (S.out > 1.9) finish();
  } else if (mode === 'menu') drawMap(now / 1000);
  requestAnimationFrame(frame);
}
menu(); requestAnimationFrame(frame);
