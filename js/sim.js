'use strict';
/* Simulación, sin dibujo. test.js la ejecuta en Node para probar que todo se puede alcanzar. */
if (typeof module !== 'undefined') Object.assign(globalThis, require('./levels.js'));

const JUMP = 820, GRAV = 2300, CATCH = 120, MAXGAP = 400, COYOTE = .09, SLIDE = .65, MOCK = .7, MOCK_WAIT = 6, MOCK_COST = 40, MOCK_EN = 35, SIGHT = 900;
const mod = (a, n) => (a % n + n) % n, lerp = (a, b, t) => a + (b - a) * t, clamp = (v, a, b) => Math.min(b, Math.max(a, v));

function rng(a){ return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function newRun(i){
  const L = LEVELS[i];
  return {i, L, ...buildLevel(L), x:0, y:0, vy:0, air:false, coy:0, gap:320, en:40, on:null, mock:0, mockCd:0, slide:0, duck:0, slow:false, stum:0, inv:0, hits:0, t:0, buf:0,
    spit:null, spitN:0, bounce:false, over:null, lag:0, dy:0, got:0, ev:[]};
}

// Lo que se mueve depende de dónde va Killa, no del reloj: así siempre llega al mismo lugar.
const oxAt = (o, x, v) => o.roll ? o.x - o.roll * clamp((x - o.x + 700) / v, 0, 9) : o.x;
const fallAt = (o, x, v) => { const t = clamp((x - o.x + 1.2 * v) / (.42 * v), 0, 1); return KINDS.roca.fall * (1 - t * t); };

function hurt(S, ev){
  if (S.inv > 0) return;
  S.stum = .6; S.inv = 1.1; S.hits++; S.ev.push(ev);
}

// Killa: solo lee el nivel, para que la prueba pueda explorar muchos caminos sobre el mismo mapa
function movePlayer(S, inp, dt){
  const L = S.L;
  S.t += dt; S.stum = Math.max(0, S.stum - dt); S.inv = Math.max(0, S.inv - dt); S.coy = Math.max(0, S.coy - dt);
  S.buf = inp.jump ? .12 : Math.max(0, S.buf - dt);
  S.duck = inp.duck ? .15 : Math.max(0, S.duck - dt);
  // grosería: el monstruo se acerca mientras dura; la energía llega solo si Killa la termina sin tropezar
  S.mockCd = Math.max(0, S.mockCd - dt);
  if (inp.mock && !S.mockCd && !S.stum && !S.slow && !S.slide){ S.mock = MOCK; S.mockCd = MOCK_WAIT; S.ev.push('mock'); }
  if (S.mock > 0){
    if (S.stum) S.mock = 0;
    else { S.gap -= MOCK_COST * Math.min(dt, S.mock) / MOCK; S.mock -= dt; if (S.mock <= 0){ S.mock = 0; S.en = Math.min(100, S.en + MOCK_EN); S.ev.push('mocked'); } }
  }
  inp.jump = inp.duck = inp.mock = false;

  S.sprint = !!inp.s && S.en > 0 && !S.stum && !S.slow && !S.mock;
  S.en = Math.max(0, S.en - (S.sprint ? 34 : 0) * dt);        // solo las mazorcas recargan
  S.v = L.v * (S.stum ? .55 : S.slow ? .5 : S.sprint ? 1.3 : 1);
  S.x += S.v * dt;
  S.gap = Math.min(MAXGAP, S.gap + ((S.stum ? -125 : S.slow ? -90 : S.sprint ? 48 : 0) - L.creep) * dt);

  let was = S.y;
  S.slide = S.air ? 0 : Math.max(0, S.slide - dt);          // salto y barrida duran lo suyo: no se cortan ni se alargan
  const free = !S.slow && !S.slide;
  if (free && S.buf > 0 && (!S.air || S.coy > 0)){ S.vy = JUMP; S.air = true; S.buf = S.coy = 0; S.ev.push('jump'); }
  if (S.air){
    S.y += S.vy * dt; S.vy -= GRAV * dt;
  }
  else if (free && S.duck > 0 && S.on === 'top'){           // en techos y puentes, abajo = bajarse
    was = S.y -= 2; S.vy = -160; S.air = true; S.duck = 0; S.ev.push('drop');
  }
  else if (free && S.duck > 0){ S.slide = SLIDE; S.duck = 0; S.ev.push('slide'); }
  const tall = S.slide > 0 ? 44 : 92;

  // superficies
  let floor = 0, on = null, wall = null, pit = null;
  for (const o of S.obs){
    if (o.x > S.x + SIGHT) break;
    if (o.act === 'hurt' || o.act === 'slow' || S.x + 12 <= o.x || S.x - 12 >= o.x + o.w) continue;
    if (o.act === 'gap'){ if (S.x - 8 > o.x && S.x + 8 < o.x + o.w){ pit = o; if (!on) floor = -1e9; } continue; }
    const top = o.y1, solid = o.act === 'solid';
    if (solid && was < top - STEP_UP && S.y < top - STEP_UP && S.y + tall > o.y0){ if (!wall || top > wall.y1) wall = o; continue; }
    if ((was >= top - 1 || solid && S.y > o.y0 - 1 || o.k === 'tambor' && was < 20) && top > floor){ floor = top; on = o; }
  }
  if (pit && S.y < -70 || !pit && S.y < -STEP_UP){          // cayó: sale por el otro borde
    pit ||= S.obs.find(o => o.act === 'gap' && o.x + o.w > S.x - 60);
    const to = pit.x + pit.w + 30; S.inv = 0; hurt(S, 'fall');
    S.lag += Math.max(0, to - S.x); S.x = Math.max(S.x, to); S.y = 60; S.vy = 0; S.air = true; S.bounce = false;
  } else if (wall){                                         // chocó: trepa a la cima, golpeada
    hurt(S, 'hit'); S.dy += wall.y1 - S.y; S.y = wall.y1; S.on = 'solid'; S.vy = 0; S.air = S.bounce = false;
  } else if (S.air ? S.vy <= 0 && S.y <= floor : S.y - floor <= STEP_UP){
    if (S.air) S.ev.push('land');
    S.dy += floor - S.y; S.y = floor; S.vy = 0; S.air = S.bounce = false; S.on = on && on.act;
    if (on && on.act === 'bounce'){
      S.vy = KINDS[on.k].power; S.air = S.bounce = true; S.slide = 0; on.hitT = S.t; S.ev.push(on.k);
    }
  } else if (!S.air){ S.air = true; S.vy = 0; S.coy = COYOTE; }

  // peligros y arbustos
  const tangled = S.slow; S.slow = false;
  for (const o of S.obs){
    if (o.x > S.x + SIGHT) break;
    if (o.act === 'slow' && S.x + 8 > o.x && S.x - 8 < o.x + o.w && S.y < o.y1 - 8) S.slow = true;
    if (o.act !== 'hurt' || o.x + o.w < S.x - 400) continue;
    const ox = oxAt(o, S.x, L.v), up = o.k === 'roca' ? fallAt(o, S.x, L.v) : 0;
    if (S.x + 14 > ox && S.x - 14 < ox + o.w && S.y < o.y1 + up - 4 && S.y + tall > o.y0 + up) hurt(S, 'hit');
  }

  if (S.slow && !tangled) S.ev.push('slow');

  // escupitajo de Pompón: se esquiva agachándose
  if (!S.spit && S.spitN < S.spits.length && S.x > S.spits[S.spitN]){ S.spitN++; S.spit = {wait:.8, d:S.gap - 110}; S.ev.push('warn'); }
  if (S.spit){
    const p = S.spit = {...S.spit};
    if (p.wait > 0){ p.wait -= dt; p.d = S.gap - 110; if (p.wait <= 0) S.ev.push('spit'); }
    else {
      p.d -= 420 * dt;
      if (Math.abs(p.d) < 18 && S.y < 82 && S.y + tall > 60){ hurt(S, 'splat'); p.d = -999; }
      if (p.d < -700) S.spit = null;
    }
  }
}

function step(S, inp, dt){
  if (S.over) return;
  movePlayer(S, inp, dt);
  const tall = S.slide > 0 ? 44 : 92;
  for (const o of S.obs){
    if (o.x > S.x) break;
    if (KINDS[o.k].crush && !o.smash && S.x - S.gap + 70 > oxAt(o, S.x, S.L.v)){ o.smash = true; S.ev.push('smash'); }
  }
  for (const c of S.corn)
    if (!c.got && Math.abs(c.x - S.x) < 34 && c.y > S.y - 14 && c.y < S.y + tall + 14){ c.got = true; S.got++; S.en = Math.min(100, S.en + 25); S.ev.push('corn'); }
  if (S.gap <= CATCH) S.over = 'lose';
  else if (S.x >= S.len) S.over = 'win';
}
if (typeof module !== 'undefined') module.exports = {MOCK_COST, MOCK_EN, MOCK_WAIT, JUMP, GRAV, CATCH, MAXGAP, newRun, movePlayer, step, oxAt};
