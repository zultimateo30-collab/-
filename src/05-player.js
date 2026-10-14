// =====================================================================
// PLAYER — derived stats (Core Stats & Damage Engine), relic chords,
// movement, decibel noise model, damage intake, death/respawn, input
// =====================================================================
(() => {
const A = window.A, T = A.T, C = A.CFG.combat;
const NOTE_SEMI = { C: 0, 'C#': 1, D: 2, Eb: 3, E: 4, F: 5, 'F#': 6, G: 7, Ab: 8, A: 9, Bb: 10, B: 11 };

// ------------------------------------------------------------------ stat engine
let statCache = null;
A.invalidate = () => { statCache = null; A.emit('stats'); };
A.attrTotal = () => { const S = A.S, a = Object.assign({}, S.attrs); const st = A.stats(); for (const k in st.attrBonus) a[k] += st.attrBonus[k]; return a; };
A.relicChord = (relics) => {
  const notes = relics.filter(Boolean).map((r) => A.ITEMS[r.id].note).filter((n) => n && n !== 'Silent');
  const wild = notes.filter((n) => n === 'Wild').length; const ns = notes.filter((n) => n !== 'Wild').map((n) => NOTE_SEMI[n]);
  const res = { name: notes.length ? 'โน้ตเดี่ยว (Monophony)' : '—', bonus: {}, desc: '' };
  if (!ns.length && !wild) return res;
  const ints = new Set(); for (let i = 0; i < ns.length; i++) for (let j = 0; j < ns.length; j++) if (i !== j) ints.add((ns[j] - ns[i] + 12) % 12);
  if (wild) [0, 4, 7, 3].forEach((x) => ints.add(x));
  const has = (x) => ints.has(x);
  const triad = has(4) && has(7) && (has(3) || ns.length + wild >= 3);
  if (has(1) || has(6)) { res.name = has(6) ? 'TRITONE STRAIN (คู่เสียงปีศาจ)' : 'DISSONANT STRAIN (คู่สองไมเนอร์)'; res.bonus = { crit: 25, hpDrain: 1 }; res.desc = 'คริติคอล +25% แต่เสีย HP 1%/วินาทีขณะต่อสู้'; }
  if (triad) { res.name = 'MAJOR TRIAD (ไตรคอร์ดสมบูรณ์)'; res.bonus = Object.assign(res.bonus, { waveDmg: 10, hpPct: 8, arcGain: 20 }); res.desc = 'ดาเมจคลื่น +10%, HP +8%, Arc ได้ไวขึ้น 20%' + (res.bonus.crit ? ' (+คอร์ดขัดแย้ง)' : ''); return res; }
  if (has(7)) { const infraHeavy = relics.filter(Boolean).filter((r) => A.ITEMS[r.id].el === 'infra').length >= 2; res.name = infraHeavy ? 'THE EARTHQUAKE CHORD (คู่ห้า)' : 'PERFECT FIFTH (ประสานสมบูรณ์)'; Object.assign(res.bonus, infraHeavy ? { poiseDmg: 35, moveSlow: 12, waveDmg: 6 } : { waveDmg: 10 }); res.desc = (infraHeavy ? 'แรงกระแทกทะลุบล็อก +35%, เคลื่อนที่ช้าลง 12%' : 'ดาเมจคลื่น +10%') + (res.bonus.crit ? ' · ' + 'คริ +25% เสีย HP' : ''); }
  else if (has(0) && ns.length >= 2) { res.name = 'MAJOR OCTAVE (คู่แปด/เอกภาพ)'; Object.assign(res.bonus, { waveDmg: 15 }); res.desc = 'ดาเมจคลื่น +15%'; }
  else if (has(4)) { res.name = 'MAJOR THIRD (คู่สาม)'; Object.assign(res.bonus, { hpPct: 8, healPct: 10 }); res.desc = 'HP +8%, การฟื้นฟู +10%'; }
  else if (has(3)) { res.name = 'MINOR THIRD (คู่สามไมเนอร์)'; Object.assign(res.bonus, { crit: 10, defPct: -10 }); res.desc = 'คริติคอล +10% แต่ DEF -10%'; }
  if (!res.desc && res.bonus.crit) res.desc = 'คริติคอล +25% แต่เสีย HP 1%/วินาทีขณะต่อสู้';
  return res;
};
A.stats = () => {
  if (statCache) return statCache;
  const S = A.S, eq = S.equip, st = { attrBonus: { RES: 0, PIT: 0, TIM: 0, HAR: 0, SIL: 0 }, sets: {}, setBonus: [], flags: {} };
  const sub = { FLAT_HP: 0, FLAT_DEF: 0, FLAT_ATK: 0, PERCENT_HP: 0, PERCENT_DEF: 0, PERCENT_ATK: 0, EFFECT_HIT: 0, EFFECT_RES: 0, CRIT_RATE: 0, CRIT_DMG: 0, SPEED: 0 };
  let def = 0, db = 0, kg = 0, perm = 0; const els = { infra: 0, ultra: 0, over: 0, sil: 0 };
  const addSubs = (it) => (it.subs || []).forEach((s) => (sub[s.id] += s.val));
  ['head', 'body', 'arms', 'legs'].forEach((sl) => { const it = eq[sl]; if (!it) return; const d = A.ITEMS[it.id]; const m = A.refineMult(it.ref || 0); def += d.def * m; db += d.db * m; kg += d.kg; perm += d.perm || 0; if (d.set) st.sets[d.set] = (st.sets[d.set] || 0) + 1; if (d.tone) els[d.tone] += 1; if (d.bonus) for (const k in d.bonus) { if (st.attrBonus[k] != null) st.attrBonus[k] += d.bonus[k]; else st.flags[k] = (st.flags[k] || 0) + d.bonus[k]; } if (d.trait) st.flags['trait_' + it.id] = 1; addSubs(it); });
  // weight class = heaviest majority
  const w = { heavy: 0, medium: 0, light: 0 }; ['head', 'body', 'arms', 'legs'].forEach((sl) => { const it = eq[sl]; if (it) w[A.ITEMS[it.id].weight]++; });
  st.weight = kg > 34 ? 'heavy' : kg > 14 ? 'medium' : 'light'; if (w.heavy >= 2) st.weight = 'heavy'; else if (w.light >= 3) st.weight = 'light';
  const W8 = A.WEIGHT[st.weight];
  if (eq.offhand) { const d = A.ITEMS[eq.offhand.id]; def += d.def * A.refineMult(eq.offhand.ref || 0); db += d.db; kg += d.weight || 0; st.shield = d; addSubs(eq.offhand); }
  // weapon
  const wi = eq.weapon, wd = wi ? A.ITEMS[wi.id] : null;
  st.weapon = wd; st.wcls = wd ? wd.cls : null;
  if (wi) addSubs(wi);
  // relics
  (S.relics || []).forEach((r) => { if (!r) return; const d = A.ITEMS[r.id]; els[d.el] = (els[d.el] || 0) + 1; addSubs(r); });
  st.chord = A.relicChord(S.relics || []);
  const cb = st.chord.bonus;
  // food & buffs
  const now = Date.now(); const buff = (id) => (S.buffs || []).some((b) => b.id === id && b.until > now);
  st.buff = buff;
  // titles
  const tt = S.activeTitle && A.TITLES ? A.TITLES[S.activeTitle] : null;
  if (tt && tt.bonus) for (const k in tt.bonus) if (st.attrBonus[k] != null) st.attrBonus[k] += tt.bonus[k]; else sub[k] = (sub[k] || 0) + tt.bonus[k];
  // class skill buffs
  (S.buffs || []).forEach((b) => { if (b.sub && b.until > now) for (const k in b.sub) sub[k] = (sub[k] || 0) + b.sub[k]; });
  // class perk + weapon mastery
  const CL = A.CLASSES && A.CLASSES[S.cls];
  if (CL) { for (const k in CL.perk) if (st.attrBonus[k] != null) st.attrBonus[k] += CL.perk[k]; else sub[k] = (sub[k] || 0) + CL.perk[k]; if (st.wcls === CL.wcls) sub.PERCENT_ATK += 10; st.cls = CL; }
  // set bonuses
  for (const k in st.sets) { const n = st.sets[k], SD = A.SETS[k]; if (n >= 2) st.setBonus.push(SD.th + ' (2): ' + SD.b2); if (n >= 4 && SD.b4 !== '-') st.setBonus.push(SD.th + ' (4): ' + SD.b4); }
  const set2 = (k) => (st.sets[k] || 0) >= 2, set4 = (k) => (st.sets[k] || 0) >= 4;
  if (set2('ironclad')) db *= 1.15; if (set2('patch')) sub.PERCENT_HP += 5; if (set2('pioneer')) st.flags.expPct = 10; if (set4('pioneer')) st.flags.stamSave = 10;
  st.cauldron2 = set2('cauldron'); st.cauldron4 = set4('cauldron'); st.drift2 = set2('drifter'); st.drift4 = set4('drifter'); st.cantor2 = set2('cantor'); st.cantor4 = set4('cantor'); st.iron4 = set4('ironclad');
  // attributes
  const at = {}; for (const k in S.attrs) at[k] = S.attrs[k] + st.attrBonus[k];
  st.attrs = at;
  // HP / stamina
  const lv = S.level;
  st.maxHp = Math.round((260 + at.TIM * 28 + lv * 22 + sub.FLAT_HP) * (1 + (sub.PERCENT_HP + (cb.hpPct || 0)) / 100) * (S.flags.blessed ? 1.05 : 1));
  st.maxSt = Math.round(100 + at.TIM * 1.2);
  st.stRegen = 26 * W8.stamRegen * (S.toxicity >= 75 ? 0.75 : 1);
  st.def = Math.round((def + sub.FLAT_DEF + at.RES * 1.2) * (1 + (sub.PERCENT_DEF + (cb.defPct || 0)) / 100));
  st.db = Math.round(db + at.HAR * 0.6 + (st.flags.waveRes || 0));
  st.kg = Math.round(kg * 10) / 10; st.perm = perm;
  st.noiseMul = W8.noise * (st.drift2 ? 0 : 1);
  st.rollMul = W8.roll * (st.drift4 ? 1.3 : 1);
  st.infraTaken = W8.infraTaken; st.ultraTaken = (W8.ultraTaken || 1) * (st.drift4 ? 0.7 : 1);
  st.convertArc = (W8.convert || 0) + (st.cantor2 ? 0.1 : 0);
  // speed / action value → real-time cadence
  st.spd = A.clamp(100 + at.PIT * 0.8 + sub.SPEED, 0, C.spdHard); const spdEff = st.spd <= C.spdSoft ? st.spd : C.spdSoft + (st.spd - C.spdSoft) * 0.4;
  // weapon AR
  st.forks = wi ? wi.forks || {} : {};
  const fk = (slot) => (st.forks[slot] ? A.ITEMS[st.forks[slot].id] : null);
  const f1 = fk('fund'), f2 = fk('harm'), f3 = fk('reso');
  if (wd) {
    const sc = Object.assign({}, wd.sc);
    [f1, f2, f3].forEach((f) => { if (f && f.scaleUp) sc[f.scaleUp] = A.gradeUp(sc[f.scaleUp] === '-' ? 'E' : sc[f.scaleUp]); if (f && f.gradeUp) sc[f.gradeUp] = A.gradeUp(sc[f.gradeUp]); });
    st.sc = sc;
    const rm = A.refineMult(wi.ref || 0) * (1 + (wi.pf || 0) * 0.05 * 0.2);
    const phys = wd.phys * rm; let scale = 0; for (const k of ['RES', 'PIT', 'SIL']) scale += wd.phys * (A.GRADE[sc[k]] || 0) * (at[k] / 60);
    let elv = (wd.elv || 0) * rm + (wd.elv2 || 0) * rm; const harScale = (wd.elv || 0) * (A.GRADE[sc.HAR] || 0) * (at.HAR / 50);
    elv += harScale; [f1, f2, f3].forEach((f) => { if (f && f.flat) elv += f.flat; });
    let el = wd.el || A.WCLASS[wd.cls].el; if (f1 && f1.el) el = f1.el;
    st.physAR = phys + scale + sub.FLAT_ATK; st.elAR = elv; st.el = el; st.el2 = wd.el2 || null;
    if (f1 && f1.convert) { const mv = st.physAR * f1.convert; st.physAR -= mv; st.elAR += mv; }
    if (f1 && f1.pure) { st.physAR += st.elAR; st.elAR = 0; st.el = 'phys'; }
    st.ar = (st.physAR + st.elAR) * (1 + sub.PERCENT_ATK / 100);
    st.physAR *= 1 + sub.PERCENT_ATK / 100; st.elAR *= 1 + sub.PERCENT_ATK / 100;
    st.aspd = wd.spd * (spdEff / 100) * (1 + ((f1 && f1.aspd) || 0) / 100 + ((f3 && f3.aspd) || 0) / 100);
    st.range = A.WCLASS[wd.cls].range; st.ranged = !!A.WCLASS[wd.cls].ranged;
    const fe = [wd.el || A.WCLASS[wd.cls].el, wd.el2, f1 && f1.el, f2 && f2.el, f3 && f3.el].filter(Boolean);
    st.dissonance = fe.includes('ultra') && fe.includes('infra') && !(f3 && f3.modulator);
    st.modulator = !!(f3 && f3.modulator);
    els[st.el] = (els[st.el] || 0) + 3; if (st.el2) els[st.el2] += 1;
  } else { st.physAR = 20 + at.RES * 2; st.elAR = 0; st.el = 'phys'; st.ar = st.physAR; st.aspd = 1.2 * spdEff / 100; st.range = 1.2; st.sc = {}; }
  st.fk = { f1, f2, f3 };
  // crit
  const rawCrit = 0.05 + at.PIT * 0.0025 + at.SIL * 0.0015 + sub.CRIT_RATE / 100 + ((f1 && f1.crit) || 0) / 100 + (cb.crit || 0) / 100;
  st.crit = rawCrit <= C.critSoft ? rawCrit : C.critSoft + (rawCrit - C.critSoft) * 0.35; st.crit = Math.min(C.critHard, st.crit);
  const rawCd = C.critBase + at.SIL * 0.005 + sub.CRIT_DMG / 100 + ((f1 && f1.critDmg) || 0) / 100 + ((wd && wd.critDmg) || 0) / 100;
  st.critDmg = rawCd <= C.critDmgSoft ? rawCd : C.critDmgSoft + (rawCd - C.critDmgSoft) * 0.3;
  st.effHit = sub.EFFECT_HIT; st.effRes = sub.EFFECT_RES + (A.S.relics.some((r) => r && r.id === 'r_lullaby') ? 50 : 0);
  st.waveDmg = (cb.waveDmg || 0) + (S.toxicity >= 75 ? 10 : 0) + (st.cantor4 ? 12 : 0) + (st.flags.overDmg || 0);
  st.poiseDmg = (cb.poiseDmg || 0) + ((f1 && f1.poise) || 0);
  st.arcGain = 1 + (cb.arcGain || 0) / 100 + ((f3 && f3.id === 'f_overdrive') ? 0.1 : 0) + (buff('food_trout') ? 0.25 : 0);
  st.hpDrain = cb.hpDrain || 0;
  st.move = 4.3 * (st.weight === 'heavy' ? 0.92 : st.weight === 'light' ? 1.06 : 1) * (1 - (cb.moveSlow || 0) / 100) * (buff('food_guppy') ? 1.1 : 1);
  st.chords = els; const tot = Object.values(els).reduce((a, b) => a + b, 0) || 1; st.spectrum = {}; for (const k in els) st.spectrum[k] = Math.round((els[k] / tot) * 100);
  st.relicIds = (S.relics || []).filter(Boolean).map((r) => r.id);
  st.hasRelic = (id) => st.relicIds.includes(id);
  st.power = Math.round(st.ar * (1 + st.crit * (st.critDmg - 1)) * st.aspd * 2 + st.maxHp / 6 + st.def * 1.5);
  statCache = st;
  return st;
};

// ------------------------------------------------------------------ player runtime
const P = { type: 'player', x: 24, y: 26, face: 1, back: false, moving: false, hp: 100, maxHp: 100, st: 100, arc: 0, atkT: 0, atkCd: 0, swing: 0, rollT: 0, rollCd: 0, iframe: 0, status: {}, size: 1, name: '', vx: 0, vy: 0, combo: 0 };
A.player = { P, noise: 0, sneak: false, heat: 0, saddle: 100, kinetic: 0, steam: 0, lastHit: 0 };
A.newPlayerRuntime = () => { const st = A.stats(); P.maxHp = st.maxHp; P.hp = Math.min(P.hp || st.maxHp, st.maxHp); if (P.hp <= 0) P.hp = st.maxHp; P.st = st.maxSt; };

const solidAt = (x, y) => {
  const m = A.G.map; if (m.solidAt(x, y)) return true;
  for (const p of m.solidProps) if (Math.abs(p.x - x) < 0.55 && Math.abs(p.y - y) < 0.55) return true;
  if (A.G.doorBlock && A.G.doorBlock(x, y)) return true;
  return false;
};
A.solidAt = solidAt;
A.moveEnt = (e, dx, dy, r = 0.28) => {
  const nx = e.x + dx, ny = e.y + dy;
  const okX = !solidAt(nx + Math.sign(dx) * r, e.y) && !solidAt(nx + Math.sign(dx) * r, e.y + r * 0.7) && !solidAt(nx + Math.sign(dx) * r, e.y - r * 0.7);
  if (okX) e.x = nx;
  const okY = !solidAt(e.x, ny + Math.sign(dy) * r) && !solidAt(e.x + r * 0.7, ny + Math.sign(dy) * r) && !solidAt(e.x - r * 0.7, ny + Math.sign(dy) * r);
  if (okY) e.y = ny;
  return okX || okY;
};

A.player.update = (dt) => {
  const G = A.G, S = A.S, st = A.stats(), In = A.input, m = G.map, pl = A.player;
  P.maxHp = st.maxHp;
  for (const k in P.status) if (P.status[k] > 0) P.status[k] -= dt; else delete P.status[k];
  P.atkT = Math.max(0, P.atkT - dt); P.atkCd = Math.max(0, P.atkCd - dt); P.rollCd = Math.max(0, P.rollCd - dt); P.iframe = Math.max(0, P.iframe - dt);
  if (P.atkT > 0) P.swing = 1 - P.atkT / P.atkDur;
  // stamina regen
  if (!P.blocking && P.rollT <= 0) P.st = Math.min(st.maxSt, P.st + st.stRegen * dt * (G.combatT > 0 ? 0.8 : 1.3));
  if (P.dead) return;
  // input vector
  let ix = 0, iy = 0;
  if (!A.ui.blocking()) { const v = In.moveVec(); ix = v[0]; iy = v[1]; }
  // convert screen dirs → iso world: screen right = (+x,-y), screen down = (+x,+y)
  let wx = (ix + iy) / Math.SQRT2, wy = (iy - ix) / Math.SQRT2;
  if (In.clickTarget && !ix && !iy) { const dx = In.clickTarget.x - P.x, dy = In.clickTarget.y - P.y, d = Math.hypot(dx, dy); if (d > 0.2) { wx = dx / d; wy = dy / d; } else In.clickTarget = null; }
  const stunned = (P.status.stun || 0) > 0 || (P.status.root || 0) > 0 || P.status.dismount > 0;
  if (stunned) { wx = 0; wy = 0; }
  const mounted = S.activeMount && G.mounted;
  let spd = mounted ? A.life.mountSpeed() : st.move;
  if (pl.sneak && !mounted) spd *= 0.55;
  if ((P.status.slow || 0) > 0) spd *= 0.5;
  const tile = m.tileAt(P.x, P.y);
  if (tile === T.WATER && !mounted) spd *= A.TILES[T.WATER].slow;
  if (P.blocking) spd *= 0.45;
  if (P.atkT > 0 && !mounted) spd *= 0.35;
  // roll
  if (P.rollT > 0) { P.rollT -= dt; const rs = 9.5 * st.rollMul; A.moveEnt(P, P.rollDx * rs * dt, P.rollDy * rs * dt); if (Math.random() < dt * 40) A.fx.part(P.x + (Math.random() - 0.5) * 0.4, P.y + (Math.random() - 0.5) * 0.4, { z: 2, vz: 0.6 + Math.random() * 0.8, vx: -P.rollDx * 0.8, vy: -P.rollDy * 0.8, life: 0.45, col: Math.random() < 0.5 ? '#a8a29e' : '#d6d3d1', s: 2 + Math.random() * 2 }); }
  else if (wx || wy) {
    const len = Math.hypot(wx, wy); wx /= len; wy /= len;
    A.moveEnt(P, wx * spd * dt, wy * spd * dt, mounted ? 0.45 : 0.28);
    P.moving = true; P.dirX = wx; P.dirY = wy;
    const sx = wx - wy, sy = wx + wy; if (Math.abs(sx) > 0.15) P.face = sx > 0 ? 1 : -1; P.back = sy < -0.2;
  } else P.moving = false;
  // noise (decibel) model
  let db = 4;
  if (P.moving) db = pl.sneak ? 14 : 32;
  if (mounted) db = 55 * (S.tack.saddle && S.tack.saddle.id === 't_web_saddle' ? 0.4 : 1);
  if (P.rollT > 0) db = Math.max(db, 48);
  db *= mounted ? 1 : st.noiseMul;
  if (A.skills && A.skills.has('t_step') && (P.moving || P.rollT > 0)) db = Math.min(db, 2);
  if (st.buff('food_void')) db *= 0.2;
  if (P.atkT > 0) db = Math.max(db, 62 * (st.weight === 'light' ? 0.7 : 1));
  if (A.world && A.world.weatherFx('noise2x')) db *= 2;
  if (A.world && A.world.inSilentZone(m, P.x, P.y)) db = 0;
  if (A.life && A.life.famHush()) db *= 0.4;
  pl.noise = Math.max(db, pl.noise - dt * 60);
  // hazards
  A.player.hazards(dt, tile, mounted, st);
  // auto-pickup loot
  for (const l of G.loot) if (!l.taken && Math.hypot(l.x - P.x, l.y - P.y) < (S.settings.autoLoot ? 1.6 : 0.8)) A.items.pickup(l);
  // portals
  if (!G.transit && G.portalCd <= 0) for (const p of m.portals) if (Math.hypot(p.x - P.x, p.y - P.y) < 0.9) { A.game.usePortal(p); break; }
  // dissonant strain drain
  if (st.hpDrain && G.combatT > 0) P.hp -= P.maxHp * 0.01 * dt;
  // toxicity overload
  if (S.toxicity >= 100) { P.hp -= P.maxHp * 0.05 * dt; }
  if (S.toxicity > 0) S.toxicity = Math.max(0, S.toxicity - dt * (A.life && A.life.aquariumCalm() && m.id === 'camp' ? 1.2 : 0.25));
  if (P.hp <= 0) A.player.die();
};
A.player.hazards = (dt, tile, mounted, st) => {
  const G = A.G, m = G.map, pl = A.player, S = A.S;
  const onBog = tile === T.BOG;
  if (onBog && !mounted && !st.cauldron2 && !st.hasRelic('r_gorg_tear')) { P.hp -= P.maxHp * 0.2 * dt; if (Math.random() < dt * 6) A.fx.part(P.x, P.y, { col: '#fb923c', vz: 40, g: 0, life: 0.6 }); if (!G.bogWarned) { A.ui.toast('🔥 บึงไอเคอร์เดือด! เลือดจะสลายใน 5 วินาที — ต้องขี่สัตว์พาหนะ', 'bad'); G.bogWarned = 1; } }
  else G.bogWarned = 0;
  if (mounted) {
    const M = A.MOUNTS[S.activeMount.kind]; const heatSec = M.heatSec * (S.tack.stirrups && S.tack.stirrups.id === 't_cryo_stirrups' ? 1 / 0.7 : 1);
    if (onBog) pl.heat += (100 / heatSec) * dt * (A.world && A.world.weatherFx('hot') ? 1.2 : 1);
    else if (tile === T.BASALT) pl.heat = Math.max(0, pl.heat - 60 * dt);
    else pl.heat = Math.max(0, pl.heat - 18 * dt);
    if (m.flagAt(P.x, P.y) & 32) { if (pl.heat > 5) { pl.heat = 0; A.fx.burst(P.x, P.y, '#bae6fd', 20); A.audio.clink(); A.ui.toast('🧊 กระทืบผลึกน้ำแข็งไอเคอร์ — ความร้อนกีบเท้า 0%', 'good'); } }
    if (pl.heat >= 100) { pl.heat = 0; A.life.dismount(true); A.ui.toast('💥 เบาะไอระเหยแตก! สัตว์สะบัดคุณตกลงบ่อเดือด', 'bad'); P.hp -= P.maxHp * 0.25; }
  }
  // geysers & steam vents
  if ((m.flagAt(P.x, P.y) & 2) && A.world && A.world.ventState(m, Math.floor(P.x), Math.floor(P.y)) > 0.6 && P.iframe <= 0 && P.rollT <= 0) {
    A.player.hurt(P.maxHp * 0.12, 'infra', { src: 'vent', knock: 1, deaf: m.id === 'tower2' ? 4 : 0 }); P.iframe = 0.8;
  }
  // purge chimes / silent zones are handled in dungeon module
};
A.player.hurt = (dmg, el, o = {}) => {
  const G = A.G, st = A.stats(), S = A.S, pl = A.player;
  if (P.dead || P.iframe > 0 || G.cutscene) return 0;
  if (P.rollT > 0) { if (o.src !== 'dot') { A.combat.perfectDodge(o); return 0; } }
  if (S.flags.godmode) return 0;
  let d = dmg;
  // shield/block & parry
  if (P.blocking && o.src !== 'dot' && o.src !== 'vent') {
    const sinceBlock = A.now() - P.blockAt;
    if (sinceBlock < 200 && o.attacker) { A.combat.parry(o.attacker); return 0; }
    const eff = (st.shield ? 0.65 : 0.4) * (st.fk.f2 && st.fk.f2.stable ? 1.25 : 1);
    P.st -= d * 0.25; if (P.st <= 0) { P.blocking = false; P.status.stun = 1; A.ui.toast('การ์ดแตก!', 'bad'); }
    d *= 1 - Math.min(0.9, eff);
    if (st.cauldron4 || st.cauldron2) pl.steam = Math.min(100, pl.steam + d * 0.2 / P.maxHp * 300);
    A.audio.clang();
  }
  // armor mitigation (K=500) — wave attacks use decibel absorption as well
  if (el !== 'true') d *= C.K / (st.def + C.K);
  if (el && el !== 'phys' && el !== 'true') { d *= 1 - st.db / (st.db + 300); if (el === 'infra') d *= st.infraTaken; if (el === 'ultra') d *= st.ultraTaken; }
  if (st.cauldron2 && (o.src === 'heat' || o.src === 'vent')) d *= 0.6;
  if (S.buffsOn && S.buffsOn.deaf && el !== 'phys') d = 0;
  if (A.S.flags.deafUntil > Date.now() && el && el !== 'phys') { d = 0; A.fx.num(P.x, P.y, 'หูหนวก', '#94a3b8', { small: 1 }); }
  if (P.shield > 0) { const ab = Math.min(P.shield, d); P.shield -= ab; d -= ab; }
  d = Math.max(1, Math.round(d * (o.noVar ? 1 : A.rand(0.95, 1.05))));
  P.hp -= d; P.hitFlash = 0.12; pl.lastHit = A.now(); G.combatT = 6;
  if (o.attacker && A.combat) A.combat.onPlayerHit(o.attacker, d);
  if (st.cauldron4 && el === 'infra') pl.steam = Math.min(100, pl.steam + 6);
  if (st.convertArc) P.arc = Math.min(100, P.arc + (d / P.maxHp) * 100 * st.convertArc);
  if (A.skills && A.skills.has('p_t3')) pl.overdrive = Math.min(100, (pl.overdrive || 0) + (d / P.maxHp) * 160);
  A.fx.num(P.x, P.y, '-' + A.fmt(d), '#ff6b6b', { z: 50 });
  A.fx.shake(d > P.maxHp * 0.15 ? 8 : 3);
  if (o.stun && !(A.S.flags.deafUntil > Date.now())) { const res = Math.min(0.9, st.effRes / 100); if (Math.random() > res) P.status.stun = o.stun * (1 - res); }
  if (o.deaf) A.S.flags.tinnitus = Date.now() + o.deaf * 1000;
  if (o.halveSt) { P.st *= 0.5; A.ui.toast('🔊 เสียงกรีดร้องลดสตามินาครึ่งหนึ่ง!', 'bad'); }
  if (o.blind) P.status.blind = 2.5;
  if (o.knock && o.fromX != null) { const dx = P.x - o.fromX, dy = P.y - o.fromY, l = Math.hypot(dx, dy) || 1; A.moveEnt(P, (dx / l) * 1.2, (dy / l) * 1.2); }
  if (G.mounted) { pl.saddle -= d / P.maxHp * 140 * (o.saddle ? 2 : 1) * (100 / A.MOUNTS[A.S.activeMount.kind].poise); if (pl.saddle <= 0) { pl.saddle = 100; A.life.dismount(true); P.status.dismount = 2; A.ui.toast('DISSONANT DISMOUNT — ตกจากอาน! ชะงัก 2 วินาที', 'bad'); } }
  A.audio.hit(el); if (P.hp < P.maxHp * 0.25) A.audio.heartbeat();
  if (A.life && A.life.famHowl) A.life.famHowl();
  return d;
};
A.player.heal = (n, silent) => { const before = P.hp; P.hp = Math.min(P.maxHp, P.hp + n); const got = Math.round(P.hp - before); if (got > 0 && !silent) A.fx.num(P.x, P.y, '+' + A.fmt(got), '#4ade80'); return got; };
A.player.die = () => {
  const S = A.S, G = A.G;
  if (P.dead) return;
  const lotus = A.items.count('revive_lotus');
  if (lotus > 0) { A.items.remove('revive_lotus', 1); P.hp = P.maxHp * 0.6; A.fx.burst(P.x, P.y, '#c4b5fd', 40, 3); A.ui.toast('🪷 ยาชุบชีวิตบัวนิลกาฬ — คืนชีพทันที (ไม่เสีย EXP/ความเสถียร)', 'gold'); A.audio.success(); return; }
  P.dead = true; P.hp = 0; S.counters.deaths++; A.audio.fail();
  if (G.mounted) A.life.dismount(false);
  if (A.dungeon && A.dungeon.onDeath()) return;
  const lost = Math.floor(A.reqExp(S.level) * 0.02);
  S.exp = Math.max(0, S.exp - lost);
  const w = S.equip.weapon; if (w) w.stab = Math.max(0, (w.stab ?? 100) - 10);
  A.ui.deathScreen(lost);
};
A.player.respawn = () => {
  const G = A.G, S = A.S; P.dead = false; P.hp = P.maxHp; P.st = A.stats().maxSt; P.status = {}; A.player.heat = 0;
  const m = G.map; const mono = m.objs.find((o) => o.kind === 'monolith');
  if (mono && !m.def.dungeon) { P.x = mono.x; P.y = mono.y + 1.5; } else A.game.travel(m.def.dungeon ? (A.dungeon && A.dungeon.exitOf(m.id)) || 'camp' : 'camp', null, true);
  A.fx.burst(P.x, P.y, '#3ad1ff', 40, 3); A.fx.ring(P.x, P.y, 3, '#3ad1ff', 0.8);
  A.ui.toast('คลื่นจิตถูกดึงกลับสู่เสาจูนวิญญาณ ร่างกายถูกสร้างขึ้นใหม่จากอนุภาคไอเคอร์', 'good');
};
// ------------------------------------------------------------------ exp & level
A.player.gainExp = (n, src) => {
  const S = A.S, st = A.stats();
  let mult = 1 + (st.flags.expPct || 0) / 100;
  if (A.econ2) mult *= A.econ2.catchupMult() * A.econ2.fatigueMult();
  if (S.mentor && S.mentor.apprenticeOf && S.level < 40) mult *= 1.1;
  const got = Math.max(1, Math.round(n * mult));
  if (S.level >= A.CFG.maxLevel) { S.dust += Math.round(got * 0.2); return got; }
  S.exp += got; S.dust += Math.round(got * 0.15);
  while (S.level < A.CFG.maxLevel && S.exp >= A.reqExp(S.level)) {
    S.exp -= A.reqExp(S.level); S.level++; S.attrPts += 3; S.skillPts += 1;
    A.invalidate(); P.hp = A.stats().maxHp;
    A.audio.levelup(); A.fx.ring(P.x, P.y, 3.5, '#facc15', 1); A.fx.burst(P.x, P.y, '#facc15', 40, 3); A.fx.pillar(P.x, P.y, '#facc15', 2);
    A.ui.toast(`✨ ขยายอ็อกเทฟวิญญาณ! เลเวล ${S.level} (+3 แต้มค่าสถานะ, +1 แต้มทักษะ)`, 'gold');
    A.emit('levelup', S.level); A.net && A.net.sendState(true);
  }
  A.emit('exp');
  return got;
};

// ------------------------------------------------------------------ input
const keys = {}; const In = (A.input = { keys, mouse: { x: 0, y: 0, down: false, wx: 0, wy: 0 }, clickTarget: null, joy: [0, 0], pad: null });
const bind = { up: ['KeyW', 'ArrowUp'], down: ['KeyS', 'ArrowDown'], left: ['KeyA', 'ArrowLeft'], right: ['KeyD', 'ArrowRight'] };
In.moveVec = () => {
  let x = 0, y = 0;
  if (bind.left.some((k) => keys[k])) x -= 1; if (bind.right.some((k) => keys[k])) x += 1; if (bind.up.some((k) => keys[k])) y -= 1; if (bind.down.some((k) => keys[k])) y += 1;
  if (In.joy[0] || In.joy[1]) { x = In.joy[0]; y = In.joy[1]; }
  if (In.pad) { const [ax, ay] = In.pad.axes; if (Math.abs(ax) > 0.2 || Math.abs(ay) > 0.2) { x = ax; y = ay; } }
  if (x || y) In.clickTarget = null;
  return [x, y];
};
const typing = () => { const a = document.activeElement; return a && (a.tagName === 'INPUT' || a.tagName === 'TEXTAREA' || a.tagName === 'SELECT'); };
In.init = () => {
  addEventListener('keydown', (e) => {
    if (typing()) { if (e.code === 'Escape') document.activeElement.blur(); if (e.code === 'Enter' && document.activeElement.id === 'chatInput') A.ui.sendChat(); return; }
    if (A.ui.minigameKey && A.ui.minigameKey(e, true)) { e.preventDefault(); return; }
    keys[e.code] = true;
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    A.ui.hotkey(e);
  });
  addEventListener('keyup', (e) => { keys[e.code] = false; if (A.ui.minigameKey) A.ui.minigameKey(e, false); if (e.code === 'KeyF') A.combat.blockEnd(); if (e.code === 'KeyQ') A.ui.whistleWheel(false); });
  addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
  const cv = A.$('game');
  cv.addEventListener('mousemove', (e) => { In.mouse.x = e.clientX; In.mouse.y = e.clientY; });
  cv.addEventListener('mousedown', (e) => {
    A.audio.ensure(); if (A.G.cutscene) return;
    const [wx, wy] = A.R.toWorld(e.clientX, e.clientY);
    if (e.button === 2) { A.combat.useSlot(1); return; }
    const mon = A.combat.monAt(wx, wy);
    if (mon) { A.G.target = mon; A.combat.attack(mon); return; }
    const ob = A.game.objAt(wx, wy);
    if (ob && Math.hypot(ob.x - P.x, ob.y - P.y) < 2.2) { A.game.interact(ob); return; }
    if (ob) { In.clickTarget = { x: ob.x, y: ob.y + 0.8 }; return; }
    In.clickTarget = { x: wx, y: wy }; A.fx.ring(wx, wy, 0.6, '#3ad1ff', 0.35, { w: 2 });
  });
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  cv.addEventListener('wheel', (e) => { A.R.zoom = A.clamp(A.R.zoom * (e.deltaY > 0 ? 0.92 : 1.08), 0.6, 1.7); }, { passive: true });
  addEventListener('gamepadconnected', () => A.ui.toast('🎮 เชื่อมต่อจอยแล้ว — ดูปุ่มลัดที่ F1', 'good'));
};
let padPrev = [];
In.pollPad = () => {
  const pads = navigator.getGamepads ? navigator.getGamepads() : []; const p = pads && pads[0]; In.pad = p || null; if (!p) return;
  const b = p.buttons.map((x) => x.pressed);
  const edge = (i) => b[i] && !padPrev[i];
  if (edge(0)) A.combat.attack(); if (edge(1)) A.combat.dodge(); if (edge(2)) A.game.interactNearest(); if (edge(3)) A.combat.useSlot(2);
  if (edge(4)) A.combat.useSlot(3); if (edge(5)) A.combat.useSlot(4); if (edge(6)) A.combat.ping(); if (edge(7)) A.combat.useSlot(5);
  if (edge(9)) A.ui.toggleWin('settings'); if (edge(8)) A.ui.toggleWin('char'); if (edge(12)) A.ui.toggleWin('inv'); if (edge(13)) A.ui.toggleWin('map');
  if (b[2] && A.ui.minigameKey) A.ui.minigameKey({ code: 'Space' }, true);
  padPrev = b;
};
})();
