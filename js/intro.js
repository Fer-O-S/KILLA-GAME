'use strict';
/* Entradas: 3 segundos de cuenta y una escena por nivel. Coordenadas de escena: x de pantalla al empezar, y hacia arriba desde el suelo.
   Los dos llegan a su sitio a la velocidad del nivel, así la carrera empieza sin salto de imagen. */
const COUNT = 3;
const stance = (hy, dx, o) => { const [a0, b0] = reach(-dx, hy - 3, THIGH), [a1, b1] = reach(dx, hy - 3, THIGH); return {lean:.05, hy, a0, b0, f0:0, a1, b1, f1:0, s0:.2, e0:.5, s1:-.1, e1:.5, head:0, ...o}; };
const READY = stance(35, 16, {lean:.5, s0:-.9, e0:1.2, s1:.8, e1:1.3, head:-.2}), SCARED = () => stance(44, 13, {lean:-.18, s0:2.5 + Math.sin(S.t * 30) * .15, e0:.5, s1:2.2, e1:.6, head:.1});
const span = (q, a, b) => clamp((q - a) / (b - a), 0, 1);
function runIn(q, me, her){                                 // me, her: a cuántos px de su sitio esperan; devuelve si Killa ya corre
  const d = S.L.v * (COUNT - q); S.ox = -Math.min(me, d); S.ax = -Math.min(her, d); S.still = d > her; return d <= me;
}
const spot = (x, y = 0) => { S.ox = x - PX; S.y = y; };
const puff = (x, y, n, k) => dust(S.x + x - PX, y, n, k), bits = (x, y, c, n, k) => shards(S.x + x - PX, y, c, n, k);
const slope = x => 230 * clamp(1 - x / 330, 0, 1.5) ** 1.6;
let houseArt;
const INTRO = [
  {                                                         // Terrazas: despierta a Pompón de una pedrada
    act(q, once){
      const go = runIn(q, 150, 110); S.nap = 1 - span(q, 1.8, 1.95); S.rage = q > 1.85 && S.still; S.face = q < 2.25 ? -1 : 1; if (go) return;
      if (q < 1.2){ const w = Math.sin(q * 16); S.y = Math.abs(Math.sin(q * 8)) * 12; S.pose = stance(47, 9, {s0:2.6 + w * .35, e0:.4, s1:2.3 - w * .35, e1:.5}); }
      else if (q < 1.85) S.pose = stance(45, 15, q < 1.5 ? {lean:-.2, s0:-1.9, e0:1.3, s1:1.2, e1:.3} : {lean:.35, s0:1.7, e0:.1, s1:-.8, e1:.7});
      else S.pose = q < 2.25 ? SCARED() : READY;
      if (q > 1.85 && once(1)){ bits(262, 235, ['#efe4d0', '#a99a8d'], 9, .6); trauma = .35; SFX.hit(); }
    },
    front(q){ if (q > 1.5 && q < 1.85){ const u = span(q, 1.5, 1.85); ball(K, lerp(345, 262, u), -lerp(70, 235, u), 8); ball('#9a9088', lerp(345, 262, u) + 1, -lerp(70, 235, u) - 1, 5.500); }
      if (q < 1.8) for (let k = 0; k < 3; k++){ const u = mod(q * .6 + k / 3, 1), s = 12 + u * 18; g.globalAlpha = Math.sin(u * Math.PI); letters('Z', 285 + u * 60, -250 - u * 90, s, INK, null, .34); letters('Z', 285 + u * 60, -250 - u * 90, s, CREAM); g.globalAlpha = 1; } },
  },
  {                                                         // Mercado: salta por la ventana y Pompón sale detrás
    act(q, once){
      const go = runIn(q, 135, 900); S.hide = q < 2.5; S.clip = null;
      if (q < 1.5){ spot(264, lerp(-40, 22, smooth(span(q, .3, .7)))); S.face = q < 1.05 ? 1 : -1; S.clip = [235, -134, 58, 76]; S.pose = q < 1.05 ? stance(47, 6, {lean:.2, s0:1.2, e0:1.2, s1:1.2, e1:1.2}) : SCARED(); }
      else if (q < 2.15){ const u = span(q, 1.5, 2.15); spot(lerp(264, 385, u), lerp(30, 0, u) + 300 * u * (1 - u)); S.face = 1; S.air = S.bounce = true; S.vy = lerp(950, -300, u); S.pose = null; if (once(1)){ bits(290, 90, ['#8a5a38', '#c98a4c', '#5a3626'], 12, .7); SFX.jump(); } }
      else { S.air = S.bounce = false; if (once(2)){ puff(385, 0, 8); SFX.land(); } S.pose = go ? null : READY; }
      if (q > 2.5 && once(3)){ puff(190, 50, 16, 2.4); bits(210, 110, [S.T.wall[4], S.T.wall[6], S.T.roof[4]], 22, 1.2); trauma = .7; SFX.smash(); }
      if (q > 1.9 && q < 2.5) trauma = Math.max(trauma, .3);
    },
    back(q){
      const T = S.T; if (houseArt?.T !== T){ houseArt = sprite(470, 250, () => { g.translate(35, 225); PAINT.techo(400, 190, T, rng(4)); cel([pts(290, -62, 290, -140, 358, -140, 358, -62)], [T.earth[4], T.earth[2]], 4); g.fillStyle = '#24131c'; g.fill(pts(295, -58, 295, -134, 353, -134, 353, -58)); }, 1.6); houseArt.T = T; }
      const j = q > 1.7 && q < 2.5 ? Math.sin(q * 90) * 3 : 0; put(houseArt, -95 + j, -225);
      if (q > 2.5){ g.fillStyle = '#24131c'; g.strokeStyle = K; g.lineWidth = 4; const p = pts(70, 4, 58, -70, 84, -100, 76, -150, 130, -165, 170, -150, 215, -160, 222, -90, 240, -60, 226, 4); g.fill(p); g.stroke(p); }
      if (q > 1.5){ g.save(); g.translate(233, -98); g.rotate(-.35); rect(K, -9, -40, 13, 80); rect(T.earth[5], -7, -38, 9, 76); g.restore(); }
    },
    front(q){ const T = S.T; if (q < 1.5){ rect(K, 226, -66, 76, 13); rect(T.earth[5], 229, -64, 70, 8); } },
  },
  {                                                         // Puente: llega colgada de una liana
    th:q => q < .3 ? -1 : q < 1.6 ? -Math.cos(span(q, .3, 1.6) * 2.42) : .75 * Math.cos((q - 1.6) * 3) * Math.exp(-(q - 1.6)),
    act(q, once){
      const go = runIn(q, 120, 900), a = this.th(q);
      if (q < 1.6){ spot(60 + 470 * Math.sin(a) - 8, 620 - 470 * Math.cos(a) - 104); S.pose = {lean:a * .5, hy:48, a0:-.5 - a * .4, b0:.5, f0:-.8, a1:.5 + a * .4, b1:.9, f1:-.2, s0:3.05 + a * .2, e0:.05, s1:2.95 + a * .2, e1:.1, head:.1}; if (q > .35 && once(1)) SFX.slide(); }
      else if (q < 2.05){ const u = span(q, 1.6, 2.05); spot(lerp(364, 400, u), 163 * (1 - u * u)); S.air = true; S.vy = -200 - u * 500; S.pose = null; }
      else { S.air = false; if (once(2)){ puff(400, 0, 10); trauma = .3; SFX.land(); } S.face = q < 2.55 ? -1 : 1; S.pose = go ? null : q < 2.2 ? stance(30, 17, {lean:.6, s0:.6, s1:.9, head:-.3}) : q < 2.55 ? SCARED() : READY; if (go) S.face = 1; }
    },
    back(q){ const a = this.th(q), x = 60 + 470 * Math.sin(a), y = -620 + 470 * Math.cos(a), p = new Path2D(`M60 -620Q${60 + 200 * Math.sin(a * .8)} ${-620 + 250 * Math.cos(a)} ${x} ${y}q${-a * 14} 30 ${-a * 30} 62`); curve(K, 11, p); curve(S.T.leaf[3], 6, p); for (let k = 2; k < 9; k++){ const u = k / 9; ball(K, lerp(60, x, u) + 6, lerp(-620, y, u), 10, 6); ball(S.T.leaf[5], lerp(60, x, u) + 6, lerp(-620, y, u), 7, 3.500); } },
  },
  {                                                         // Nevado: baja la ladera en trineo de pantalón; Pompón, hecha bola de nieve
    act(q, once){
      const go = runIn(q, 180, 900); S.hide = q < 2.85;
      if (q < 1.5){ const x = lerp(-90, 340, 1 - (1 - span(q, .25, 1.5)) ** 1.7); spot(x, slope(x)); S.slide = .3; S.pose = null; if (q > .3){ if (Math.random() < .5) puff(x, S.y, 1); if (once(1)) SFX.slide(); } }
      else { S.slide = 0; S.face = q < 2.35 ? -1 : 1; S.pose = go ? null : q < 1.75 ? stance(40, 14) : q < 2.35 ? SCARED() : READY; }
      if (q > 1.75 && q < 2.85) trauma = Math.max(trauma, .32);
      if (q > 2.85 && once(2)){ puff(140, 100, 14, 2.2); bits(140, 150, ['#ffffff', '#c9dcff', '#9fb8ec'], 30, 1.3); trauma = .7; SFX.smash(); }
      S.by = slope(200 + S.ax) * (1 - span(q, 2.87, 3));
    },
    back(){ const p = new Path2D(); p.moveTo(-420, 30); for (let x = -420; x <= 330; x += 15) p.lineTo(x, -slope(x)); p.lineTo(345, 30); p.closePath(); cel([p], ['#eef4ff', '#a9bdec'], 10, 3); for (let k = 0; k < 7; k++){ const x = -60 + k * 50, y = -slope(x) + 26; curve('#a9bdec', 4, `M${x} ${y}q22 ${slope(x) - slope(x + 44)} 40 ${(slope(x) - slope(x + 44)) * .9}`); } },
    front(q){ if (q < 1.6 || q > 2.85) return; const x = 133 - 340 * (2.85 - q), R = 105, y = -slope(x) - R * .9; g.save(); g.translate(x, y); cel([egg(0, 0, R, R)], ['#ffffff', '#a9bdec'], 20, 3.4); g.rotate(q * 7);
      for (let k = 0; k < 5; k++) curve('#a9bdec', 5, `M${-60 + k * 25} ${-50 + jit(k) * 90}q14 -14 30 -2`); for (const a of [.4, 1.1, 3.5, 4.2]){ g.save(); g.rotate(a); limb([R - 12, 0, R + 34, 6], [8, 6], HIDE, 3, 2); limb([R + 34, 6, R + 44, 7], [6, 6], DARK, 3, 1); g.restore(); } put(BEAST.tail, -R - 40, -30); g.restore(); },
  },
  {                                                         // Gran Fiesta: baila con alguien disfrazado de sol
    act(q, once){
      const go = runIn(q, 150, 110), w = Math.sin(q * 11); S.mask = q < 1.8; S.rage = q > 2 && S.still; S.sway = S.still && q < 1.8 ? w * .13 : 0; S.face = q < .75 || q > 2.3 ? 1 : -1; if (go){ S.face = 1; return; }
      S.y = q < 1.8 ? Math.abs(w) * 11 : 0; S.pose = q < 1.8 ? stance(45, 9 + w * 6, {lean:w * .12, s0:1.7 + w, e0:.8, s1:1.7 - w, e1:.8, head:w * .12}) : q < 2.3 ? SCARED() : READY;
      if (q > 1.8 && once(1)) SFX.land(); if (q > 2.05 && once(2)){ trauma = .35; SFX.warn(); }
      if (q < 1.8 && once(3 + (q * 3.5 | 0))) beep(95, .16, 'sine', .16, 45);
    },
    front(q){ if (q >= 1.8){ const u = q - 1.8, h = Math.max(24, 262 + 90 * u - 1300 * u * u); g.save(); g.translate(250 + Math.min(u, .55) * 90, -h); g.rotate(Math.min(u, .55) * 5); if (h <= 24) g.scale(1, .45); sunMask(); g.restore(); } },
  },
];
function sunMask(){
  const p = new Path2D(); for (let k = 0; k < 24; k++){ const a = k / 24 * TAU, d = k % 2 ? 46 : 70; p.lineTo(Math.cos(a) * d, Math.sin(a) * d); } p.closePath(); cel([p], ['#f0a838', '#b4561f'], 5, 3); cel([egg(0, 0, 43, 43)], ['#ffd86a', '#d98f2e'], 6, 2.6);
  for (const x of [-14, 18]){ ball(K, x, -8, 7, 8.500); ball('#fff', x + 1, -9, 2.500); } curve(K, 4, 'M-18 14Q4 34 26 12'); ball('#d8483a', -25, 9, 6); ball('#d8483a', 33, 7, 5); chakana('#a8242a', 3, -28, 8);
}
let introDone, introTick;
function introStart(){ S.T = THEMES[S.L.theme]; S.intro = INTRO[S.i]; S.t = -COUNT; introDone = new Set(); introTick = 0; introStep(0); }
function introStep(dt){                                     // devuelve true al terminar la cuenta
  S.t = Math.min(0, S.t + dt); const q = S.t + COUNT; S.pose = null;
  if (S.t >= 0){ Object.assign(S, {ox:0, ax:0, y:0, vy:0, slide:0, air:false, bounce:false, still:false, hide:false, clip:null, face:1, nap:0, rage:false, mask:false, sway:0}); SFX.go(); return true; }
  if (q >= introTick && introTick < COUNT){ introTick++; SFX.count(); }
  S.intro.act(q, k => !introDone.has(k) && introDone.add(k));
  return false;
}
