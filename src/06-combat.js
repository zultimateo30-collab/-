// =====================================================================
// COMBAT — Acoustic Damage Formula, 4 acoustic elements & Harmonic Reactions,
// Rhythm Cadence, Tuning Stability, decibel-driven monster AI, telegraphs,
// Paths of the Cadence skill tree, companions (Vaelen / Lyra) & bark lines
// =====================================================================
(() => {
const A = window.A, T = A.T, CF = A.CFG.combat;
const CB = (A.combat = {});
const P = () => A.G.P;
const ELN = { infra: 'Infrasound', ultra: 'Ultrasound', over: 'Overtone', sil: 'Silence', phys: 'กายภาพ' };

// ------------------------------------------------------------------ skill tree (constellation)
A.SKILLS = {
  origin: { n: 'The Primordial Tuner', th: 'จุดกำเนิด: ผู้ปรับเทียบบรรพกาล', shape: 'keystone', x: 50, y: 92, cost: 0, lv: 1, pass: 1, d: 'Arc ได้เร็วขึ้น 10% · ปลดล็อกสามเส้นทางขับขาน' },
  // Percussive
  p_m1: { path: 'p', n: 'Amplitude I', th: 'แอมพลิจูด I', shape: 'passive', x: 33, y: 80, req: 'origin', cost: 1, lv: 2, pass: 1, d: 'RES +4', bonus: { RES: 4 } },
  p_t1: { path: 'p', n: 'Metronome Strike', th: 'เมโทรโนมสังหาร', shape: 'active', x: 26, y: 67, req: 'p_m1', cost: 1, lv: 5, pass: 1, tier: 1, d: '(พาสซีฟ) โจมตีตรงจังหวะหัวใจ สร้างแรงสั่นกระจายรอบตัว 40% ของดาเมจ' },
  p_m2: { path: 'p', n: 'Steel Lungs', th: 'ปอดเหล็ก', shape: 'passive', x: 20, y: 54, req: 'p_t1', cost: 1, lv: 10, pass: 1, d: 'HP +8%, ฟื้นสตามินา +10%', bonus: { hpPct: 8 } },
  p_t2: { path: 'p', n: 'Seismic Downbeat', th: 'ทุบจังหวะแผ่นดินไหว', shape: 'active', x: 16, y: 41, req: 'p_m2', cost: 2, lv: 15, tier: 2, arc: 25, cd: 8, icon: '🌋', el: 'infra', d: 'ทุบพื้นปล่อย Infrasound วงกลม ยกลอยศัตรูเล็ก ลดเกราะศัตรูใหญ่ (Shatter +60)' },
  p_m3: { path: 'p', n: 'Ground Resonance', th: 'กังวานพสุธา', shape: 'passive', x: 14, y: 28, req: 'p_t2', cost: 1, lv: 22, pass: 1, d: 'ดาเมจ Infrasound +12%', bonus: { infraDmg: 12 } },
  p_t3: { path: 'p', n: 'Resonance Overdrive', th: 'โอเวอร์ไดรฟ์กังวาน', shape: 'keystone', x: 14, y: 13, req: 'p_m3', cost: 3, lv: 30, tier: 3, ult: 1, cd: 30, icon: '💥', el: 'infra', d: '(อัลติเมต) สะสมแรงสั่นจากการโดนตีในเกราะ เมื่อเต็มปลดปล่อยคลื่นกระแทกมหึมา ผลักศัตรูกระเด็น' },
  // Harmonic
  h_m1: { path: 'h', n: 'Consonance I', th: 'ความกลมกลืน I', shape: 'passive', x: 50, y: 78, req: 'origin', cost: 1, lv: 2, pass: 1, d: 'HAR +4', bonus: { HAR: 4 } },
  h_t1: { path: 'h', n: 'Chord of Fortitude', th: 'คอร์ดแห่งความทรหด', shape: 'active', x: 50, y: 65, req: 'h_m1', cost: 1, lv: 5, tier: 1, arc: 20, cd: 14, icon: '🛡️', el: 'over', d: 'ดีดคอร์ดคู่สาม ปล่อยคลื่นคุ้มกันผู้เล่น/เพื่อนร่วมทาง (โล่ 20% HP) และฟื้นฟู 10%' },
  h_m2: { path: 'h', n: 'Sustain Pedal', th: 'แป้นค้างเสียง', shape: 'passive', x: 50, y: 52, req: 'h_t1', cost: 1, lv: 10, pass: 1, d: 'สะสมสถานะธาตุ +15%', bonus: { buildup: 15 } },
  h_t2: { path: 'h', n: 'Dissonant Drone', th: 'เสียงหึ่งขัดแย้ง', shape: 'active', x: 50, y: 39, req: 'h_m2', cost: 2, lv: 15, tier: 2, arc: 25, cd: 12, icon: '〰️', el: 'over', d: 'ขึงเส้นเสียงกลางอากาศ 8 วิ ศัตรูที่ผ่านช้าลง 60% และกรีดร้องทำดาเมจใส่พวกที่อยู่ใกล้' },
  h_m3: { path: 'h', n: 'Overtone Series', th: 'อนุกรมโอเวอร์โทน', shape: 'passive', x: 50, y: 26, req: 'h_t2', cost: 1, lv: 22, pass: 1, d: 'ดาเมจ Overtone +12%, รัศมีออร่า +50%', bonus: { overDmg: 12 } },
  h_t3: { path: 'h', n: 'Symphony of Collapse', th: 'ซิมโฟนีแห่งการล่มสลาย', shape: 'keystone', x: 50, y: 11, req: 'h_m3', cost: 3, lv: 30, tier: 3, ult: 1, arc: 80, cd: 40, icon: '🎼', el: 'over', d: '(อัลติเมต) ขับขานโน้ตสมบูรณ์ 4 ระดับ ศัตรูทุกตัวที่ติดสถานะผิดปกติทางเสียงระเบิดจากภายในพร้อมกัน' },
  // Taciturn
  t_m1: { path: 't', n: 'Hush I', th: 'ความเงียบ I', shape: 'passive', x: 67, y: 80, req: 'origin', cost: 1, lv: 2, pass: 1, d: 'SIL +4', bonus: { SIL: 4 } },
  t_step: { path: 't', n: 'Sound-Eater Step', th: 'ก้าวกลืนเสียง', shape: 'active', x: 74, y: 67, req: 't_m1', cost: 1, lv: 5, pass: 1, tier: 1, d: '(พาสซีฟ) การวิ่ง/พุ่งตัวไม่ส่งเสียงสะท้อน ศัตรูที่ใช้หูจับตำแหน่งไม่ได้' },
  t_m2: { path: 't', n: 'Cold Edge', th: 'คมเยือกเย็น', shape: 'passive', x: 80, y: 54, req: 't_step', cost: 1, lv: 10, pass: 1, d: 'คริติคอล +8%', bonus: { CRIT_RATE: 8 } },
  t_t2: { path: 't', n: 'Null-Zone Needle', th: 'เข็มเขตสุญญากาศ', shape: 'active', x: 84, y: 41, req: 't_m2', cost: 2, lv: 15, tier: 2, arc: 20, cd: 10, icon: '📍', el: 'sil', d: 'ปากริชไร้เสียง สร้างโดมสุญญากาศรอบเป้าหมาย ภายในโดมร่ายสกิล/เรียกพวกไม่ได้' },
  t_m3: { path: 't', n: 'Void Affinity', th: 'สัมพันธ์สุญญากาศ', shape: 'passive', x: 86, y: 28, req: 't_t2', cost: 1, lv: 22, pass: 1, d: 'ความแรงคริติคอล +30%', bonus: { CRIT_DMG: 30 } },
  t_t3: { path: 't', n: 'Absolute Zero-Decibel', th: 'ศูนย์เดซิเบลสัมบูรณ์', shape: 'keystone', x: 86, y: 13, req: 't_m3', cost: 3, lv: 30, tier: 3, ult: 1, arc: 70, cd: 45, icon: '🌑', el: 'sil', d: '(อัลติเมต) กลืนเสียงรอบ 15 ม. หน้าจอและเสียงดับสนิท การโจมตีถัดไปคริติคอล 300% ทะลุเกราะ' }
};
A.ACTIONS = {
  strike: { th: 'โจมตี (ตรงจังหวะ)', icon: '⚔️', key: 'Space' }, dodge: { th: 'กลิ้งหลบ', icon: '💨', key: 'Shift' }, block: { th: 'บล็อก/แพร์รี่', icon: '🛡️', key: 'F' },
  ping: { th: 'คลื่นเคาะสแกน', icon: '📡', key: 'T' }, whistle: { th: 'นกหวีดส้อมเสียง', icon: '🪈', key: 'Q' }, mount: { th: 'ขึ้น/ลงพาหนะ', icon: '🐎', key: 'R' },
  monocle: { th: 'แว่นเลนส์ปรับคลื่น', icon: '🧐', key: 'V' }, grapple: { th: 'ตะขอย่านเสียง', icon: '🪝', key: 'G' }, harpoon: { th: 'ฉมวกสายฮาร์ป', icon: '🔱', key: 'H' },
  wskill: { th: 'ท่าไม้ตายอาวุธ', icon: '✴️', key: 'X' }, trample: { th: 'ก้าวกระทืบคลื่น (พาหนะ)', icon: '🦶', key: 'Z' }, overdrive: { th: 'ปลดปล่อยโอเวอร์ไดรฟ์', icon: '💥' }
};
A.skills = {
  has: (id) => !!A.S.skills[id],
  bonus: () => { const b = {}; for (const id in A.S.skills) { const s = A.SKILLS[id]; if (s && s.bonus) for (const k in s.bonus) b[k] = (b[k] || 0) + s.bonus[k]; } return b; },
  canLearn: (id) => { const s = A.SKILLS[id], S = A.S; if (!s || S.skills[id]) return false; if (s.req && !S.skills[s.req]) return false; return S.level >= s.lv; }
};
const cds = (CB.cds = {});

// ------------------------------------------------------------------ rhythm cadence
CB.bpm = () => (A.G.map && A.G.map.def.drone ? 96 : A.G.combatT > 0 ? 100 : 84);
let beatClock = 0, lastBeatIdx = -1;
CB.beatPhase = () => { const per = 60 / CB.bpm(); return (beatClock % per) / per; };
CB.onBeat = () => { const per = 60 / CB.bpm(); const ph = (beatClock % per); const d = Math.min(ph, per - ph); let win = 0.085; if (A.stats().buff('cadence')) win *= 1.3; return d <= win; };
CB.tickBeat = (dt) => { beatClock += dt; const per = 60 / CB.bpm(); const idx = Math.floor(beatClock / per); if (idx !== lastBeatIdx) { lastBeatIdx = idx; A.emit('beat', idx); if (A.G.combatT > 0) { const el = A.$('hotSlots'); if (el) { el.querySelectorAll('.slot').forEach((s, i) => i === 0 && s.classList.add('onbeat')); setTimeout(() => el.querySelectorAll('.onbeat').forEach((s) => s.classList.remove('onbeat')), 110); } } } };
CB.drawCadence = (c, p, t) => {
  if (!(A.G.combatT > 0)) return;
  const [px, py] = A.isoPx(p.x, p.y); const ph = CB.beatPhase(); const w = 84;
  c.save(); c.translate(px, py + 18); c.globalAlpha = 0.9;
  c.strokeStyle = 'rgba(255,179,71,0.55)'; c.lineWidth = 1.4; c.beginPath();
  for (let x = -w / 2; x <= w / 2; x += 2) { const y = Math.sin(x * 0.25 + t * 8) * 2.5 * (1 - Math.abs(x) / (w / 2)); x === -w / 2 ? c.moveTo(x, y) : c.lineTo(x, y); } c.stroke();
  const k = 1 - ph; [-1, 1].forEach((sd) => { c.fillStyle = '#ffcc00'; c.beginPath(); c.arc(sd * (w / 2) * k, 0, 3, 0, 7); c.fill(); });
  const near = Math.min(ph, 1 - ph) < 0.09; c.strokeStyle = near ? '#fff' : 'rgba(255,255,255,0.4)'; c.lineWidth = near ? 2.5 : 1.2; c.beginPath(); c.arc(0, 0, 5, 0, 7); c.stroke();
  c.restore();
};

// ------------------------------------------------------------------ monsters
let monId = 1;
CB.spawnMon = (type, lv, x, y, o = {}) => {
  const d = A.MONS[type]; if (!d) return null;
  lv = Math.max(1, lv || d.lv);
  const s = A.monLv(d, lv); const elite = !d.boss && !o.noElite && Math.random() < 0.05;
  const ks = o.keystone || 1;
  const e = { type: 'mon', id: 'm' + monId++, def: d, kind: type, lv, x, y, hx: x, hy: y, size: d.size || 1, hp: 0, maxHp: Math.round(s.hp * (elite ? 2.5 : 1) * ks * (o.hpMul || 1)), atk: Math.round(s.atk * (elite ? 1.4 : 1) * (o.atkMul || 1)), arm: s.def, db: d.db, elite, state: d.ai === 'dormant' || d.ai === 'stationary' ? 'dormant' : 'idle', alert: false, alertT: 0, atkCd: 1 + Math.random(), face: 1, seed: Math.random() * 10, status: {}, buildup: {}, z: 0, look: d.look, spawn: o.spawn, zone: o.zone, phase: 1, wander: 0, tx: x, ty: y };
  e.hp = e.maxHp;
  if (d.burrow) e.buried = true;
  if (type === 'organ_strider') { e.pipesPlugged = 0; e.pipeShield = true; }
  if (type === 'gorgoroth') { e.submerged = true; e.vents = [1, 1, 1, 1]; e.seams = 0; e.armorMul = 1; e.orbit = 0; }
  if (type === 'aurelius') { e.phase = 1; }
  if (d.boss && A.ui) A.ui.bossBar(e);
  A.G.ents.push(e);
  return e;
};
CB.monAt = (wx, wy) => { let best = null, bd = 1.3; for (const e of A.G.ents) if (e.type === 'mon' && !e.dead && (!e.def.invis || e.revealed > 0)) { const d = Math.hypot(e.x - wx, e.y - wy + 0.3) / Math.max(1, e.size * 0.7); if (d < bd) { bd = d; best = e; } } return best; };
CB.monsNear = (x, y, r) => A.G.ents.filter((e) => e.type === 'mon' && !e.dead && Math.hypot(e.x - x, e.y - y) <= r + e.size * 0.4);

const hearRange = (db) => db * 0.12;
CB.updateMons = (dt) => {
  const G = A.G, p = P(), pl = A.player;
  for (const e of G.ents) {
    if (e.type !== 'mon') continue;
    if (e.dead) { e.deadT = (e.deadT || 0) + dt; continue; }
    const d = e.def; e.hitFlash = Math.max(0, (e.hitFlash || 0) - dt); e.alertT = Math.max(0, e.alertT - dt); e.revealed = Math.max(0, (e.revealed || 0) - dt); e.atkT = Math.max(0, (e.atkT || 0) - dt);
    for (const k in e.status) { e.status[k] -= dt; if (e.status[k] <= 0) delete e.status[k]; }
    for (const k in e.buildup) e.buildup[k] = Math.max(0, e.buildup[k] - dt * 4);
    if (e.status.bleed > 0) { e.bleedAcc = (e.bleedAcc || 0) + dt; if (e.bleedAcc >= 0.5) { e.bleedAcc = 0; const bd = Math.min(e.maxHp * 0.01, (A.stats().ar || 50) * 0.18); CB.applyDmg(e, bd, 'ultra', { dot: 1, small: 1 }); } }
    if (e.status.boil > 0 && Math.random() < dt * 2) CB.applyDmg(e, A.stats().ar * 0.15, 'infra', { dot: 1, small: 1 });
    if (e.kind === 'organ_strider' || e.kind === 'gorgoroth' || e.kind === 'aurelius' || e.kind === 'mia') { if (A.bosses && A.bosses[e.kind]) A.bosses[e.kind](e, dt); }
    if (e.dead) continue;
    const dist = Math.hypot(p.x - e.x, p.y - e.y);
    const targetPlayer = !p.dead && !G.cutscene && !(A.S.flags.chitinPeace && G.map.def.prov && A.world && A.world.spireAlign(G.map.id) === 'chitin' && !e.def.boss && !e.provoked);
    // hearing / sight
    if (!e.alert && targetPlayer) {
      const heard = pl.noise > 0 && dist <= hearRange(pl.noise) * (d.hear ? 1 : 1.15);
      const seen = d.ai !== 'dormant' && d.ai !== 'stationary' && dist < (d.fly ? 6 : 4.5) && !(p.invis > 0) && !(A.G.zeroDb > 0);
      if (heard || seen || e.provoked) { e.alert = true; e.alertT = 1.2; e.state = 'chase'; if (e.buried) { e.buried = false; A.fx.burst(e.x, e.y, '#a16207', 16); } if (heard) A.fx.ring(e.x, e.y, 1.2, '#fbbf24', 0.5); }
    }
    if (e.status.stun > 0 || e.status.root > 0 || e.status.launch > 0) { e.moving = false; if (e.status.launch > 0) e.z = Math.sin((e.status.launch / 1.2) * Math.PI) * 30; else e.z = 0; continue; } else if (!d.fly) e.z = 0;
    // lose interest
    if (e.alert && (dist > 16 || !targetPlayer) && !d.boss) { e.alert = false; e.state = 'return'; }
    if (e.cur) { // executing an attack (telegraph → impact)
      e.cur.t += dt; e.moving = false;
      if (e.cur.kind === 'charge' || e.cur.kind === 'dive') { if (e.cur.t >= e.cur.tele) { const sp = e.cur.kind === 'dive' ? 13 : 11; const dx = e.cur.tx - e.x, dy = e.cur.ty - e.y, l = Math.hypot(dx, dy); if (l > 0.3 && e.cur.t < e.cur.tele + 0.7) { A.moveEnt(e, (dx / l) * sp * dt, (dy / l) * sp * dt, 0.3); e.diving = 1; } else { CB.monImpact(e, e.cur); e.diving = 0; e.cur = null; } } continue; }
      if (e.cur.t >= e.cur.tele) { CB.monImpact(e, e.cur); e.cur = null; }
      continue;
    }
    e.atkCd -= dt * (e.status.distort > 0 ? 0.8 : 1);
    const spd = d.spd * (e.status.slow > 0 ? 0.4 : 1) * (e.kind === 'dissonant_thrall' ? 1 : 1);
    if (e.state === 'chase' && targetPlayer) {
      // choose attack
      const usable = d.attacks.filter((a) => (!a.phase || a.phase <= e.phase) && !(e.status.nullify > 0 && a.kind !== 'melee' && a.kind !== 'charge') && (!e.domeNull || a.kind !== 'summon'));
      const inRange = usable.filter((a) => dist <= a.r * (a.kind === 'slam' || a.kind === 'ring' || a.kind === 'shriek' || a.kind === 'spore' ? 0.85 : 1) && (e.cds = e.cds || {}, (e.cds[a.kind] || 0) <= A.now()));
      if (e.atkCd <= 0 && inRange.length && !d.swim) { const a = A.pick(inRange); CB.monWindUp(e, a, p); e.atkCd = (a.cd || 2) * (d.boss ? 0.6 : 1); e.cds[a.kind] = A.now() + (a.cd || 2) * 1000; continue; }
      // movement
      if (d.ai === 'stationary') { e.moving = false; continue; }
      const keep = d.ai === 'caster' ? 5 : d.attacks.some((a) => a.kind === 'proj') && !d.attacks.some((a) => a.kind === 'melee') ? 4.5 : 1.1;
      if (dist > keep) { const dx = p.x - e.x, dy = p.y - e.y; A.moveEnt(e, (dx / dist) * spd * dt, (dy / dist) * spd * dt, 0.3); e.moving = true; e.face = dx - dy > 0 ? 1 : -1; }
      else if (d.ai === 'caster' && dist < 3) { const dx = e.x - p.x, dy = e.y - p.y; A.moveEnt(e, (dx / dist) * spd * 0.6 * dt, (dy / dist) * spd * 0.6 * dt); e.moving = true; }
      else e.moving = false;
      if (d.ai === 'kamikaze' && dist < 1.6 && e.atkCd > 0.5) e.atkCd = 0;
    } else if (e.state === 'return') {
      const dx = e.hx - e.x, dy = e.hy - e.y, l = Math.hypot(dx, dy); if (l < 0.5) { e.state = d.ai === 'dormant' || d.ai === 'stationary' ? 'dormant' : 'idle'; e.hp = Math.min(e.maxHp, e.hp + e.maxHp * 0.3); } else { A.moveEnt(e, (dx / l) * spd * dt, (dy / l) * spd * dt); e.moving = true; }
    } else if (e.state === 'idle' && spd > 0) {
      e.wander -= dt; if (e.wander <= 0) { e.wander = 2 + Math.random() * 4; e.tx = e.hx + (Math.random() - 0.5) * 6; e.ty = e.hy + (Math.random() - 0.5) * 6; }
      const dx = e.tx - e.x, dy = e.ty - e.y, l = Math.hypot(dx, dy); if (l > 0.3) { A.moveEnt(e, (dx / l) * spd * 0.35 * dt, (dy / l) * spd * 0.35 * dt); e.moving = true; e.face = dx - dy > 0 ? 1 : -1; } else e.moving = false;
    } else e.moving = false;
  }
};
CB.monWindUp = (e, a, p) => {
  const col = a.el === 'ultra' ? '#3aa8ff' : a.el === 'over' ? '#b56cff' : a.el === 'sil' ? '#94a3b8' : '#ff7a3d';
  const tele = a.tele * (e.status.distort > 0 ? 1.2 : 1);
  const cur = { ...a, t: 0, tele, tx: p.x, ty: p.y, dx: p.x - e.x, dy: p.y - e.y, ox: e.x, oy: e.y };
  e.atkT = tele + 0.25; e.swing = 0;
  const S = A.S.settings;
  if (a.kind === 'slam' || a.kind === 'shriek' || a.kind === 'spore') cur.tl = A.fx.tele({ kind: 'circle', x: e.x, y: e.y, r: a.r, dur: tele, col });
  else if (a.kind === 'ring') { if (a.lullaby) cur.gap = Math.random() * 6.28; cur.tl = A.fx.tele({ kind: 'circle', x: e.x, y: e.y, r: a.r, dur: tele, col, gap: cur.gap }); }
  else if (a.kind === 'cone' || a.kind === 'melee') cur.tl = A.fx.tele({ kind: 'cone', x: e.x, y: e.y, r: a.r, ang: a.ang || 1.7, dx: cur.dx, dy: cur.dy, dur: tele, col });
  else if (a.kind === 'line' || a.kind === 'beam') { const l = Math.hypot(cur.dx, cur.dy) || 1; cur.dx /= l; cur.dy /= l; cur.tl = A.fx.tele({ kind: 'line', x: e.x, y: e.y, r: a.r, w: a.w || 1.2, dx: cur.dx, dy: cur.dy, dur: tele, col }); }
  else if (a.kind === 'dive' || a.kind === 'charge') { cur.tl = A.fx.tele({ kind: 'circle', x: p.x, y: p.y, r: a.r === 6 || a.r === 5 ? 1.3 : a.r, dur: tele + 0.4, col }); }
  else if (a.kind === 'proj') { e.atkT = 0.4; }
  if (a.name && e.def.boss) A.ui.toast(`⚠ ${e.def.th}: ${a.name}`, 'bad');
  if (a.kind === 'shriek' || a.kind === 'ring') A.audio.tone(a.el === 'ultra' ? 1800 : 180, tele, 'sawtooth', 0.02, 0, a.el === 'ultra' ? 2400 : 120);
  e.cur = cur;
};
const playerTargets = () => { const G = A.G; const t = [G.P]; G.ents.forEach((e) => { if (e.type === 'companion' && !e.down) t.push(e); }); return t; };
CB.monImpact = (e, a) => {
  const G = A.G, p = P();
  const hitTest = (tx, ty) => {
    const dx = tx - a.ox, dy = ty - a.oy, dist = Math.hypot(dx, dy);
    switch (a.kind) {
      case 'slam': case 'shriek': case 'spore': return Math.hypot(tx - e.x, ty - e.y) <= a.r;
      case 'ring': { if (dist > a.r) return false; if (a.gap != null) { let ang = Math.atan2(dy, dx), df = Math.abs(((ang - a.gap + Math.PI * 3) % (Math.PI * 2)) - Math.PI); if (df < 0.42) return false; } if (a.wave) return A.G.map.tileAt(tx, ty) !== T.BASALT; return true; }
      case 'melee': case 'cone': { if (dist > a.r + 0.3) return false; const ang = Math.atan2(dy, dx) - Math.atan2(a.dy, a.dx); const df = Math.abs(((ang + Math.PI * 3) % (Math.PI * 2)) - Math.PI); return df <= (a.ang || 1.7) / 2 + 0.2; }
      case 'line': case 'beam': { const along = dx * a.dx + dy * a.dy, perp = Math.abs(-dx * a.dy + dy * a.dx); return along >= -0.3 && along <= a.r && perp <= (a.w || 1.2) / 2 + 0.25; }
      case 'dive': case 'charge': return Math.hypot(tx - e.x, ty - e.y) <= 1.5;
      case 'attach': return Math.hypot(tx - e.x, ty - e.y) <= 1.2;
      default: return false;
    }
  };
  if (a.kind === 'proj') { const n = a.count || 1; for (let i = 0; i < n; i++) { const ang = Math.atan2(p.y - e.y, p.x - e.x) + (i - (n - 1) / 2) * 0.25; CB.proj({ x: e.x, y: e.y, vx: Math.cos(ang) * (a.speed || 6), vy: Math.sin(ang) * (a.speed || 6), el: a.el, dmg: e.atk * a.dmg, from: e, life: (a.r + 1) / (a.speed || 6), lob: a.lob, aoe: a.aoe, hostile: 1 }); } A.audio.tone(a.el === 'ultra' ? 1400 : 500, 0.12, 'triangle', 0.03); return; }
  if (a.kind === 'summon') { for (let i = 0; i < (a.n || 1); i++) { const s = CB.spawnMon(a.summon, e.lv - 2, e.x + (Math.random() - 0.5) * 3, e.y + (Math.random() - 0.5) * 3, { noElite: 1 }); if (s) { s.alert = true; s.state = 'chase'; s.summoned = 1; } } A.fx.ring(e.x, e.y, 2, '#fbbf24', 0.6); return; }
  if (a.selfDestruct) { e.hp = 0; CB.kill(e, true); }
  const col = A.ELC[a.el] || '#fff';
  if (a.kind === 'slam' || a.kind === 'ring' || a.kind === 'shriek' || a.kind === 'spore') { A.fx.ring(e.x, e.y, a.r, col, 0.45, { w: 5 }); A.fx.burst(e.x, e.y, col, 18, 3); A.fx.shake(a.r > 5 ? 9 : 4); if (a.el === 'infra') A.audio.tone(70, 0.4, 'sine', 0.1); }
  if (a.kind === 'beam' || a.kind === 'line') A.fx.beam(e.x, e.y, e.x + a.dx * a.r, e.y + a.dy * a.r, col, 0.3, a.kind === 'beam' ? 6 : 10);
  if (a.wave) A.fx.tele({ kind: 'ringwave', x: e.x, y: e.y, r: a.r, dur: 0.8, col: '#fb923c', w: 14 });
  playerTargets().forEach((tg) => {
    if (!hitTest(tg.x, tg.y)) return;
    if (e.status.distort > 0 && Math.random() < 0.4) { A.fx.num(tg.x, tg.y, 'MISS', '#c4b5fd', { small: 1 }); return; }
    if (A.G.standingDome && Math.hypot(tg.x - A.G.standingDome.x, tg.y - A.G.standingDome.y) < 4) return;
    let dmg = e.atk * a.dmg * (e.enraged ? 1.3 : 1);
    if (tg === p) {
      if (a.kind === 'attach') { if (!p.statusMoth) { p.statusMoth = e; e.attached = 1; e.hidden = 1; A.ui.toast('🦋 มอดกระจกเกาะตัว! ร่ายสกิลเสียงไม่ได้ — กลิ้งเพื่อสลัด', 'bad'); } return; }
      if (A.G.purgeShelter && a.purge) return;
      A.player.hurt(dmg, a.el, { attacker: e, stun: a.stun, halveSt: a.halveSt, blind: a.blind, deaf: a.deaf ? 5 : 0, knock: a.r > 3, fromX: e.x, fromY: e.y, saddle: a.saddle });
    } else CB.compHurt(tg, dmg);
  });
};
CB.proj = (o) => { A.G.projs.push(Object.assign({ t: 0, z: 22 }, o)); };
CB.updateProjs = (dt) => {
  const G = A.G, p = P();
  G.projs = G.projs.filter((pr) => {
    pr.t += dt; pr.x += pr.vx * dt; pr.y += pr.vy * dt;
    if (pr.lob) pr.z = 22 + Math.sin((pr.t / pr.life) * Math.PI) * 60;
    if (pr.t >= pr.life) { if (pr.aoe) { A.fx.ring(pr.x, pr.y, pr.aoe, A.ELC[pr.el], 0.4); if (pr.hostile && Math.hypot(p.x - pr.x, p.y - pr.y) < pr.aoe) A.player.hurt(pr.dmg, pr.el, { attacker: pr.from }); } if (pr.onEnd) pr.onEnd(pr); return false; }
    if (A.solidAt(pr.x, pr.y) && !pr.ghost) { A.fx.burst(pr.x, pr.y, A.ELC[pr.el] || '#fff', 6); if (pr.onEnd) pr.onEnd(pr); return false; }
    if (pr.hostile) {
      if (!pr.lob && Math.hypot(p.x - pr.x, p.y - pr.y) < 0.55) { A.player.hurt(pr.dmg, pr.el, { attacker: pr.from }); return false; }
      for (const c of G.ents) if (c.type === 'companion' && Math.hypot(c.x - pr.x, c.y - pr.y) < 0.5) { CB.compHurt(c, pr.dmg); return false; }
    } else {
      for (const e of G.ents) if (e.type === 'mon' && !e.dead && Math.hypot(e.x - pr.x, e.y - pr.y) < 0.5 + e.size * 0.35 && !(pr.hit || []).includes(e)) { if (pr.onHit) pr.onHit(e, pr); if (!pr.pierce) return false; (pr.hit = pr.hit || []).push(e); }
      if (pr.pvp) for (const r of G.ents) if (r.type === 'remote' && Math.hypot(r.x - pr.x, r.y - pr.y) < 0.6 && A.net) { A.net.pvpHit(r, pr.dmg, pr.el); return false; }
    }
    return true;
  });
};

// ------------------------------------------------------------------ player offense
CB.calcHit = (target, o = {}) => {
  const st = A.stats(), S = A.S, w = S.equip.weapon, G = A.G;
  const stab = w ? (w.stab ?? 100) : 100;
  let phys = st.physAR, elv = st.elAR, el = o.el || st.el;
  if (o.coef) { phys *= o.coef; elv *= o.coef; }
  if (A.G.P.statusMoth) elv = 0; // moth nulls wave damage
  if (G.dopplerReady && !o.noDoppler) { el = 'ultra'; }
  const sk = A.skills.bonus();
  let mult = (0.75 + 0.25 * stab / 100) * (st.dissonance ? 0.85 : 1) * (st.modulator ? 1.08 : 1) * (1 + (st.waveDmg || 0) / 100 * (el !== 'phys' ? 1 : 0));
  if (el === 'infra') mult *= 1 + (sk.infraDmg || 0) / 100; if (el === 'over') mult *= 1 + (sk.overDmg || 0) / 100;
  if (st.buff('food_stew') && st.wcls === 'hammer') mult *= 1.1;
  if (S.skills.origin) mult *= 1.05;
  let crit = Math.random() < st.crit + (sk.CRIT_RATE || 0) / 100 || o.forceCrit;
  let critDmg = st.critDmg + (sk.CRIT_DMG || 0) / 100;
  if (G.zeroReady && !o.dot) { crit = true; critDmg = Math.max(critDmg, 3.0); o.pierce = 1; G.zeroReady = false; A.ui.toast('🌑 ABSOLUTE ZERO — คริติคอล 300% ทะลุเกราะ', 'gold'); }
  const resM = target ? (target.def.res[el] || 1) : 1;
  let armor = target ? target.arm * (target.status.shatter > 0 ? 0.7 : 1) * (target.armorMul || 1) : 0;
  if (st.wcls === 'estoc') armor *= 0.75; // Cellular Pierce
  if (target && target.def.shield && !o.pierce && target.face && Math.sign((A.G.P.x - target.x) - (A.G.P.y - target.y)) === target.face && !target.status.shatter) mult *= 1 - target.def.shield * 0.6;
  if (target && target.def.magicImmune && el !== 'phys') elv *= 1 - target.def.magicImmune;
  const mit = o.pierce || o.trueDmg ? 1 : CF.K / (armor + CF.K);
  const variance = st.fk.f2 && st.fk.f2.stable ? 1 : A.rand(CF.varMin, CF.varMax);
  const elMit = target && !o.pierce ? 1 - target.db / (target.db + 600) : 1;
  let dmg = (phys * (target ? (target.def.res.phys || 1) : 1) * mit + elv * resM * elMit) * mult * (crit ? critDmg : 1) * variance * (o.onBeat ? 1.25 : 1);
  if (target && target.status.distort > 0) dmg *= 1.15;
  return { dmg: Math.max(1, Math.round(dmg)), crit, el, elv };
};
CB.attack = (target) => {
  const G = A.G, p = P(), st = A.stats(), S = A.S;
  if (p.dead || G.cutscene || p.rollT > 0 || (p.status.stun || 0) > 0 || p.status.dismount > 0) return;
  if (p.atkCd > 0) return;
  if (G.mounted && !A.life.mountCanAttack()) return;
  const cost = st.weight === 'heavy' ? 7 : st.weight === 'light' ? 3 : 5;
  if (p.st < cost) { A.fx.num(p.x, p.y, 'เหนื่อย', '#fbbf24', { small: 1, force: 1 }); return; }
  p.st -= cost * (1 - (st.flags.stamSave || 0) / 100) * (st.hasRelic('r_lullaby') ? 0.85 : 1);
  const interval = 1 / Math.max(0.3, st.aspd);
  p.atkCd = interval; p.atkDur = Math.min(0.35, interval * 0.8); p.atkT = p.atkDur; p.swing = 0;
  const onBeat = CB.onBeat();
  let range = st.range + (G.dopplerReady ? st.range : 0);
  // pick target
  if (!target || target.dead) {
    let best = null, bd = 99; const fx = p.dirX || 1, fy = p.dirY || 0;
    for (const e of G.ents) { if (e.type !== 'mon' || e.dead || (e.def.invis && !(e.revealed > 0) && Math.hypot(e.x - p.x, e.y - p.y) > 1.5)) continue; const d = Math.hypot(e.x - p.x, e.y - p.y) - e.size * 0.4; const facing = ((e.x - p.x) * fx + (e.y - p.y) * fy) / (d + 0.4 + e.size * 0.4); if (d < (st.ranged ? 7 : range + 0.8) && d - facing * 0.6 < bd) { bd = d - facing * 0.6; best = e; } }
    target = best || G.target;
  }
  if (target && !target.dead) { const dx = target.x - p.x, dy = target.y - p.y; const sx = dx - dy; if (Math.abs(sx) > 0.05) p.face = sx > 0 ? 1 : -1; p.dirX = dx / (Math.hypot(dx, dy) || 1); p.dirY = dy / (Math.hypot(dx, dy) || 1); }
  A.audio.swoosh();
  if (onBeat) { S.counters.onBeat++; A.audio.onBeat(); }
  G.combatT = Math.max(G.combatT, 4);
  if (G.mounted) { const r = A.life.mountedStrike(target, onBeat); if (r) return; }
  // ranged staff
  if (st.ranged) {
    if (!target || Math.hypot(target.x - p.x, target.y - p.y) > 8) { A.fx.ring(p.x, p.y, 1, A.ELC[st.el], 0.3); return; }
    const ang = Math.atan2(target.y - p.y, target.x - p.x);
    CB.proj({ x: p.x, y: p.y, vx: Math.cos(ang) * 11, vy: Math.sin(ang) * 11, el: st.el, life: 0.9, onHit: (e) => CB.hitMon(e, { onBeat }) });
    CB.afterSwing(onBeat); return;
  }
  if (!target || Math.hypot(target.x - p.x, target.y - p.y) - target.size * 0.45 > range + 0.4) { CB.afterSwing(onBeat, true); return; }
  // cleave: broadsword hits everyone in arc
  const victims = [target];
  if (st.wcls === 'broadsword' || st.wcls === 'scythe' || G.dopplerReady) for (const e of G.ents) if (e !== target && e.type === 'mon' && !e.dead && Math.hypot(e.x - p.x, e.y - p.y) < range + 0.5) { const dot = ((e.x - p.x) * p.dirX + (e.y - p.y) * p.dirY) / (Math.hypot(e.x - p.x, e.y - p.y) || 1); if (dot > 0.2) victims.push(e); }
  victims.forEach((v, i) => CB.hitMon(v, { onBeat, coef: i ? 0.7 : 1 }));
  if (st.wcls === 'broadsword' && victims.length > 2) setTimeout(() => victims.forEach((v) => !v.dead && CB.hitMon(v, { coef: 0.2, noDoppler: 1, echo: 1 })), 220);
  CB.afterSwing(onBeat);
};
CB.afterSwing = (onBeat, whiff) => {
  const G = A.G, st = A.stats(), S = A.S, p = P();
  G.dopplerReady = false;
  p.combo = (p.combo || 0) + 1;
  const w = S.equip.weapon; if (w) { w.stab = Math.max(0, (w.stab ?? 100) - (st.weight === 'heavy' ? 0.25 : 0.15)); }
  // Kinetic weight: every 3rd hammer swing quakes
  if (st.wcls === 'hammer' && p.combo % 3 === 0 && !whiff) { A.fx.ring(p.x, p.y, 2, '#ff7a3d', 0.4, { w: 5 }); CB.monsNear(p.x, p.y, 2).forEach((e) => { if (!e.def.boss) e.status.stun = 0.8; CB.hitMon(e, { coef: 0.3, noDoppler: 1, small: 1 }); }); A.fx.shake(5); }
  if (st.wcls === 'knuckles' && p.combo % 5 === 0 && !whiff) { A.fx.ring(p.x, p.y, 1.8, '#ff7a3d', 0.35, { w: 6 }); A.ui.toast('👊 Frequency Stacking! หมัดสั่นกระดูก', 'gold'); CB.monsNear(p.x, p.y, 1.8).forEach((e) => CB.hitMon(e, { coef: 1.6, el: 'infra', noDoppler: 1 })); }
  if (onBeat && A.skills.has('p_t1') && !whiff) { A.fx.ring(p.x, p.y, 1.6, '#ffcc00', 0.35); CB.monsNear(p.x, p.y, 1.6).forEach((e) => CB.hitMon(e, { coef: 0.4, noDoppler: 1, small: 1 })); }
};
CB.hitMon = (e, o = {}) => {
  if (e.dead) return 0;
  const st = A.stats(), G = A.G, p = P();
  if (e.kind === 'organ_strider' && e.pipeShield && !o.trueDmg) { A.fx.num(e.x, e.y, 'เกราะท่อเสียง!', '#94a3b8', { small: 1 }); if (!G.striderHint) { A.ui.toast('ยักษ์ออร์แกนกันดาเมจ — ปีนขาแล้วกด E อุดท่อเสียงทั้ง 4 ท่อ', 'bad'); G.striderHint = 1; } return 0; }
  if (e.submerged && !o.harpoon) { A.fx.num(e.x, e.y, 'ใต้โคลน', '#94a3b8', { small: 1 }); return 0; }
  const r = CB.calcHit(e, o);
  let dmg = r.dmg; if (o.small) dmg = Math.round(dmg * 0.6);
  CB.applyDmg(e, dmg, r.el, { crit: r.crit, onBeat: o.onBeat, small: o.small });
  // element buildup
  if (!o.dot && r.el !== 'phys') CB.buildup(e, r.el, r.elv, o);
  if (st.el2 && !o.dot) CB.buildup(e, st.el2, r.elv * 0.5, o);
  if (st.fk.f1 && st.fk.f1.bleed && !o.dot) CB.buildup(e, 'ultra', 30, o);
  // arc gain
  p.arc = Math.min(100, p.arc + (o.onBeat ? 6 : 3.2) * st.arcGain * (A.world && A.world.weatherFx('arc2x') ? 2 : 1) * (A.S.skills.origin ? 1.1 : 1));
  // forks: echo delay
  if (st.fk.f2 && st.fk.f2.echo && !o.echo) setTimeout(() => { if (!e.dead) { A.fx.ring(e.x, e.y, 0.8, '#b56cff', 0.3); CB.applyDmg(e, Math.round(dmg * 0.35), r.el, { small: 1, echo: 1 }); } }, 600);
  // sinkhole fork pull on perfect beat
  if (st.fk.f3 && st.fk.f3.pull && o.onBeat) CB.monsNear(p.x, p.y, 4).forEach((m) => { if (m.size <= 1.2 && !m.def.boss) { const dx = p.x - m.x, dy = p.y - m.y, l = Math.hypot(dx, dy) || 1; A.moveEnt(m, (dx / l) * Math.min(2, l - 0.8), (dy / l) * Math.min(2, l - 0.8)); } });
  // hit feel
  e.hitFlash = 0.1; A.audio.hit(r.el); if (r.crit) { A.audio.crit(); A.fx.shake(4); }
  A.fx.burst(e.x, e.y, A.ELC[r.el] || '#fff', r.crit ? 16 : 7, 2.2);
  // aggro
  e.alert = true; e.state = 'chase'; e.provoked = true;
  if (st.wcls === 'scythe' && !e.dead) e.quiet = true;
  // stability loss for heavy hits
  return dmg;
};
CB.applyDmg = (e, dmg, el, o = {}) => {
  if (e.dead) return;
  e.hp -= dmg;
  const col = o.onBeat ? '#ffd700' : o.crit ? '#ffb347' : el === 'phys' ? '#fff' : A.ELC[el];
  A.fx.num(e.x, e.y, (o.crit ? '' : '') + A.fmt(dmg) + (o.crit ? '!' : ''), col, { crit: o.crit, small: o.small || o.dot, z: 40 * e.size });
  if (A.ui.dps) A.ui.dps(dmg);
  if (e.def.boss && A.ui) A.ui.bossBar(e);
  if (A.net && A.net.wbossHit) A.net.wbossHit(e, dmg);
  if (e.hp <= 0) CB.kill(e);
};
CB.buildup = (e, el, amount, o = {}) => {
  const st = A.stats(), sk = A.skills.bonus();
  let add = 14 + Math.min(40, (amount || 0) / Math.max(1, e.maxHp) * 900);
  add *= 1 + ((sk.buildup || 0) + st.effHit) / 100;
  if (el === 'infra' && A.S.buffs.some((b) => b.id === 'oil_shatter' && b.until > Date.now())) add *= 1.4;
  if (A.world && A.world.weatherFx('resonance')) add *= 1.5;
  e.buildup[el] = (e.buildup[el] || 0) + add;
  if (e.buildup[el] >= 100) { e.buildup[el] = 0; CB.triggerStatus(e, el); }
};
CB.triggerStatus = (e, el) => {
  const s = e.status, G = A.G;
  const react = (name, col) => { A.S.counters.reactions++; A.fx.flash(col, 0.15); A.fx.ring(e.x, e.y, 2.4, col, 0.6, { w: 6 }); A.fx.num(e.x, e.y, name, col, { crit: 1, z: 70, force: 1 }); CB.bark('reaction'); A.emit('reaction', name); };
  if (el === 'infra') {
    if (s.bleed > 0) { delete s.bleed; react('CAVITATION', '#ffffff'); CB.applyDmg(e, Math.round(A.stats().ar * 1.6), 'true', { crit: 1 }); A.audio.crack(); return; }
    if (s.distort > 0) { delete s.distort; react('STANDING WAVE', '#b56cff'); s.root = 4; return; }
    s.shatter = 6; A.fx.num(e.x, e.y, 'Shatter-Crack', '#ff7a3d', { small: 1, force: 1 }); if (e.def.boss && e.kind === 'gorgoroth') e.armorMul = Math.max(0.5, (e.armorMul || 1) * 0.9);
  } else if (el === 'ultra') {
    if (s.shatter > 0) { delete s.shatter; react('CAVITATION', '#ffffff'); CB.applyDmg(e, Math.round(A.stats().ar * 1.6), 'true', { crit: 1 }); A.audio.crack(); return; }
    s.bleed = 6; A.fx.num(e.x, e.y, 'Bleed-Hemorrhage', '#3aa8ff', { small: 1, force: 1 });
  } else if (el === 'over') {
    if (s.bleed > 0) { delete s.bleed; react('ECHOING SHRIEK', '#3aa8ff'); let chain = e; const hit = [e]; for (let k = 0; k < 3; k++) { const nx = CB.monsNear(chain.x, chain.y, 4.5).find((m) => !hit.includes(m)); if (!nx) break; A.fx.beam(chain.x, chain.y, nx.x, nx.y, '#93c5fd', 0.35, 3); CB.applyDmg(nx, Math.round(A.stats().ar * 0.6), 'ultra', { small: 1 }); hit.push(nx); chain = nx; } return; }
    if (s.shatter > 0) { delete s.shatter; react('STANDING WAVE', '#b56cff'); s.root = 4; return; }
    s.distort = 6; A.fx.num(e.x, e.y, 'Distortion', '#b56cff', { small: 1, force: 1 });
  } else if (el === 'sil') {
    const had = Object.keys(s).length; for (const k in s) delete s[k]; e.enraged = false; e.buffShield = 0;
    s.nullify = 6; A.fx.num(e.x, e.y, had ? 'NULLIFY · ลบล้างสถานะ' : 'Nullify', '#94a3b8', { small: 1, force: 1 });
  }
};
CB.kill = (e, silent) => {
  if (e.dead) return; e.dead = true; e.deadT = 0; e.hp = 0;
  const G = A.G, S = A.S, d = e.def, p = P();
  A.fx.burst(e.x, e.y, '#111', 18, 2.5); A.fx.burst(e.x, e.y, '#9ca3af', 12, 1.5);
  if (!silent && !e.quiet) A.audio.tone(140, 0.25, 'triangle', 0.04, 0, 60);
  if (e.quiet) { /* Quiet Death: allies are not alerted */ } else CB.monsNear(e.x, e.y, 5).forEach((m) => { if (!m.alert && m.def.ai !== 'stationary') { m.alert = true; m.state = 'chase'; } });
  if (p.statusMoth === e) p.statusMoth = null;
  if (e.summoned || e.noReward) return;
  // rewards
  const lvRatio = A.clamp(1 + (e.lv - S.level) * 0.06, 0.25, 1.6);
  const exp = Math.round(d.exp * (1 + (e.lv - d.lv) * 0.12) * lvRatio * (e.elite ? 3 : 1) * (e.keystone ? 1.5 : 1));
  if (exp > 0) { const got = A.player.gainExp(exp); A.fx.num(e.x, e.y, '+' + got + ' ✧', '#a5b4fc', { small: 1, z: 70 }); }
  const [g0, g1] = d.gold; const gold = Math.round(A.randi(g0, g1) * (1 + e.lv * 0.04) * (e.elite ? 3 : 1) * (A.econ2 ? A.econ2.fatigueMult() : 1));
  if (gold > 0) A.items.dropGold(e.x, e.y, gold);
  A.items.rollDrops(e);
  S.counters.kills++; S.codex.kills[e.kind] = (S.codex.kills[e.kind] || 0) + 1; S.codex.seen[e.kind] = 1;
  if (d.boss) S.counters.bossKills++;
  A.emit('kill', e);
  if (!CB.monsNear(p.x, p.y, 9).length) setTimeout(() => { if (!CB.monsNear(P().x, P().y, 9).length && A.G.combatT > 0) { CB.bark('victory'); } }, 900);
};

// ------------------------------------------------------------------ defense / mobility
CB.dodge = () => {
  const G = A.G, p = P(), st = A.stats();
  if (p.dead || p.rollCd > 0 || G.cutscene || (p.status.stun || 0) > 0) return;
  if (A.S.toxicity >= 100) { A.ui.toast('กระดูกเสียสมดุล (Cacophonic Overload) — กลิ้งไม่ได้!', 'bad'); return; }
  if (G.mounted) { A.life.gallop(); return; }
  if (p.st < 22) { A.fx.num(p.x, p.y, 'สตามินาไม่พอ', '#fbbf24', { small: 1, force: 1 }); return; }
  p.st -= 22 * (1 - (st.flags.stamSave || 0) / 100);
  let dx = p.dirX || 1, dy = p.dirY || 0; const v = A.input.moveVec(); if (v[0] || v[1]) { dx = (v[0] + v[1]) / Math.SQRT2; dy = (v[1] - v[0]) / Math.SQRT2; const l = Math.hypot(dx, dy); dx /= l; dy /= l; }
  p.rollDx = dx; p.rollDy = dy; p.rollT = 0.42; p.rollCd = 0.55; p.rollStart = A.now();
  A.audio.swoosh();
  if (p.statusMoth) { const m = p.statusMoth; m.attached = 0; m.hidden = 0; m.x = p.x + 1; m.y = p.y + 1; p.statusMoth = null; A.ui.toast('สลัดมอดหลุดแล้ว', 'good'); }
  if (st.fk.f2 && st.fk.f2.doppler) G.dopplerReady = true;
};
CB.perfectDodge = (o) => {
  const p = P(), st = A.stats(), G = A.G;
  if (A.now() - p.rollStart > 220 || G.pdCd > A.now()) return;
  G.pdCd = A.now() + 600;
  A.fx.num(p.x, p.y, 'PERFECT DODGE', '#7dd3fc', { force: 1, z: 70 }); A.fx.flash('#bae6fd', 0.12); A.audio.chord([1046, 1318, 1568], 0.4, 'sine', 0.03);
  G.slowmo = 0.25;
  if (st.hasRelic('r_music_box')) { A.fx.ring(p.x, p.y, 4, '#7dd3fc', 0.7); CB.monsNear(p.x, p.y, 4).forEach((e) => { if (!e.def.boss) e.status.stun = 1.5; else e.atkCd += 1; }); A.audio.chord([622, 784, 932], 1.2, 'triangle', 0.035); }
  p.arc = Math.min(100, p.arc + 8);
};
CB.blockStart = () => { const p = P(); if (p.dead || p.rollT > 0 || A.G.mounted) return; p.blocking = true; p.blockAt = A.now(); };
CB.blockEnd = () => { const p = P(); p.blocking = false; };
CB.parry = (att) => {
  const p = P(), st = A.stats();
  A.fx.num(p.x, p.y, 'PARRY!', '#ffd700', { crit: 1, force: 1, z: 70 }); A.audio.clang(); A.audio.onBeat(); A.fx.flash('#fde68a', 0.15);
  if (att && !att.dead) { att.status.stun = 1.6; att.cur = null; if (st.hasRelic('r_blind_cantor')) { CB.applyDmg(att, Math.round(A.stats().ar * 1.5), 'over', { crit: 1 }); att.status.nullify = 4; A.fx.num(att.x, att.y, 'Soul-Deafness', '#c4b5fd', { force: 1 }); } }
  p.arc = Math.min(100, p.arc + 12); p.st = Math.min(A.stats().maxSt, p.st + 15);
};
CB.ping = () => {
  const G = A.G, p = P();
  if (G.pingCd > A.now()) return; G.pingCd = A.now() + 4000;
  A.audio.tone(440, 0.6, 'sine', 0.06); A.audio.tone(880, 0.4, 'sine', 0.03, 0.08);
  A.fx.ring(p.x, p.y, 15, '#3ad1ff', 1.1, { w: 3 }); A.fx.ring(p.x, p.y, 15, '#7dd3fc', 1.4, { w: 1.5, r0: 2 });
  let n = 0; G.ents.forEach((e) => { if (e.type === 'mon' && !e.dead && Math.hypot(e.x - p.x, e.y - p.y) < 15) { e.revealed = 3; n++; } });
  const m = G.map; G.revealHollow = 0;
  if (m.secretAt && Math.hypot(m.secretAt[0] - p.x, m.secretAt[1] - p.y) < 15 && m.t[m.secretAt[1] * m.w + m.secretAt[0]] === T.HOLLOW) { G.revealHollow = 6; A.ui.toast('📡 เสียงสะท้อนโปร่งผิดปกติ — พบโครงสร้างกลวง (ห้องลับ)! โจมตีผนังเพื่อทุบ', 'gold'); setTimeout(() => (G.revealHollow = 0), 6000); }
  A.ui.toast(`📡 Echolocation 440 Hz · พบสัญญาณศัตรู ${n} จุด`, n ? 'bad' : '');
  A.player.noise = Math.max(A.player.noise, 40);
  A.emit('ping');
};
CB.breakHollow = () => { const G = A.G, m = G.map, p = P(); if (!m.secretAt) return false; const [x, y] = m.secretAt; if (m.t[y * m.w + x] !== T.HOLLOW || Math.hypot(x + 0.5 - p.x, y + 0.5 - p.y) > 1.8) return false; m.t[y * m.w + x] = T.FLOOR; A.fx.burst(x + 0.5, y + 0.5, '#a8a29e', 30, 3); A.audio.crack(); A.ui.toast('ผนังกลวงพังทลาย — เปิดห้องลับ!', 'gold'); A.R.miniReset(); return true; };

// ------------------------------------------------------------------ hotbar & skills
CB.useSlot = (i) => {
  const S = A.S; const id = S.hotbar[i - 1]; if (!id) return;
  CB.use(id);
};
CB.use = (id) => {
  const G = A.G, p = P(), S = A.S, st = A.stats();
  if (p.dead || G.cutscene) return;
  if (id.startsWith('item:')) { A.items.use(id.slice(5)); return; }
  switch (id) {
    case 'strike': return CB.attack(); case 'dodge': return CB.dodge(); case 'block': CB.blockStart(); setTimeout(CB.blockEnd, 450); return;
    case 'ping': return CB.ping(); case 'whistle': return A.ui.whistleWheel(true); case 'mount': return A.life.toggleMount(); case 'monocle': return A.world.toggleMonocle();
    case 'grapple': return A.world.grapple(); case 'harpoon': return A.life.harpoon(); case 'trample': return A.life.trample(); case 'wskill': return CB.weaponSkill(); case 'overdrive': return CB.cast('p_t3');
  }
  if (A.CSKILLS && A.CSKILLS[id]) return A.builds.cast(id);
  if (A.SKILLS[id]) CB.cast(id);
};
CB.canCast = (id) => {
  const s = A.SKILLS[id], p = P(), G = A.G;
  if (!A.S.skills[id] || s.pass) return 'ยังไม่ได้เรียนรู้';
  if ((cds[id] || 0) > A.now()) return 'คูลดาวน์';
  if (p.statusMoth) return 'มอดดูดเสียงเกาะอยู่';
  if ((p.status.silence || 0) > 0) return 'Soul-Deafness';
  if (A.world && A.world.inSilentZone(G.map, p.x, p.y)) return 'เขตสุญญากาศ 0 dB';
  if (id === 'p_t3') { if ((A.player.overdrive || 0) < 100) return 'เกจโอเวอร์ไดรฟ์ยังไม่เต็ม'; return null; }
  if (p.arc < (s.arc || 0)) return 'Resonance Arc ไม่พอ';
  return null;
};
CB.cast = (id) => {
  const s = A.SKILLS[id], p = P(), G = A.G, st = A.stats();
  const why = CB.canCast(id); if (why) { A.fx.num(p.x, p.y, why, '#fbbf24', { small: 1, force: 1 }); return; }
  p.arc -= s.arc || 0; cds[id] = A.now() + s.cd * 1000; G.combatT = Math.max(G.combatT, 4);
  const w = A.S.equip.weapon; if (w) w.stab = Math.max(0, (w.stab ?? 100) - (s.ult ? 8 : 4));
  p.atkT = 0.35; p.atkDur = 0.35; A.player.noise = Math.max(A.player.noise, 70);
  const ar = st.ar, aura = A.skills.has('h_m3') || (st.wcls === 'staff') ? 1.5 : 1;
  switch (id) {
    case 'p_t2': { const r = 2.8; A.fx.ring(p.x, p.y, r, '#ff7a3d', 0.5, { w: 8 }); A.fx.burst(p.x, p.y, '#a16207', 30, 3); A.fx.shake(10); A.audio.tone(55, 0.6, 'sawtooth', 0.08, 0, 30); CB.monsNear(p.x, p.y, r).forEach((e) => { CB.hitMon(e, { coef: 2.2, el: 'infra', noDoppler: 1 }); if (e.size <= 1.2 && !e.def.boss) e.status.launch = 1.2; else CB.buildup(e, 'infra', 0, {}), e.buildup.infra = (e.buildup.infra || 0) + 60, e.buildup.infra >= 100 && (e.buildup.infra = 0, CB.triggerStatus(e, 'infra')); }); break; }
    case 'p_t3': { A.player.overdrive = 0; const r = 6; A.fx.flash('#ff7a3d', 0.3); A.fx.ring(p.x, p.y, r, '#ff7a3d', 0.8, { w: 12 }); A.fx.ring(p.x, p.y, r, '#fff', 0.6, { w: 4 }); A.fx.shake(16); A.audio.crack(); CB.monsNear(p.x, p.y, r).forEach((e) => { CB.hitMon(e, { coef: 6, el: 'infra', noDoppler: 1 }); const dx = e.x - p.x, dy = e.y - p.y, l = Math.hypot(dx, dy) || 1; if (!e.def.boss) { A.moveEnt(e, (dx / l) * 4, (dy / l) * 4); e.status.stun = 2; } }); break; }
    case 'h_t1': { const sh = p.maxHp * 0.2; p.shield = Math.max(p.shield || 0, sh); A.player.heal(p.maxHp * 0.1 * (A.stats().chord.bonus.healPct ? 1.1 : 1)); A.fx.ring(p.x, p.y, 3 * aura, '#b56cff', 0.7); A.audio.chord([261.6, 329.6, 392], 1.0, 'triangle', 0.05); G.ents.forEach((c) => { if (c.type === 'companion' && Math.hypot(c.x - p.x, c.y - p.y) < 5 * aura) { c.hp = Math.min(c.maxHp, c.hp + c.maxHp * 0.25); A.fx.burst(c.x, c.y, '#b56cff', 10); } }); A.net && A.net.sendFx('chord', p.x, p.y); break; }
    case 'h_t2': { const dx = p.dirX || 1, dy = p.dirY || 0; G.drones.push({ x1: p.x, y1: p.y, x2: p.x + dx * 6 * aura, y2: p.y + dy * 6 * aura, t: 8 }); A.audio.tone(233, 1.5, 'sawtooth', 0.03); break; }
    case 'h_t3': { const victims = G.ents.filter((e) => e.type === 'mon' && !e.dead && Math.hypot(e.x - p.x, e.y - p.y) < 12 && Object.keys(e.status).some((k) => ['shatter', 'bleed', 'distort', 'nullify', 'root', 'slow'].includes(k))); A.audio.chord([261.6, 329.6, 392, 523.3], 2, 'triangle', 0.06); A.fx.flash('#b56cff', 0.35); victims.forEach((e, i) => setTimeout(() => { if (e.dead) return; A.fx.ring(e.x, e.y, 2.5, '#e9d5ff', 0.6, { w: 8 }); A.fx.burst(e.x, e.y, '#c4b5fd', 30, 3.5); CB.applyDmg(e, Math.round(ar * 5), 'true', { crit: 1 }); for (const k in e.status) delete e.status[k]; }, 250 + i * 90)); if (!victims.length) A.ui.toast('ไม่มีศัตรูที่ติดสถานะทางเสียง', 'bad'); break; }
    case 't_t2': { let tg = G.target && !G.target.dead ? G.target : CB.monsNear(p.x, p.y, 8)[0]; const ang = tg ? Math.atan2(tg.y - p.y, tg.x - p.x) : Math.atan2(p.dirY || 0, p.dirX || 1); CB.proj({ x: p.x, y: p.y, vx: Math.cos(ang) * 14, vy: Math.sin(ang) * 14, el: 'sil', kind: 'needle', life: 0.7, onHit: (e) => { CB.hitMon(e, { coef: 1.4, el: 'sil', noDoppler: 1 }); G.domes.push({ x: e.x, y: e.y, r: 2.6, t: 6 }); A.fx.ring(e.x, e.y, 2.6, '#94a3b8', 0.5); }, onEnd: (pr) => G.domes.push({ x: pr.x, y: pr.y, r: 2.6, t: 6 }) }); break; }
    case 't_t3': { G.zeroDb = 1.6; G.zeroReady = true; A.audio.setDeaf(true); setTimeout(() => A.audio.setDeaf(!!(A.S.flags.deafUntil > Date.now())), 1600); A.$('silenceVeil').style.opacity = 0.92; setTimeout(() => (A.$('silenceVeil').style.opacity = 0), 1500); CB.monsNear(p.x, p.y, 7.5).forEach((e) => { e.alert = false; e.state = 'idle'; e.cur = null; }); break; }
  }
  A.fx.num(p.x, p.y, s.th, A.ELC[s.el] || '#fff', { small: 1, force: 1, z: 80 });
  A.emit('cast', id);
};
CB.weaponSkill = () => {
  const S = A.S, w = S.equip.weapon, p = P(), G = A.G; if (!w) return; const d = A.ITEMS[w.id]; if (!d.wskill) { A.ui.toast('อาวุธนี้ไม่มีท่าไม้ตายประจำอาวุธ', 'bad'); return; }
  const cost = d.wskill === 'caldera' ? 40 : 30; if (p.arc < cost) { A.fx.num(p.x, p.y, 'Arc ไม่พอ', '#fbbf24', { small: 1, force: 1 }); return; }
  if ((cds.wskill || 0) > A.now()) return; cds.wskill = A.now() + 6000; p.arc -= cost; p.atkT = 0.4; p.atkDur = 0.4;
  if (d.wskill === 'caldera') { G.boils.push({ x: p.x, y: p.y, r: 3.2, t: 6 }); A.fx.ring(p.x, p.y, 3.2, '#fb923c', 0.6, { w: 10 }); A.fx.shake(10); A.audio.tone(60, 0.8, 'sawtooth', 0.08); CB.monsNear(p.x, p.y, 3.2).forEach((e) => { CB.hitMon(e, { coef: 3, el: 'infra' }); e.status.shatter = 6; e.status.stun = 0.8; }); A.ui.toast('♨️ CALDERA ERUPTION', 'gold'); }
  else { const dx = p.dirX || 1, dy = p.dirY || 0; let first = null; for (let k = 0; k < 7; k += 0.25) { const x = p.x + dx * k, y = p.y + dy * k; first = CB.monsNear(x, y, 0.6)[0]; if (first) break; } A.fx.beam(p.x, p.y, p.x + dx * 8, p.y + dy * 8, '#3aa8ff', 0.4, 8); A.moveEnt(p, dx * 2.5, dy * 2.5); if (first) CB.hitMon(first, { coef: 4.5, el: 'ultra', pierce: 1, trueDmg: 1 }); A.ui.toast('🔱 SUPERSONIC PISTON THRUST', 'gold'); }
};
CB.updateFields = (dt) => {
  const G = A.G;
  G.drones = G.drones.filter((d) => { d.t -= dt; G.ents.forEach((e) => { if (e.type !== 'mon' || e.dead) return; const vx = d.x2 - d.x1, vy = d.y2 - d.y1, l2 = vx * vx + vy * vy; const tt = A.clamp(((e.x - d.x1) * vx + (e.y - d.y1) * vy) / l2, 0, 1); if (Math.hypot(e.x - (d.x1 + vx * tt), e.y - (d.y1 + vy * tt)) < 0.7) { e.status.slow = 0.5; e.droneAcc = (e.droneAcc || 0) + dt; if (e.droneAcc > 0.8) { e.droneAcc = 0; A.fx.ring(e.x, e.y, 2, '#b56cff', 0.3); CB.monsNear(e.x, e.y, 2).forEach((o) => o !== e && CB.applyDmg(o, Math.round(A.stats().ar * 0.35), 'over', { small: 1 })); CB.buildup(e, 'over', 0, {}); } } }); if (Math.random() < dt * 20) A.fx.part(A.lerp(d.x1, d.x2, Math.random()), A.lerp(d.y1, d.y2, Math.random()), { col: '#c4b5fd', z: 22, life: 0.3, s: 2 }); return d.t > 0; });
  G.domes = G.domes.filter((d) => { d.t -= dt; G.ents.forEach((e) => { if (e.type === 'mon' && !e.dead && Math.hypot(e.x - d.x, e.y - d.y) < d.r) { e.status.nullify = Math.max(e.status.nullify || 0, 0.3); e.domeNull = 1; } else if (e.type === 'mon') e.domeNull = 0; }); if (Math.random() < dt * 8) A.fx.ring(d.x, d.y, d.r, '#64748b', 0.4, { w: 1.5, a: 0.5 }); return d.t > 0; });
  G.boils = G.boils.filter((b) => { b.t -= dt; G.ents.forEach((e) => { if (e.type === 'mon' && !e.dead && Math.hypot(e.x - b.x, e.y - b.y) < b.r) { e.status.boil = 0.3; e.status.shatter = Math.max(e.status.shatter || 0, 0.5); } }); if (Math.random() < dt * 14) A.fx.part(b.x + (Math.random() - 0.5) * b.r * 2, b.y + (Math.random() - 0.5) * b.r * 2, { col: '#fb923c', vz: 30, z: 0, life: 0.5 }); return b.t > 0; });
  if (A.G.standingDome) { A.G.standingDome.t -= dt; G.ents.forEach((e) => { if (e.type === 'mon' && !e.dead && Math.hypot(e.x - A.G.standingDome.x, e.y - A.G.standingDome.y) < 4) { e.status.root = 0.3; e.cur = null; } }); G.projs = G.projs.filter((pr) => !(pr.hostile && Math.hypot(pr.x - A.G.standingDome.x, pr.y - A.G.standingDome.y) < 4)); if (Math.random() < dt * 4) A.fx.ring(A.G.standingDome.x, A.G.standingDome.y, 4, '#e9d5ff', 0.5, { w: 2 }); if (A.G.standingDome.t <= 0) A.G.standingDome = null; }
};
CB.onPlayerHit = (att, d) => { if (A.G.P.hp < A.G.P.maxHp * 0.2) CB.bark('lowhp'); };

// ------------------------------------------------------------------ companions & barks
A.COMP = {
  vaelen: { name: 'เวเลน', look: A.NPCS.vaelen.look, hp: 1.4, role: 'tank', el: 'infra', range: 1.6 },
  lyra: { name: 'ซิสเตอร์ไลรา', look: A.NPCS.lyra.look, hp: 0.9, role: 'support', el: 'ultra', range: 6 }
};
const BARKS = {
  start: [['ไลรา', 'ฟังจังหวะก้าวของพวกมันสิ... ซอมซ่อ ไร้ระเบียบ รีบจัดการเถอะ ขี้เกียจฟังเสียงหนาวสั่นของพวกมันแล้ว'], ['เวเลน', '(เคาะค้อนบนเกราะสองครั้ง: กริ๊ก-กริ๊ก — มอร์ส "ระวังปีกขวา")'], ['ไลรา', 'หัวใจมันเต้นเร็วกว่าเจ้าอีก... น่าสมเพช'], ['เวเลน', '(ยกค้อนพาดบ่า ชี้ปลายด้ามไปที่ศัตรูตัวใหญ่ที่สุด)']],
  reaction: [['ไลรา', 'โอ้โห! คลื่นนั่นฉีกเนื้อพวกมันเป็นชิ้น ๆ เลย! รสนิยมใช้ได้นี่ สหายผู้ฟังเสียง!'], ['เวเลน', '(พยักหน้าช้า ๆ เคาะพื้นหนักแน่นหนึ่งครั้ง: ตึง! — สัญญาณชื่นชม)'], ['ไลรา', 'ได้ยินไหม? นั่นแหละเสียงคอร์ดที่ถูกต้อง']],
  lowhp: [['ไลรา', 'เฮ้! จังหวะหัวใจเจ้าสะดุดแล้วนะ! อย่าเพิ่งรีบตายแถวนี้ เสียงกรีดร้องตอนเจ้าขาดใจมันบาดหูข้าเกินไป!'], ['เวเลน', '(พุ่งเข้าขวาง ยกโล่ยักษ์กระแทกพื้น คำรามแหบแห้ง "อึ่ก...!" แล้วเคาะโล่รัวให้ถอย)']],
  orth: [['ไลรา', 'ดูเกราะทองเหลืองมันวาวนั่นสิ... สะอาดเอี่ยมแต่ข้างในกลวงโบ๋เหมือนสมองพวกมัน จัดการให้ฝาบาตรพวกนี้บุบไปเลย!'], ['เวเลน', '(กำด้ามค้อนแน่นจนเส้นเลือดปูด เคาะจังหวะสามช่าสั้น ๆ — "ไม่มีการปรานี")']],
  victory: [['ไลรา', 'ในที่สุดก็เงียบลงได้สักที... กลิ่นควันไอเคอร์นี่มันชวนแหวะจริง ๆ เจ้าช่างตีเหล็ก ค้อนเจ้าทำกระดูกมันหักไปกี่ท่อนล่ะ?'], ['เวเลน', '(เช็ดคราบเลือดออกจากหน้าค้อนอย่างเงียบ ๆ เคาะปลายค้อนลงหินเบา ๆ: ติ๊ง แล้วเดินนำต่อ)']],
  hallucinate: [['ไลรา', '(กุมขมับ) ...หยุดกรีดร้องสักที... ข้าลบความทรงจำพวกเจ้าไปแล้ว... หยุด...'], ['ไลรา', 'ขอหยดใบ้สักหยด... เสียงพวกนั้นดังขึ้นอีกแล้ว']]
};
let barkCd = {};
CB.bark = (kind) => {
  const G = A.G; const comp = G.ents.find((e) => e.type === 'companion');
  if (kind === 'orth' && G.barkedOrth) return;
  if ((barkCd[kind] || 0) > A.now()) return; barkCd[kind] = A.now() + (kind === 'lowhp' ? 12000 : 9000);
  const who = comp ? comp.cid : null;
  let lines = BARKS[kind]; if (!lines) return;
  const mine = who ? lines.filter((l) => (who === 'lyra' ? l[0] === 'ไลรา' : l[0] === 'เวเลน')) : [];
  const ln = mine.length ? A.pick(mine) : null; if (!ln) return;
  A.fx.bubble(comp, ln[1], 4.5); A.ui.chatLine(ln[0], ln[1], 'bark');
  if (kind === 'orth') G.barkedOrth = true;
  if (who === 'vaelen') A.audio.clink();
};
CB.spawnCompanion = () => {
  const G = A.G, S = A.S; G.ents = G.ents.filter((e) => e.type !== 'companion');
  const id = S.companion; if (!id || !A.COMP[id] || G.map.def.pvp) return;
  const C = A.COMP[id], p = P(); const mhp = Math.round(A.stats().maxHp * C.hp);
  G.ents.push({ type: 'companion', cid: id, name: C.name, look: C.look, x: p.x - 1, y: p.y + 1, hp: mhp, maxHp: mhp, face: 1, el: C.el, atkCd: 1, healCd: 10, down: false, downT: 0 });
};
CB.compHurt = (c, dmg) => { if (c.down) return; const d = Math.round(dmg * 0.7); c.hp -= d; A.fx.num(c.x, c.y, '-' + d, '#fca5a5', { small: 1 }); if (c.hp <= 0) { c.down = true; c.downT = 12; c.hp = 0; A.ui.toast(`${c.name} ล้มลง! (ฟื้นใน 12 วิ)`, 'bad'); } };
CB.updateCompanions = (dt) => {
  const G = A.G, p = P();
  for (const c of G.ents) {
    if (c.type !== 'companion') continue;
    c.atkT = Math.max(0, (c.atkT || 0) - dt); if (c.atkT > 0) c.swing = 1 - c.atkT / 0.3;
    if (c.down) { c.downT -= dt; if (c.downT <= 0) { c.down = false; c.hp = c.maxHp * 0.5; } continue; }
    const C = A.COMP[c.cid];
    const foe = CB.monsNear(c.x, c.y, 8).filter((e) => e.alert && (!e.def.invis || e.revealed > 0)).sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0];
    let tx = p.x - 1.2 * (p.face || 1), ty = p.y + 1.2;
    if (foe) { const d = Math.hypot(foe.x - c.x, foe.y - c.y); if (d > C.range) { tx = foe.x; ty = foe.y; } else { tx = c.x; ty = c.y; c.face = foe.x - foe.y > c.x - c.y ? 1 : -1; c.atkCd -= dt; if (c.atkCd <= 0) { c.atkCd = C.role === 'tank' ? 1.3 : 1.6; c.atkT = 0.3; const dmg = Math.round(A.stats().ar * (C.role === 'tank' ? 0.55 : 0.45)); if (C.role === 'tank') { CB.applyDmg(foe, dmg, 'infra', { small: 1 }); CB.buildup(foe, 'infra', 0, {}); foe.tauntBy = c; } else { const ang = Math.atan2(foe.y - c.y, foe.x - c.x); CB.proj({ x: c.x, y: c.y, vx: Math.cos(ang) * 10, vy: Math.sin(ang) * 10, el: 'ultra', life: 0.8, onHit: (e) => { CB.applyDmg(e, dmg, 'ultra', { small: 1 }); CB.buildup(e, 'ultra', 0, {}); } }); } } } if (foe.def.orth) CB.bark('orth'); }
    const dx = tx - c.x, dy = ty - c.y, l = Math.hypot(dx, dy);
    if (l > 0.4) { const sp = l > 6 ? 7 : 4.2; A.moveEnt(c, (dx / l) * sp * dt, (dy / l) * sp * dt); c.moving = true; c.face = dx - dy > 0 ? 1 : -1; if (l > 14) { c.x = p.x; c.y = p.y + 1; } } else c.moving = false;
    // Lyra support: periodic heal; Vaelen guards at low HP
    if (C.role === 'support') { c.healCd -= dt; if (c.healCd <= 0 && p.hp < p.maxHp * 0.6) { c.healCd = 20; A.player.heal(p.maxHp * 0.15); A.fx.ring(p.x, p.y, 1.5, '#3aa8ff', 0.5); A.audio.chord([392, 494, 587], 0.8, 'sine', 0.03); } if (G.combatT > 0 && Math.random() < dt * 0.006 && !A.S.flags.lyraDrops) { CB.bark('hallucinate'); c.atkCd = 4; } }
    if (C.role === 'tank' && p.hp < p.maxHp * 0.2 && (c.guardCd || 0) < A.now()) { c.guardCd = A.now() + 20000; c.x = p.x + 0.6; c.y = p.y - 0.6; p.shield = Math.max(p.shield || 0, p.maxHp * 0.15); CB.bark('lowhp'); A.audio.clang(); }
  }
  // combat start bark
  if (G.combatT > 0 && !G.wasCombat) CB.bark('start');
  G.wasCombat = G.combatT > 0;
};
})();
