'use strict';
/* Escenarios: paletas cálidas de ilustración 2D clásica (estilo Extreme Pamplona / animación a tinta). */
const THEMES = {
  terrazas: {
    sky:['#3888b8', '#7ac4d4', '#f5e2b0', '#f7be82'], sun:[905, 225, 48, '#fff4cf'], haze:'#ead19e', rim:'#fff0bd', dark:'#222a2e',
    far:ramp('#5a8f96', '#8cb5a6', '#f2daaa'), mid:ramp('#34685e', '#5d8e6c', '#d9c986'), near:ramp('#225042', '#447a4d', '#adc05e'),
    leaf:ramp('#1b4232', '#3f7640', '#c8c45e'), stone:ramp('#4b4642', '#94836e', '#ead09e'), earth:ramp('#453328', '#8a6042', '#d2a26e'), wall:ramp('#7e5442', '#c89668', '#f6daa6'), roof:ramp('#5c2d2a', '#b23e36', '#e88b5a'), snow:1, mote:'#fff2be',
    zones:{campo:{mark:'andenes', back:'arbol casa arbol', set:'arbol agave agave casa', tint:['#ffdca0', .08]}, andenes:{mark:'huaca', back:'muralla arbol muralla', set:'muralla agave arbol', tint:['#82c8b6', .12]}, templo:{mark:'portada', back:'columna muralla', set:'columna muralla estandarte', tint:['#ffa260', .14]}}},
  mercado: {
    sky:['#6e9ac4', '#c9d8dc', '#fce0a8', '#f5aa6e'], sun:[830, 240, 56, '#fff5d6'], haze:'#f4c68e', rim:'#fff2c0', dark:'#352128',
    far:ramp('#a27064', '#d49a74', '#fce0a8'), mid:ramp('#824e52', '#c27c5c', '#f5c484'), near:ramp('#5e3844', '#a86450', '#e8af70'),
    leaf:ramp('#304436', '#668246', '#d8c668'), stone:ramp('#523a3a', '#a87860', '#f4d098'), earth:ramp('#4a352b', '#986c4e', '#e2b682'), wall:ramp('#9c6852', '#e2b88c', '#fff0ce'), roof:ramp('#7a2228', '#cc3038', '#f27c5c'), mote:'#ffe9b4',
    zones:{calle:{mark:'pueblo', back:'casa casa arbol', set:'casa casa vasijas', tint:['#ffd48e', .06]}, puestos:{mark:'cupula', back:'casa puesto casa', set:'puesto puesto estandarte', tint:['#e05868', .10]}, plaza:{mark:'huaca', back:'casa estandarte casa', set:'casa puesto estandarte vasijas', tint:['#9a588c', .14]}}},
  puente: {
    sky:['#1e6478', '#4fa098', '#a6d8b4', '#f2f5cc'], sun:[700, 190, 42, '#fcffe0'], haze:'#c0e2bc', rim:'#eaffc6', dark:'#112b2e',
    far:ramp('#529890', '#8ac2a4', '#e0f0c2'), mid:ramp('#246660', '#489070', '#afd490'), near:ramp('#144644', '#2a6e54', '#82b86c'),
    leaf:ramp('#0d3630', '#24724e', '#aad86e'), stone:ramp('#223c40', '#5a7a6e', '#c4d8a8'), earth:ramp('#362c22', '#785a3a', '#c8a46e'), wall:ramp('#38524c', '#889c78', '#e6e8b2'), roof:ramp('#3a382e', '#846e42', '#d4c474'), mote:'#ecffb6', chasm:1,
    zones:{selva:{mark:'penon', back:'helecho arbol', set:'arbol helecho helecho', tint:['#76d6a6', .05]}, niebla:{mark:'puenteviejo', back:'arbol columna', set:'helecho columna arbol', tint:['#daf2e6', .22]}, cascada:{mark:'cascada', back:'helecho arbol', set:'columna helecho arbol', tint:['#2a7da0', .14]}}},
  nevado: {
    sky:['#26488a', '#5a82c4', '#b8d4f4', '#ffe8e0'], sun:[850, 235, 38, '#fff9f2'], haze:'#d4dcf2', rim:'#ffffff', dark:'#1d2648',
    far:ramp('#627ec0', '#9cb4e4', '#fff0ec'), mid:ramp('#42589c', '#7c94d4', '#ecf0fc'), near:ramp('#304282', '#6e84c8', '#f2f6ff'),
    leaf:ramp('#243860', '#5278a8', '#dcf0ff'), stone:ramp('#323c68', '#7080ba', '#eef2ff'), earth:ramp('#2c325a', '#6876b4', '#e4ecff'), wall:ramp('#444c80', '#949cd0', '#f6f0fa'), roof:ramp('#3e4a88', '#a8bce8', '#ffffff'), snow:1, mote:'#ffffff', cold:1,
    zones:{glaciar:{mark:'glaciar', back:'hielo apacheta', set:'hielo hielo apacheta', tint:['#ffe0e0', .06]}, grieta:{mark:'arcohielo', back:'hielo columna', set:'hielo columna hielo', tint:['#3a6ec8', .18]}, cima:{mark:'huaca', back:'apacheta hielo', set:'estandarte apacheta hielo', tint:['#8862b8', .14]}}},
  fiesta: {
    sky:['#181844', '#4a286e', '#b84266', '#f79c56'], sun:[880, 175, 42, '#fff0c4'], haze:'#8a4268', rim:'#ffd178', dark:'#16122c', night:1,
    far:ramp('#3c2e68', '#6a3e74', '#cc6474'), mid:ramp('#2a2054', '#503266', '#a4506a'), near:ramp('#1e1842', '#3e2a54', '#864a60'),
    leaf:ramp('#1a1c3e', '#384666', '#b07862'), stone:ramp('#282048', '#664a6c', '#eba472'), earth:ramp('#261c34', '#583c52', '#ba7254'), wall:ramp('#3a284e', '#804c62', '#ec9864'), roof:ramp('#2d1c42', '#6e3650', '#d87252'), mote:'#ffd47a',
    zones:{faroles:{mark:'pueblo', back:'casa farol casa', set:'farol casa farol', tint:['#ff9452', .05]}, danza:{mark:'inti', back:'casa farol estandarte', set:'farol puesto estandarte', tint:['#d84276', .10]}, tambo:{mark:'portada', back:'columna farol', set:'farol estandarte columna casa', tint:['#3c5ab8', .14]}}},
};
const CLOTH = ['#d62839', '#f4a236', '#1b8a8f', '#fff3d6', '#7a2c5e'];

/* ---------- Utilería. Origen: centro de la base. T = tema ya velado por la distancia ---------- */
const PROPS = {
  arbol:[330, 380, (T, r) => {                        // queñua retorcida
    const h = 170 + r() * 90, b = (r() - .5) * 70, tr = haze(T.earth, T.dark, .25);
    mass(soft([-26, 4, -13, -h * .4, b - 12, -h * .75, b - 5, -h, b + 9, -h, b + 14, -h * .7, 13, -h * .38, 26, 4], r, 6), [-40, -h, 110, h + 6], tr, r, {s:16, ang:-1.4, rim:T.rim, lit:(u, v) => u * .8});
    for (const [q, e] of [[.5, -70], [.62, 78], [.8, -50]]) curve(tr[2], 9 - q * 5, `M${b * q} ${-h * q}Q${b * q + e * .3} ${-h * q - 24} ${b + e} ${-h - 8 + q * 20}`);
    for (const [x, y, w, k] of [[-72, -h + 8, 62, 34], [78, -h + 2, 66, 36], [0, -h - 34, 88, 46], [-22, -h + 6, 60, 28]]) foliage(b + x, y, w, k, T.leaf, r, 95, 17);
  }],
  agave:[230, 200, (T, r) => {
    for (let k = 0; k < 17; k++){ const a = (k - 8) / 8; blade(T.leaf[clamp(3 + (a * 2 | 0) + (r() * 3 | 0), 0, 7)], a * 12, 2, 70 + r() * 40 - Math.abs(a) * 40, a * 84, 6.5); }
    if (r() < .6){ curve(T.leaf[3], 5, 'M2 0Q8 -90 0 -165'); for (let k = 0; k < 8; k++) foliage(k % 2 ? 11 : -11, -98 - k * 9, 11, 5, T.roof, r, 7, 9); }
  }],
  helecho:[340, 300, (T, r) => {
    for (let k = 0; k < 11; k++){
      const a = (k - 5) / 5, L = 150 + r() * 90, c = T.leaf[clamp(2 + (r() * 4 | 0), 0, 7)], ex = a * 135, ey = -L * (1 - a * a * .45);
      for (let q = .12; q < 1; q += .06){ const x = 2 * (1 - q) * q * a * 30 + q * q * ex, y = 2 * (1 - q) * q * ey * .9 + q * q * ey, l = 38 * (1 - q) + 7; dab(c, x - l * .35, y + l * .2, l, 9, .55 + a * .5, .95); dab(T.leaf[Math.min(7, 5 + (q * 3 | 0))], x + l * .35, y + l * .2, l, 8, -.55 + a * .5, .8); }
    }
  }],
  casa:[340, 320, (T, r) => {
    const w = 190 + r() * 60, h = 120 + r() * 46, x = -w / 2, d = haze(T.wall, T.dark, .7);
    mass(slab(x, -h, w, h + 6, r, 9), [x, -h, w, h + 6], T.wall, r, {s:26, ang:.05, lit:(u, v) => .35 + u * .5 - v * .2});
    for (let k = 0; k < 9; k++) dab(T.stone[2 + (r() * 4 | 0)], x + r() * w, -r() * 24, 30, 15, 0, .8);
    mass(pts(-19, 4, -14, -68, 14, -68, 19, 4), [-20, -70, 40, 74], d, r, {s:14}); line(T.wall[7], 3, 15, -66, 19, 0);
    for (const q of [-.33, .33]){ const u = q * w; g.fillStyle = T.night ? '#ffc868' : d[1]; g.fill(pts(u - 13, -h * .42, u - 10, -h * .68, u + 10, -h * .68, u + 13, -h * .42)); if (T.night) glow('#ffae4a', u, -h * .54, 46, .65); else line(T.wall[7], 2.5, u + 10, -h * .68, u + 13, -h * .42); }
    const e = w / 2 + 28, t = -h - 74 - r() * 22, z = []; for (let k = 0; k <= 16; k++) z.push(lerp(e, -e, k / 16), -h + 10 + r() * 13);
    mass(pts(-w * .27, t + 5, 0, t, w * .27, t + 4, ...z), [-e, t, e * 2, -h - t + 26], T.roof, r, {s:26, ang:u => 1.57 - (u - .5) * -1.1, rim:T.rim, lit:(u, v) => .25 + u * .55 + (1 - v) * .2});
    line(haze(T.roof, T.dark, .3)[2], 6, -w * .27, t + 7, w * .27, t + 6);
  }],
  puesto:[320, 250, (T, r) => {
    const a = r() * 5 | 0, c = haze(CLOTH, T.haze, T.d || 0), A = c[a], B = c[3], wood = haze(T.earth, T.dark, .2);
    for (const x of [-116, 112]) mass(slab(x, -168, 9, 172, r, 3), [x, -168, 9, 172], wood, r, {s:12, ang:1.57});
    mass(slab(-128, -58, 254, 62, r), [-128, -58, 254, 62], wood, r, {s:20, ang:0}); weave(-122, -46, 242, 22, c[(a + 2) % 5], c[1]);
    for (let k = 0; k < 11; k++){ const x = -106 + k * 21, q = c[(k * 3 + a) % 5]; ball(mix(q, T.dark, .35), x, -66, 14, 13); glow(mix(q, '#ffffff', .35), x + 4, -72, 9, .9); }
    for (let k = 0; k < 7; k++){ const x = -140 + k * 40, q = k % 2 ? B : A; mass(new Path2D(`M${x + 8} -190L${x + 46} -190L${x + 40} -136q-19 18 -40 0z`), [x, -190, 48, 66], ramp(mix(q, T.dark, .45), q, mix(q, '#fff2c8', .45)), r, {s:18, ang:1.4, n:20}); }
    line(T.rim, 2.5, -128, -190, 142, -190);
  }],
  vasijas:[210, 150, (T, r) => {
    for (const [x, s] of [[-58, .9], [44, 1.15], [-6, .75]]){ g.save(); g.translate(x, 0); g.scale(s, s); jarShape(T, r, 0); g.restore(); }
  }],
  estandarte:[120, 400, (T, r) => {
    const c = haze(CLOTH, T.haze, T.d || 0), a = r() * 3 | 0, h = 300 + r() * 60;
    mass(slab(-30, -h, 8, h + 4, r, 2), [-30, -h, 8, h], haze(T.earth, T.dark, .2), r, {s:12, ang:1.57});
    const p = new Path2D(`M-24 ${-h + 8}L44 ${-h + 12}Q36 ${-h + 100} 46 ${-h + 200}L12 ${-h + 178}L-22 ${-h + 204}Q-14 ${-h + 100} -24 ${-h + 8}z`), q = c[a];
    mass(p, [-26, -h, 74, 206], ramp(mix(q, T.dark, .5), q, mix(q, '#ffe9b8', .4)), r, {s:22, ang:1.5});
    g.save(); g.clip(p); g.globalAlpha = .85; weave(-26, -h + 26, 80, 18, c[3], c[(a + 1) % 5]); weave(-26, -h + 126, 80, 18, c[(a + 2) % 5], c[1]); chakana(c[1], 10, -h + 84, 21); g.restore();
  }],
  muralla:[400, 260, (T, r) => {
    let x = -185; while (x < 175){ const w = 60 + r() * 60, h = 95 + r() * 90; stones(x, -h, Math.min(w, 185 - x), h + 4, T, r); x += w - 3; }
    g.save(); g.globalCompositeOperation = 'destination-out'; g.fill(pts(-40, -14, -31, -76, 15, -76, 24, -14)); g.restore();
    mass(pts(-40, -14, -31, -76, 15, -76, 24, -14), [-42, -78, 68, 66], haze(T.stone, T.dark, .72), r, {s:18}); line(T.stone[7], 3, 15, -75, 24, -16);
    foliage(-120, -110, 46, 15, T.leaf, r, 32, 13); foliage(100, -120, 52, 15, T.leaf, r, 32, 13);
  }],
  columna:[190, 380, (T, r) => {
    const h = 210 + r() * 120; stones(-36, -h, 72, h + 4, T, r, 34); stones(-50, -h - 24, 100, 28, T, r, 28);
    foliage(-24, -h - 24, 36, 11, T.leaf, r, 26, 12); for (let k = 0; k < 6; k++) curve(T.leaf[2 + k % 4], 3, `M${-44 + k * 14} ${-h - 16}q${r() * 12 - 6} 40 ${r() * 16 - 8} ${50 + r() * 60}`);
  }],
  apacheta:[180, 220, (T, r) => {
    let w = 66, y = 0; for (let k = 0; k < 7; k++){ const h = 27 - k * 2.6; mass(soft([-w, y, -w * .9, y - h, 0, y - h * 1.15, w * .92, y - h, w, y, 0, y + 3], r, 8), [-w, y - h * 1.2, w * 2, h * 1.3], T.stone, r, {s:16, rim:T.rim}); y -= h * .86; w *= .79; }
    curve(T.dark, 3, `M0 ${y}l3 -46`); for (let k = 0; k < 3; k++) dab(CLOTH[k], 26, y - 40 + k * 11, 48, 12, .15 + k * .15);
  }],
  hielo:[260, 330, (T, r) => {
    for (const [x, h, w] of [[-72, 130, 34], [62, 170, 40], [-24, 250, 48], [22, 118, 34], [98, 78, 24]]){
      const k = h * (.8 + r() * .35), l = (r() - .5) * 30, p = pts(x - w, 4, x - w * .7, -k * .45, x + l, -k, x + w * .75, -k * .38, x + w, 4);
      mass(p, [x - w, -k, w * 2, k + 4], ramp('#4a63bc', '#8fc0ea', '#ffffff').map(c => mix(c, T.haze, T.d || 0)), r, {s:20, ang:-1.2, lit:u => u < .5 ? .3 + u * .3 : .55 + u * .4, rim:'#ffffff'});
      line('#ffffffb0', 2, x + l, -k + 3, x + l * .4, -k * .4, x + w * .1, 0);
    }
  }],
  farol:[320, 330, (T, r) => {
    for (const x of [-142, 138]) mass(slab(x, -270, 8, 274, r, 2), [x, -270, 8, 274], haze(T.earth, T.dark, .3), r, {s:12, ang:1.57});
    curve(T.dark, 2.5, 'M-138 -262Q0 -170 142 -262');
    for (let k = 0; k < 5; k++){ const t = (k + .5) / 5, x = lerp(-138, 142, t), y = -262 + 184 * t * (1 - t) + 26, c = ['#ff9a48', '#ffd06a', '#ff6a52'][k % 3]; glow(c, x, y, 74, .55); mass(egg(x, y, 17, 21), [x - 17, y - 21, 34, 42], ramp(mix(c, '#8a2440', .5), c, '#fff3c8'), r, {s:12, ang:1.57, lit:(u, v) => 1 - Math.hypot(u - .5, v - .55) * 1.3}); line(T.dark, 3, x - 7, y - 21, x + 7, y - 21); line(T.dark, 3, x - 6, y + 21, x + 6, y + 21); }
  }],
};
function stones(x, y, w, h, T, r, s = 38){                  // sillería inca: piezas irregulares ajustadas
  rect(T.stone[1], x + 2, y + 2, w - 4, h - 2);
  for (let q = y; q < y + h - 4;){
    let k = s * (.6 + r() * .35); if (y + h - q - k < 12) k = y + h - q;
    for (let p = x; p < x + w - 3;){ let l = s * (.8 + r() * .9); if (x + w - p - l < s * .5) l = x + w - p; const hh = Math.min(k, y + h - q); if (hh > 3) mass(slab(p + .8, q + .8, l - 1.6, hh - 1.6, r, 4), [p, q, l, hh], T.stone, r, {s:15, n:9, ang:.1, rim:T.rim + '', rw:2.4, lit:(u, v) => .62 - v * .45 + (p - x) / w * .25 + (u - .5) * .1}); p += l; }
    q += k;
  }
}
function jarShape(T, r, look){                               // aríbalo pintado, 70 de alto
  const c = [['#a8482f', '#f0dcae', '#2a2430'], ['#1f6f78', '#f0c060', '#f0dcae'], ['#8a2f4a', '#f0dcae', '#e0a23a']][look % 3], p = new Path2D('M-9 -66L9 -66L7 -52Q29 -44 28 -22Q26 0 0 3Q-26 0 -28 -22Q-29 -44 -7 -52z');
  mass(p, [-29, -66, 58, 70], ramp(mix(c[0], T.dark, .6), c[0], mix(c[0], '#ffe2a8', .55)), r, {s:16, ang:.2, lit:(u, v) => .2 + u * .65 - v * .15});
  g.save(); g.clip(p); g.globalAlpha = .9; weave(-30, -37, 60, 14, c[1], c[2]); line(c[1], 2.5, -30, -18, 30, -18); g.globalAlpha = .4; ball(T.dark, -30, -22, 16, 34); g.restore();
  line(T.rim, 3, -10, -66, 10, -66); curve(T.rim, 2, 'M9 -51Q27 -43 26 -24');
}

/* ---------- Hitos: una gran ilustración por zona ---------- */
const MARKS = {
  andenes:(T, r) => { for (let k = 0; k < 9; k++){ const y = -330 + k * 38, w = 130 + k * 34, x = -60 + k * 3; mass(soft([x - w, 10, x - w, y + 24, x - w * .6, y + 4, x, y - 6, x + w * .7, y + 5, x + w, y + 26, x + w, 10], r, 8), [x - w, y - 8, w * 2, 56], T.leaf, r, {s:24, ang:.05, n:90, rim:T.rim}); for (let q = -w + 14; q < w - 14; q += 15) dab(T.stone[2 + (r() * 5 | 0)], x + q, y + 30 + Math.abs(q / w) * 16, 19, 15, .05); } },
  huaca:(T, r) => { for (let k = 0; k < 6; k++){ const w = 640 - k * 98, y = -(k + 1) * 50; stones(-w / 2, y, w, 53, T, r, 34); for (let q = -w / 2 + 20; q < w / 2 - 20; q += 70) foliage(q + r() * 30, y, 26, 6, T.leaf, r, 8, 12); } mass(pts(-38, 6, -24, -300, 24, -300, 38, 6), [-38, -300, 76, 306], haze(T.stone, T.rim, .25), r, {s:20, ang:0}); stones(-62, -372, 124, 74, T, r, 26); rect(T.dark, -16, -352, 32, 52); glow(T.rim, 0, -326, 40, .8); },
  portada:(T, r) => { stones(-230, -300, 130, 304, T, r, 42); stones(100, -300, 130, 304, T, r, 42); stones(-262, -384, 524, 88, T, r, 44); glow(T.rim, 0, -190, 190, .8); mass(egg(0, -342, 34), [-34, -376, 68, 68], ramp('#a8642c', '#f0b848', '#fff0b8'), r, {s:14}); for (let k = 0; k < 12; k++){ const a = k / 12 * TAU; line(T.rim, 5, Math.cos(a) * 40, -342 + Math.sin(a) * 38, Math.cos(a) * 56, -342 + Math.sin(a) * 50); } foliage(-210, -386, 50, 12, T.leaf, r, 30, 14); foliage(190, -386, 60, 12, T.leaf, r, 30, 14); },
  pueblo:(T, r) => { for (let k = 0; k < 13; k++){ const row = k < 4 ? 0 : k < 8 ? 1 : 2, i = k - [0, 4, 8][row]; g.save(); g.translate(-230 + i * [150, 135, 118][row] + r() * 24, [-190, -96, 0][row]); g.scale(.72, .72); PROPS.casa[2](T, r); g.restore(); if (!row) rect(T.wall[3], -290 + i * 150, -192, 150, 200); } },
  cupula:(T, r) => { stones(-150, -230, 300, 234, T, r, 38); for (const x of [-190, 128]){ stones(x, -340, 62, 344, T, r, 30); mass(new Path2D(`M${x - 6} -338Q${x + 31} -430 ${x + 68} -338z`), [x - 6, -410, 76, 74], T.roof, r, {s:18, rim:T.rim}); } mass(new Path2D('M-128 -228Q-120 -372 0 -386Q120 -372 128 -228z'), [-128, -386, 256, 160], T.roof, r, {s:28, ang:u => u * 2.4 - 2, rim:T.rim}); mass(new Path2D('M-34 4V-96Q0 -138 34 -96V4z'), [-34, -130, 68, 134], haze(T.wall, T.dark, .7), r, {s:20}); },
  penon:(T, r) => { for (const [x, w, h] of [[-190, 90, 300], [170, 110, 350], [-10, 130, 440]]){ mass(soft([x - w, 10, x - w * .85, -h * .5, x - w * .55, -h * .88, x, -h, x + w * .5, -h * .9, x + w * .8, -h * .48, x + w, 10], r, 26), [x - w, -h, w * 2, h + 10], T.stone, r, {s:32, ang:1.35, lit:(u, v) => .15 + u * .7 - v * .1}); foliage(x, -h + 22, w * .6, 26, T.leaf, r, 100, 18); foliage(x + w * .5, -h * .5, w * .3, 40, T.leaf, r, 50, 16); } },
  puenteviejo:(T, r) => { stones(-330, -260, 110, 264, T, r, 38); stones(220, -260, 110, 264, T, r, 38); const f = x => -190 + (1 - (x / 220) ** 2) * 62; for (let x = -220; x < 220; x += 13){ line(T.earth[3], 3, x, f(x) - 44, x, f(x)); dab(T.earth[4 + (r() * 3 | 0)], x, f(x) + 3, 16, 11); } for (const d of [0, -44]){ const p = new Path2D(); for (let x = -224; x <= 224; x += 14) p.lineTo(x, f(x) + d); curve(T.earth[5], 5, p); } foliage(-280, -262, 60, 18, T.leaf, r, 50, 16); foliage(280, -262, 60, 18, T.leaf, r, 50, 16); },
  cascada:(T, r) => { MARKS.penon(T, r); for (let k = 0; k < 130; k++){ const v = r(); dab(mix('#ffffff', T.haze, r() * .6), 74 + (r() - .5) * (34 + v * 30), -372 + v * 370, 70 + r() * 60, 9, 1.57, .75); } glow('#ffffff', 74, -8, 120, .9, 50); },
  glaciar:(T, r) => { for (let k = 0; k < 9; k++){ const x = -330 + k * 78, h = 150 + r() * 190; mass(pts(x - 60, 6, x - 48, -h * .7, x - 10, -h, x + 34, -h * .82, x + 62, 6), [x - 60, -h, 124, h + 6], ramp('#5567c0', '#9ccbee', '#ffffff').map(c => mix(c, T.haze, .3)), r, {s:28, ang:1.5, rim:'#ffffff', lit:(u, v) => .2 + u * .6 + (1 - v) * .2}); } },
  arcohielo:(T, r) => mass(new Path2D('M-330 6L-280 -230Q-220 -380 -20 -390Q210 -392 290 -210L340 6L190 6Q190 -220 0 -238Q-170 -226 -180 6z'), [-330, -392, 670, 398], ramp('#4a5cb8', '#8fc4ee', '#ffffff').map(c => mix(c, T.haze, .2)), r, {s:36, ang:u => -1.5 + u * 1.2, rim:'#ffffff', rw:6}),
  inti:(T, r) => { glow('#ff9a4a', 0, -230, 330, .75); for (let k = 0; k < 20; k++){ const a = k / 20 * TAU, l = k % 2 ? 196 : 158; g.fillStyle = k % 2 ? '#ff8a46' : '#ffc65c'; g.fill(pts(Math.cos(a - .13) * 112, -230 + Math.sin(a - .13) * 112, Math.cos(a) * l, -230 + Math.sin(a) * l, Math.cos(a + .13) * 112, -230 + Math.sin(a + .13) * 112)); } mass(egg(0, -230, 116), [-116, -346, 232, 232], ramp('#c04a48', '#ffb04e', '#fff0b4'), r, {s:30, lit:(u, v) => 1 - Math.hypot(u - .5, v - .5) * 1.1}); for (const s of [-1, 1]){ g.fillStyle = '#5a1f3c'; g.fill(egg(s * 42, -252, 17, 11)); curve('#a83c44', 7, `M${s * 20} -272Q${s * 44} -290 ${s * 70} -268`); } g.fillStyle = '#a83c44'; g.fill(pts(-11, -204, 0, -252, 11, -204)); curve('#5a1f3c', 9, 'M-42 -178Q0 -150 42 -178'); stones(-70, -96, 140, 100, T, r, 30); },
};

/* ---------- Capas ---------- */
const wrap = (x, w, fn) => { for (const q of [x, x - TW]) if (q < TW && q + w > 0){ g.save(); g.translate(q, 0); fn(); g.restore(); } };
const waves = (x, y, a, f, p) => y + Math.sin(x / TW * TAU * f + p) * a + Math.sin(x / TW * TAU * (f * 2 + 1) + p * 2) * a * .42;
function veil(c, y0, y1, a){ const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, c + '00'); q.addColorStop(1, c + a); g.save(); g.globalCompositeOperation = 'source-atop'; rect(q, 0, y0, TW, H); g.restore(); }

// el borde derecho se funde con el reflejo del izquierdo: el mosaico se repite sin costura
function seamless(s){
  const n = 110, k = s.width / TW, m = sprite(n, s.h, () => { g.save(); g.translate(n, 0); g.scale(-1, 1); g.drawImage(s, 0, 0, n * k, s.height, 0, 0, n, s.h); g.restore(); const q = g.createLinearGradient(0, 0, n, 0); q.addColorStop(0, '#0000'); q.addColorStop(1, '#000'); g.globalCompositeOperation = 'destination-in'; rect(q, 0, 0, n, s.h); }, k);
  const c = s.getContext('2d'); c.globalCompositeOperation = 'source-atop'; c.drawImage(m, TW - n, 0, n, s.h); return s;
}
function skyLayer(T, r){
  const c = v => at(T.sky, v), [sx, sy, sr, sc] = T.sun;
  for (let y = 0; y < H; y += 4) rect(c(y / 520), 0, y, W, 5);
  for (let n = 0; n < 9; n++){ const y = n * 62, q = [-9, H]; for (let x = -9; x <= W + 60; x += 60) q.push(x, y + Math.sin(x / 170 + n * 2) * 8 + r() * 6); q.push(W + 9, H); g.fillStyle = c((n + .5) / 9); g.fill(pts(...q)); }
  if (T.night || T.cold) for (let k = 0; k < 120; k++){ const y = r() * r() * 360, s = 1 + r() * 2; glow('#fff4d4', r() * W, y, s * 2.4, .82); }
  glow(sc, sx, sy, sr * 2.5, .45);
  ball(sc + '44', sx, sy, sr * 1.65);
  ball(sc, sx, sy, sr);
  for (let k = 0; k < 8; k++){
    const x = r() * W, y = 70 + r() * 230, s = .6 + r() * .85; const b = [[-88, 4, 46, 9], [-40, -6, 44, 17], [14, -13, 50, 24], [66, -3, 46, 15], [112, 5, 40, 8]]; for (const [m, dy] of [[.38, 6], [.75, 0]]){ g.fillStyle = mix(c(y / 520), T.night ? T.haze : '#ffffff', m); const p = new Path2D(); for (const [a, e, i, j] of b) p.addPath(egg(x + a * s, y + (e + dy) * s, i * s, j * s)); g.fill(p); }
  }
}
function peaks(T, R, r, n, h0, h1, snow){
  const order = Array.from({length:n}, (_, k) => k).sort((a, b) => a * 7 % n - b * 7 % n);
  for (const k of order){
    const w = TW / n * (1.7 + r() * .7), h = h0 + r() * (h1 - h0), a = w * (.4 + r() * .2), y = 600, t = y - h;
    const p = soft([0, y + 30, 0, y, a * .35, y - h * .3, a * .62, y - h * .62, a * .85, y - h * .86, a, t - 12, a + 5, t - 12, a + (w - a) * .16, y - h * .84, a + (w - a) * .42, y - h * .5, a + (w - a) * .7, y - h * .24, w, y, w, y + 30], r, 16);
    const seed = r() * 1e6 | 0;
    wrap(k * TW / n, w, () => { const q = rng(seed); mass(p, [0, t - 14, w, h + 20], R, q, {d:w * .2, s:34, n:230, ang:u => u * w < a ? -.95 : .95, lit:(u, v) => (u * w > a + Math.sin(v * 17) * 16 ? .72 : .24) - v * .12 + (1 - v) * .16, rim:T.rim, rw:T.night ? 1.5 : 3});
      if (snow){ g.save(); g.clip(p); for (let i = 0; i < 80; i++){ const v = q() ** 1.6, x = a + (q() - .5) * v * w * .5, right = x > a; dab(right ? '#fff6ea' : mix('#fff6ea', R[1], .5), x, t + v * h * .42, 46 * (1 - v * .5), 13, right ? .95 : -.95, .85 * (1 - v)); } g.restore(); } });
  }
  veil(T.haze, 330, 610, 'f0');
}
function hillLayer(T, R, r, f, dens){
  const p = new Path2D(); p.moveTo(-70, H + 70); for (let x = -70; x <= TW + 70; x += 10) p.lineTo(x, f(x)); p.lineTo(TW + 70, H + 70);
  let top = H; for (let x = 0; x < TW; x += 40) top = Math.min(top, f(x));
  mass(p, [-70, top, TW + 140, H - top + 70], R, r, {s:46, n:1300, ang:.08, lit:(u, v) => .95 - v * 1.25, rim:T.rim, rw:T.night ? 2 : 5});
  for (let k = 0; k < dens; k++){ const x = 40 + r() * (TW - 80); foliage(x, f(x) - 2, 24 + r() * 46, 9 + r() * 15, T.cold ? R : haze(T.leaf, T.haze, T.d), r, 24, 15); }
}
function groundLayer(T, r){                                // y = 20 es la línea que se pisa
  if (T.chasm){                                            // tablones y soga sobre el abismo
    for (let x = 0; x < TW; x += 30) mass(slab(x + 1.5, 20 + r() * 1.5, 27, 17, r, 4), [x, 18, 30, 20], T.earth, r, {s:14, n:12, ang:.05, rim:T.rim, rw:3});
    line(T.dark, 9, 0, 42, TW, 42); for (let x = 0; x < TW; x += 13) dab(T.earth[4 + (r() * 3 | 0)], x, 42, 20, 9, .6);
    for (let k = 0; k < 60; k++){ const x = 10 + r() * (TW - 20), l = 20 + r() * 66; curve(T.leaf[2 + (r() * 4 | 0)], 2 + r() * 3, `M${x} 42q${r() * 14 - 7} ${l * .5} ${r() * 18 - 9} ${l}`); foliage(x, 44 + l * .6, 7, l * .4, T.leaf, r, 7, 9); }
    return;
  }
  const n = 160; mass(pts(-70, 20, TW + 70, 20, TW + 70, n + 60, -70, n + 60), [-70, 20, TW + 140, n + 40], T.earth, r, {s:40, n:1000, ang:.03, lit:(u, v) => .62 - v * .85});
  for (let k = 0; k < 46; k++){ const w = 16 + r() * 44, x = 6 + r() * (TW - w - 12), y = 36 + r() ** 1.4 * 90, h = w * (.35 + r() * .25); mass(slab(x, y, w, h, r, 7), [x, y, w, h], haze(T.stone, T.dark, .3 + (y - 30) / 190), r, {s:14, n:9, ang:.1, rim:T.rim, rw:2}); }
  for (let x = 0; x < TW; x += 9) dab(T.earth[6 + (r() * 2 | 0)], x, 23 + r() * 3, 30, 8, (r() - .5) * .1, .85);
  if (T.cold) for (let x = 0; x < TW; x += 14) dab(r() < .7 ? '#d8f4ff' : T.earth[6], x, 22 + r() * 6, 44, 13, (r() - .5) * .12, .9);
  else for (let x = 6; x < TW - 6; x += T.snow ? 5 : 15){ const h = 6 + r() * (T.snow ? 14 : 9); blade(T.leaf[2 + (r() * 6 | 0)], x, 24, h, (r() - .3) * 11, 1.8); }
  // Contorno de tinta + luz cálida superior para el suelo jugable
  line(K, 3.2, 0, 20.5, TW, 20.5);
  line(T.rim, 1.8, 0, 22.5, TW, 22.5);
}
const foreProps = {                                        // siluetas desenfocadas en primer plano
  terrazas:(T, r) => PROPS.agave[2](T, r), puente:(T, r) => PROPS.helecho[2](T, r), nevado:(T, r) => PROPS.apacheta[2](T, r), mercado:(T, r) => PROPS.vasijas[2](T, r), fiesta:(T, r) => PROPS.agave[2](T, r),
};

let cache = null;                                          // solo un escenario en memoria
function world(L){
  if (cache && cache.L === L) return cache;
  tints.clear(); propArt.clear();
  const T = THEMES[L.theme], r = rng(L.seed * 97 + 5), w = {L, T}, veiled = d => ({...T, d, ...Object.fromEntries(['leaf', 'stone', 'earth', 'wall', 'roof'].map(k => [k, haze(T[k], T.haze, d)]))});
  inkW = 0;
  const B = veiled(.42), F = veiled(.14), M = veiled(.55), {len, zones} = buildLevel(L);
  w.sky = sprite(W, H, () => skyLayer(T, r), 1);
  w.far = sprite(TW, H, () => peaks(T, T.far, r, 7, 210, 370, T.snow), 1);
  w.mid = sprite(TW, H, () => peaks(T, T.mid, r, 9, 110, 215, 0), 1);
  const hb = x => waves(x, 470, 22, 3, L.seed), hf = x => waves(x, 512, 13, 4, L.seed * 2);
  w.back = seamless(sprite(TW, H, () => { hillLayer(B, haze(T.near, T.haze, .42), r, hb, 26); veil(T.haze, 470, 620, 'd0'); }, 1));
  w.set = seamless(sprite(TW, H, () => hillLayer(F, haze(T.near, T.dark, .12), r, hf, 40), 1));
  w.ground = seamless(sprite(TW, 160, () => groundLayer(T, r), 1.25));
  inkW = 2.6; w.cliff = sprite(46, 200, () => mass(soft([0, -10, 0, 210, 14, 200, 8, 150, 22, 110, 12, 70, 26, 34, 20, -10], r, 8), [0, 0, 30, 200], haze(T.earth, T.dark, .5), r, {s:18, ang:1.4}));
  // utilería de cada zona
  const zone = x => { let i = 0; w.zones.forEach((z, k) => { if (x >= z.x) i = k; }); return i; }, pool = {};
  w.zones = zones.map(z => ({x:z.x, ...T.zones[z.name]}));
  const art = (n, D, key) => (inkW = 0, pool[key + n + (r() * 2 | 0)] ||= sprite(PROPS[n][0], PROPS[n][1] + 10, () => { g.translate(PROPS[n][0] / 2, PROPS[n][1]); PROPS[n][2](D, r); }, key === 'b' ? 1 : 1.4));
  const plant = (list, par, D, key, f, gapX) => { const out = []; let k = 0; for (let x = 40; x < len * par + W; x += gapX * (.55 + r() * .9)){ const names = w.zones[zone((x - W / 2) / par)][list].split(' '), s = art(names[(k++ + (r() * 1.4 | 0)) % names.length], D, key); out.push({s, x, y:f(mod(x, TW)) + 26}); } return out; };
  w.backProps = plant('back', .3, B, 'b', hb, 300); w.setProps = plant('set', .6, F, 's', hf, 410);
  w.marks = w.zones.map((z, i) => ({x: ((z.x + (w.zones[i + 1]?.x ?? len)) / 2) * .1 + W * .5, s: sprite(760, 480, () => { g.translate(380, 470); MARKS[z.mark](M, r); g.globalCompositeOperation = 'source-atop'; const q = g.createLinearGradient(0, -260, 0, 10); q.addColorStop(0, T.haze + '00'); q.addColorStop(1, T.haze + 'e0'); rect(q, -380, -470, 760, 480); }, 1)}));
  inkW = 0; const D = {...T, d:.75, haze:T.dark, ...Object.fromEntries(['leaf', 'stone', 'earth', 'wall', 'roof'].map(k => [k, haze(T[k], T.dark, .82)]))};
  w.fore = [0, 1].map(() => { const s = sprite(420, 380, () => { g.translate(210, 330); g.scale(1.15, 1.15); foreProps[L.theme](D, r); }, .7); return sprite(420, 380, () => { g.filter = 'blur(4px)'; put(s, 0, 0); }, .7); });
  w.lens = sprite(W, H, () => { const q = g.createRadialGradient(W * .52, H * .5, H * .45, W * .52, H * .5, W * .68); q.addColorStop(0, T.dark + '00'); q.addColorStop(1, T.dark + '60'); rect(q, 0, 0, W, H); }, 1);
  inkW = 2.6; return cache = w;
}
const tile = (sp, scroll, y = 0) => { const x = -mod(scroll, TW); put(sp, x, y); if (x + TW < W) put(sp, x + TW, y); };
function backdrop(w, cx, cy, t){                           // todo lo que queda detrás de la acción
  const {T} = w; put(w.sky, 0, 0); if (T.night) fireworks(t);
  tile(w.far, cx * .04, cy * .06);
  for (const m of w.marks){ const x = m.x - cx * .1 - 380; if (x > -760 && x < W) put(m.s, x, 88 + cy * .1); }
  tile(w.mid, cx * .16, cy * .14);
  let i = 0; w.zones.forEach((z, k) => { if (cx + PX >= z.x) i = k; });      // la luz cambia de una zona a otra
  const z = w.zones[i], pr = w.zones[Math.max(0, i - 1)], f = clamp((cx + PX - z.x) / 1400, 0, 1);
  g.globalAlpha = lerp(pr.tint[1], z.tint[1], f); rect(mix(pr.tint[0], z.tint[0], f), 0, 0, W, H); g.globalAlpha = 1;
  const row = (list, par, y) => { for (const p of list){ const x = p.x - cx * par - p.s.w / 2; if (x > -p.s.w && x < W) put(p.s, x, p.y - p.s.h + y); } };
  row(w.backProps, .3, cy * .28); tile(w.back, cx * .3, cy * .28);
  for (let k = 0; k < 4; k++) glow(T.haze, mod(k * 520 - cx * .4 - t * 9, W + 900) - 450, 500 + k % 2 * 34 + cy * .4, 430, T.chasm ? .6 : .34, 74);
  row(w.setProps, .6, cy * .6); tile(w.set, cx * .6, cy * .6);
  const q = g.createLinearGradient(0, 330, 0, G + 20 + cy); q.addColorStop(0, T.haze + '00'); q.addColorStop(1, T.haze + (T.night ? '58' : '88')); rect(q, 0, 330, W, H - 330);   // aire entre el fondo y la acción
}
function fireworks(t){
  for (let n = 0; n < 3; n++){ const q = Math.floor(t * .45 + n / 3), u = mod(t * .45 + n / 3, 1), x = 150 + mod(q * 317 + n * 260, 900), y = 80 + mod(q * 71, 130), c = ['#00f0ff', '#ff2a5f', '#ffd166'][(q + n) % 3]; if (u > .85) continue;
    glow(c, x, y, 120 * u + 30, .42 * (1 - u)); for (let m = 0; m < 22; m++){ const a = m / 22 * TAU, d = Math.sqrt(u) * (60 + m % 3 * 22); glow(c, x + Math.cos(a) * d, y + Math.sin(a) * d + u * u * 40, 6, 1 - u); } }
}
