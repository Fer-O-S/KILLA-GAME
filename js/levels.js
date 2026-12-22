'use strict';
/* Niveles como datos. Nada de aquí dibuja: el aspecto de cada tipo vive en props.js. */

const STEP_UP = 26;                                  // desnivel que Killa sube corriendo, sin saltar

// Qué hace cada tipo. w, h en px; crush: Pompón lo aplasta al pasar.
//   hurt = daña · slow = frena y no deja saltar · solid = muro con cima pisable · top = pisable solo desde arriba · bounce = impulsa · gap = vacío
const KINDS = {
  mata:     {act:'slow',  w:50,  h:34,  crush:1},    // arbusto: enreda, no golpea
  vasija:   {act:'hurt',  w:46,  h:50,  crush:1},    // mediano
  monolito: {act:'hurt',  w:42,  h:92,  crush:1},    // alto: pide el salto completo
  espinas:  {act:'hurt',  w:130, h:26,  crush:1},    // ancho: pide un salto largo
  torito:   {act:'hurt',  w:62,  h:44,  roll:130},   // embiste de frente
  condor:   {act:'hurt',  w:80,  h:46,  lift:60, roll:150},
  tejido:   {act:'hurt',  w:70,  h:170, lift:60, crush:1},
  roca:     {act:'hurt',  w:54,  h:46,  crush:1, fall:430},
  bloque:   {act:'solid', w:200, h:60},
  pilar:    {act:'solid', w:120, h:60},
  techo:    {act:'top',   w:300, h:110},
  puente:   {act:'top',   w:600, h:210},
  tambor:   {act:'bounce', w:64,  h:26, power:1150},
  toldo:    {act:'bounce', w:150, h:72, power:980},
  hueco:    {act:'gap',   w:150, h:0},
};

// Frases de nivel. Las distancias están en segundos de carrera, así el ritmo es igual a cualquier velocidad.
// b.add(tipo, inicio, {w: segundos, h: cima en px, base: px}); cada frase devuelve cuánto dura.
const PIECES = {
  pausa:   (b, n = 1) => n,
  hilera:  (b, n = 2) => { for (let t = .2; t < n; t += .22) b.corn(t, 42); return n; },       // recta para correr
  mata:    b => { b.add('mata', 0); return 1.1; },
  vasija:  b => { b.add('vasija', 0); b.corn(.06, 135); return 1.2; },
  terceto: b => { b.add('mata', 0); b.add('vasija', .95); b.add('mata', 1.9); b.corn(1, 135); return 3; },
  monolito:b => { b.add('monolito', 0); b.corn(.05, 170); return 1.4; },
  zarza:   b => { b.add('espinas', 0, {w:.34}); b.corn(.17, 140); return 1.45; },
  matorral:b => { b.bushes(0); b.corn(.17, 140); return 1.6; },
  muro:    b => { b.add('bloque', 0, {w:1.1, h:62}); b.corn(.5, 104); b.corn(.75, 104); return 2; },
  terraza: b => { b.add('bloque', 0, {w:2, h:58}); b.add('vasija', 1.05, {base:58}); b.corn(1.1, 200); return 3; },
  // tres alturas encadenadas hasta la cima y bajada escalonada
  piramide:(b, n = 3) => {
    const up = .72, down = .36, rise = 58, total = n * (up + down) + .5;
    for (let i = 0; i < n; i++) b.add('bloque', i * up, {w: total - i * (up + down), base: i * rise, h: rise, tier: i});
    for (let i = 0; i < 3; i++) b.corn((n - 1) * up + .3 + i * .2, n * rise + 42);
    return total + 1;
  },
  // gradas que se suben corriendo, mirador y puente colgante sobre zarzas
  mirador: b => {
    for (let i = 0; i < 6; i++) b.add('bloque', i * .1, {w: 1.7 - i * .1, base: i * 22, h: 22, tier: i});
    b.add('puente', 1.72, {w:1.5, h:132}); b.add('espinas', 2, {w:.34}); b.add('vasija', 3.05);
    for (let i = 0; i < 4; i++) b.corn(1.9 + i * .3, 174);
    return 4.4;
  },
  // columnas de distinta altura sobre el vacío
  ruinas:  b => {
    b.add('hueco', 0, {w:2.2});
    [[.42, 30], [1, 80], [1.58, 44]].forEach(([t, h]) => { b.add('pilar', t, {w:.36, h}); b.corn(t + .18, h + 44); });
    return 3.4;
  },
  // ruta alta por tejados; la calle de abajo también se puede correr, con más estorbos
  techos:  b => {
    [[0, 1.15, 104], [1.5, 1, 150], [2.85, 1.2, 100]].forEach(([t, w, h]) => { b.add('techo', t, {w, h}); b.corn(t + .4, h + 42); b.corn(t + .7, h + 42); });
    b.add('vasija', .75); b.add('mata', 1.95); b.add('vasija', 3.1);
    return 4.8;
  },
  puentealto: b => {
    b.add('tambor', 0); b.add('puente', .5, {w:2.5, h:212});
    for (let i = 0; i < 6; i++) b.corn(.95 + i * .3, 254);
    b.add('vasija', 1.35); b.add('espinas', 2.3, {w:.3});
    return 4.4;
  },
  toldos:  b => {
    for (let i = 0; i < 3; i++){ b.add('toldo', i * .85, {w:.42}); b.corn(i * .85 + .6, 262); }
    b.add('techo', 2.55, {w:1.3, h:190}); b.corn(3, 232); b.corn(3.3, 232);
    b.add('mata', .62); b.add('vasija', 1.75); b.add('mata', 3);
    return 5;
  },
  embiste: (b, n = 2) => { for (let i = 0; i < n; i++) b.add('torito', .9 + i * 1.15); return .7 + n * 1.15; },
  tejido:  b => { b.add('tejido', 0); b.corn(.1, 22); return 1.2; },
  telar:   b => { b.add('tejido', 0); b.add('vasija', 1); b.add('tejido', 2); return 3.1; },
  condor:  b => { b.add('condor', .9); return 1.9; },
  cumbre:  b => { b.add('bloque', 0, {w:2.4, h:60}); b.add('condor', 1.9, {base:60}); return 3.4; },
  derrumbe:(b, n = 2) => { for (let i = 0; i < n; i++) b.add('roca', .5 + i * 1.2); return .5 + n * 1.2; },
  hueco:   b => { b.add('hueco', 0, {w:.38}); b.corn(.19, 135); return 1.4; },
  abismo:  b => { b.add('hueco', 0, {w:.54}); b.corn(.18, 150); b.corn(.36, 150); return 1.6; },
  escupe:  b => { b.spit(); return 2.9; },
};

// creep: px/s que gana Pompón · food: parte de las mazorcas que aparece · tight: segundos que se recortan entre frases.
// plan: frases en orden; @zona cambia de paisaje. Regla: presentar, combinar, descansar, clímax.
const LEVELS = [
  {name:'Terrazas', theme:'terrazas', green:1, v:370, creep:7.5, food:.5, tight:0, seed:11, plan:`
    @campo mata vasija hilera:1.6 muro matorral pausa:.4 terceto tejido
    @andenes piramide:2 pausa:.6 puentealto hilera:1.4 zarza terraza
    @templo mirador vasija tejido piramide:3 hilera:2 terceto muro`},
  {name:'Mercado', theme:'mercado', v:400, creep:7.5, food:.5, tight:.08, seed:23, plan:`
    @calle vasija tejido embiste:1 hilera:1.6 techos mata
    @puestos toldos pausa:.6 embiste:2 telar terraza hilera:1.6
    @plaza piramide:2 tejido techos embiste:2 pausa:.6 toldos monolito terceto`},
  {name:'Puente', theme:'puente', green:1, v:420, creep:8.5, food:.5, tight:.14, seed:37, plan:`
    @selva hueco vasija condor matorral ruinas
    @niebla puentealto escupe abismo tejido mirador hueco condor hilera:1.6
    @cascada ruinas pausa:.6 cumbre escupe toldos abismo monolito`},
  {name:'Nevado', theme:'nevado', v:450, creep:9, food:.5, tight:.2, seed:53, plan:`
    @glaciar zarza derrumbe:1 hueco tejido piramide:3 escupe
    @grieta ruinas derrumbe:2 cumbre hilera:1.8 abismo monolito
    @cima mirador condor puentealto escupe derrumbe:3 pausa:.6 piramide:4 abismo terceto`},
  {name:'Gran Fiesta', theme:'fiesta', v:480, creep:10.5, food:.5, tight:.25, seed:71, plan:`
    @faroles telar embiste:2 techos escupe zarza
    @danza toldos monolito condor puentealto hilera:1.8 ruinas derrumbe:2
    @tambo techos pausa:.6 cumbre telar escupe piramide:4 embiste:2 abismo toldos terceto`},
];

function buildLevel(L){
  const v = L.v, obs = [], corn = [], zones = [], spits = [];
  let x = v * 2.2, crop = 0;                                  // aire para arrancar
  const b = {
    bushes(t){ for (let i = 0; i < 3; i++) b.add('mata', t + i * 46 / v); },
    add(k, t, o = {}){
      if (k === 'espinas' && L.green) return b.bushes(t);     // donde hay monte, las zarzas son arbustos
      const K = KINDS[k], base = (o.base || 0) + (K.lift || 0);
      obs.push({k, act:K.act, x: x + t * v, w: o.w ? o.w * v : K.w, y0: k === 'pilar' ? -400 : base, y1: base + (o.h ?? K.h), tier:o.tier, roll:K.roll, id:obs.length});
    },
    corn(t, y){ if ((crop += L.food) >= 1){ crop--; corn.push({x: x + t * v, y}); } },
    spit(){ spits.push(x); },
  };
  for (const t of L.plan.trim().split(/\s+/)){
    if (t[0] === '@'){ zones.push({x: zones.length ? x : 0, name: t.slice(1)}); continue; }
    const [name, n] = t.split(':');
    x += PIECES[name](b, n && +n) * v - (name === 'pausa' ? 0 : L.tight * v);
  }
  return {obs: obs.sort((a, b) => a.x - b.x || a.id - b.id), corn, zones, spits, len: x + v * 1.2};
}
if (typeof module !== 'undefined') module.exports = {STEP_UP, KINDS, PIECES, LEVELS, buildLevel};
