'use strict';
/* Killa, Pompón y el torito: tinta gruesa, color plano y una sola sombra dura. Pies con cinemática inversa: no patinan. */

const curveKey = (a, u) => {                                // interpola claves cíclicas [u, ...valores] sin quiebres
  const n = a.length; u = mod(u, 1); let i = n - 1; while (i > 0 && a[i][0] > u) i--;
  const q = k => a[mod(k, n)], t0 = q(i)[0], t1 = i + 1 < n ? q(i + 1)[0] : 1 + a[0][0], f = (u - t0) / (t1 - t0);
  return q(i).slice(1).map((_, k) => { const [p0, p1, p2, p3] = [q(i - 1)[k + 1], q(i)[k + 1], q(i + 1)[k + 1], q(i + 2)[k + 1]]; return p1 + .5 * f * (p2 - p0 + f * (2 * p0 - 5 * p1 + 4 * p2 - p3 + f * (3 * (p1 - p2) + p3 - p0))); });
};
const reach = (tx, ty, L, bend = 1) => { const d = clamp(Math.hypot(tx, ty), L * .5, L * 1.998), b = 2 * Math.acos(d / (2 * L)); return [Math.atan2(tx, ty) + bend * b / 2, bend * b]; };   // [muslo, rodilla]
const chain = (x, y, L, a, b) => { const kx = x + Math.sin(a) * L, ky = y + Math.cos(a) * L; return [x, y, kx, ky, kx + Math.sin(a - b) * L, ky + Math.cos(a - b) * L]; };

/* ---------- Killa ---------- */
// tobillo respecto a la cadera [fase, x, altura, giro del pie]: apoyo, despegue, talón atrás, rodilla al frente
const STRIDE = [[0, 19, 3, .2], [.1, -4, 3, 0], [.22, -28, 9, -.85], [.36, -37, 27, -1.5], [.52, -15, 33, -1.2], [.68, 13, 25, -.5], [.82, 30, 14, .05], [.92, 29, 7, .3]];
const THIGH = 23.5;
const AIR = [                                               // poses del salto según la velocidad vertical
  [820, {lean:.2, hy:46, a0:-.65, b0:.2, f0:-1, a1:1.4, b1:1.6, f1:-.2, s0:1.15, e0:1.1, s1:-1.1, e1:1, head:-.2}],
  [200, {lean:.26, hy:46, a0:-.7, b0:1.15, f0:-1.3, a1:1.5, b1:1.15, f1:0, s0:1.3, e0:.7, s1:-1.4, e1:.7, head:-.1}],
  [-350, {lean:.14, hy:45, a0:-.1, b0:1.35, f0:-.9, a1:1.15, b1:.5, f1:.3, s0:1.2, e0:.6, s1:-1.5, e1:.5, head:.12}],
  [-820, {lean:.06, hy:45, a0:.3, b0:1, f0:-.4, a1:.5, b1:.35, f1:.15, s0:.8, e0:.8, s1:-1.2, e1:.6, head:.25}]];
function killaPose(S, u){
  if (S.pose) return S.pose;
  if (S.mock > 0 && !S.air){ const o = killaPose({...S, mock:0}, u), w = Math.sin(S.t * 26) * .3; return {...o, lean:.02, back:1, head:.1, s0:-2.15 + w, e0:-1.35 + w, s1:-1.25, e1:-1.3}; }      // seña de brazo, sin dejar de correr
  if (S.over === 'lose') return {lean:.75, hy:24, a0:1.7, b0:2.4, f0:0, a1:1.2, b1:2.2, f1:-.4, s0:2.5, e0:1.7, s1:2.2, e1:1.7, head:.45};
  if (S.slide > 0) return {lean:-.98, hy:15, a0:2.15, b0:2.3, f0:.1, a1:1.42, b1:.02, f1:.9, s0:-1.35, e0:.35, s1:1.3, e1:.5, head:.75};
  if (S.air && S.bounce && S.vy > -150) return {lean:.7, hy:44, a0:2.1, b0:2.3, f0:-.5, a1:1.9, b1:2.2, f1:-.5, s0:1.2, e0:1.3, s1:1, e1:1.3, head:.5};
  if (S.air){ let i = 0; while (i < 2 && S.vy < AIR[i + 1][0]) i++; const [v0, A] = AIR[i], [v1, B] = AIR[i + 1], f = clamp((S.vy - v0) / (v1 - v0), 0, 1), o = {}; for (const k in A) o[k] = lerp(A[k], B[k], f); return o; }
  const stum = S.stum / .6, big = S.sprint ? 1.12 : S.slow ? .72 : 1, land = clamp(1 - (S.t - (S.landT ?? -9)) / .2, 0, 1), sw = Math.sin((u - .02) * TAU);
  const hy = 42.5 - Math.cos((u - .1) * 2 * TAU) * 2.8 - Math.sin(land * Math.PI) * 9 - stum * 7, o = {run:1, hy};
  for (const n of [0, 1]){ const [x, y, f] = curveKey(STRIDE, u + n * .5), [a, b] = reach(x * big, hy - y - (S.slow ? Math.max(0, y - 8) * .35 : 0), THIGH); o['a' + n] = a; o['b' + n] = b; o['f' + n] = f; }
  // brazos opuestos a las piernas; el codo se cierra delante y se abre atrás
  Object.assign(o, {lean:S.sprint ? .4 : .22, s0:-sw * .95 - .22, e0:1.35 - sw * .3, s1:sw * .95 - .22, e1:1.35 + sw * .3, head:S.sprint ? -.28 : -.14, back:S.gap < 200 ? 1 : 0});
  if (S.slow) Object.assign(o, {lean:.42, s0:1.35 + sw * .35, e0:.9, s1:1.55 - sw * .35, e1:.8, head:.1});            // aparta ramas
  if (stum > 0){ const w = Math.sin(S.t * 22) * .5; Object.assign(o, {lean:.25 + stum * .75, s0:1.9 + w, e0:.5, s1:1.5 - w, e1:.7, head:-.3}); }
  return o;
}
const SKIN = ['#b97d56', '#7e4e39'], WHITE = ['#eef6ff', '#8ea6c8'], RED = ['#ff2a5f', '#9b1139'], HAIR = ['#1d1832', '#0b0918'], SOLE = ['#141b33', '#090d1c'];
// cápsulas unidas en una sola silueta entintada
function capsule(x1, y1, r1, x2, y2, r2){ const a = Math.atan2(y2 - y1, x2 - x1), p = new Path2D(); p.arc(x1, y1, r1, a + Math.PI / 2, a - Math.PI / 2); p.arc(x2, y2, r2, a - Math.PI / 2, a + Math.PI / 2); p.closePath(); return p; }
function limb(ps, rs, c, w = 2.4, d = 2.6){ // la luz es la misma forma, más fina y corrida: evita recortar en cada cuadro
  const e = d * .5, all = new Path2D(), on = new Path2D(); for (let i = 0; i < rs.length - 1; i++){ const [a, b, x, y] = ps.slice(i * 2, i * 2 + 4); all.addPath(capsule(a, b, rs[i], x, y, rs[i + 1])); on.addPath(capsule(a + e * .8, b - e * .6, rs[i] - e, x + e * .8, y - e * .6, rs[i + 1] - e)); }
  g.strokeStyle = K; g.lineWidth = w * 1.6; g.lineJoin = 'round'; g.stroke(all); g.fillStyle = c[1]; g.fill(all); g.fillStyle = c[0]; g.fill(on);
}
const headPath = new Path2D('M-6 -8Q0 -12 7 -8.500L8.600 -3.500L11.400 1.400L9.200 3L9.400 5.600Q8.600 9.800 4.500 10.600Q.5 10.200 -4 5.500z'),
  hairPath = new Path2D('M-3 6L-8 7.500L-7.500 3L-11.500 2.500L-9.500 -2L-13.500 -5L-9.500 -7.500L-11 -12L-6 -11.500L-4 -16L0 -13L5 -16.500L6 -13L11.500 -13L9.500 -9.500L12 -7.500L6 -7.200L2.500 -5L-.5 -4L-1 1z');
function killaHead(hurtNow, open, scarf = true){             // origen: base del cráneo
  cel([headPath], SKIN, 3.4, 2.2); ball(SKIN[0], -2.400, 1.800, 2.200, 3); curve(K, 1.1, 'M-3.400 .2Q-1.200 .4 -2 3.500');
  if (hurtNow) curve(K, 1.7, 'M4 -2.800L8.200 -1.200L4.500 .2'); else { g.fillStyle = '#fff'; g.fill(new Path2D('M4 -1.800Q6.400 -3.800 9 -2L8.600 .2Q6 .9 4 -1.800z')); ball(K, 7.400, -1.300, 1.100, 1.500); curve(K, 1.7, 'M3.400 -4.400L9.200 -3.800'); }
  if (open){ g.fillStyle = '#4a1518'; g.fill(new Path2D('M5 5.200L9 4.800L8.200 8Q6 8.400 5 5.200z')); line('#fff', 1.1, 5.600, 5.500, 8.600, 5.200); } else curve(K, 1.4, 'M5.200 6.200L8.800 5.700');
  cel([hairPath], HAIR, 2.6, 2.2); if (scarf){ cel([new Path2D('M-10.500 -5.500Q-2 -6 8.800 -10.200L10 -7.200Q0 -2.600 -9.500 -1.800z')], RED, 1.4, 1.6); line('#f0c654', 1.1, -8, -3.700, 8.500, -8.500); }
}
function ribbon(S, name, x, y, wx, wy, n, len, dt, lift){    // tela con peso, en coordenadas del mundo
  const q = S[name] ||= Array.from({length:n}, (_, i) => [x + wx - i * len, wy - y]); q[0] = [x + wx, wy - y];
  for (let i = 1; i < n; i++){ const p = q[i], b = q[i - 1]; p[1] += (lift + Math.sin(S.t * 11 - i * 1.1 + lift) * 85) * dt; p[0] -= 55 * dt; const dx = p[0] - b[0], dy = p[1] - b[1], d = Math.hypot(dx, dy) || 1; if (d > len){ p[0] = b[0] + dx / d * len; p[1] = b[1] + dy / d * len; } p[1] = Math.max(p[1], S.y + 5); }
  return q.map(([a, b]) => [a - wx, wy - b]);
}
function drawRibbon(q, w0, w1, c){ const w = i => lerp(w0, w1, i / (q.length - 1)), p = new Path2D(); q.forEach(([x, y], i) => p.lineTo(x, y - w(i))); q.slice().reverse().forEach(([x, y], i) => p.lineTo(x, y + w(q.length - 1 - i))); p.closePath(); g.strokeStyle = K; g.lineWidth = 3.6; g.lineJoin = 'round'; g.stroke(p); g.fillStyle = c[0]; g.fill(p); line(c[1], 2, ...q.flatMap(([x, y], i) => [x, y + w(i) - 1])); }

function killa(S, px, gy){
  const u = (S.x + (S.ox || 0)) / 225, hurtNow = S.stum > 0, dt = clamp(S.t - (S.poseT ?? S.t), 0, .1), Q = killaPose(S, u); S.poseT = S.t;
  const P = S.P ||= {...Q}, k = 1 - Math.exp(-dt * (Q.run ? 30 : S.slide > 0 ? 17 : 15));
  for (const q of ['lean', 'hy', 'a0', 'b0', 'f0', 'a1', 'b1', 'f1', 's0', 'e0', 's1', 'e1', 'head', 'back']) P[q] = lerp(P[q] || 0, Q[q] || 0, k);
  if (S.inv > 0 && !hurtNow && !S.over && Math.sin(S.t * 34) > .2) g.globalAlpha = .45;
  const spin = S.bounce && S.air ? smooth(clamp((950 - S.vy) / 1250, 0, 1)) * TAU : 0, hy = -P.hy, c = Math.cos(P.lean), s = Math.sin(P.lean), T = (x, y) => [x * c - y * s, hy + x * s + y * c];
  g.save(); g.translate(px, gy); if (S.face === -1) g.scale(-1, 1); if (spin){ g.translate(0, -46); g.rotate(spin); g.translate(0, 46); }
  const wx = S.x + (S.ox || 0) - px, wy = gy + S.y - (S.dy || 0), [bx, by] = T(-8, -2);
  if (!spin) for (const [n, l] of [['tail1', 40], ['tail2', -70]]) S['q' + n] = ribbon(S, n, px + bx, gy + by, wx, wy, 6, n === 'tail1' ? 7 : 5.500, dt, l).map(([x, y]) => [x - px, y - gy]); else S.tail1 = S.tail2 = null;
  const leg = n => {
    const j = chain(n ? 2 : -1, hy, THIGH, P['a' + n], P['b' + n]), [, , kx, ky, fx, fy] = j;
    g.save(); g.translate(fx, fy); g.rotate(-P['f' + n]); cel([new Path2D('M-5.500 -5L-6.500 3Q4 4 14 3Q14.500 -1 8 -2.500L4 -6z')], SOLE, 2, 2.2); line('#00f0ff', 2, -5.500, 2.700, 13, 2.700); g.restore();
    limb([kx, ky, fx, fy], [4, 3], SKIN, 2.2, 1.5); limb([j[0], j[1], kx, ky, lerp(kx, fx, .66), lerp(ky, fy, .66)], [9, 7, 6.6], WHITE, 2.4, 4);             // pantalón suelto
    const a = P['a' + n], b = P['b' + n]; if (b > .7) for (const o of [-2.500, 2]) line(K, 1.1, kx - Math.cos(a - b / 2) * 6 , ky + Math.sin(a - b / 2) * 6 + o, kx - Math.cos(a - b / 2) * 1, ky + Math.sin(a - b / 2) * 1 + o * 1.5);
  };
  const arm = n => {
    const [sx, sy] = T(n ? 5 : -2, -27), a = P['s' + n] - P.lean * .4, e = P['e' + n], ex = sx + Math.sin(a) * 14.500, ey = sy + Math.cos(a) * 14.500, hx = ex + Math.sin(a + e) * 13.500, hy2 = ey + Math.cos(a + e) * 13.500;
    limb([sx, sy, ex, ey, hx, hy2], [4, 3.7, 2.8], SKIN, 2.3, 1.8); cel([egg(hx + Math.sin(a + e) * 2.500, hy2 + Math.cos(a + e) * 2.500, 4.200, 3.700, -a - e)], SKIN, 1.6, 2.1);
    limb([sx, sy, lerp(sx, ex, .78), lerp(sy, ey, .78)], [6.2, 6.4], WHITE, 2.3, 3);
  };
  arm(1); leg(1);
  // torso inclinado desde la cadera
  g.save(); g.translate(0, hy); g.rotate(P.lean); const br = Math.sin(S.t * 9) * .5;
  cel([new Path2D(`M-6 -32Q1 -35 7 -31.500Q${12.500 + br} -23 10.500 -13L9.500 3L-9.500 3Q-10.500 -8 -11.500 -18Q-11 -28 -6 -32z`)], WHITE, 6, 2.5); curve(K, 1.1, 'M-9 -7Q-5 -10 -4 -15M8.500 -8Q4 -10 3 -14');
  g.restore(); leg(0);
  if (S.qtail1 && !spin){ drawRibbon(S.qtail2, 3, 4, RED); drawRibbon(S.qtail1, 3.4, 5, RED); }
  g.save(); g.translate(0, hy); g.rotate(P.lean); cel([new Path2D('M-10.800 -7Q0 -4 10.800 -8L11 -.5Q0 3.500 -10.500 1z')], RED, 2, 2.4); curve(K, 1, 'M-9 -3.500Q0 -.8 9.800 -4.500'); line('#00f0ff', 1.8, -9, -1.300, 9.500, -2.500);
  limb([1, -30, 2.500, -37], [4.4, 4.2], SKIN, 2.2, 2);
  // cabeza: trenza suelta y, si Pompón está encima, mira atrás
  g.save(); g.translate(3, -43); g.rotate(P.head - P.lean * .55); g.scale(.9, .9); if (P.back > .5 && !S.over) g.scale(-1, 1);
  const w = Math.sin(S.t * 10) * 3, fall = clamp(S.air ? -S.vy / 120 : 0, -6, 7), braid = [[-8, 0], [-14, 4 - fall * .3], [-20, 6 + w - fall], [-26, 6 + w * 1.6 - fall * 1.7]];
  limb(braid.flat(), [3.6, 3.7, 3.1, 1.8], HAIR, 2.2, 1.6); line(RED[0], 3, braid[2][0] - 3, braid[2][1] - 2.500, braid[2][0] - 3, braid[2][1] + 3); killaHead(hurtNow, hurtNow || S.sprint || S.slow || P.back > .5, !S.hat); g.restore();
  if (!S.hat){ cel([new Path2D('M-6.500 -34L-5 -30Q3 -27.500 9.500 -32L8.500 -35.500Q1 -32 -6.500 -34z')], RED, 1.5, 2); cel([new Path2D('M7 -31L13 -25L8.500 -26L6 -20L4 -30z')], RED, 1.6, 2); }
  g.restore(); arm(0); g.restore(); g.globalAlpha = 1;
  if (S.mock > 0) insult(px - 52, gy - 126 - Math.sin(S.t * 26) * 2, 1 - S.mock / MOCK);
}
const smooth = t => t * t * (3 - 2 * t);

function insult(x, y, u){                                    // globo ciber de groserías
  const s = Math.min(1, u * 8), p = new Path2D('M-52 0Q-54 -24 0 -24Q54 -24 52 0Q52 14 38 18L46 36L22 21Q-52 26 -52 0z');
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = '#0d0e15'; g.fill(p); curve('#00f0ff', 3.5, p);
  g.fillStyle = '#ff2a5f'; g.font = '900 26px Bahnschrift,Segoe UI,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('#@!%&'.slice(0, 1 + u * 9 | 0), 0, -1); g.restore();
}

/* ---------- Pompón ---------- */
const WOOL = ['#d8d6f0', '#6d6796'], WOOL2 = ['#9b96c4', '#4a456e'], HIDE = ['#3e2e56', '#1f1630'], DARK = ['#1b152c', '#0b0816'];
function woolly(a, s = 17, b = 6){                           // contorno de vellón: ondas sobre un polígono suave
  const q = [], n = a.length / 2, P = i => [a[mod(i, n) * 2], a[mod(i, n) * 2 + 1]]; for (let i = 0; i < n; i++) for (let t = 0; t < 1; t += .1){ const [p0, p1, p2, p3] = [P(i - 1), P(i), P(i + 1), P(i + 2)]; q.push([0, 1].map(k => p1[k] + .5 * t * (p2[k] - p0[k] + t * (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k] + t * (3 * (p1[k] - p2[k]) + p3[k] - p0[k]))))); }
  const v = [q[0]]; let d = 0; for (let i = 1; i < q.length; i++){ d += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]); if (d > s * (.75 + jag(i) * .6)){ v.push(q[i]); d = 0; } }
  const p = new Path2D(); p.moveTo(...v[0]); v.forEach((c, i) => { const e = v[(i + 1) % v.length], dx = e[0] - c[0], dy = e[1] - c[1], l = Math.hypot(dx, dy) || 1, h = b * (.8 + jag(i + 5) * .7); p.bezierCurveTo(c[0] + dy / l * h * 1.5, c[1] - dx / l * h * 1.5, e[0] + dy / l * h * 1.2, e[1] - dx / l * h * 1.2, ...e); }); p.closePath(); return p;
}
const jag = n => Math.abs(Math.sin(n * 127.1) * 43758.5) % 1;
function curls(p, pts, c = K){ g.save(); g.clip(p); for (const [x, y, s] of pts) curve(c, 1.7, `M${x - s} ${y}q${s * .4} ${s * .9} ${s} ${s * .3}q${s * .5} ${s * .8} ${s * 1.1} ${-s * .1}`); g.restore(); }
const BEAST = {
  body:sprite(330, 200, () => { g.translate(180, 160);
    const p = woolly([-142, -66, -150, -104, -126, -136, -70, -142, -10, -138, 46, -146, 92, -134, 106, -96, 90, -56, 40, -38, -20, -34, -80, -38, -120, -44]); cel([p], WOOL, 15, 3.6);
    curls(p, Array.from({length:30}, (_, k) => [-128 + jag(k) * 215, -128 + jag(k + 40) * 80, 8 + jag(k + 9) * 5]), '#8d7d72');
    const d = new Path2D('M-66 -147Q-20 -139 26 -149Q40 -112 34 -76Q-14 -66 -62 -74Q-74 -112 -66 -147z'); cel([d], RED, 9, 3); g.save(); g.clip(d); weave(-80, -126, 124, 15, '#00f0ff', '#1b1440'); weave(-80, -94, 124, 12, '#ffd166', '#3d0e36'); line(K, 1.6, -80, -127, 50, -127); line(K, 1.6, -80, -110, 50, -110); line(K, 1.6, -80, -95, 50, -95); line(K, 1.6, -80, -81, 50, -81); g.restore(); curve(K, 3, d);
    for (let k = 0; k < 10; k++){ const x = -58 + k * 10; line(K, 4.5, x, -73, x - 1, -61); line('#00f0ff', 2.2, x, -73, x - 1, -61); }
  }, 2.2),
  neck:sprite(150, 190, () => { g.translate(70, 150); const p = woolly([16, -112, -6, -92, -16, -56, -34, -22, -40, 6, -14, 26, 22, 24, 42, -4, 44, -42, 52, -76, 46, -108], 15, 5); cel([p], WOOL, 12, 3.6); curls(p, Array.from({length:13}, (_, k) => [-18 + jag(k + 3) * 52, -96 + jag(k + 21) * 108, 7 + jag(k) * 4]), '#5b5684'); for (const [w, c] of [[9, K], [5, '#ff2a5f']]) curve(c, w, 'M-24 -24Q8 0 44 -26'); for (let k = 0; k < 5; k++){ const x = -14 + k * 12; ball(K, x, -14 + (k % 4 ? 4 : 0), 5.500); ball(['#00f0ff', '#ffd166'][k % 2], x, -14 + (k % 4 ? 4 : 0), 3.700); } }, 2.2),
};
BEAST.tail = sprite(75, 65, () => { g.translate(60, 35); cel([woolly([4, -12, -20, -20, -42, -6, -46, 14, -26, 12, 4, 12], 12, 4)], WOOL, 6, 3); }, 2.2);
const heads = {};                                            // cabeza ya dibujada, según cuánto abre la boca
function headArt(jaw, warn, hat){ const j = Math.round(clamp(jaw, 0, 1) * 10), k = [j, +(warn || 0), !!hat].join(); return heads[k] ||= sprite(110, 130, () => { g.translate(34, 74); beastHead(j / 10, warn, j * .1, hat); }, 2.2); }
// galope [fase, x, altura] y desfase de cada pata: posteriores juntas, luego delanteras
const GALLOP = [[0, 40, 0], [.12, -2, 0], [.24, -44, 5], [.38, -56, 26], [.55, -20, 40], [.74, 34, 34], [.9, 56, 12]];
function beastHead(jaw, warn, t, hat){
  const nap = warn === 2; if (nap) warn = 0;                        // origen: nuca
  const ear = (x, r, c) => { g.save(); g.translate(x, -20); g.rotate(r); cel([new Path2D('M-7 3Q-14 -16 -6 -34Q0 -44 5 -38Q1 -24 7 3z')], c, 3, 2.8); g.fillStyle = '#c98d78'; g.fill(new Path2D('M-2 -3Q-6 -18 -2 -31Q1 -18 3 -3z')); g.restore(); };
  ear(9, .05 + Math.sin(t * 7) * .07, WOOL2);
  g.save(); g.translate(8, 9); g.rotate(jaw * .5); cel([new Path2D('M-8 -4L42 -3Q50 2 43 9Q24 15 2 10z')], HIDE, 3, 2.8); if (jaw > .05){ g.fillStyle = '#8c2f34'; g.fill(new Path2D('M4 -4L41 -4L36 3Q18 6 4 -4z')); } cel([new Path2D('M32 -10L43 -10L42 -1L33 -1z')], ['#f4ead0', '#c8b993'], 2, 1.8); line(K, 1.3, 37.500, -10, 37.500, -1); g.restore();
  const p = new Path2D('M-16 10Q-24 -12 -8 -23Q8 -31 24 -20Q38 -13 53 -10Q64 -6 62 4Q60 13 47 13L22 14Q0 20 -16 10z'); cel([p], HIDE, 6, 3.4); g.save(); g.clip(p); g.fillStyle = '#d9c4a4'; g.fill(new Path2D('M36 -20Q44 0 34 20L70 20L70 -20z')); g.fillStyle = '#a58f79'; g.fill(new Path2D('M36 7Q50 11 66 4L66 20L34 20z')); g.restore(); curve(K, 3.2, p);
  curve(K, 3, 'M51 -4Q56 -6 57 -1'); curve(K, 2.2, warn ? 'M40 10Q50 4 59 7' : 'M24 12Q42 15 58 6');
  if (nap) curve(K, 3, 'M9 -8Q20 0 31 -8'); else { g.fillStyle = '#ff2a5f'; g.fill(new Path2D('M10 -8Q17 -17 30 -9Q21 -2 10 -8z')); curve(K, 2, 'M10 -8Q17 -17 30 -9Q21 -2 10 -8z'); ball('#fff', 22, -8.500, 2.200, 2.800); curve(K, 5, 'M7 -16L31 -11'); } curve(K, 1.5, 'M12 -1Q20 2 27 -3');
  ear(-6, -.28 + Math.sin(t * 7 + 1) * .09, WOOL);
  cel([woolly([-20, 4, -24, -18, -10, -36, 6, -36, 19, -24, 12, -17, 2, -18, -6, -8, -10, 6], 11, 4)], WOOL, 5, 2.8);
  if (hat) cel([new Path2D('M38 12Q50 18 60 9L66 34L55 28L47 42L42 27z')], RED, 3, 2.4);        // se quedó con el pañuelo
}
function alpaca(S, ax, gy){
  const u = (S.x + (S.ax || 0)) / 390, bite = S.bite || 0, warn = S.rage || S.mock > 0 || S.t < (S.madT || -9) || S.spit && S.spit.wait > 0, still = S.still || S.over && S.out > .7, nap = S.nap || 0, up = Math.sin((u - .1) * TAU), T = (S.t || 0);
  if (!S.leap) glow(K, ax - 10, gy + 3, 170, .5, 12);
  g.save(); g.translate(ax, gy); g.scale(1.12, 1.12); const hy = -84 - (still ? 4 : up * 7), pitch = still ? 0 : Math.sin((u + .12) * TAU) * .085, ch = Math.cos(pitch), sh = Math.sin(pitch);
  const leg = (x, phase, back, far) => {                      // corvejón atrás en las traseras, rodilla al frente en las delanteras
    let [tx, h] = still ? [x > 0 ? 6 : -6, 0] : curveKey(GALLOP, u + phase); if (S.leap) { tx = x > 0 ? 44 : -48; h = 22; } const X = x * ch, Y = hy + x * sh, [a, b] = reach(tx * .92, -Y - h - 6, 45, back ? -1 : 1), j = chain(X, Y, 45, a, b), c = far ? WOOL2 : WOOL;
    const f = h > 3 ? clamp(tx / 60, -.9, .3) - .3 : 0; g.save(); g.translate(j[4], j[5]); g.rotate(-f); cel([new Path2D('M-6 -4L-7 6L11 6Q11 0 5 -4z')], DARK, 2, 2.6); g.restore();
    limb([j[2], j[3], j[4], j[5]], [7.5, 5], far ? DARK : HIDE, 3, 2.6);
    limb([j[0], j[1], lerp(j[0], j[2], .95), lerp(j[1], j[3], .95)], [back ? 27 : 21, 12], c, 3.2, 7);
  };
  leg(-88, .13, 1, 1); leg(66, .63, 0, 1);
  g.save(); g.translate(-140 * ch, hy - 52 - 140 * sh); g.rotate(-.5 + Math.sin(T * 8) * .18); put(BEAST.tail, -60, -35); g.restore();
  leg(-74, 0, 1, 0); leg(80, .5, 0, 0);
  g.translate(0, hy); g.rotate(pitch); put(BEAST.body, -180, -100);
  g.translate(74, -58); g.rotate(.16 - pitch * 1.6 + (still ? 0 : up * .06) + bite * .8 + (warn ? -.28 : 0) + nap * .3 + (S.sway || 0)); put(BEAST.neck, -70, -150);
  g.translate(30, -108); g.rotate(-.1 + pitch * .8 + bite * .25 + (warn ? .2 : 0) + nap * .25); put(headArt(warn ? 0 : Math.max(bite * (Math.sin(T * 22) * .5 + .5), still ? 0 : .45 + up * .25), nap > .5 ? 2 : warn, S.hat), -34, -74); if (S.mask){ g.save(); g.translate(26, -8); sunMask(); g.restore(); }
  if (warn){ const q = Math.sin(T * 26) * 3; for (const a of [-1, -.5, 0]) line('#ff2a5f', 5, 74 + Math.cos(a) * 8, -4 + Math.sin(a) * 8, 74 + Math.cos(a) * (26 + q), -4 + Math.sin(a) * (26 + q)); }
  g.restore();
}

/* ---------- Torito: carga hacia Killa con la cabeza baja ---------- */
const BULL = ['#2c2448', '#141026'], TROT = [[0, 13, 0], [.15, -2, 0], [.32, -15, 3], [.5, -14, 12], [.7, 6, 14], [.88, 18, 5]];
function torito(x, y, u, t){                                  // x: centro
  g.save(); g.translate(x, y); g.scale(-1, 1); glow(K, 0, 1, 38, .5, 6); const bob = Math.sin(u * TAU) * 2.600, pitch = Math.sin((u + .15) * TAU) * .1;
  const leg = (lx, ph, back, far) => { const [tx, h] = curveKey(TROT, u + ph), Y = -20 - bob - lx * pitch, [a, b] = reach(tx, -Y - h - 2, 10.500, back ? -1 : 1), j = chain(lx, Y, 10.500, a, b); limb(j, [7, 4.2, 3], far ? DARK : BULL, 2.3, 2); g.fillStyle = K; g.fill(pts(j[4] - 4, j[5] - 1, j[4] - 4, j[5] + 3, j[4] + 5, j[5] + 3, j[4] + 4, j[5] - 1)); };
  leg(-19, .12, 1, 1); leg(14, .6, 0, 1); curve(K, 4, `M-27 ${-32 - bob}Q-40 ${-40 - Math.sin(t * 14) * 7} -44 ${-26 - Math.sin(t * 14 + 1) * 8}`);
  g.save(); g.translate(0, -26 - bob); g.rotate(-pitch); const p = new Path2D('M-28 -6Q-29 -14 -14 -13Q2 -20 16 -17Q27 -12 25 2Q18 13 2 10Q-14 12 -24 8Q-29 2 -28 -6z'); cel([p], BULL, 5, 2.8);
  g.save(); g.clip(p); g.translate(-8, 0); weave(-6, -22, 13, 40, '#ff2a5f', '#00f0ff'); line(K, 1.6, -7, -22, -7, 20); line(K, 1.6, 8, -22, 8, 20); g.restore(); curve(K, 2.4, p);
  g.translate(24, -5); g.rotate(.32 + Math.sin(u * TAU) * .1); cel([new Path2D('M-1 -10Q-1 -21 9 -22Q4 -16 6 -9z')], ['#ffd166', '#b8861e'], 2, 2); cel([new Path2D('M-8 -8Q2 -13 9 -6L17 6Q17 13 9 12Q-4 10 -8 -8z')], BULL, 3, 2.6); g.fillStyle = '#6f5a92'; g.fill(egg(13, 8, 4.500, 3.800, .8)); curve(K, 1.6, egg(13, 8, 4.500, 3.800, .8)); ball(K, 14.500, 7, 1.100); cel([new Path2D('M4 -9Q8 -22 19 -20Q12 -15 11 -6z')], ['#ffd166', '#b8861e'], 2, 2); ball('#ff2a5f', 5.500, -2, 2.900, 2.500); ball('#fff', 6.100, -2.000, 1.100); line(K, 2.2, 2, -5.500, 9, -3.500); g.restore();
  leg(-22, 0, 1, 0); leg(18, .5, 0, 0); for (let k = 0; k < 3; k++){ const q = mod(t * 2.2 + k / 3, 1); glow('#ffffff', 44 + q * 18, -12 - q * 6 + k * 3, 4 + q * 7, .7 * (1 - q)); }
  g.restore();
}
