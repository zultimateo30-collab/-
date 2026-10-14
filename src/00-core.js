// =====================================================================
// ASTERFALL — CORE: namespace, utils, config (Systems Doc seed data),
// save system, event bus, audio engine
// =====================================================================
'use strict';
const A = (window.A = {});

// ---------------------------------------------------------------- utils
A.clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
A.lerp = (a, b, t) => a + (b - a) * t;
A.rand = (a, b) => a + Math.random() * (b - a);
A.randi = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
A.pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
A.dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
A.uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
A.fmt = (n) => Math.floor(n).toLocaleString('en-US');
A.esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
A.$ = (id) => document.getElementById(id);
A.now = () => performance.now();
A.todayKey = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
A.weekKey = () => { const d = new Date(); const j = new Date(d.getFullYear(), 0, 1); return d.getFullYear() + 'W' + Math.ceil(((d - j) / 864e5 + j.getDay() + 1) / 7); };
A.weighted = (list, wkey = 'w') => { const t = list.reduce((s, x) => s + x[wkey], 0); let r = Math.random() * t; for (const x of list) { r -= x[wkey]; if (r <= 0) return x; } return list[list.length - 1]; };
A.mulberry = (seed) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
A.hash2 = (x, y, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 2147483647) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
A.noise2 = (x, y, s = 0) => { // value noise
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const sm = (t) => t * t * (3 - 2 * t);
  const a = A.hash2(xi, yi, s), b = A.hash2(xi + 1, yi, s), c = A.hash2(xi, yi + 1, s), d = A.hash2(xi + 1, yi + 1, s);
  const u = sm(xf), v = sm(yf);
  return A.lerp(A.lerp(a, b, u), A.lerp(c, d, u), v);
};
A.fbm = (x, y, s = 0) => A.noise2(x, y, s) * 0.6 + A.noise2(x * 2.1, y * 2.1, s + 9) * 0.3 + A.noise2(x * 4.3, y * 4.3, s + 21) * 0.1;
A.hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; };
A.mix = (h1, h2, t) => { const a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16); const f = (s) => Math.round(((a >> s) & 255) + ((((b >> s) & 255) - ((a >> s) & 255)) * t)); return '#' + [16, 8, 0].map((s) => f(s).toString(16).padStart(2, '0')).join(''); };

// ---------------------------------------------------------------- config (Systems doc seed data)
A.CFG = {
  combat: { K: 500, critBase: 1.5, critSoft: 0.8, critHard: 1.0, critDmgSoft: 3.0, varMin: 0.95, varMax: 1.05, avConst: 10000, spdSoft: 300, spdHard: 500 },
  refine: [
    null,
    { rate: 1.00, fail: 'NONE', gold: 1000, mat: 'mat_shard', qty: 1, mult: 1.05 },
    { rate: 1.00, fail: 'NONE', gold: 2500, mat: 'mat_shard', qty: 2, mult: 1.11 },
    { rate: 1.00, fail: 'NONE', gold: 5000, mat: 'mat_shard', qty: 4, mult: 1.18 },
    { rate: 0.80, fail: 'NONE', gold: 12000, mat: 'mat_crystal', qty: 2, mult: 1.27 },
    { rate: 0.65, fail: 'NONE', gold: 25000, mat: 'mat_crystal', qty: 4, mult: 1.38 },
    { rate: 0.50, fail: 'DOWNGRADE_1', gold: 50000, mat: 'mat_crystal', qty: 8, mult: 1.52 },
    { rate: 0.35, fail: 'DOWNGRADE_1', gold: 100000, mat: 'mat_core', qty: 2, mult: 1.70 },
    { rate: 0.20, fail: 'DOWNGRADE_1', gold: 220000, mat: 'mat_core', qty: 4, mult: 1.95 },
    { rate: 0.10, fail: 'DESTROY', gold: 450000, mat: 'mat_core', qty: 8, mult: 2.30 },
    { rate: 0.04, fail: 'DESTROY', gold: 1000000, mat: 'mat_core', qty: 16, mult: 2.80 }
  ],
  substat: {
    pool: [
      { id: 'FLAT_HP', w: 120, pct: false, cat: 'FILLER', label: 'HP' }, { id: 'FLAT_DEF', w: 120, pct: false, cat: 'FILLER', label: 'DEF' },
      { id: 'FLAT_ATK', w: 120, pct: false, cat: 'FILLER', label: 'ATK' }, { id: 'PERCENT_HP', w: 95, pct: true, cat: 'MID', label: 'HP%' },
      { id: 'PERCENT_DEF', w: 95, pct: true, cat: 'MID', label: 'DEF%' }, { id: 'PERCENT_ATK', w: 95, pct: true, cat: 'MID', label: 'ATK%' },
      { id: 'EFFECT_HIT', w: 80, pct: true, cat: 'MID', label: 'Effect Hit%' }, { id: 'EFFECT_RES', w: 80, pct: true, cat: 'MID', label: 'Effect RES%' },
      { id: 'CRIT_RATE', w: 60, pct: true, cat: 'CHASE', label: 'Crit Rate%' }, { id: 'CRIT_DMG', w: 60, pct: true, cat: 'CHASE', label: 'Crit DMG%' },
      { id: 'SPEED', w: 45, pct: false, cat: 'HYPER_CHASE', label: 'Speed' }
    ],
    tiers: { FLAT_HP: [140, 160, 180, 200], FLAT_DEF: [14, 16, 18, 20], FLAT_ATK: [18, 20, 23, 25], PERCENT_HP: [3.5, 4, 4.5, 5], PERCENT_DEF: [4.2, 4.8, 5.4, 6], PERCENT_ATK: [3.5, 4, 4.5, 5], EFFECT_HIT: [2.8, 3.2, 3.6, 4], EFFECT_RES: [2.8, 3.2, 3.6, 4], CRIT_RATE: [2.1, 2.4, 2.7, 3], CRIT_DMG: [4.2, 4.8, 5.4, 6], SPEED: [2, 3, 4, 5] },
    rarity: { MAGIC: { start: 2, max: 3 }, EPIC: { start: 3, max: 4 }, LEGENDARY: { start: 4, max: 4 } },
    reroll: { baseGold: 30000, baseDust: 2, goldExp: 1.35, dustSlope: 0.25, lock: [1.0, 2.5, 6.0, 15.0] }
  },
  salvage: {
    MAGIC: { gold: 2500, mat: 'mat_shard', dust: [0, 0] }, EPIC: { gold: 10000, mat: 'mat_crystal', dust: [2, 3] },
    LEGENDARY: { gold: 30000, mat: 'mat_core', dust: [7, 10] }, goldRate: 0.25, stoneRate: 0.40, bonus: { thr: 4, coef: 0.45, exp: 1.8 }, crit: { rate: 0.05, mult: 1.5 }
  },
  gacha: { ssr: 0.008, sr: 0.072, soft: 70, hard: 85, slope: 0.062, srSoft: 8, srHard: 10, featured: 0.5 },
  energy: { sec: 360, max: 180, refresh: [50, 50, 100, 100, 200, 200], grant: 60 },
  pvp: { k: { placement: 60, low: 32, mid: 20, high: 12 }, median: 1200, compress: 0.55 },
  market: { band: 0.20, listFee: 0.03, minFee: 500, tax: 0.12, raffle: 60 },
  fatigue: { full: 3.0, half: 4.5, cap: 6.0, steep: 1.2 },
  prd: { COMMON: { target: 0.20, c: 0.0556 }, RARE: { target: 0.05, c: 0.0038 }, EPIC: { target: 0.01, c: 0.00147 }, LEGENDARY: { target: 0.002, c: 0.000062 } },
  bp: { days: 42, max: 50, perLv: 1000, daily: 750, weekly: 2800, seasonal: 8000, premiumGems: 1000 },
  guild: { coef: 50000, exp: 1.6, memExp: 1.25, memW: 0.08, taxMin: 0.01, taxMax: 0.05, mono: 0.75 },
  breed: { base: 100000, mult: 1.8, gen: 0.25, max: 5, mutation: 0.10 },
  gdkp: { house: 0.10, minContrib: 0.035, bid: 30, extend: 15 },
  bmah: { base: 10000000, gamma: 0.5, markup: 0.05 },
  work: { tax: 0.08, publicPerWeek: 4, resMin: 0.2, resMax: 0.4 },
  keystone: { hp: 0.08, atk: 0.05, death: 5, t3: 0.6, t2: 0.8, t1: 1.0, affix: [4, 7, 10, 15], limit: 480 },
  newbie: { act: 5, max: 5.0, coef: 0.08, exp: 1.25, stam: [{ d: 20, p: 0.5 }, { d: 15, p: 0.4 }, { d: 8, p: 0.2 }], mentorMin: 60, apprenticeMax: 40, down: 1.25, honorCap: 1500, grad: 1000 },
  maxLevel: 60
};
A.reqExp = (L) => Math.floor(150 * Math.pow(L, 1.45) + 50 * L); // Account Level curve (Systems doc)
A.refineMult = (L) => (L <= 0 ? 1 : A.CFG.refine[Math.min(10, L)].mult);

// ---------------------------------------------------------------- event bus
const bus = {};
A.on = (ev, fn) => { (bus[ev] = bus[ev] || []).push(fn); };
A.emit = (ev, ...args) => { (bus[ev] || []).forEach((fn) => { try { fn(...args); } catch (e) { console.error(ev, e); } }); };

// ---------------------------------------------------------------- persistent state
const SAVE_KEY = 'ASTERFALL_SAVE_V2';
A.defaultState = () => ({
  v: 2, created: Date.now(), name: 'ผู้ฟังเสียง', level: 1, exp: 0,
  attrs: { RES: 5, PIT: 5, TIM: 5, HAR: 5, SIL: 3 }, attrPts: 3, skillPts: 1, skills: { origin: 1 }, skillDraft: null,
  gold: 3000, gems: 120, dust: 0, energy: 180, energyAt: Date.now(), energyRefresh: { date: '', n: 0 },
  inv: [], equip: { weapon: null, offhand: null, head: null, body: null, arms: null, legs: null }, relics: [null, null, null, null],
  loadouts: [null, null, null], hotbar: ['strike', 'dodge', null, null, null, 'item:cadence_tonic', 'ping', 'whistle', 'mount'],
  map: 'camp', x: 24, y: 26, quests: {}, flags: {}, align: {}, rep: { orth: 0, drift: 0, chitin: 0 },
  greenhouse: { tier: 1, plots: [] }, aquarium: [], familiars: [], activeFam: null, mounts: [], activeMount: null, tack: { bridle: null, saddle: null, stirrups: null, barding: null },
  rod: { stave: 'marrow', lure: 'basic' }, ichor: { cerulean: 120, crimson: 60, prismatic: 0, null: 10 }, toxicity: 0, buffs: [],
  titles: [], activeTitle: null, ach: {}, counters: { kills: 0, bossKills: 0, refineMax: 0, fish: 0, harvest: 0, brews: 0, deaths: 0, onBeat: 0, reactions: 0 },
  bp: { season: 0, exp: 0, premium: false, claimedF: [], claimedP: [], start: Date.now() }, gacha: { p5: 0, p4: 0, guarantee: false, tickets: 3, history: [] },
  market: { listings: [], ema: {} }, bmah: { week: '', bid: 0 }, guild: null, keystone: { level: 2, best: 0, keys: 1 }, pvp: { rating: 1200, games: 0, wins: 0, season: 0 },
  vault: { gold: 0, tabs: [[], [], []] }, settings: { sfx: 0.7, bgm: 0.45, shake: 1, flash: true, fxAlpha: 1, uiScale: 1, colorblind: 'off', autoLoot: true, showDmg: true },
  hud: {}, daily: { date: '', kills: 0, harvest: 0, brew: 0, claimed: {} }, weekly: { week: '', boss: 0, keystone: 0, claimed: {} }, fatigue: { date: '', sec: 0 },
  mentor: { honor: 0, week: '', weekHonor: 0, apprentice: null }, pioneer: { granted: false, shopWeek: '', bought: { shard: 0, crystal: 0 } },
  craft: { insp: 5, res: 5, crafts: 10, xp: 0 }, work: { week: '', publicUsed: 0, orders: [] }, codex: { seen: {}, kills: {} }, prd: {}, econ: { date: '', faucet: 0, sink: 0 },
  onboarding: 0, cls: null, build: null, cosmetics: { owned: ['default'], look: { hair: 0, outfit: 0, back: null, weaponSkin: null, hs: 0, skin: 0, body: 'm', eye: 0 } }, wardrobeSaved: null,
  gambit: { mode: 'stationary', hpPot: 45, useUlt: true, aoe: 3, warpHp: 15 }, playSec: 0, lastSave: Date.now()
});
A.S = A.defaultState();
A.load = () => {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) { const d = JSON.parse(raw); A.S = Object.assign(A.defaultState(), d); return true; }
  } catch (e) { console.warn('load fail', e); }
  return false;
};
A.save = () => { try { A.S.lastSave = Date.now(); localStorage.setItem(SAVE_KEY, JSON.stringify(A.S)); } catch (e) {} };
A.exportSave = () => btoa(unescape(encodeURIComponent(JSON.stringify(A.S))));
A.importSave = (code) => { const d = JSON.parse(decodeURIComponent(escape(atob(code.trim())))); if (!d || d.v !== 2) throw new Error('bad'); A.S = Object.assign(A.defaultState(), d); A.save(); };
A.resetSave = () => { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} location.reload(); };

// economy tracking (Faucets vs Sinks)
A.econ = {
  day() { if (A.S.econ.date !== A.todayKey()) A.S.econ = { date: A.todayKey(), faucet: 0, sink: 0 }; return A.S.econ; },
  faucet(n) { if (n > 0) this.day().faucet += n; },
  sink(n) { if (n > 0) this.day().sink += n; }
};
A.addGold = (n, src) => { A.S.gold += n; if (n > 0) A.econ.faucet(n); A.emit('gold'); };
A.spendGold = (n) => { if (A.S.gold < n) return false; A.S.gold -= n; A.econ.sink(n); A.emit('gold'); return true; };

// ---------------------------------------------------------------- audio engine (procedural)
A.audio = (() => {
  let ctx = null, master = null, sfxG = null, bgmG = null, droneNodes = null, deaf = false;
  const ensure = () => {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return ctx; }
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.connect(ctx.destination);
      sfxG = ctx.createGain(); sfxG.connect(master); bgmG = ctx.createGain(); bgmG.connect(master);
      applyVol();
    } catch (e) { ctx = null; }
    return ctx;
  };
  const applyVol = () => { if (!ctx) return; sfxG.gain.value = deaf ? 0 : A.S.settings.sfx; bgmG.gain.value = deaf ? 0 : A.S.settings.bgm * 0.5; };
  const tone = (f, dur = 0.25, type = 'sine', vol = 0.08, delay = 0, slide = null, dest = 'sfx') => {
    if (!ensure()) return;
    try {
      const t0 = ctx.currentTime + delay, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type; o.frequency.setValueAtTime(f, t0);
      if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(dest === 'bgm' ? bgmG : sfxG); o.start(t0); o.stop(t0 + dur + 0.05);
    } catch (e) {}
  };
  const noise = (dur = 0.2, vol = 0.06, hp = 800, delay = 0) => {
    if (!ensure()) return;
    try {
      const len = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      s.buffer = buf; f.type = 'highpass'; f.frequency.value = hp; g.gain.value = vol;
      s.connect(f); f.connect(g); g.connect(sfxG); s.start(ctx.currentTime + delay);
    } catch (e) {}
  };
  const NOTE = { C: 261.63, 'C#': 277.18, D: 293.66, Eb: 311.13, E: 329.63, F: 349.23, 'F#': 369.99, G: 392.0, Ab: 415.3, A: 440.0, Bb: 466.16, B: 493.88 };
  const api = {
    ensure, tone, noise, NOTE,
    setDeaf(v) { deaf = v; applyVol(); }, applyVol,
    chord(fs, dur = 0.9, type = 'triangle', vol = 0.05) { fs.forEach((f, i) => tone(f, dur, type, vol, i * 0.02)); },
    click() { tone(1800, 0.03, 'square', 0.015); noise(0.02, 0.02, 3000); },
    tap() { tone(320, 0.05, 'triangle', 0.04); },
    clink() { tone(2600, 0.08, 'triangle', 0.03); tone(3400, 0.06, 'sine', 0.02, 0.02); noise(0.04, 0.02, 4000); },
    swoosh() { noise(0.12, 0.05, 1200); },
    clang() { tone(880, 0.18, 'square', 0.05); tone(1320, 0.25, 'triangle', 0.05, 0.005); tone(220, 0.12, 'sawtooth', 0.04); },
    crack() { tone(1800, 0.08, 'sawtooth', 0.06, 0, 300); tone(140, 0.4, 'square', 0.05, 0.05, 60); noise(0.3, 0.08, 2000); },
    hit(el) { const f = { infra: 90, ultra: 1600, over: 520, sil: 60 }[el] || 300; tone(f, 0.08, el === 'ultra' ? 'sawtooth' : 'square', 0.04, 0, f * 0.6); noise(0.05, 0.03, el === 'infra' ? 200 : 1500); },
    crit() { tone(1200, 0.15, 'square', 0.05, 0, 600); tone(1800, 0.2, 'triangle', 0.04, 0.03); },
    onBeat() { api.chord([NOTE.C * 2, NOTE.E * 2, NOTE.G * 2], 0.35, 'sine', 0.035); },
    levelup() { api.chord([NOTE.C, NOTE.E, NOTE.G, NOTE.C * 2], 1.2, 'triangle', 0.05); },
    success() { api.chord([523.25, 659.25, 783.99, 1046.5], 1.1, 'triangle', 0.055); },
    fail() { api.crack(); },
    coin() { tone(1567, 0.06, 'square', 0.025); tone(2093, 0.12, 'square', 0.025, 0.06); },
    heartbeat() { tone(55, 0.12, 'sine', 0.12); tone(50, 0.14, 'sine', 0.1, 0.18); },
    bell(f = 116.5, vol = 0.09) { tone(f, 2.4, 'sine', vol); tone(f * 2.76, 1.6, 'sine', vol * 0.4); tone(f * 5.4, 0.9, 'sine', vol * 0.2); },
    fanfare() { [0, 0.12, 0.24, 0.42].forEach((d, i) => tone([523, 659, 784, 1046][i], 0.35, 'square', 0.03, d)); },
    // B-flat drone (Bell tower soundscape)
    drone(on, f = 58.27) {
      if (!ensure()) return;
      if (on && !droneNodes) {
        try {
          const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
          o1.frequency.value = f; o2.frequency.value = f * 1.5; o1.type = 'sawtooth'; o2.type = 'sine';
          const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 240;
          g.gain.value = 0.03; o1.connect(lp); o2.connect(lp); lp.connect(g); g.connect(bgmG); o1.start(); o2.start(); droneNodes = [o1, o2, g];
        } catch (e) {}
      } else if (!on && droneNodes) { try { droneNodes[0].stop(); droneNodes[1].stop(); } catch (e) {} droneNodes = null; }
    }
  };
  // generative BGM: slow pads per region mood
  let bgmTimer = null, bgmMood = null;
  const moods = {
    camp: [[261.63, 329.63, 392.0], [220, 261.63, 329.63], [174.61, 220, 261.63], [196, 246.94, 293.66]],
    groves: [[293.66, 369.99, 440], [246.94, 293.66, 369.99], [196, 246.94, 293.66], [220, 277.18, 329.63]],
    dark: [[146.83, 174.61, 220], [130.81, 155.56, 196], [138.59, 164.81, 207.65], [123.47, 146.83, 185]],
    brass: [[196, 246.94, 293.66], [174.61, 220, 261.63], [155.56, 196, 233.08], [174.61, 207.65, 261.63]],
    silent: null,
    orth: [[233.08, 293.66, 349.23], [233.08, 311.13, 392], [207.65, 261.63, 311.13], [233.08, 293.66, 349.23]],
    drift: [[164.81, 196, 246.94], [146.83, 174.61, 220], [130.81, 164.81, 196], [146.83, 185, 220]]
  };
  api.setMood = (m) => {
    if (m === bgmMood) return; bgmMood = m; clearInterval(bgmTimer); bgmTimer = null;
    const prog = moods[m]; if (!prog) return;
    let i = 0;
    const play = () => { const ch = prog[i++ % prog.length]; ch.forEach((f, k) => tone(f / 2, 4.2, 'sine', 0.025, k * 0.05, null, 'bgm')); tone(ch[0] / 4, 4.2, 'triangle', 0.02, 0, null, 'bgm'); if (Math.random() < 0.5) tone(ch[2] * 2, 0.6, 'sine', 0.012, 1 + Math.random() * 2, null, 'bgm'); };
    play(); bgmTimer = setInterval(play, 4000);
  };
  return api;
})();
