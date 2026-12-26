'use strict';
/* Killa, Pompón, Torito y Cóndor renderizados desde los sprite sheets ilustrados a mano
   (compartidos con Godot 4 en godot/arte/*.png y js/atlas.js). */

const SHEETS = {};
for (const name of ['killa', 'pompon', 'bichos']) {
  const img = new Image();
  img.src = `godot/arte/${name}.png`;
  SHEETS[name] = img;
}

const SHEET_COUNTS = {};
if (typeof ATLAS !== 'undefined') {
  for (const sheet of Object.keys(ATLAS)) {
    const counts = {};
    for (const k of Object.keys(ATLAS[sheet])) {
      const anim = k.slice(0, -3);
      counts[anim] = (counts[anim] || 0) + 1;
    }
    SHEET_COUNTS[sheet] = counts;
  }
}

function drawAtlasFrame(sheet, anim, frame, x, y, pieX, pieY, puntos, scaleX = 1, scaleY = 1, rot = 0) {
  const img = SHEETS[sheet];
  if (!img || !img.complete || !img.naturalWidth || typeof ATLAS === 'undefined') return false;
  const counts = SHEET_COUNTS[sheet];
  const n = counts?.[anim] || 1;
  const idx = ((frame % n) + n) % n;
  const key = `${anim}_${String(idx).padStart(2, '0')}`;
  const q = ATLAS[sheet]?.[key];
  if (!q) return false;
  const [sx, sy, sw, sh, tx, ty] = q;
  const inv = 1 / puntos;
  const dx = (tx - pieX * puntos) * inv;
  const dy = (ty - pieY * puntos) * inv;
  const dw = sw * inv;
  const dh = sh * inv;
  g.save();
  g.translate(x, y);
  if (rot) g.rotate(rot);
  g.scale(scaleX, scaleY);
  g.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  g.restore();
  return true;
}

/* Helpers mínimos conservados para compatibilidad con intro.js */
const smooth = t => t * t * (3 - 2 * t);
const THIGH = 23.5;
const reach = (tx, ty, L, bend = 1) => { const d = clamp(Math.hypot(tx, ty), L * .5, L * 1.998), b = 2 * Math.acos(d / (2 * L)); return [Math.atan2(tx, ty) + bend * b / 2, bend * b]; };
const HIDE = ['#5a3828', '#331e15'], DARK = ['#241816', '#120b0a'];
function limb(ps, rs, c, w = 2.4) {
  g.strokeStyle = K; g.lineWidth = w * 1.6; g.lineCap = g.lineJoin = 'round';
  g.beginPath(); g.moveTo(ps[0], ps[1]); for (let i = 2; i < ps.length; i += 2) g.lineTo(ps[i], ps[i + 1]); g.stroke();
  g.strokeStyle = c[0]; g.lineWidth = rs[0] * 1.3; g.stroke();
}
const BEAST = { tail: sprite(44, 34, () => { cel([new Path2D('M38 14Q18 2 6 16Q14 28 38 22z')], ['#f2e6cf', '#c4b196'], 4, 2.5); }, 2) };

function insult(x, y, u) {
  const s = Math.min(1, u * 8);
  const p = new Path2D('M-54 0Q-56 -24 0 -24Q56 -24 54 0Q54 14 38 18L46 36L22 21Q-54 26 -54 0z');
  g.save(); g.translate(x, y); g.scale(s, s);
  g.fillStyle = '#fff9ee'; g.fill(p); curve('#171214', 4.5, p);
  g.fillStyle = '#e63946'; g.font = `900 25px ${THEME.fonts.hud}`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('#@!%&'.slice(0, 1 + u * 9 | 0), 0, -1);
  g.restore();
}

function killaAnimOf(S) {
  const u = (S.x + (S.ox || 0)) / 225;
  if (S.over === 'win' && (S.ox || 0) >= 220) return ['celebra', Math.floor(S.t * 6)];
  if (S.over === 'lose') return ['atrapada', 0];
  if (S.pose) {
    if (S.pose.lean < -.1) return ['miedo', 0];
    if (S.pose.s0 > 2.2) return ['saluda', Math.floor(S.t * 5)];
    if (S.pose.s0 > 1.3) return ['insulta', 0];
    return ['quieta', 0];
  }
  if (S.stum > 0) return ['tropieza', S.stum > .3 ? 0 : 1];
  if (S.slide > 0) return ['barre', 0];
  if (S.air && S.bounce) {
    const f = clamp(Math.floor((1150 - S.vy) / 2000 * 8), 0, 7);
    return ['gira', f];
  }
  if (S.air) {
    return ['salta', S.vy > 220 ? 0 : S.vy > -220 ? 1 : 2];
  }
  if (S.mock > 0) return ['sena', 0];
  if (S.slow) return ['enreda', Math.floor(u * 4)];
  const n = SHEET_COUNTS.killa?.corre || 6;
  return [S.sprint ? 'veloz' : 'corre', Math.floor(u * n * (S.sprint ? 1.15 : 1))];
}

function killa(S, px, gy) {
  const [anim, frame] = killaAnimOf(S);
  const hurtNow = S.stum > 0;
  const invBlink = S.inv > 0 && !hurtNow && !S.over && Math.sin(S.t * 34) > .2;
  g.save();
  if (invBlink) g.globalAlpha = .45;
  const flipX = S.face === -1 ? -1 : 1;
  // Escala natural con leve squash/stretch al aterrizar y saltar
  const land = clamp(1 - (S.t - (S.landT ?? -9)) / .18, 0, 1);
  const jump = clamp(1 - (S.t - (S.jumpT ?? -9)) / .18, 0, 1);
  const sx = flipX * (1 + land * .12 - jump * .08);
  const sy = 1 - land * .1 + jump * .1;
  const ok = drawAtlasFrame('killa', anim, frame, px, gy + 2, 115, 165, 2.0, sx, sy, 0);
  if (!ok) { ball('#fff9ee', px, gy - 46, 18, 44); }
  g.restore();
  if (S.mock > 0) insult(px - 52, gy - 126 - Math.sin(S.t * 26) * 2, 1 - S.mock / MOCK);
}

function alpaca(S, ax, gy) {
  const u = (S.x + (S.ax || 0)) / 390;
  const bite = S.bite || 0;
  const warn = S.rage || S.mock > 0 || S.t < (S.madT || -9) || (S.spit && S.spit.wait > 0);
  const still = S.still || (S.over && S.out > .7);
  const nap = S.nap || 0;
  if (!S.leap) glow('#171214', ax - 8, gy + 4, 160, .42, 13);
  let anim = 'corre', frame = Math.floor(u * (SHEET_COUNTS.pompon?.corre || 6));
  if (bite > .1 || (S.over === 'lose' && S.out > .15)) { anim = 'muerde'; frame = Math.floor((S.t || 0) * 8) % 2; }
  else if (nap > .5) { anim = 'duerme'; frame = 0; }
  else if (still) { anim = 'mira'; frame = 0; }
  else if (S.leap) { anim = 'salta'; frame = 0; }
  else if (warn) { anim = 'furia'; }
  const bob = still ? 0 : Math.sin(u * TAU) * 5;
  const ok = drawAtlasFrame('pompon', anim, frame, ax, gy + 4 + bob, 310, 400, 1.6, 1.04, 1.04, S.sway || 0);
  if (!ok) { ball('#f2e6cf', ax, gy - 120, 110, 80); }
  if (warn) {
    const q = Math.sin((S.t || 0) * 26) * 3;
    for (const a of [-1, -.5, 0]) line('#e63946', 5, ax + 135 + Math.cos(a) * 10, gy - 230 + Math.sin(a) * 10, ax + 135 + Math.cos(a) * (30 + q), gy - 230 + Math.sin(a) * (30 + q));
  }
}

function torito(x, y, u, t) {
  glow('#171214', x, y + 2, 42, .45, 7);
  const frame = Math.floor(mod(u, 1) * (SHEET_COUNTS.bichos?.torito || 4));
  const ok = drawAtlasFrame('bichos', 'torito', frame, x, y + 3, 70, 75, 2.0, 1.15, 1.15, 0);
  if (!ok) { ball('#4a2c1c', x, y - 24, 30, 20); }
  for (let k = 0; k < 3; k++) {
    const q = mod(t * 2.2 + k / 3, 1);
    glow('#fff9ee', x - 44 - q * 18, y - 12 - q * 6 + k * 3, 4 + q * 7, .65 * (1 - q));
  }
}

function condorSprite(x, y, t) {
  const frame = Math.floor(t * 7) % (SHEET_COUNTS.bichos?.condor || 4);
  return drawAtlasFrame('bichos', 'condor', frame, x, y, 80, 155, 2.0, 1.0, 1.0, 0);
}
