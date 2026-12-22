'use strict';
// node test.js  Explora con la física real todos los caminos posibles, decidiendo solo cada 0,1 s (reflejos humanos).
const assert = require('assert');
Object.assign(globalThis, require('./js/levels.js'), require('./js/sim.js'));
const DT = 1 / 120, HOLD = 12;

function measure(v){                           // salto real en llano
  const S = {...newRun(0), obs:[], spits:[], L:{v, creep:0}}, inp = {jump:true}; let top = 0;
  do { movePlayer(S, inp, DT); top = Math.max(top, S.y); } while (S.air);
  return {alto: Math.round(top), segundos: +S.t.toFixed(2), largo: Math.round(S.x)};
}

// Conjunto de estados sin golpes en cada instante. La energía se regala: aquí solo importa que haya camino.
function explore(i, sprint, phase){
  const lead = newRun(i), all = lead.obs, reached = new Set(), corn = new Set();
  let states = [lead], x = 0, run = false;
  for (let n = 0; x < lead.len; n++){
    const next = new Map(), k = n ? HOLD : phase || HOLD;
    run = sprint && n % 30 < 20;
    const near = all.filter(o => o.x + o.w > x - 450 && o.x < x + 1100), food = lead.corn.filter(c => !corn.has(c) && Math.abs(c.x - x) < 200);
    for (const s of states) for (const a of s.air ? ['free'] : ['free', 'jump', 'duck']){
      const S = {...s, obs:near, ev:[], en:100}, inp = {s: run, jump: a === 'jump', duck: a === 'duck'};
      const seen = [];
      for (let q = 0; q < k && !S.hits && !S.slow; q++){
        movePlayer(S, inp, DT);
        if (!S.air && S.y > 0) for (const o of near) if (o.act !== 'hurt' && o.act !== 'slow' && o.y1 === S.y && S.x > o.x && S.x < o.x + o.w) seen.push(o.id);
        for (const c of food) if (Math.abs(c.x - S.x) < 34 && c.y > S.y - 14 && c.y < S.y + (S.slide > 0 ? 44 : 92) + 14) corn.add(c);
        for (const e of S.ev.splice(0)) if (e === 'tambor' || e === 'toldo') seen.push(near.filter(o => o.k === e && S.x > o.x - 14 && S.x < o.x + o.w + 14).map(o => o.id)[0]);
      }
      if (S.hits || S.slow) continue;
      seen.forEach(id => reached.add(id));
      next.set([Math.round(S.y / 2), Math.round(S.vy / 25), S.air, S.bounce, Math.ceil(S.slide * 10), S.coy > 0].join(), S);
    }
    if (!next.size) return {fail: x, at: all.filter(o => o.x > x - 100).slice(0, 3).map(o => o.k)};
    states = [...next.values()]; x = states[0].x;
  }
  return {reached, corn, gap: states[0].gap, t: states[0].t, all, corns: lead.corn.length};
}

// Jugador simulado: ve 1,3 s adelante, busca mazorcas y corre si tiene energía. `trips` tropiezos repartidos miden cuánto perdona el nivel.
function bot(i, trips){
  const S = newRun(i), inp = {}; let n = 0, done = 0;
  while (!S.over){
    if (n++ % HOLD === 0){
      inp.s = S.gap < 385; if (done < trips && S.x > S.len * (done + 1) / (trips + 1)){ done++; S.stum = .6; S.inv = 1.1; }
      const near = S.obs.filter(o => o.x + o.w > S.x - 450 && o.x < S.x + 900), food = S.corn.filter(c => !c.got && c.x > S.x - 34 && c.x < S.x + 900);
      let beam = [{s:S, n:0, last:-1e9}];
      for (let d = 0; d < 13; d++){
        const next = new Map();
        for (const q of beam) for (const a of q.s.air ? ['free'] : ['free', 'jump', 'duck']){
          const s = {...q.s, obs:near, ev:[]}, I = {s:inp.s, jump:a === 'jump', duck:a === 'duck'}; let c = q.n, last = q.last;
          for (let k = 0; k < HOLD; k++){ movePlayer(s, I, DT); for (const f of food) if (f.x > last && Math.abs(f.x - s.x) < 34 && f.y > s.y - 14 && f.y < s.y + 106){ c++; last = f.x; } if (s.slow) c -= .1; }
          if (s.hits > S.hits) c -= 4 * (s.hits - q.s.hits);
          const key = [s.y / 3 | 0, s.vy / 40 | 0, s.air, Math.ceil(s.slide * 10)].join(), o = next.get(key); if (!o || c > o.n) next.set(key, {s, n:c, last, f:q.f || a});
        }
        beam = [...next.values()];
      }
      const f = beam.sort((a, b) => b.n - a.n)[0].f; inp.jump = f === 'jump'; inp.duck = f === 'duck';
    }
    step(S, inp, DT);
  }
  return S;
}

console.log('Salto:', LEVELS.map(L => ({nivel:L.name, salto:measure(L.v)})).map(m => `${m.nivel} ${JSON.stringify(m.salto)}`).join('\n       '));
{                                               // grosería: cuesta distancia, da energía y no se puede repetir enseguida
  const S = {...newRun(0), obs:[], spits:[], L:{v:400, creep:0}}, go = t => { for (let k = 0; k < t / DT; k++) movePlayer(S, {mock:true}, DT); };
  go(1); assert(Math.abs(S.gap - (320 - MOCK_COST)) < .01 && S.en === 40 + MOCK_EN, 'la grosería no cobra o no paga bien');
  go(MOCK_WAIT - 1.1); assert(S.en === 40 + MOCK_EN, 'la grosería ignora la espera');
}
const {isMainThread, Worker, workerData, parentPort} = require('worker_threads');
function level(i){
  const L = LEVELS[i], out = [];
  for (const phase of [0, 4, 8]) for (const sprint of [false, true]){
    const r = explore(i, sprint, phase);
    if (r.fail) { out.push(`FALLA sprint=${sprint} fase=${phase} x=${Math.round(r.fail)} ${r.at}`); continue; }
    if (!sprint && r.gap > CATCH) out.push('FALLA: se gana sin una sola mazorca');
    if (phase) continue;
    const miss = r.all.filter(o => o.act !== 'hurt' && o.act !== 'slow' && o.act !== 'gap' && !r.reached.has(o.id)).map(o => `${o.k}@${Math.round(o.x)}`);
    if (!sprint && miss.length) out.push('FALLA inalcanzable: ' + miss);
    if (!sprint && r.corn.size < r.corns) out.push(`FALLA mazorcas inalcanzables: ${r.corns - r.corn.size}`);
    out.push(`ok ${sprint ? 'corriendo' : 'normal   '} ${r.t.toFixed(0)} s, ${r.all.length} piezas, ${r.corns} mazorcas`);
  }
  const S = newRun(i), inp = {}; while (!S.over && S.t < 200) step(S, inp, DT);
  out.push(S.over === 'lose' ? 'ok quieto pierde a los ' + S.t.toFixed(0) + ' s' : 'FALLA: quieto no pierde');
  const best = bot(i, 0); let a = 0, z = 16;
  out.push(best.over === 'win' ? `ok jugador simulado gana: ${best.hits} golpes, ${best.got}/${best.corn.length} mazorcas, ventaja ${best.gap | 0}` : `FALLA: el jugador simulado pierde al ${best.x / best.len * 100 | 0} %`);
  while (z - a > 1){ const m = a + z >> 1; if (bot(i, m).over === 'win') a = m; else z = m; }
  out.push(`ok perdona ${a} tropiezos`);
  return out;
}
if (!isMainThread) parentPort.postMessage(level(workerData));
else Promise.all(LEVELS.map((L, i) => new Promise((ok, no) => new Worker(__filename, {workerData:i, stdout:true}).on('message', ok).on('error', no)))).then(rs => {
  rs.forEach((r, i) => console.log(`\n${LEVELS[i].name}\n  ` + r.join('\n  ')));
  const slack = rs.map(r => +r.at(-1).match(/\d+/)[0]); console.log('\nTropiezos que perdona cada nivel:', slack.join(', '));
  assert(slack.every((n, i) => n >= 2 && (!i || n <= slack[i - 1])), 'la dificultad no sube nivel a nivel');
  assert(!rs.flat().some(l => l.startsWith('FALLA')), 'hay niveles con fallas');
});
