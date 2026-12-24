/* Kids Kitchen — the game. */
(function () {
  'use strict';
  const { V, VESSEL, OVEN, FREEZER, chef, E } = window.ART;
  const RECIPES = window.RECIPES;
  const SFX = window.SFX;
  const LINES = window.LINES;
  const STORE = window.STORE;
  const CATS = STORE.CATS;

  const $ = (s, root) => (root || document).querySelector(s);
  const $$ = (s, root) => [...(root || document).querySelectorAll(s)];
  const el = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const rand = (a, b) => a + Math.random() * (b - a);
  const FAST = /[?&]fast\b/.test(location.search) ? 0.15 : 1; // ?fast speeds everything up (used by the tests)

  const app = $('#app'), kitchen = $('#kitchen'), stage = $('#stage'), tray = $('#tray'), hand = $('#hand');

  /* ---------- game state ---------- */
  const G = { r: null, steps: [], i: 0, pieces: [], top: 97, z: 10, run: 0, cleanup: [], friend: null, crispy: new Set(), tipped: {}, opening: null };
  SFX.setChannels({ voice: STORE.opts.voice, sfx: STORE.opts.sfx, music: STORE.opts.music });

  function show(id) { $$('.screen').forEach(s => s.classList.toggle('on', s.id === id)); }

  /* ---------- title + cookbook ---------- */
  $('#homeChef').innerHTML = chef; $('#menuChef').innerHTML = chef; $('#bubbleChef').innerHTML = chef;
  (function floaters() {
    const box = $('.floaters');
    ['🥞', '🍕', '🍔', '🧁', '🍪', '🌮', '🥕', '🍓', '🧀', '🥚', '🌽', '🍎'].forEach((ch, i) => {
      box.append(el(`<i style="left:${(i * 37 + 8) % 92}%;top:${(i * 53 + 6) % 90}%;animation-delay:${-i * 0.7}s;font-size:${34 + (i % 3) * 10}px">${ch}</i>`));
    });
  })();

  const dishPic = (r) => (r.art ? V[r.art].h : E(r.icon));
  function buildMenu() {
    const box = $('#dishes'); box.innerHTML = '';
    const o = STORE.order();
    const ob = el(`<button class="order" aria-label="${o.friend.name} wants ${o.dish.name}">
      <span class="order-face">${o.friend.face}</span>
      <span class="order-think"><i></i><i></i><span class="order-pic">${dishPic(o.dish)}</span></span>
      <span class="order-txt"><b>${o.friend.name}</b> wants<br>${o.dish.name}!</span></button>`);
    ob.addEventListener('click', () => { SFX.unlock(); SFX.play('pick'); startRecipe(o.dish, o.friend); });
    box.append(ob);
    CATS.forEach(([cat, icon, key]) => {
      const list = STORE.visible().filter(r => r.cat === cat);
      if (!list.length) return;
      box.append(el(`<h3 class="cat cat-${key}" data-k="${key}"><span>${icon}</span>${cat}</h3>`));
      const grid = el('<div class="grid"></div>');
      list.forEach(r => {
        const b = el(`<button class="card cat-${key}${STORE.save.stars[r.id] ? ' done' : ''}${r === o.dish ? ' wanted' : ''}" data-id="${r.id}" aria-label="${r.name}">
          <span class="card-pic">${dishPic(r)}</span><span class="card-name">${r.name}</span><span class="card-star">⭐</span>${r === o.dish ? `<span class="card-want">${o.friend.face}</span>` : ''}</button>`);
        b.addEventListener('click', () => { SFX.unlock(); SFX.play('pick'); startRecipe(r); });
        grid.append(b);
      });
      box.append(grid);
    });
    box.scrollTop = 0;
    buildJump(box, o);
    return o;
  }
  // the row of section buttons above the cookbook: tap one to jump to that section (the chef says its name)
  function buildJump(box, o) {
    const jump = $('#jump');
    jump.innerHTML = '';
    const top = el(`<button class="jump-top" data-k="" aria-label="${o.friend.name} wants ${o.dish.name}">${o.friend.face}</button>`);
    top.addEventListener('click', () => { SFX.unlock(); SFX.play('pick'); box.scrollTo({ top: 0, behavior: 'smooth' }); });
    jump.append(top);
    $$('h3.cat', box).forEach(h => {
      const c = CATS.find(x => x[2] === h.dataset.k);
      const b = el(`<button class="cat-${c[2]}" data-k="${c[2]}" aria-label="${c[0]}">${c[1]}</button>`);
      b.addEventListener('click', () => {
        SFX.unlock(); SFX.play('pick'); SFX.say(LINES.section(c[0]));
        box.scrollTo({ top: h.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop - 6, behavior: 'smooth' });
      });
      jump.append(b);
    });
    jumpOn = null;
    SFX.preload(CATS.map(c => LINES.section(c[0])));
  }
  let jumpRaf = 0, jumpOn = null;
  function markJump() {
    jumpRaf = 0;
    const box = $('#dishes'), jump = $('#jump'), lim = box.getBoundingClientRect().top + 70;
    let cur = '';
    $$('h3.cat', box).forEach(h => { if (h.getBoundingClientRect().top <= lim) cur = h.dataset.k; });
    if (cur === jumpOn) return;
    jumpOn = cur;
    $$('button', jump).forEach(b => b.classList.toggle('on', b.dataset.k === cur));
    const on = $('button.on', jump);
    if (on) jump.scrollTo({ left: on.offsetLeft - (jump.clientWidth - on.offsetWidth) / 2, behavior: 'smooth' });
  }
  $('#dishes').addEventListener('scroll', () => { if (!jumpRaf) jumpRaf = requestAnimationFrame(markJump); }, { passive: true });
  function toMenu(lines) {
    endStep(); G.run++;
    $('#win').hidden = true; stopConfetti();
    const o = buildMenu();
    show('menu');
    markJump();
    SFX.say((lines || []).concat(LINES.hungry(o.friend)));
  }
  function toHome() {
    endStep(); G.run++;
    $('#win').hidden = true; stopConfetti();
    $('#bookCount').textContent = STORE.dishCount() || '';
    show('home');
  }
  $('#playBtn').addEventListener('click', () => { SFX.unlock(); SFX.play('yay'); SFX.music(true); toMenu([LINES.hello]); });
  $('#homeBtn').addEventListener('click', () => { SFX.play('pick'); toMenu(); });
  $('#winMenu').addEventListener('click', () => { SFX.play('pick'); toMenu(); });
  $('#winAgain').addEventListener('click', () => { SFX.play('pick'); startRecipe(G.r); });
  // "next" cooks what the waiting friend is hungry for
  $('#winNext').addEventListener('click', () => { SFX.play('pick'); const o = STORE.order(); startRecipe(o.dish, o.friend); });
  $('#bubble').addEventListener('click', () => SFX.say(G.said || $('#say').textContent));
  $('#bookCount').textContent = STORE.dishCount() || '';
  $('#menuChef').addEventListener('click', () => { SFX.play('pick'); toHome(); }); // the chef's picture goes back to the title screen

  function paintSnd() { $$('.snd').forEach(b => { b.textContent = SFX.muted ? '🔇' : '🔊'; }); }
  $$('.snd').forEach(b => b.addEventListener('click', () => { SFX.setMuted(!SFX.muted); paintSnd(); if (!SFX.muted) { SFX.unlock(); SFX.play('yay'); } }));
  paintSnd();

  /* ---------- running a recipe ---------- */
  const DEFAULT_SAY = { eat: LINES.eat };
  const pickOne = (arr) => arr[Math.floor(Math.random() * arr.length)];
  const pause = (ms) => new Promise(r => setTimeout(r, ms));
  SFX.preload(LINES.common());

  function startRecipe(r, friend) {
    G.r = r; G.pieces = [];
    G.steps = r.steps.filter(s => STORE.opts.extra || !s.big); // grown-ups can turn the extra steps off
    G.friend = friend || STORE.guestFor(r);
    G.crispy = new Set(); G.tipped = {};
    SFX.preload(LINES.forRecipe(r, V, G.friend), LINES.common());
    $('#win').hidden = true; stopConfetti();
    show('kitchen');
    $('#guest').textContent = G.friend.face;
    $('#guest').setAttribute('aria-label', 'Cooking for ' + G.friend.name);
    $('#dots').innerHTML = G.steps.map(() => '<i></i>').join('');
    $('#dots').classList.toggle('many', G.steps.length > 7);
    G.opening = [LINES.hungry(G.friend), LINES.intro(r)]; // said before the first instruction
    if (STORE.opts.wash) goWash(); else goStep(0);
  }
  function setSay(text, spoken) {
    $('#say').textContent = text;
    G.said = text;
    const done = SFX.say(spoken || text);
    const b = $('#bubble'); b.classList.remove('talk'); void b.offsetWidth; b.classList.add('talk');
    return done;
  }
  function endStep() {
    G.cleanup.forEach(f => { try { f(); } catch (e) { /* ignore */ } });
    G.cleanup = [];
    clearHint();
    $$('.ghost', kitchen).forEach(g => g.remove());
    SFX.stopLoop();
  }
  const TIP = { cook: 'stove', bake: 'oven', chop: 'knife', cut: 'knife', peel: 'sharp', grate: 'sharp', drain: 'water' };
  function goStep(i) {
    endStep();
    G.i = i;
    const s = G.steps[i], tok = ++G.run;
    if (s.put || (s.t === 'add' && !s.keep)) { G.pieces = []; G.top = 97; G.z = 10; }
    if (s.put) G.pieces = s.put.map(mkPiece); // food that is already there when the step starts
    stage.className = 'stage'; stage.innerHTML = '';
    tray.className = 'tray'; tray.innerHTML = '';
    const text = s.say || DEFAULT_SAY[s.t] || '';
    const lead = G.opening || []; G.opening = null;
    // kitchen safety: the first time a recipe uses the stove, the oven or the knife
    const kind = s.cold || s.hand ? null : TIP[s.t], tip = kind && STORE.opts.tips && !G.tipped[kind] ? LINES.tips[kind] : null;
    if (tip) G.tipped[kind] = true;
    setSay(text, lead.concat(text, tip || []));
    $$('#dots i').forEach((d, k) => { d.className = k < i ? 'done' : k === i ? 'now' : ''; });
    STEPS[s.t](s, tok);
    if (tip) stage.append(el('<div class="tip"><span>✋</span>Ask a grown-up!</div>'));
  }
  // `oops` = the line to say when the food got a little too hot (instead of cheering)
  function stepDone(tok, oops) {
    if (tok !== G.run) return;
    clearHint();
    SFX.play(oops ? 'pop' : 'yay');
    if (!oops) sparkle(stage, 50, 45, 9);
    const s = G.steps[G.i];
    const said = setSay(oops || pickOne(LINES.praise[s.cold ? (s.fridge ? 'fridge' : 'cold') : s.t === 'rub' ? s.tool : s.t] || LINES.praise.add));
    $$('#dots i')[G.i].className = 'done';
    // move on once the chef has finished cheering (but never keep a child waiting long)
    Promise.all([pause(1250 * FAST), FAST < 1 ? null : Promise.race([said, pause(3400)])])
      .then(() => { if (tok === G.run && G.i + 1 < G.steps.length) goStep(G.i + 1); });
  }

  /* ---------- first of all: wash your hands ---------- */
  function goWash() {
    endStep();
    G.i = -1;
    const tok = ++G.run;
    stage.className = 'stage washing'; stage.innerHTML = '';
    tray.className = 'tray'; tray.innerHTML = '';
    const lead = G.opening || []; G.opening = null;
    setSay(LINES.wash, lead.concat(LINES.wash));
    $$('#dots i').forEach(d => { d.className = ''; });
    const ves = mkVessel('sink');
    const hands = el(`<div class="pc hands" style="left:50%;top:54%;width:92%">${V.wetHands.h}</div>`);
    ves.vin.append(hands);
    const soap = mkTile(V.soap.h), water = mkTile(V.drop.h);
    soap.setAttribute('aria-label', 'Soap'); water.setAttribute('aria-label', 'Water');
    soap.classList.add('next'); water.classList.add('off');
    let state = 'soap';
    function lather() {
      if (tok !== G.run) return;
      state = 'water';
      SFX.play('squirt');
      SFX.say(LINES.scrub);
      hands.classList.add('scrub');
      for (let i = 0; i < 9; i++) ves.vin.append(el(`<i class="suds" style="left:${rand(18, 82)}%;top:${rand(30, 80)}%;--s:${rand(0.7, 1.5)};animation-delay:${i * 60}ms"></i>`));
      [80, 430, 780].forEach(ms => setTimeout(() => { if (tok === G.run && state === 'water') SFX.play('scrub'); }, ms * (FAST < 1 ? 0.3 : 1)));
      water.classList.remove('off'); water.classList.add('next');
    }
    function rinse() {
      state = 'rinse';
      SFX.play('water');
      water.classList.add('gone');
      hands.classList.remove('scrub');
      const stream = el('<i class="stream"></i>');
      ves.fx.append(stream);
      $$('.suds', ves).forEach(b => b.classList.add('away'));
      setTimeout(() => {
        if (tok !== G.run) return;
        stream.remove();
        SFX.play('yay');
        sparkle(stage, 50, 50, 9);
        const said = setSay(LINES.clean);
        Promise.all([pause(1000 * FAST), FAST < 1 ? null : Promise.race([said, pause(2600)])]).then(() => { if (tok === G.run) goStep(0); });
      }, 1100 * FAST);
    }
    function act(which) {
      if (tok !== G.run) return;
      if (state === 'soap' && which !== 'water') {
        state = 'flying';
        SFX.play('pick');
        soap.classList.add('gone');
        fly(soap, mid(hands), V.soap.h, lather);
      } else if (state === 'water' && which !== 'soap') rinse();
      else if (state === 'soap') { wobble(water, 'no'); SFX.play('nope'); }
    }
    tappable(soap, () => act('soap'));
    tappable(water, () => act('water'));
    tappable(ves, () => act());
    hint(() => (state === 'soap' ? [soap, soap] : state === 'water' ? [water, water] : null));
  }

  /* ---------- pieces + vessels ---------- */
  function mkPiece(o) {
    return { v: o.v, w: o.w || 32, x: o.x == null ? 50 : o.x, y: o.y == null ? 50 : o.y, rot: o.rot || 0, z: o.z == null ? G.z++ : o.z, cook: o.raw ? 0 : 1 };
  }
  function pieceEl(p) {
    const v = V[p.v], e = document.createElement('div');
    e.className = 'pc';
    if (p.html) { // food that was cut into pieces (see STEPS.cut)
      e.classList.add('sliced');
      e.style.zIndex = p.z;
      e.innerHTML = p.html;
      p.el = e;
      return e;
    }
    e.style.cssText = `left:${p.x}%;top:${p.y}%;width:${p.w}%;z-index:${p.z};--rot:${p.rot || 0}deg;--cook:${p.cook}`;
    e.innerHTML = v.r ? `<div class="rw">${v.r}</div><div class="ck">${v.h}</div>` : v.h;
    if (!v.r && p.cook < 1) e.classList.add('flt');
    if (p.crispy || G.crispy.has(p.v)) e.classList.add('crispy');
    p.el = e;
    return e;
  }
  function mkVessel(type) {
    const d = VESSEL[type];
    const v = el(`<div class="vessel v-${type}${d.stove ? ' on-stove' : ''}"><div class="v-art">${d.art}</div>
      <div class="v-food"><div class="v-in" style="left:${d.box[0]}%;top:${d.box[1]}%;width:${d.box[2]}%;height:${d.box[2]}%"></div></div><div class="v-fx">${d.front || ''}</div></div>`);
    stage.append(v);
    v.vin = $('.v-in', v); v.food = $('.v-food', v); v.fx = $('.v-fx', v); v.def = d;
    return v;
  }
  function paint(ves, pop) {
    ves.vin.innerHTML = '';
    G.pieces.forEach(p => { const e = pieceEl(p); if (pop) e.classList.add('pop'); ves.vin.append(e); });
  }
  function setCook(p, c) { p.cook = c; if (p.el) { p.el.style.setProperty('--cook', c); if (c >= 1) p.el.classList.remove('flt'); } }
  // after cooking / baking: swap the food for its finished look
  function applyResult(s, ves) {
    G.pieces.forEach(p => setCook(p, 1));
    if (s.out) { G.pieces = s.out.map(mkPiece); paint(ves, true); }
    if (s.turn) {
      G.pieces.forEach(p => {
        if (!s.turn[p.v]) return;
        p.v = s.turn[p.v];
        const old = p.el, e = pieceEl(p); e.classList.add('pop'); old.replaceWith(e);
      });
    }
  }
  // left on the heat too long: everything that was cooking stays a little dark for the rest of the recipe
  function crisp() { G.pieces.forEach(p => { G.crispy.add(p.v); p.crispy = true; if (p.el) p.el.classList.add('crispy'); }); }
  function mkBar() {
    const b = el('<div class="bar"><i></i><b>⭐</b></div>');
    stage.append(b);
    const f = $('i', b);
    return { set(p) { f.style.width = clamp(p, 0, 1) * 100 + '%'; b.classList.toggle('full', p >= 1); } };
  }
  function mkTile(html, n) {
    const t = el(`<button class="tile"><span class="ti">${html}</span>${n > 1 ? `<b class="cnt">${n}</b>` : ''}</button>`);
    tray.append(t);
    return t;
  }
  const mid = (node) => { const r = node.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };

  /* ---------- little effects ---------- */
  function sparkle(host, xPct, yPct, n) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rand(0, 0.5), d = rand(60, 130);
      const s = el(`<i class="spark" style="left:${xPct}%;top:${yPct}%;--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px;animation-delay:${i * 18}ms">${i % 2 ? '✨' : '⭐'}</i>`);
      host.append(s);
      s.addEventListener('animationend', () => s.remove());
    }
  }
  function puff(ves, kind) {
    const p = el(`<i class="${kind}" style="left:${rand(22, 78)}%;top:${kind === 'bub' ? rand(24, 76) : rand(20, 55)}%;--s:${rand(0.6, 1.3)}"></i>`);
    (ves.fx || ves).append(p);
    p.addEventListener('animationend', () => p.remove());
  }
  function wobble(node, cls) { node.classList.remove(cls); void node.offsetWidth; node.classList.add(cls); }

  /* ---------- the pointing hand (shows what to do when a child is stuck) ---------- */
  let hintFn = null, hintT = 0, hintAnim = null;
  function hint(fn) { hintFn = fn; nudge(2600); }
  function nudge(ms) {
    clearTimeout(hintT);
    if (hintAnim) { hintAnim.cancel(); hintAnim = null; }
    hand.classList.remove('show');
    if (hintFn) hintT = setTimeout(showHint, (ms || 4200));
  }
  function clearHint() { hintFn = null; nudge(); }
  function showHint() {
    const pair = hintFn && hintFn();
    if (!pair || !pair[0] || !pair[1] || !hand.animate) { if (hintFn) hintT = setTimeout(showHint, 2500); return; }
    const kr = kitchen.getBoundingClientRect(), a = mid(pair[0]), b = mid(pair[1]);
    const A = `translate(${a[0] - kr.left - 14}px,${a[1] - kr.top - 4}px)`, B = `translate(${b[0] - kr.left - 14}px,${b[1] - kr.top - 4}px)`;
    hand.classList.add('show');
    const tap = pair[0] === pair[1];
    hintAnim = hand.animate(tap
      ? [{ transform: A + ' scale(1.25)', opacity: 0 }, { transform: A + ' scale(1)', opacity: 1, offset: 0.2 }, { transform: A + ' scale(.8)', opacity: 1, offset: 0.4 }, { transform: A + ' scale(1)', opacity: 1, offset: 0.6 }, { transform: A + ' scale(.8)', opacity: 1, offset: 0.8 }, { transform: A + ' scale(1.1)', opacity: 0 }]
      : [{ transform: A + ' scale(1.2)', opacity: 0 }, { transform: A + ' scale(.9)', opacity: 1, offset: 0.18 }, { transform: B + ' scale(.9)', opacity: 1, offset: 0.78 }, { transform: B + ' scale(1.2)', opacity: 0 }],
      { duration: 1700, easing: 'ease-in-out' });
    hintAnim.onfinish = () => { hand.classList.remove('show'); if (hintFn) hintT = setTimeout(showHint, 3200); };
  }
  kitchen.addEventListener('pointerdown', () => nudge(), true);

  /* ---------- tapping ---------- */
  // Every action in the game is one tap. We react the moment a finger touches the screen
  // (little fingers wobble and slide), and also to a keyboard or switch-control "click".
  function tappable(node, fn) {
    let last = 0;
    node.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      e.preventDefault();
      SFX.unlock();
      last = performance.now();
      fn(e);
    });
    node.addEventListener('click', (e) => { if (performance.now() - last > 700) fn(e); });
  }
  // a picture hops from one thing to a spot on the screen, then `done` runs
  function fly(from, to, html, done, px) {
    const kr = kitchen.getBoundingClientRect(), a = mid(from), size = px || clamp(from.offsetWidth * 1.15, 72, 104);
    const g = el(`<div class="ghost" style="width:${size}px;height:${size}px">${html}</div>`);
    kitchen.append(g);
    const at = (x, y, sc) => `translate(${x - kr.left - size / 2}px,${y - kr.top - size / 2}px) scale(${sc})`;
    const ms = FAST < 1 ? 90 : 420;
    let ended = false;
    const end = () => { if (ended) return; ended = true; g.remove(); done(); };
    if (g.animate) {
      g.animate([
        { transform: at(a[0], a[1], 0.8) },
        { transform: at((a[0] + to[0]) / 2, Math.min(a[1], to[1]) - 46, 1.25), offset: 0.55 },
        { transform: at(to[0], to[1], 0.85) },
      ], { duration: ms, easing: 'ease-in-out' }).onfinish = end;
    }
    setTimeout(end, ms + 150);
  }

  // pick the emptiest of some candidate spots
  function emptiest(cands, taken) {
    if (!taken.length) return cands[Math.floor(Math.random() * cands.length)];
    let best = cands[0], bd = -1;
    cands.forEach(pt => {
      let d = 1e9;
      taken.forEach(p => { d = Math.min(d, Math.hypot(p.x - pt[0], p.y - pt[1])); });
      d += Math.random() * 3;
      if (d > bd) { bd = d; best = pt; }
    });
    return best;
  }
  const ring = (n, r, a0) => Array.from({ length: n }, (_, i) => [50 + Math.cos(a0 + i * 6.2832 / n) * r, 50 + Math.sin(a0 + i * 6.2832 / n) * r]);
  const grid = (x0, y0, x1, y1, nx, ny) => { const c = []; for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) c.push([x0 + (x1 - x0) * i / (nx - 1), y0 + (y1 - y0) * j / (ny - 1)]); return c; };
  // a spot for an ingredient that is scattered in a bowl / pot / pan / tray
  function freeSpot(round, single) {
    if (single) return [50, 50];
    const c = round ? [[50, 50]].concat(ring(5, 14, 0.4), ring(10, 27, 0)) : grid(23, 23, 77, 77, 4, 4);
    const taken = G.pieces.filter(p => p.w < 60);
    if (!taken.length) return c[round ? 6 + Math.floor(Math.random() * 10) : Math.floor(Math.random() * 16)];
    return emptiest(c, taken);
  }
  // a spot for a topping (pepperoni on the pizza, sprinkles on the cupcake ...): spread them out nicely
  function toppingSpot(it, round) {
    const m = it.max || 34;
    const c = it.box ? grid(it.box[0], it.box[1], it.box[2], it.box[3], 5, 4)
      : round ? [[50, 50]].concat(ring(6, m * 0.52, 0.5), ring(11, m, 0)) : grid(18, 18, 82, 82, 5, 5);
    const sp = emptiest(c, G.pieces.filter(p => p.free));
    return [sp[0] + rand(-2, 2), sp[1] + rand(-2, 2)];
  }

  const STEPS = {};

  /* ---------- ADD: tap an ingredient and it hops into the bowl / pan / plate ---------- */
  STEPS.add = (s, tok) => {
    const ves = mkVessel(s.on), d = ves.def;
    paint(ves);
    const items = s.items.map(raw => {
      const it = typeof raw === 'string' ? { v: raw } : Object.assign({}, raw);
      const dv = (!it.as && V[it.v].d) || {};
      it.as = it.as || dv.as || it.v;
      it.at = it.pos ? 'pos' : it.at || dv.at || (d.side ? 'stack' : d.slots ? 'slot' : 'scatter');
      if (it.raw === undefined) it.raw = !!dv.raw;
      it.w = it.w || dv.w || (it.at === 'fill' ? 100 : s.w || 32);
      it.left = it.n || 1;
      return it;
    });
    if (items.length > 4) tray.classList.add('rows2');
    if (d.side) stage.classList.add('sideview');
    // "pick two toppings": the child chooses `need` of the items marked opt, the others go away
    const need = s.pick || 0;
    const chosen = () => items.filter(q => q.opt && !q.skipped && q.left < (q.n || 1)).length;
    const chip = need ? el(`<div class="pickchip" aria-hidden="true"><span>👆</span>${'<i></i>'.repeat(need)}</div>`) : null;
    if (chip) stage.append(chip);
    function choose() {
      const c = chosen();
      $$('i', chip).forEach((dot, k) => dot.classList.toggle('on', k < c));
      if (c < need) return;
      items.forEach(q => { if (q.opt && q.left === (q.n || 1)) { q.skipped = true; q.left = 0; q.tile.classList.add('gone'); } });
      chip.classList.add('done');
    }
    const scatterTotal = items.reduce((n, it) => n + (it.at === 'scatter' ? it.left : 0), 0) + G.pieces.length;
    const before = (k) => items.slice(0, k).every(x => x.left === 0);
    const enabled = (i) => {
      const q = s.seq;
      if (!q) return true;
      if (q === true) return before(i);
      if (q === 'ends') return i === 0 ? true : i === items.length - 1 ? before(i) : items[0].left === 0;
      return i < q ? before(i) : before(q);
    };
    let flying = 0;
    function refresh() {
      let first = true;
      items.forEach((it, i) => {
        const on = enabled(i);
        it.tile.classList.toggle('off', it.left > 0 && !on);
        it.tile.classList.toggle('next', !!s.seq && it.left > 0 && on && first);
        if (it.left > 0 && on) first = false;
      });
    }
    // decide where the ingredient will land
    function landing(it) {
      const look = V[it.as];
      const p = { v: it.as, w: it.w, cook: it.raw ? 0 : 1, rot: 0, z: it.z != null ? it.z : it.pos && it.pos.z != null ? it.pos.z : G.z++, crispy: G.crispy.has(it.v) };
      if (it.spots) { const sp = it.spots[(it.n || 1) - it.left] || [50, 50]; p.x = sp[0]; p.y = sp[1]; }
      else if (it.at === 'pos') { p.x = it.pos.x; p.y = it.pos.y; }
      else if (it.at === 'center') { p.x = 50; p.y = 50; }
      else if (it.at === 'fill') { p.x = 50; p.y = 50; p.w = 100; p.z = 1; }
      else if (it.at === 'free') {
        const sp = toppingSpot(it, d.round);
        p.x = sp[0]; p.y = sp[1]; p.rot = rand(-22, 22); p.free = true;
      } else if (it.at === 'slot') {
        const used = G.pieces.map(q => q.slot);
        let k = d.slots.findIndex((sl, i) => !used.includes(i));
        if (k < 0) k = 0;
        p.x = d.slots[k][0]; p.y = d.slots[k][1]; p.slot = k;
      } else if (it.at === 'stack') {
        const h = p.w * (look.ar || 1), first = G.top >= 97;
        const bottom = G.top + (first ? 0 : (look.sink == null ? 0.1 : look.sink) * h);
        p.x = 50 + (first ? 0 : rand(-1.2, 1.2)); p.y = bottom - h / 2;
        G.top = bottom - h;
      } else {
        const sp = freeSpot(d.round, scatterTotal === 1);
        p.x = sp[0]; p.y = sp[1]; p.rot = rand(-18, 18);
      }
      return p;
    }
    function send(it, i, pic) {
      if (tok !== G.run || it.left <= 0) return;
      if (!enabled(i)) { wobble(it.tile, 'no'); SFX.play('nope'); return; }
      const look = V[it.v];
      if (look.n && !SFX.talking()) SFX.say(LINES.name(look.n));
      SFX.play('pick');
      const p = landing(it);
      G.pieces.push(p);
      it.left--;
      const cnt = $('.cnt', it.tile);
      if (cnt) { cnt.textContent = it.left; if (it.left <= 1) cnt.remove(); }
      if (it.left === 0) it.tile.classList.add('gone'); else wobble(it.tile, 'tapped');
      if (need && it.opt) choose();
      refresh();
      flying++;
      const r = ves.vin.getBoundingClientRect();
      fly(it.tile, [r.left + p.x / 100 * r.width, r.top + p.y / 100 * r.height], pic, () => {
        flying--;
        if (tok !== G.run) return;
        const e = pieceEl(p); e.classList.add('pop'); ves.vin.append(e);
        wobble(ves, 'bump');
        SFX.play(look.s || 'plop');
        if (flying === 0 && items.every(q => q.left === 0)) stepDone(tok);
      });
    }
    items.forEach((it, i) => {
      const look = V[it.v], pic = (it.raw || it.tileRaw) && look.r ? look.r : look.h;
      it.tile = mkTile(pic, it.left);
      it.tile.setAttribute('aria-label', look.n || it.v);
      if (it.opt) it.tile.classList.add('opt');
      if (G.crispy.has(it.v)) it.tile.classList.add('crispy');
      tappable(it.tile, () => send(it, i, pic));
    });
    refresh();
    hint(() => { const it = items.find((q, i) => q.left > 0 && enabled(i)); return it ? [it.tile, it.tile] : null; });
  };

  /* ---------- RUB: tap, tap, tap to stir with the spoon / roll with the rolling pin ---------- */
  const RUB_SFX = { blender: 'blend', fork: 'thud', masher: 'thud', pestle: 'thud', sieve: 'shake', cutter: 'thud', pencil: 'scrub' };
  STEPS.rub = (s, tok) => {
    const ves = mkVessel(s.on), TAPS = 5;
    paint(ves);
    const olds = G.pieces.map(p => p.el);
    // keep: the food stays as it is; over: something new appears on top of it (melted butter, an egg glaze ...)
    const fresh = ((s.keep ? s.over : s.out) || []).map(mkPiece), outs = s.keep ? G.pieces.concat(fresh) : fresh;
    const news = fresh.map(p => { const e = pieceEl(p); e.style.opacity = 0; ves.vin.append(e); return e; });
    const bar = mkBar(), grow = s.fx === 'grow', spin = !grow && s.fx !== 'mix';
    const noise = RUB_SFX[s.tool] || (grow ? 'roll' : 'stir');
    let n = 0, fin = false;
    const tile = mkTile(V[s.tool].h);
    tile.classList.add('next');
    tile.setAttribute('aria-label', V[s.tool].n);
    const tool = el(`<div class="tool-fx ${grow ? 'pin' : 'spoon'}">${V[s.tool].h}</div>`);
    ves.append(tool);
    olds.concat(news).forEach(e => { e.style.transition = 'opacity .4s, scale .4s'; });
    if (spin) ves.vin.style.transition = 'transform .45s ease-out';
    function finish() {
      if (tok !== G.run) return;
      G.pieces = outs;
      if (!s.keep) olds.forEach(e => e.remove());
      news.forEach(e => { e.style.transition = ''; e.style.opacity = 1; e.style.scale = ''; });
      ves.vin.style.transition = ''; ves.vin.style.transform = ''; // 5 taps x 144 degrees = two full turns
      tool.remove();
      tile.classList.add('gone');
      wobble(ves, 'bump');
      stepDone(tok);
    }
    function tap() {
      if (fin || tok !== G.run) return;
      n++;
      const pr = n / TAPS;
      SFX.play(noise);
      setTimeout(() => SFX.play(noise), 190);
      tool.classList.add('on');
      wobble(tool, 'go');
      wobble(tile, 'tapped');
      bar.set(pr);
      if (!s.keep) olds.forEach(e => { e.style.opacity = grow ? clamp(1 - pr * 2.5, 0, 1) : 1 - pr; });
      news.forEach(e => { e.style.opacity = grow ? clamp(pr * 2.5, 0, 1) : pr; if (grow) e.style.scale = 0.42 + 0.58 * pr; });
      if (spin) ves.vin.style.transform = `rotate(${n * 144}deg)`;
      if (n >= TAPS) { fin = true; setTimeout(finish, 520 * FAST); }
    }
    tappable(tile, tap);
    tappable(ves, tap);
    hint(() => (fin ? null : [tile, tile]));
  };

  /* ---------- CHOP: tap, tap, tap with the knife ---------- */
  // PEEL works the same way: the peel comes off in strips and the peeled food appears underneath
  STEPS.chop = STEPS.peel = (s, tok) => {
    const peel = s.t === 'peel', T = V[peel ? (s.hand ? 'hands' : 'peeler') : 'knife'];
    const ves = mkVessel('board'), bar = mkBar(), TIMES = 4;
    G.pieces = [];
    let k = 0, c = 0, cur = null, bits = null, busy = false;
    const tile = mkTile(T.h);
    tile.classList.add('next');
    tile.setAttribute('aria-label', T.n);
    function load() {
      ves.vin.innerHTML = '';
      const it = s.items[k];
      bits = pieceEl({ v: it.out, w: peel ? 76 : 96, x: 50, y: 50, z: 1, rot: 0, cook: it.raw ? 0 : 1 });
      cur = pieceEl({ v: it.v, w: 76, x: 50, y: 50, z: 2, rot: 0, cook: it.rawIn ? 0 : 1 });
      bits.style.clipPath = 'inset(0 0 0 100%)';
      cur.classList.add('pop');
      ves.vin.append(bits, cur);
      c = 0; busy = false;
    }
    function chop() {
      if (busy || tok !== G.run) return;
      c++;
      SFX.play(peel ? 'peel' : 'chop');
      wobble(ves, 'chopped');
      wobble(tile, 'tapped');
      const f = c / TIMES;
      cur.style.clipPath = `inset(0 ${f * 100}% 0 0)`;
      bits.style.clipPath = `inset(0 0 0 ${(1 - f) * 100}%)`;
      const line = el(peel ? `<i class="peeling" style="left:${(1 - f) * 76 + 12}%;--c:${V[s.items[k].v].skin || '#c98a4b'}"></i>` : `<i class="cut" style="left:${(1 - f) * 100}%"></i>`);
      const knife = el(`<div class="tool-fx knife" style="left:${clamp((1 - f) * 100, 12, 100)}%">${T.h}</div>`);
      ves.vin.append(line, knife);
      line.addEventListener('animationend', () => line.remove());
      knife.addEventListener('animationend', () => knife.remove());
      bar.set((k * TIMES + c) / (s.items.length * TIMES));
      if (c >= TIMES) {
        busy = true;
        sparkle(ves, 50, 50, 5);
        setTimeout(() => {
          if (tok !== G.run) return;
          k++;
          if (k < s.items.length) load(); else { tile.classList.add('gone'); stepDone(tok); }
        }, 750 * FAST);
      }
    }
    tappable(tile, chop);
    tappable(ves, chop);
    load();
    hint(() => (k < s.items.length ? [tile, tile] : null));
  };

  /* ---------- COOK: tap the heat to turn on the stove, tap the spatula to flip, turn the heat off when it is ready ---------- */
  // how long food can wait once it is ready before it gets too hot, and how long until it is "a little crispy"
  const GRACE = Math.max(2600, 6500 * FAST), BURN = Math.max(1500, 4500 * FAST);
  STEPS.cook = (s, tok) => {
    const ves = mkVessel(s.on), bar = mkBar();
    paint(ves);
    const boil = s.on === 'pot', steamy = s.on === 'steamer', dur = 4400 * FAST, hiss = steamy || (boil && !s.fry) ? 'boil' : 'sizzle', spill = hiss === 'boil';
    const start = G.pieces.map(p => p.cook);
    let prog = 0, state = 'idle', flipped = false, last = 0, raf = 0, fx = 0, spat = null, off = null, lid = null, wait = 0, warned = false;
    const fire = mkTile(V.fire.h);
    fire.classList.add('next');
    fire.setAttribute('aria-label', 'Turn on the heat');
    const look = () => (!s.flip ? prog : !flipped ? prog * 0.6 : 0.78 + (prog - 0.5) * 0.44);
    const paintCook = () => { const c = look(); G.pieces.forEach((p, i) => setCook(p, start[i] + (1 - start[i]) * c)); };
    function begin() {
      if (tok !== G.run) return;
      state = 'on';
      ves.classList.add('hot');
      if (s.lid) { lid = el(`<div class="lid lid-${s.on}">${V[s.on === 'iron' ? 'ironLid' : 'potLid'].h}</div>`); ves.append(lid); SFX.play('door'); }
      SFX.play('ignite');
      SFX.loop(hiss);
      last = performance.now();
      raf = requestAnimationFrame(tick);
      fx = setInterval(() => {
        if (state === 'on') puff(ves, boil ? 'bub' : 'steam');
        else if (state === 'ready') puff(ves, !warned ? (boil ? 'bub' : 'steam') : steamy ? 'steam' : spill ? 'bub big' : 'smoke');
      }, boil ? 150 : 300);
    }
    function tick(now) {
      if (tok !== G.run) return;
      const dt = Math.min(100, now - last); last = now;
      if (state === 'on') {
        prog = Math.min(1, prog + dt / dur);
        paintCook(); bar.set(prog);
        if (s.flip && !flipped && prog >= 0.5) { state = 'flip'; askFlip(); }
        else if (prog >= 1) {
          if (!STORE.opts.crispy) { SFX.play('ding'); finish(false); return; }
          askOff();
        }
      } else if (state === 'ready') {
        wait += dt;
        if (wait > GRACE) {
          if (!warned) { warned = true; SFX.play('uhoh'); setSay(LINES.hot); ves.classList.add('toohot'); }
          ves.vin.style.setProperty('--burn', spill ? 0 : Math.min(1, (wait - GRACE) / BURN));
          if (wait > GRACE + BURN) { finish(true); return; }
        }
      }
      raf = requestAnimationFrame(tick);
    }
    function askFlip() {
      SFX.stopLoop();
      setSay(LINES.flip);
      spat = mkTile(V.spatula.h);
      spat.classList.add('next', 'pop', 't-flip');
      spat.setAttribute('aria-label', 'Flip');
      tappable(spat, act);
    }
    function doFlip() {
      if (tok !== G.run) return;
      flipped = true;
      SFX.play('flip');
      G.pieces.forEach((p, i) => { p.el.style.animationDelay = i * 70 + 'ms'; wobble(p.el, 'flipping'); });
      setTimeout(() => { if (tok === G.run) paintCook(); }, 260);
      setTimeout(() => { if (tok === G.run) { state = 'on'; last = performance.now(); SFX.loop(hiss); } }, 720);
    }
    // cooked! now the heat has to go off
    function askOff() {
      state = 'ready'; wait = 0;
      SFX.play('ding');
      setSay(LINES.ready.cook);
      off = mkTile(V.heatOff.h);
      off.classList.add('next', 'pop', 't-off');
      off.setAttribute('aria-label', 'Turn off the heat');
      tappable(off, act);
    }
    function finish(over) {
      if (tok !== G.run || state === 'done') return;
      state = 'done';
      clearInterval(fx);
      SFX.stopLoop();
      ves.classList.remove('hot', 'toohot');
      ves.vin.style.removeProperty('--burn');
      if (off) off.classList.add('gone');
      if (lid) lid.classList.add('away');
      applyResult(s, ves);
      if (over && !spill) crisp();
      if (over) SFX.play('smoke');
      wobble(ves, 'bump');
      stepDone(tok, over ? LINES.oops[spill ? 'spill' : 'crispy'] : null);
    }
    // one tap (on the tile or on the stove) does whatever comes next
    function act() {
      if (tok !== G.run) return;
      if (state === 'idle') {
        state = 'lighting';
        SFX.play('pick');
        fire.classList.add('gone');
        fly(fire, mid(ves), V.fire.h, begin);
      } else if (state === 'flip' && spat) {
        state = 'flipping';
        SFX.play('pick');
        spat.classList.add('gone');
        fly(spat, mid(ves), V.spatula.h, doFlip);
      } else if (state === 'ready' && off) {
        state = 'off';
        SFX.play('pick');
        off.classList.add('gone');
        fly(off, mid(ves), V.heatOff.h, () => finish(false));
      }
    }
    tappable(fire, act);
    tappable(ves, act);
    hint(() => (state === 'idle' ? [fire, fire] : state === 'flip' && spat ? [spat, spat] : state === 'ready' && off ? [off, off] : null));
    G.cleanup.push(() => { cancelAnimationFrame(raf); clearInterval(fx); });
  };

  /* ---------- BAKE: tap the tray and it slides into the oven; tap the oven to take it out when it is ready ---------- */
  STEPS.bake = (s, tok) => {
    stage.classList.add('baking');
    tray.classList.add('hide');
    const ves = mkVessel(s.on), bar = mkBar();
    ves.classList.add('carry');
    ves.setAttribute('role', 'button');
    ves.setAttribute('tabindex', '0');
    ves.setAttribute('aria-label', s.fridge ? 'Put it in the fridge' : s.cold ? 'Put it in the freezer' : 'Put it in the oven');
    paint(ves);
    const oven = el(`<div class="oven open${s.cold ? ' freezer' : ''}" role="button" aria-label="${s.fridge ? 'Fridge' : s.cold ? 'Freezer' : 'Oven'}">${s.cold ? FREEZER : OVEN}</div>`);
    stage.append(oven);
    const dur = 4600 * FAST;
    let state = 'idle', raf = 0, last = 0, t = 0, wait = 0, warned = false;

    function goIn() {
      state = 'in';
      SFX.play('pick');
      const base = ves.getBoundingClientRect(), o = oven.getBoundingClientRect();
      const dx = o.left + o.width / 2 - (base.left + base.width / 2);
      const dy = o.top + o.height * 0.5 - (base.top + base.height / 2);
      ves.style.transition = 'transform .5s ease-in-out, opacity .25s .42s';
      ves.style.transform = `translate(${dx}px,${dy}px) scale(${(o.width * 0.5) / base.width})`;
      ves.style.opacity = 0;
      SFX.play('whoosh');
      setTimeout(() => {
        if (tok !== G.run) return;
        oven.classList.remove('open');
        SFX.play('door');
        setTimeout(() => {
          if (tok !== G.run) return;
          oven.classList.add('on');
          SFX.loop('oven');
          state = 'baking';
          last = performance.now();
          raf = requestAnimationFrame(tick);
        }, 480);
      }, 520);
    }
    function tick(now) {
      if (tok !== G.run) return;
      const dt = Math.min(100, now - last); last = now;
      if (state === 'baking') {
        t += dt;
        bar.set(t / dur);
        if (t >= dur) {
          SFX.play('ding');
          if (!STORE.opts.crispy) { takeOut(false); return; }
          state = 'ready'; wait = 0;
          oven.classList.add('ready');
          setSay(LINES.ready[s.fridge ? 'fridge' : s.cold ? 'cold' : 'bake']);
        }
      } else if (state === 'ready' && !s.cold) { // nothing burns in the freezer
        wait += dt;
        if (wait > GRACE) {
          if (!warned) { warned = true; SFX.play('uhoh'); setSay(LINES.hot); oven.classList.add('toohot'); }
          if (Math.random() < dt / 260) puff(oven, 'smoke');
          if (wait > GRACE + BURN) { takeOut(true); return; }
        }
      }
      raf = requestAnimationFrame(tick);
    }
    function takeOut(over) {
      if (tok !== G.run || state === 'out') return;
      state = 'out';
      SFX.stopLoop();
      SFX.play('door');
      if (over) SFX.play('smoke');
      oven.classList.remove('on', 'ready', 'toohot');
      oven.classList.add('open');
      applyResult(s, ves);
      if (over) crisp();
      ves.style.transition = 'transform .55s cubic-bezier(.3,1.4,.5,1), opacity .2s';
      ves.style.opacity = 1;
      ves.style.transform = '';
      for (let i = 0; i < 5; i++) setTimeout(() => { if (tok === G.run) puff(ves, over ? 'smoke' : 'steam'); }, 300 + i * 160);
      setTimeout(() => stepDone(tok, over ? LINES.oops.crispy : null), 620);
    }
    function act() {
      if (tok !== G.run) return;
      if (state === 'idle') goIn(); else if (state === 'ready') takeOut(false);
    }
    tappable(ves, act);
    tappable(oven, act);
    hint(() => (state === 'idle' ? [ves, ves] : state === 'ready' ? [oven, oven] : null));
    G.cleanup.push(() => cancelAnimationFrame(raf));
  };

  /* ---------- shared by the small steps below: tap a tool (or the food) a few times ---------- */
  function tapper(ves, pic, name, taps, onTap, onDone, gap) {
    const bar = mkBar(), tok = G.run, tile = mkTile(pic);
    let n = 0, busy = false;
    tile.classList.add('next');
    tile.setAttribute('aria-label', name);
    function tap() {
      if (busy || n >= taps || tok !== G.run) return;
      n++;
      wobble(tile, 'tapped');
      bar.set(n / taps);
      onTap(n, n / taps, tile);
      if (n >= taps) {
        clearHint();
        setTimeout(() => { if (tok !== G.run) return; tile.classList.add('gone'); onDone(); stepDone(tok); }, (gap || 650) * FAST);
      } else { busy = true; setTimeout(() => { busy = false; }, 110); }
    }
    tappable(tile, tap);
    tappable(ves, tap);
    hint(() => (n < taps ? [tile, tile] : null));
    return tile;
  }
  const passing = (host, html, ms) => { const e = el(html); host.append(e); setTimeout(() => e.remove(), ms); return e; };

  /* ---------- RINSE: tap the water to wash the veggies, fruit, rice or beans ---------- */
  STEPS.rinse = (s) => {
    const ves = mkVessel('colander'), spots = [[34, 34], [66, 36], [36, 66], [66, 66], [50, 50], [50, 22]];
    const one = s.items.length === 1 && !(s.items[0].n > 1);
    let k = 0;
    G.pieces = [];
    s.items.forEach(raw => {
      const it = typeof raw === 'string' ? { v: raw } : raw;
      for (let j = 0; j < (it.n || 1); j++, k++) {
        const sp = one ? [50, 50] : spots[k % spots.length];
        G.pieces.push(mkPiece({ v: it.v, w: it.w || (one ? 78 : 40), x: sp[0], y: sp[1], rot: one ? 0 : rand(-20, 20), raw: it.raw }));
      }
    });
    paint(ves);
    const dirt = Array.from({ length: 12 }, () => { const d = el(`<i class="dirt" style="left:${rand(20, 80)}%;top:${rand(20, 80)}%;--s:${rand(0.7, 1.4)}"></i>`); ves.vin.append(d); return d; });
    tapper(ves, V.faucet.h, 'Water', 4, (n) => {
      SFX.play('water');
      passing(ves.fx, '<i class="shower"></i>', 620);
      wobble(ves, 'bump');
      for (let i = 0; i < 4; i++) setTimeout(() => puff(ves, 'bub'), i * 70);
      dirt.splice(0, n === 4 ? 12 : 3).forEach(d => d.classList.add('away'));
    }, () => {});
  };

  /* ---------- GRATE: tap the grater and the cheese turns into little shreds ---------- */
  STEPS.grate = (s) => {
    const ves = mkVessel('board'), it = s.items[0];
    G.pieces = [];
    const bits = pieceEl({ v: it.out, w: 84, x: 50, y: 64, z: 1, rot: 0, cook: 1 });
    const grater = el(`<div class="pc grater" style="left:50%;top:45%;width:62%;z-index:2">${V.grater.h}</div>`);
    const block = pieceEl({ v: it.v, w: 46, x: 62, y: 24, z: 3, rot: 0, cook: 1 });
    bits.style.scale = 0.2; bits.style.opacity = 0;
    [bits, block].forEach(e => { e.style.transition = 'scale .25s, opacity .25s'; });
    ves.vin.append(bits, grater, block);
    tapper(ves, V.grater.h, 'Grater', 5, (n, f) => {
      SFX.play('grate');
      wobble(block, 'grating');
      block.style.scale = 1 - 0.75 * f;
      bits.style.opacity = 1; bits.style.scale = 0.35 + 0.65 * f;
    }, () => {
      grater.remove(); block.remove();
      bits.style.top = '50%';
      G.pieces = [mkPiece({ v: it.out, w: 84 })];
    });
  };

  /* ---------- DRAIN: pour the pot into the colander, then shake the water off ---------- */
  const WET = ['waterFill', 'specksWhite'];
  STEPS.drain = (s) => {
    const ves = mkVessel('colander');
    G.pieces = G.pieces.filter(p => !WET.includes(p.v));
    paint(ves);
    const water = el(`<div class="pc" style="left:50%;top:50%;width:100%;z-index:90;transition:opacity .3s">${V.waterFill.h}</div>`);
    ves.vin.append(water);
    ves.vin.style.opacity = 0;
    const pot = el(`<div class="pourpot">${V.potTile.h}</div>`);
    ves.append(pot);
    tapper(ves, V.potTile.h, 'Pour', 4, (n, f, tile) => {
      if (n === 1) {
        SFX.play('pour');
        pot.classList.add('pour');
        ves.vin.style.transition = 'opacity .35s'; ves.vin.style.opacity = 1;
        setTimeout(() => pot.remove(), 700);
        $('.ti', tile).innerHTML = V.hands.h;
      } else SFX.play('shake');
      wobble(ves, 'shaken');
      water.style.opacity = 1 - f;
      for (let i = 0; i < 4; i++) setTimeout(() => puff(ves, 'steam'), i * 60);
    }, () => { water.remove(); ves.vin.style.transition = ''; });
  };

  /* ---------- COAT: dip the food in one little bowl after another (flour, egg, crumbs) ---------- */
  STEPS.coat = (s, tok) => {
    const ves = mkVessel('board'), N = s.dips.length;
    const at = N === 1 ? [[50, 50]] : N === 2 ? [[26, 50], [74, 50]] : [[25, 27], [75, 27], [50, 74]];
    G.pieces = [];
    const bowls = s.dips.map((d, i) => {
      const e = el(`<div class="pc" style="left:${at[i][0]}%;top:${at[i][1]}%;width:${N === 1 ? 84 : 48}%">${V[d].h}</div>`);
      ves.vin.append(e);
      return e;
    });
    const bar = mkBar(), raw = V[s.v].r || V[s.v].h, end = V[s.out[0].v].r || V[s.out[0].v].h;
    const tile = mkTile(raw), ti = $('.ti', tile);
    tile.classList.add('next');
    tile.setAttribute('aria-label', V[s.v].n || s.v);
    let k = 0, busy = false;
    function dip() {
      if (busy || k >= N || tok !== G.run) return;
      busy = true;
      SFX.play('pick');
      const bowl = bowls[k], name = V[s.dips[k]].n;
      if (name && !SFX.talking()) SFX.say(LINES.name(name));
      ti.style.opacity = 0;
      fly(tile, mid(bowl), ti.innerHTML, () => {
        if (tok !== G.run) return;
        k++;
        const food = el(`<div class="pc dipped" style="left:${at[k - 1][0]}%;top:${at[k - 1][1]}%;width:${N === 1 ? 44 : 26}%;z-index:5">${ti.innerHTML}</div>`);
        ves.vin.append(food);
        SFX.play(V[s.dips[k - 1]].s || 'plop');
        wobble(bowl, 'pop');
        bar.set(k / N);
        setTimeout(() => {
          if (tok !== G.run) return;
          food.remove();
          ti.style.opacity = 1;
          ti.innerHTML = k === N ? end : raw;
          tile.classList.remove('dip1', 'dip2');
          if (k < N) { tile.classList.add('dip' + Math.min(k, 2)); busy = false; return; }
          tile.classList.add('gone');
          bowls.forEach(b => b.remove());
          G.pieces = s.out.map(mkPiece);
          paint(ves, true);
          stepDone(tok);
        }, 620 * FAST);
      });
    }
    tappable(tile, dip);
    tappable(ves, dip);
    hint(() => (k < N && !busy ? [tile, tile] : null));
  };

  /* ---------- RISE: cover the dough with a towel, wait, and look how big it got.
     SOAK / REST: tap the clock and wait a moment ---------- */
  STEPS.rise = STEPS.soak = STEPS.rest = (s, tok) => {
    const ves = mkVessel(s.on), bar = mkBar(), rise = s.t === 'rise', dur = (rise ? 3600 : 3000) * FAST;
    paint(ves);
    const size = (c) => { if (rise) G.pieces.forEach(p => { p.el.style.scale = 0.62 + 0.38 * c; }); };
    size(0);
    let state = 'idle', raf = 0, t = 0, last = 0, fx = 0, beat = 0, cover = null;
    const pic = V[rise ? 'towel' : 'clock'], tile = mkTile(pic.h);
    tile.classList.add('next');
    tile.setAttribute('aria-label', pic.n);
    function done() { state = 'done'; tile.classList.add('gone'); size(1); stepDone(tok); }
    function tick(now) {
      if (tok !== G.run) return;
      t += Math.min(100, now - last); last = now;
      const c = Math.min(1, t / dur);
      bar.set(c); size(c);
      if (rise) cover.style.scale = 0.84 + 0.2 * c;
      if (c < 1) { raf = requestAnimationFrame(tick); return; }
      clearInterval(fx);
      SFX.play('ding');
      if (!rise) { cover.remove(); done(); return; }
      state = 'ready';
      setSay(LINES.ready.rise);
      tile.classList.remove('gone');
      tile.classList.add('next');
    }
    function begin() {
      if (tok !== G.run) return;
      state = 'on';
      cover = el(rise ? `<div class="cover">${V.towelTop.h}</div>` : `<div class="timer">${V.clock.h}</div>`);
      ves.append(cover);
      if (rise) SFX.play('poof');
      fx = setInterval(() => { SFX.play(++beat % 2 ? 'tick' : 'tock'); if (!rise) puff(ves, 'bub'); }, 380);
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
    function act() {
      if (tok !== G.run) return;
      if (state === 'idle') {
        state = 'flying';
        SFX.play('pick');
        tile.classList.add('gone');
        fly(tile, mid(ves), pic.h, begin);
      } else if (state === 'ready') {
        SFX.play('whoosh');
        cover.classList.add('away');
        done();
      }
    }
    tappable(tile, act);
    tappable(ves, act);
    hint(() => (state === 'idle' || state === 'ready' ? [tile, tile] : null));
    G.cleanup.push(() => { cancelAnimationFrame(raf); clearInterval(fx); });
  };

  /* ---------- COOL: tap the fan to blow the steam away ---------- */
  STEPS.cool = (s, tok) => {
    const ves = mkVessel(s.on);
    paint(ves);
    let heat = 1;
    const fx = setInterval(() => { if (tok === G.run && Math.random() < heat) puff(ves, 'steam'); }, 170);
    G.cleanup.push(() => clearInterval(fx));
    tapper(ves, V.fan.h, 'Fan', 5, (n, f) => {
      SFX.play('whoosh');
      heat = 1 - f;
      passing(ves, `<div class="fanning">${V.fan.h}</div>`, 460);
      $$('.steam', ves).forEach(x => x.classList.add('blown'));
    }, () => {});
  };

  /* ---------- CUT: slice the finished food; the pieces really move apart ---------- */
  // each shape: the knife lines [x, y, angle] and the pieces {a polygon, how far it slides}
  const cells = (nx, ny) => { // a grid of nx x ny pieces
    const lines = [], parts = [], lo = -30, hi = 130, e = (i, n) => (i === 0 ? lo : i === n ? hi : 100 * i / n);
    for (let i = 1; i < nx; i++) lines.push([100 * i / nx, 50, 0]);
    for (let j = 1; j < ny; j++) lines.push([50, 100 * j / ny, 90]);
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
      const x0 = e(i, nx), x1 = e(i + 1, nx), y0 = e(j, ny), y1 = e(j + 1, ny);
      parts.push({ p: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], d: [(i - (nx - 1) / 2) * 3, (j - (ny - 1) / 2) * 3] });
    }
    return { lines, parts };
  };
  const wedges = (n, a0) => {
    const lines = [], parts = [], at = (a, r) => [50 + Math.sin(a) * r, 50 - Math.cos(a) * r], w = 2 * Math.PI / n;
    for (let i = 0; i < n; i++) {
      const a = a0 + i * w;
      if (i < n / 2) lines.push([50, 50, a * 180 / Math.PI]);
      parts.push({ p: [[50, 50], at(a, 110), at(a + w / 2, 110), at(a + w, 110)], d: at(a + w / 2, 2.4).map(v => v - 50) });
    }
    return { lines, parts };
  };
  const CUTS = {
    half: () => cells(2, 1), squares: () => cells(2, 2), nine: () => cells(3, 3), slices: () => cells(6, 1),
    triangles: () => wedges(4, Math.PI / 4), wedges: () => wedges(6, 0),
  };
  STEPS.cut = (s) => {
    const ves = mkVessel(s.on), { lines, parts } = CUTS[s.cut](), taps = Math.max(3, lines.length);
    paint(ves);
    const food = G.pieces.map(p => p.el.outerHTML).join('');
    let shown = 0;
    tapper(ves, V.knife.h, V.knife.n, taps, (n, f) => {
      SFX.play('chop');
      wobble(ves, 'chopped');
      const upto = Math.ceil(lines.length * f - 1e-6), l = lines[Math.min(upto, lines.length) - 1];
      for (; shown < upto; shown++) ves.vin.append(el(`<i class="slit" style="left:${lines[shown][0]}%;top:${lines[shown][1]}%;rotate:${lines[shown][2]}deg"></i>`));
      passing(ves.vin, `<div class="tool-fx knife" style="left:${clamp(l[0], 12, 88)}%;top:${clamp(l[1], 30, 80)}%">${V.knife.h}</div>`, 300);
    }, () => {
      G.pieces = s.out ? s.out.map(mkPiece) : [{ v: 'cutFood', z: 1, w: 100, x: 50, y: 50, cook: 1,
        html: parts.map(q => `<div class="part" style="clip-path:polygon(${q.p.map(c => c.map(v => v.toFixed(1) + '%').join(' ')).join(',')});translate:${q.d.map(v => v.toFixed(2) + '%').join(' ')}">${food}</div>`).join('') }];
      paint(ves);
    }, 420);
  };

  /* ---------- EAT: tap, tap, tap to feed the friend who came to eat ---------- */
  STEPS.eat = (s, tok) => {
    stage.classList.add('eating');
    tray.classList.add('hide');
    const f = G.friend;
    const eater = el(`<div class="eater" aria-label="${f.name}"><span>${f.face}</span></div>`);
    stage.append(eater);
    const ves = mkVessel(s.on || 'plate');
    if (ves.def.side) stage.classList.add('sideview');
    paint(ves);
    ves.classList.add('tada');
    SFX.play('tada');
    sparkle(stage, 50, 55, 10);
    const BITES = [[76, 24], [22, 40], [64, 78]];
    let n = 0;
    tappable(ves, () => {
      if (n > BITES.length || tok !== G.run) return;
      const k = ++n, last = k > BITES.length;
      SFX.play('pick');
      wobble(ves, 'bump');
      const b = BITES[Math.min(k, BITES.length) - 1], r = ves.getBoundingClientRect();
      if (!last) {
        const R = r.width * 0.27;
        const m = BITES.slice(0, k).map(q => `radial-gradient(circle ${R}px at ${q[0]}% ${q[1]}%, transparent 0, transparent 98%, #000 100%)`).join(',');
        ves.food.style.webkitMaskImage = m; ves.food.style.maskImage = m;
        sparkle(ves, b[0], b[1], 3);
      } else {
        ves.food.classList.add('eaten');
        clearHint();
      }
      // the bite hops over to the friend, who gobbles it up
      const bite = el('<i style="position:absolute;width:1px;height:1px"></i>');
      bite.style.left = b[0] + '%'; bite.style.top = b[1] + '%';
      ves.append(bite);
      fly(bite, mid(eater), dishPic(G.r), () => {
        bite.remove();
        if (tok !== G.run) return;
        SFX.play(G.r.eat || 'munch');
        wobble(eater, 'chomp');
        const word = LINES.bites[k - 1] || LINES.bites[0];
        SFX.say(word);
        $$('.yum', stage).forEach(y => y.remove());
        const yum = el(`<i class="yum">${word}</i>`);
        stage.append(yum);
        yum.addEventListener('animationend', () => yum.remove());
        const heart = el(`<i class="heart" style="left:${rand(34, 66)}%">❤️</i>`);
        stage.append(heart);
        heart.addEventListener('animationend', () => heart.remove());
        if (!last) return;
        eater.classList.add('happy');
        setTimeout(() => SFX.play('gulp'), 260);
        // let the chef finish "All gone!" before the party starts
        const quiet = new Promise(res => { const t = setInterval(() => { if (!SFX.talking()) { clearInterval(t); res(); } }, 80); });
        Promise.all([pause(650 * FAST), FAST < 1 ? null : Promise.race([quiet, pause(2600)])]).then(() => win(tok));
      }, 60);
    });
    hint(() => (n <= BITES.length ? [ves, ves] : null));
  };

  /* ---------- You did it! ---------- */
  function win(tok) {
    if (tok !== G.run) return;
    const r = G.r, f = G.friend, news = STORE.served(r, f);
    $('#winDish').innerHTML = dishPic(r) + `<span class="win-friend">${f.face}</span>`;
    $('#winName').textContent = `${f.name} loved your ${r.name}!`;
    const chips = [`<span class="chip">${f.face} ${'❤️'.repeat(news.hearts)}</span>`];
    if (news.first) chips.push('<span class="chip">⭐ New sticker!</span>');
    news.badges.forEach(b => chips.push(`<span class="chip">${b.icon} New badge!</span>`));
    if (news.friend) chips.push(`<span class="chip new">${news.friend.face} New friend: ${news.friend.name}!</span>`);
    $('#winNews').innerHTML = chips.join('');
    [250, 450, 650].forEach(ms => setTimeout(() => SFX.play('star'), ms));
    const w = $('#win');
    w.hidden = false;
    wobble($('.win-card', w), 'in');
    SFX.play('win');
    const lines = [LINES.win(r), LINES.thanks(f)];
    if (news.first) lines.push(LINES.sticker);
    if (news.badges.length) lines.push(LINES.badge);
    if (news.friend) lines.push(LINES.friend, LINES.meet(news.friend));
    SFX.say(lines);
    G.news = news;
    startConfetti();
  }
  let confRaf = 0;
  function stopConfetti() { cancelAnimationFrame(confRaf); confRaf = 0; }
  function startConfetti() {
    stopConfetti();
    const cv = $('#confetti'), r = app.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = r.width * dpr; cv.height = r.height * dpr;
    const c = cv.getContext('2d');
    const cols = ['#ff5a4e', '#ffc93c', '#3dccb0', '#5cb8ff', '#9b6bff', '#ff8fb3'];
    const ps = Array.from({ length: 110 }, (_, i) => ({
      x: rand(0, r.width), y: rand(-r.height, 0), vx: rand(-1, 1), vy: rand(2, 5), s: rand(7, 13), a: rand(0, 6.3), va: rand(-0.2, 0.2), c: cols[i % cols.length],
    }));
    const t0 = performance.now();
    const step = (now) => {
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, r.width, r.height);
      ps.forEach(p => {
        p.x += p.vx; p.y += p.vy; p.a += p.va;
        if (p.y > r.height + 20 && now - t0 < 4500) { p.y = -20; p.x = rand(0, r.width); }
        c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.fillStyle = p.c;
        c.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); c.restore();
      });
      if (now - t0 < 7000) confRaf = requestAnimationFrame(step); else c.clearRect(0, 0, r.width, r.height);
    };
    confRaf = requestAnimationFrame(step);
  }

  // iOS only starts sound from a finished tap, and pauses it when the app goes to the background
  ['pointerup', 'click', 'touchend'].forEach(t => document.addEventListener(t, () => SFX.unlock(), { passive: true }));

  /* ---------- keep iOS from zooming / scrolling the page while playing ---------- */
  ['gesturestart', 'gesturechange', 'dblclick'].forEach(t => document.addEventListener(t, e => e.preventDefault(), { passive: false }));
  document.addEventListener('contextmenu', e => e.preventDefault());
  document.addEventListener('touchmove', e => { if (!e.target.closest || !e.target.closest('.dishes, .jump')) e.preventDefault(); }, { passive: false });

  // shared with js/screens.js (and handy for tests)
  window.__KK = { G, RECIPES, startRecipe, toMenu, toHome, show, buildMenu, dishPic, el, $, $$, wobble, sparkle, paintSnd, tappable };
})();
