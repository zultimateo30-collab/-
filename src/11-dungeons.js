// =====================================================================
// DUNGEONS & BOSSES — Purging Chimes & sound shadow, steam vents, anechoic
// cells, Chime-Mirror / Tri-Tone / Tuning-Pitcher puzzles, levitating
// platforms, Mia (branching), Organ-Strider (pipes), Gorgoroth (3-phase
// mounted hunt), Aurelius (3-phase), Infinite Echo Spire (Keystone/affixes)
// =====================================================================
(() => {
const A = window.A, U = A.ui, IT = A.items;
const S = () => A.S, G = () => A.G;
const D = (A.dungeon = {});
const B = (A.bosses = {});
const flag = (k) => { S().flags[k] = true; A.emit('flag', k); };

D.exitOf = (id) => ({ mine: 'mining', caldera: 'steppes', tower1: 'precinct', tower2: 'precinct', tower3: 'precinct', tower4: 'precinct', spire: 'camp', colosseum: 'camp', ending: 'camp' }[id] || 'camp');
D.onEnter = (m) => {
  const g = G(); g.purgeT = 0; g.purgeWarn = 0; g.triTone = []; g.pitchers = g.pitchers && m.id === 'mine' ? g.pitchers : [0, 0, 0]; g.doorOpen = g.doorOpen || {}; g.safeGlow = false; g.dissolved = null; g.bossPhase3 = false; g.ks = null;
  if (m.mirror) { m.mirror.mirrors[0].s = '/'; m.mirror.mirrors[1].s = '/'; m.mirror.mirrors[2].s = '\\'; m.mirror.solved = !!S().flags.mirror_solved; }
  if (m.id === 'mine' && S().flags.pitcher_solved) g.doorOpen.pitcher = true;
  if (m.id === 'spire') D.keystoneStart(m);
  if (m.def.drone) { A.audio.drone(true); } else A.audio.drone(false);
  if (m.id === 'tower4' && !S().flags.aurelius_intro) { S().flags.aurelius_intro = 1; setTimeout(() => U.talk([
    { who: 'สังฆราชออเรเลียส', por: 'aurelius', text: '(ออเรเลียสค่อย ๆ ลืมตาขึ้นจากใต้หน้ากากทองคำ เสียงของเขาไม่ได้ออกจากปาก แต่ดังก้องจากระฆังยักษ์ด้านบน ทุ้มลึก และสะท้อนซ้อนกันนับร้อยเสียง)' },
    { who: 'สังฆราชออเรเลียส', por: 'aurelius', text: '"เจ้าได้ยินไหม... เสียงความเงียบที่น่ารังเกียจในใจของเจ้า? ความเงียบที่เต็มไปด้วยความสงสัย ความเห็นแก่ตัว และความสับสนอลหม่าน มนุษย์เราทนทุกข์มาสามร้อยปีเพียงเพราะเราเปล่งเสียงไม่พร้อมกัน..."' },
    { who: 'สังฆราชออเรเลียส', por: 'aurelius', text: '(เขายกไม้บาตองเหล็กชี้ตรงมาที่หัวใจของคุณ ปลายไม้เปล่งแสงไอเคอร์สีฟ้าสว่างจ้า) "อย่ากลัวไปเลยเด็กน้อย ข้าจะไม่ฆ่าเจ้า... ข้าเพียงแค่จะจัดระเบียบกระดูกทุกชิ้น เส้นเลือดทุกสาย และเจตจำนงของเจ้าใหม่ ให้กลายเป็นตัวโน้ตที่สมบูรณ์แบบในบทเพลงสรรเสริญพระองค์... จงร่วมประสานเสียงเสียเถิด!"' }
  ]), 600); }
  if (m.id === 'caldera' && !S().activeMount) setTimeout(() => U.toast('⚠ ต้องขี่สัตว์พาหนะ (R) เพื่อข้ามบึงเดือด — คุยกับเคลแกนที่ทางเข้า', 'bad'), 800);
  if (m.id === 'ending') setTimeout(() => A.story.ending(), 800);
};
D.liftOpen = (o) => { if (o.need === 'tuning_key_c') return IT.has('tuning_key_c') || S().flags.tower1_lift; if (o.need === 'mirror') return !!S().flags.mirror_solved; if (o.need === 'tritone') return !!S().flags.tritone_solved; return true; };
D.useLift = (o) => { if (!D.liftOpen(o)) { U.toast('🔒 ' + o.label, 'bad'); return; } if (o.need === 'tuning_key_c') S().flags.tower1_lift = 1; A.audio.tone(110, 1.2, 'sawtooth', 0.04, 0, 220); A.game.travel(o.to); };
D.onDeath = () => { const g = G(); if (g.ks && !g.ks.done) { g.ks.deaths++; g.ks.penalty += A.CFG.keystone.death; U.toast(`💀 −${A.CFG.keystone.death} วินาที (Keystone Death Penalty)`, 'bad'); } return false; };

// ------------------------------------------------------------------ per-frame dungeon logic
D.update = (dt) => {
  const g = G(), m = g.map, p = g.P; if (!m) return;
  g.doorBlock = (x, y) => m.objs.some((o) => o.kind === 'door' && !(g.doorOpen && g.doorOpen[o.door]) && Math.abs(o.x - x) < 0.9 && Math.abs(o.y - y) < 0.6);
  // Purging Chimes (every 90s on floor 1, 30s in the apex) — sound shadow behind baffles
  if (m.purge && !g.cutscene) {
    const boss = g.ents.find((e) => e.kind === 'aurelius' && !e.dead); if (m.id === 'tower4' && !boss) { g.purgeWarn = 0; } else {
    g.purgeT += dt; const per = m.id === 'tower4' && boss ? (boss.phase === 1 ? 18 : boss.phase === 2 ? 14 : 10) : m.purge.period; const left = per - g.purgeT;
    if (left <= m.purge.warn && left > 0) { g.purgeWarn = 1 - left / m.purge.warn; if (Math.random() < dt * (4 + g.purgeWarn * 14)) A.audio.tone(900 + g.purgeWarn * 900, 0.03, 'square', 0.015); if (!g.purgeToast) { g.purgeToast = 1; U.toast('⚙️ เสียงฟันเฟืองหมุนเร็วขึ้น — ค้อนกำลังง้าง! หลบหลังเสาหินซับเสียง', 'bad'); } }
    if (left <= 0) { g.purgeT = 0; g.purgeWarn = 0; g.purgeToast = 0; D.purgeStrike(m); } }
  }
  // Tower 3 levitating platforms: fall if standing on a sunk platform
  if ((m.flagAt(p.x, p.y) & 4) && !A.world.platformUp(m, Math.floor(p.x), Math.floor(p.y)) && !p.dead) { p.hp -= p.maxHp * 0.15; A.fx.burst(p.x, p.y, '#7dd3fc', 20); U.toast('แท่นลอยจมลง — ร่วงสู่ชั้นล่าง!', 'bad'); p.x = m.entry[0]; p.y = m.entry[1]; if (p.hp <= 0) A.player.die(); }
  // Aurelius phase-2 floor dissolution
  if (g.dissolved && !p.dead) { const i = Math.floor(p.y) * m.w + Math.floor(p.x); if (g.dissolved[i] && (g.dissolveT || 0) <= 0) { g.dissolveT = 1; A.player.hurt(p.maxHp * 0.3, 'true', { noVar: 1 }); U.toast('พื้นสลายตัวตามคลื่นความถี่ — ยืนบนแผ่นหินเรืองแสงสีฟ้า!', 'bad'); } g.dissolveT = Math.max(0, (g.dissolveT || 0) - dt); }
  if (g.ks) D.keystoneTick(dt);
};
D.inShadow = (m, x, y) => {
  const [bx, by] = m.bellCenter; const dx = x - bx, dy = y - by, L = Math.hypot(dx, dy);
  if (G().forkShield && Math.hypot(x - G().forkShield.x, y - G().forkShield.y) < 2.6) return true;
  if (G().bossPhase3) return false;
  for (const b of m.props) { if (!b.baffle) continue; const ex = b.x - bx, ey = b.y - by; const t = (ex * dx + ey * dy) / (L * L); if (t <= 0 || t >= 1) continue; const px = bx + dx * t, py = by + dy * t; if (Math.hypot(px - b.x, py - b.y) < 0.85) return true; }
  return false;
};
D.purgeStrike = (m) => {
  const g = G(), p = g.P; const [bx, by] = m.bellCenter;
  A.audio.bell(58.27, 0.14); A.audio.tone(58.27, 2.5, 'sawtooth', 0.06); A.fx.flash('#fff7d6', 0.45); A.fx.shake(14); A.fx.ring(bx, by, 30, '#fde68a', 1.2, { w: 14 });
  g.ents.forEach((e) => { if (e.type === 'mon' && !e.dead && !e.def.boss) { e.status.stun = 3; A.fx.num(e.x, e.y, 'ถูกล้างจิต', '#fde68a', { small: 1 }); } });
  if (D.inShadow(m, p.x, p.y)) { A.fx.num(p.x, p.y, 'SOUND SHADOW', '#7dd3fc', { force: 1, z: 70 }); U.toast('🛡️ อยู่ในเงาเสียง — ปลอดภัย! จุดอ่อนศัตรูเปิดออก', 'good'); g.ents.forEach((e) => { if (e.type === 'mon' && !e.dead) e.status.shatter = 6; }); return; }
  const mult = S().flags.lead_plugs ? 0.4 : 0.8; A.player.hurt(p.maxHp * mult, 'true', { noVar: 1, src: 'purge' }); p.status.silence = 6; S().flags.tinnitus = Date.now() + 6000;
  U.toast(`🔔 THE PURGING CHORD — โดนคลื่นกระแทก ${Math.round(mult * 100)}% HP + Soul-Deafness`, 'bad');
};
// ------------------------------------------------------------------ puzzles
D.pitcher = (o) => {
  const g = G(); if (g.doorOpen.pitcher) return U.toast('ประตูเปิดแล้ว');
  g.pitchers[o.idx] = (g.pitchers[o.idx] + 1) % 4; const f = [196, 261.6, 329.6, 392][g.pitchers[o.idx]]; A.audio.tone(f, 0.8, 'sine', 0.06); A.audio.tone(f * 2, 0.5, 'sine', 0.02);
  if (g.pitchers[0] === 0 && g.pitchers[1] === 1 && g.pitchers[2] === 2) { g.doorOpen.pitcher = true; flag('pitcher_solved'); A.audio.chord([196, 261.6, 329.6], 2, 'sine', 0.05); U.toast('🎶 เพลงกล่อมของพ่อ — ต่ำ·กลาง·สูง ประตูผนึกเสียงเปิดออก', 'gold'); }
  else U.toast(`ระดับเสียงโอ่ง: ${g.pitchers.map((x) => ['ต่ำ', 'กลาง', 'สูง', 'สุด'][x]).join(' · ')}`);
};
D.mirrorToggle = (o) => { const m = G().map; const mi = m.mirror.mirrors[o.idx]; mi.s = mi.s === '/' ? '\\' : '/'; A.audio.clink(); D.traceBeam(m); };
D.traceBeam = (m) => {
  const M = m.mirror; if (!M) return []; let [x, y] = M.emit, [dx, dy] = M.dir, el = M.el; const pts = [[x + 0.5, y + 0.5]];
  for (let k = 0; k < 80; k++) { x += dx; y += dy; const mi = M.mirrors.find((q) => q.x === x && q.y === y); if (mi) { pts.push([x + 0.5, y + 0.5]); [dx, dy] = mi.s === '/' ? [-dy, -dx] : [dy, dx]; continue; } if (M.filter.x === x && M.filter.y === y) { el = M.filter.to; pts.push([x + 0.5, y + 0.5]); } if (M.lock.x === x && M.lock.y === y) { pts.push([x + 0.5, y + 0.5]); if (el === M.lock.need && !M.solved) { M.solved = true; flag('mirror_solved'); A.audio.chord([110, 165, 220], 2, 'sawtooth', 0.04); U.toast('💎 ผลึกรับคลื่นสั่นพ้องด้วย Infrasound — ลิฟต์ปลดล็อก!', 'gold'); } break; } if (A.TILES[m.t[y * m.w + x]].solid) { pts.push([x + 0.5, y + 0.5]); break; } }
  M.pts = pts; M.endEl = el; return pts;
};
D.drawMirrorBeam = (c) => { const M = G().map.mirror; if (!M) return; if (!M.pts) D.traceBeam(G().map); c.save(); c.lineWidth = 3; c.shadowBlur = 12; let el = M.el; c.beginPath(); M.pts.forEach(([x, y], i) => { const [px, py] = A.isoPx(x, y); if (!i) c.moveTo(px, py - 14); else c.lineTo(px, py - 14); }); c.strokeStyle = M.solved ? '#ff7a3d' : '#3aa8ff'; c.shadowColor = c.strokeStyle; c.globalAlpha = 0.6 + Math.sin(performance.now() / 120) * 0.2; c.stroke(); c.restore(); };
D.fork3 = (o) => {
  const g = G(); if (S().flags.tritone_solved) return U.toast('ประตูสามคอร์ดเปิดแล้ว');
  const f = { C: 261.6, E: 329.6, G: 392 }[o.note]; A.audio.tone(f, 1.6, 'sine', 0.07); A.audio.tone(f * 2, 1, 'sine', 0.02); A.fx.ring(o.x, o.y, 1.5, '#facc15', 0.6);
  const want = [0, 1, 2]; g.triTone.push(o.idx);
  if (g.triTone[g.triTone.length - 1] !== want[g.triTone.length - 1]) { g.triTone = []; A.audio.tone(140, 0.4, 'sawtooth', 0.05); U.toast('คอร์ดเพี้ยน — ส้อมเสียงทั้งสามหยุดสั่น', 'bad'); return; }
  if (g.triTone.length === 3) { flag('tritone_solved'); A.audio.chord([261.6, 329.6, 392], 2.5, 'triangle', 0.07); U.toast('🎼 ROOT – MAJOR THIRD – PERFECT FIFTH · ประตูสามคอร์ดเปิดออก!', 'gold'); }
};
D.bigFork = (o) => { if (o.used) return; o.used = true; G().forkShield = { x: o.x, y: o.y, t: 9 }; A.fx.ring(o.x, o.y, 2.6, '#facc15', 1, { w: 6 }); A.audio.bell(523, 0.06); U.toast('🛡️ ปักส้อมเสียงยักษ์ — ม่านเสียงป้องกันชั่วคราว 9 วิ', 'good'); const tick = setInterval(() => { const fs = G().forkShield; if (!fs) return clearInterval(tick); fs.t -= 0.5; A.fx.ring(fs.x, fs.y, 2.6, '#fde68a', 0.5, { w: 2 }); if (fs.t <= 0) { G().forkShield = null; clearInterval(tick); } }, 500); };

// ------------------------------------------------------------------ boss: Rusting Organ-Strider (field boss / world boss)
B.organ_strider = (e, dt) => {
  const p = G().P; e.legs = [[-1.4, -1.4], [1.4, -1.4], [-1.4, 1.4], [1.4, 1.4]].map(([a, b]) => [e.x + a, e.y + b]);
  if (!e.pipeShield) { e.vulnT -= dt; if (e.vulnT <= 0) { e.pipeShield = true; e.pipesPlugged = 0; U.toast('ท่อออร์แกนแรงดันสูงระเบิดเปิดอีกครั้ง!', 'bad'); A.fx.ring(e.x, e.y, 6, '#ff7a3d', 0.8); } }
  if (e.alert && Math.random() < dt * 0.4) A.audio.tone(55 + Math.random() * 20, 0.8, 'sawtooth', 0.03);
};
D.plugPipe = (e) => {
  if (!e.pipeShield) return U.toast('ท่อทั้งหมดถูกอุดแล้ว — โจมตีเลย!', 'good');
  const g = G(); if (g.climbing) return; g.climbing = true; const p = g.P; U.castBar('🧗 ปีนขาเพื่ออุดท่อเสียง...', 1.4, () => { g.climbing = false; if (Math.hypot(p.x - e.x, p.y - e.y) > 3.2 || e.dead) return U.toast('ร่วงลงจากขา!', 'bad'); e.pipesPlugged++; A.audio.clang(); A.fx.burst(p.x, p.y, '#a16207', 16); U.toast(`🔩 อุดท่อเสียง ${e.pipesPlugged}/4`, 'gold'); if (e.pipesPlugged >= 4) { e.pipeShield = false; e.vulnT = 22; e.status.stun = 4; A.fx.flash('#fde68a', 0.3); U.toast('💥 ท่อทั้งหมดถูกอุด! ยักษ์ออร์แกนเสียสมดุล — โจมตี 22 วินาที', 'gold'); } }, () => (g.climbing = false));
};
// ------------------------------------------------------------------ boss: Mia, The Crying Bell (branching)
B.mia = (e, dt) => {
  const g = G();
  if (!e.lullabyT) e.lullabyT = 0; e.lullabyT += dt; if (e.lullabyT > 3 && e.alert) { e.lullabyT = 0; const notes = [392, 330, 349, 294, 330]; notes.forEach((f, i) => A.audio.tone(f, 0.5, 'sine', 0.03, i * 0.35)); }
  if (e.hp <= e.maxHp * 0.1 && !e.choiceShown) {
    e.choiceShown = true; e.hp = e.maxHp * 0.1; e.status.stun = 99; e.cur = null; A.fx.ring(e.x, e.y, 3, '#3aa8ff', 1); A.audio.bell(311, 0.08);
    U.talk([{ who: 'มีอา ระฆังร่ำไห้', por: 'mia', text: '(มีอาล้มลง ระฆังในอกเริ่มสั่นสะเทือนจะระเบิด เสียงเพลงกล่อมเด็กแตกพร่า... "พ่อ... หนาว...")', timer: 30, onTimeout: () => miaOutcome(e, 'T'), choices: [
      { t: '⚔️ A: ดับเสียงทรมาน (Sever the Chord) — ทำลายระฆังและปลิดชีพมีอา', fn: () => miaOutcome(e, 'A'), end: 1 },
      { t: '🎶 B: ขับกล่อมและชำระล้าง (Harmonic Cleansing) — เคาะส้อมเสียงทวนจังหวะเพลงกล่อม', fn: () => miaCleanse(e), end: 1 },
      { t: '⛓️ C: ตีแผ่ความจริง (Expose the Guilt) — มัดมีอาไว้ นำหลักฐานไปแจ้งผู้คุมเหมือง', fn: () => miaOutcome(e, 'C'), end: 1 }] }]);
  }
};
function miaCleanse(e) {
  U.minigame('ขับกล่อมและชำระล้าง', 'เพลงกล่อมของมีอาเล่น 5 โน้ต — กด <kbd>Space</kbd> <b>ระหว่าง</b>โน้ต (ทวนจังหวะ) อย่างน้อย 4 ครั้งเพื่อล้างความถี่', (api) => {
    let t = 0, hits = 0, done = false; const per = 0.8; const notes = [392, 330, 349, 294, 330]; let played = -1;
    api.onKey((ev, d) => { if (!d || ev.code !== 'Space' || done) return; const ph = (t % per) / per; if (ph > 0.35 && ph < 0.65) { hits++; A.audio.tone(523, 0.2, 'triangle', 0.04); } else A.audio.tone(150, 0.15, 'square', 0.03); });
    return (dt) => { t += dt; const k = Math.floor(t / per); if (k !== played && k < 5) { played = k; A.audio.tone(notes[k], 0.5, 'sine', 0.05); } const g = api.ctx; g.fillStyle = '#04101c'; g.fillRect(0, 0, 600, 280); const ph = (t % per) / per; g.fillStyle = ph > 0.35 && ph < 0.65 ? '#3aa8ff' : '#1e3a5f'; g.beginPath(); g.arc(300, 130, 30 + Math.sin(ph * Math.PI) * 50, 0, 7); g.fill(); g.fillStyle = '#e0f2fe'; g.font = '700 18px Chakra Petch'; g.fillText(`ทวนจังหวะสำเร็จ ${hits}/4`, 220, 250);
      if (t > per * 5.4 && !done) { done = true; api.close(); if (hits >= 4) miaOutcome(e, 'B'); else { U.toast('จังหวะไม่ตรง — ระฆังในอกมีอาระเบิด!', 'bad'); miaOutcome(e, 'T'); } } };
  });
}
function miaOutcome(e, k) {
  const s = S(); flag('mia_resolved'); s.flags['mia_' + k] = 1; e.status = {};
  if (k === 'A' || k === 'T') { if (k === 'T') { A.player.hurt(G().P.maxHp * 0.6, 'true', { noVar: 1 }); A.fx.flash('#fff', 0.6); } A.combat.kill(e); IT.add('mia_heartstone', 1); IT.add('heart_core', 1); s.flags.thomas_gone = 1; U.talk([{ who: '— คืนนั้น —', emoji: '🕯️', text: 'มีอาสลายไปอย่างสงบ คุณนำผลึกเลือดกลับไปให้โทมัส... เมื่อเขารู้ว่าคุณรู้ความจริง เขากินยาพิษจบชีวิตด้วยความละอายใจในคืนนั้น ร้านของโทมัสปิดถาวร\n(ได้รับ Mia\'s Heartstone — นำไปให้เวเลนหลอมคาตานะ Heartstone Requiem)' }]); }
  else if (k === 'B') { e.noReward = false; A.combat.kill(e, true); IT.add('r_lullaby', 1); s.flags.mia_B = 1; A.audio.chord([392, 494, 587, 784], 3, 'sine', 0.05); U.talk([{ who: 'วิญญาณของมีอา', por: 'mia', emoji: '👻', text: '(ระฆังหลุดออกจากร่าง มีอากลายเป็นวิญญาณผลึกบริสุทธิ์) "บอกพ่อว่า... หนูให้อภัยแล้ว"' }, { who: '— ต่อมา —', emoji: '🙏', text: 'โทมัสสำนึกผิด ทุบค้อนตีอาวุธทิ้ง และบวชเป็นนักบวชสันโดษที่แคมป์ ให้บริการ "ล้างคำสาปอุปกรณ์" ฟรีตลอดทั้งเกม\n(ได้รับเครื่องราง Lullaby of the Depths)' }]); s.flags.thomas_gone = 1; }
  else if (k === 'C') { e.noReward = true; e.dead = true; e.deadT = 0; A.ui.bossBar(null); IT.add('heart_core', 1); s.flags.thomas_gone = 1; A.story.giveTitle('mine_guardian'); U.talk([{ who: '— หลักฐาน —', emoji: '⛓️', text: 'คุณมัดมีอาไว้โดยไม่ทำร้าย นำสมุดบันทึกไปแจ้งผู้คุมเหมือง โทมัสถูกจับขังคุกใต้ดิน มีอาถูกส่งไปศูนย์บำบัดเสียง แต่จิตใจกลายเป็นคนบ้าใบ้ตลอดกาล\n(ฉายา «ผู้พิทักษ์แห่งเหมือง»: ซื้อแร่ตีบวกลด 30% · ปลดล็อกเควสต์สืบสวนเครือข่ายค้ามนุษย์ของเจ้าหนี้)' }], () => A.story.start('s_ledger')); }
  A.player.gainExp(1800); A.addGold(400); A.ui.bossBar(null);
}
A.on('kill', (e) => { if (e.kind === 'drifter_cutthroat' && A.story.step('s_ledger') && A.story.step('s_ledger').k === 'item' && Math.random() < 0.4) IT.dropItem(e.x, e.y, 'debt_ledger', 1); if (e.kind === 'organ_strider') { if (!IT.has('frag_root') && S().quests.m2 && !S().quests.m2.done) IT.dropItem(e.x, e.y, 'frag_root', 1); A.story.giveTitle('titan_slayer'); } if (e.kind === 'aurelius') D.aureliusDown(e); });

// ------------------------------------------------------------------ boss: High Patriarch Aurelius
B.aurelius = (e, dt) => {
  const g = G(), m = g.map, f = e.hp / e.maxHp;
  if (e.phase === 1 && f < 0.66) { e.phase = 2; U.toast('🎼 เฟส 2: CRESCENDO — พื้นสลายตัว ยืนบนแผ่นหินเรืองแสง!', 'bad'); g.safeGlow = true; g.dissolved = new Uint8Array(m.w * m.h); A.audio.chord([233, 311, 392], 2, 'sawtooth', 0.04); }
  if (e.phase === 2) { e.dissT = (e.dissT || 0) - dt; if (e.dissT <= 0) { e.dissT = 9; g.dissolved.fill(0); for (let i = 0; i < m.w * m.h; i++) if (m.t[i] === A.T.FLOOR && !(m.flag[i] & 8) && Math.random() < 0.55) g.dissolved[i] = 1; U.toast('พื้นห้องเริ่มสลายตามคลื่นความถี่!', 'bad'); } }
  if (e.phase === 2 && f < 0.33) { e.phase = 3; g.bossPhase3 = true; g.dissolved = null; g.safeGlow = false; e.armorMul = 0.7; U.toast('💔 เฟส 3: DISSONANT REQUIEM — เสาซับเสียงแตก! ปักส้อมเสียงยักษ์บนพื้นเพื่อสร้างม่านเสียง แล้วพุ่งโจมตีหัวใจผลึก', 'bad'); A.fx.shake(14); }
  if (e.phase === 3 && Math.random() < dt * 3) A.fx.part(e.x, e.y, { col: '#c4b5fd', vz: 40, z: 60, life: 0.8, vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 3 });
  // pendulum sway: keep near bell
  const [bx, by] = m.bellCenter; e.x = bx + Math.sin(performance.now() / (e.phase === 3 ? 500 : 1400)) * 3; e.y = by + Math.cos(performance.now() / 2100) * 1.2;
};
D.aureliusDown = (e) => {
  const g = G(); g.safeGlow = false; g.dissolved = null; g.bossPhase3 = false; A.ui.bossBar(null);
  IT.add('frag_fifth', 1); A.story.giveTitle('bell_breaker'); flag('aurelius_dead');
  U.talk([{ who: 'สังฆราชออเรเลียส', por: 'aurelius', text: '"เจ้า... ปลดปล่อยความเงียบตามธรรมชาติ... แต่ความเงียบนั้นคือประตู... คลื่นรบกวนโบราณใต้พิภพ... จะตื่น..."' }, { who: 'มหาระฆัง', emoji: '🔔', text: 'มหาระฆังที่สร้างจากกระดูกเทพเอเวียมแตกร้าวเป็นทาง ชิ้นส่วนแตรบรรพกาล (Fifth) หลุดออกมาจากโซ่ยึด' }]);
};
// ------------------------------------------------------------------ boss: Gorgoroth, The Submerged Cauldron
B.gorgoroth = (e, dt) => {
  const g = G(), m = g.map, p = g.P, f = e.hp / e.maxHp; const [cx, cy] = m.bogCenter;
  if (!e.started) { if (Math.hypot(p.x - cx, p.y - cy) < 18 && g.mounted) { e.started = true; e.alert = true; U.toast('🌋 เฟส 1: THE SKIMMING CHASE — ควบขนานไปกับแนวกระดูกสันหลัง สะสมความเร็วสูงสุด แล้วกด H ยิงฉมวกใส่รอยแตกโคนหาง', 'bad'); } else { e.cur = null; return; } }
  e.atkCd = Math.max(e.atkCd, e.phase === 1 ? 99 : e.atkCd);
  if (e.phase === 1) {
    e.orbit += dt * (e.submerged ? 0.32 : 0); if (e.submerged) { e.x = cx + Math.cos(e.orbit) * 12; e.y = cy + Math.sin(e.orbit) * 12; e.face = -Math.sin(e.orbit) - Math.cos(e.orbit) > 0 ? 1 : -1; if (Math.random() < dt * 8) A.fx.part(e.x, e.y, { col: '#fb923c', vz: 50, z: 0, life: 0.5 }); }
    else { e.surfT -= dt; if (e.surfT <= 0) { e.submerged = true; e.seams = 0; U.toast('โกกอร์กอนดำดิ่งกลับลงใต้โคลน', 'bad'); } }
    if (f < 0.66) { e.phase = 2; e.submerged = false; e.x = cx; e.y = cy; e.atkCd = 1; U.toast('🌋 เฟส 2: THERMAL CATACLYSM — ระวังสึนามิโคลนเดือด! ขึ้นเกาะหินบะซอลต์ หรือควบสวนคลื่น (Shift)', 'bad'); A.fx.shake(12); }
  } else {
    e.x = A.lerp(e.x, cx, dt); e.y = A.lerp(e.y, cy, dt);
    if (e.phase === 2) { if (!e.ventT) e.ventT = 0; if (e.ventOpen > 0) { e.ventOpen -= dt; if (e.ventOpen <= 0) { e.vents = e.vents.map((v, i) => (e.ventsBroken && e.ventsBroken[i] ? 0 : 1)); } } if (f < 0.33 || (e.ventsBroken && e.ventsBroken.filter(Boolean).length >= 4)) { e.phase = 3; e.armorMul = 0.5; U.toast('💔 เฟส 3: THE RESONANT BREACH — กระดองแตกละเอียด! หัวใจไอเคอร์เดือดเปิดออก · ระวังหางกวาด (ทำลายความเสถียรอาน)', 'bad'); A.fx.shake(14); } }
  }
};
A.on('beat', () => {}); // placeholder hook for rhythm-synced bosses
D.harpoonHit = (e) => {
  if (e.kind !== 'gorgoroth') return false; const lc = A.life.cadenceTier();
  if (e.phase === 1 && e.submerged) { if (lc < 2) { U.toast('ความเร็วยังไม่ถึง Kinetic Cadence สูงสุด — ฉมวกไม่เกาะ', 'bad'); return true; } e.seams++; A.audio.clang(); A.fx.burst(e.x, e.y, '#facc15', 20); U.toast(`🔱 ฉมวกล็อกรอยแตกผลึก ${e.seams}/2`, 'gold'); if (e.seams >= 2) { e.submerged = false; e.surfT = 14; e.status.stun = 3; A.fx.shake(10); A.combat.applyDmg(e, Math.round(e.maxHp * 0.04), 'infra', { crit: 1 }); U.toast('⚓ ดีดสายรอก! โกกอร์กอนหมุนคว้างและลอยขึ้น เผยกระดองส่วนบน — โจมตีเลย!', 'gold'); } return true; }
  return false;
};
D.gorgVentHit = (e) => { // after tsunami: vents open; mounted pass-through breaks them
  if (e.kind !== 'gorgoroth' || e.phase !== 2 || !(e.ventOpen > 0)) return false;
  e.ventsBroken = e.ventsBroken || [0, 0, 0, 0]; const i = e.ventsBroken.findIndex((v) => !v); if (i < 0) return false;
  e.ventsBroken[i] = 1; e.vents[i] = 0; e.armorMul = Math.max(0.5, 1 - e.ventsBroken.filter(Boolean).length * 0.125); A.combat.applyDmg(e, Math.round(e.maxHp * 0.05), 'infra', { crit: 1 }); A.audio.crack(); U.toast(`♨️ แทงสวนท่อระบายความดัน ${e.ventsBroken.filter(Boolean).length}/4 — หม้อต้มสะท้อนกลับ! เกราะ −12.5%`, 'gold'); return true;
};
A.on('bossAttack', () => {});
// tsunami end → vents open window
const _impact = A.combat.monImpact; A.combat.monImpact = (e, a) => { _impact(e, a); if (e.kind === 'gorgoroth' && a.wave) { e.ventOpen = 9; e.vents = e.vents.map((v, i) => (e.ventsBroken && e.ventsBroken[i] ? 0 : 0)); U.toast('ช่องระบายความดัน 4 ช่องบนหลังเปิดพ่นไอร้อน — ควบโฉบผ่านแล้วแทงสวน!', 'gold'); } };
A.on('kill', (e) => { if (e.kind !== 'gorgoroth') return; gorgCrossroads(e); });
function gorgCrossroads(e) {
  const s = S(); A.ui.bossBar(null);
  setTimeout(() => U.talk([
    { who: '— โกกอร์กอนล้มลง —', emoji: '🌋', text: '(มันล้มฟุบกลางแอ่งโคลน ส่งเสียงครวญครางแผ่วเบาเหมือนกระดิ่งลมที่แตกหัก แกนหัวใจส่องแสงกะพริบอย่างอ่อนแรง เรือเหาะของนิกายร่อนลงมาเหนือแอ่งน้ำ ขณะที่เคลแกนขี่ไคติน-สไตรเดอร์ลุยโคลนเข้ามาอีกฝั่ง)' },
    { who: 'ผู้การวัลธอร์', por: 'valthor', text: '"ถอยออกมา นักล่า! สัตว์ร้ายตัวนี้คือสมบัติของศาสนจักร แกนเตาหลอมในอกของมันจะให้กำเนิดพลังงานแก่หอระฆังที่สาม ส่งแกนของมันมาให้เรา แล้วชื่อของเจ้าจะได้รับการสลักลงบนแผ่นทองเหลืองแห่งผู้ภักดี!"' },
    { who: 'พรานเฒ่าเคลแกน', por: 'kelgan', text: '"อย่าฟังเสียงลวงตาของพวกมัน! เจ้าสัตว์ตัวนี้ทนทุกข์มาสามร้อยปีเพราะเศษเหล็กของพวกมันที่ฝังอยู่ในเนื้อ... หากเจ้ากระชากหัวใจมันออกมา บึงแห่งนี้จะระเบิดและแผดเผาผู้บริสุทธิ์นับพัน จงใช้ส้อมเสียงเทียบคลื่นบริสุทธิ์ ปลดปล่อยวิญญาณของมันคืนสู่ผืนดินเถิด!"', choices: [
      { t: '⛪ A: ชำแหละแกนส่งศาสนจักร', fn: () => gorgEnd('A') }, { t: '🎶 B: ขับกล่อมและดับความเจ็บปวด', fn: () => gorgEnd('B') }, { t: '🖤 C: ระเบิดแกนแล้วสกัดเลือดดำ (ขายสมาพันธ์คนไร้คลื่น)', fn: () => gorgEnd('C') }] }
  ]), 900);
}
function gorgEnd(k) {
  const s = S(); s.flags['gorg_' + k] = 1; flag('gorg_done'); IT.add('frag_third', 1);
  ['basalt_frag', 'basalt_frag', 'basalt_frag', 'basalt_frag', 'vent_valve', 'vent_valve', 'silt_tooth', 'silt_tooth', 'steam_pipe', 'steam_pipe'].forEach((i) => IT.add(i, 1, { silent: true }));
  IT.add(A.pick(['core_piston', 'tail_spike']), 1); IT.add('sinkhole_core', 1, { silent: true });
  if (k === 'A') { A.addGold(15000); IT.add('t_orth_engine', 1); s.rep.orth += 500; s.rep.chitin -= 300; s.flags.kelgan_hostile = 1; A.story.giveTitle('loyal_brass'); U.talk([{ who: '— ผลลัพธ์ —', emoji: '⛪', text: 'ศาสนจักรได้พลังงานไปสร้างหอระฆังใหม่ ค่ายผู้อพยพถูกขับไล่ เคลแกนตัดขาดความเป็นมิตรกับคุณ\n(+15,000 🪙 · อาน Orthodoxy Heavy Engine-Saddle · ชื่อเสียงนิกาย +500)' }]); }
  if (k === 'B') { IT.add('r_gorg_tear', 1); A.life.giveMount('tortoise', 'Cauldron Jr.'); s.rep.chitin += 500; A.story.giveTitle('calm_brother'); U.talk([{ who: '— ผลลัพธ์ —', emoji: '🎶', text: 'คุณเคาะส้อมเสียงถอนเศษระฆังออกจากหลังมัน โกกอร์กอนสลายร่างเป็นผลึกแร่บริสุทธิ์ บึงเดือดสงบลงกลายเป็นทะเลสาบผลึก เคลแกนยกย่องคุณเป็น «ภราดรแห่งคลื่นสงบ»\n(เครื่องรางตำนาน Tear of Gorgoroth · ลูกเต่าหม้อต้มในคอกแคมป์)' }]); }
  if (k === 'C') { IT.add('void_boil', 10); s.rep.drift += 500; s.flags.bmah = 1; A.story.giveTitle('void_broker'); U.talk([{ who: '— ผลลัพธ์ —', emoji: '🖤', text: 'สัตว์ของคุณเหยียบแกนจนแตก ทะเลสาบกลายเป็นเขตมลพิษถาวร สมาพันธ์คนไร้คลื่นเข้ายึดพื้นที่ตั้งตลาดมืด\n(Void-Boil Extract ×10 · ตลาดมืดประมูลปิดซองเปิดในแคมป์)' }]); }
  A.player.gainExp(18000);
}
// ------------------------------------------------------------------ Infinite Echo Spire — Keystone (Mythic+ paradigm)
const AFFIX = { 4: ['Bolstering', 'เมื่อศัตรูตาย ศัตรูรอบข้างแข็งแกร่งขึ้น 20%'], 7: ['Sanguine Ichor', 'ศัตรูทิ้งแอ่งไอเคอร์ที่ฟื้นฟูพวกเดียวกัน'], 10: ['Tyrannical', 'บอสมี HP +30% และดาเมจ +15%'], 15: ['Storm-Charged', 'คลื่นพายุระเบิดรอบตัวทุก 20 วิ'] };
D.affixes = (L) => Object.keys(AFFIX).filter((k) => L >= +k).map((k) => AFFIX[k]);
D.keystoneStart = (m) => {
  const s = S(), K = A.CFG.keystone; const L = s.keystone.level;
  G().ks = { L, t: 0, limit: K.limit, deaths: 0, penalty: 0, forces: 0, need: 0, done: false, boss: null, affix: D.affixes(L) };
  const ks = G().ks; const hpM = Math.pow(1 + K.hp, L), atkM = Math.pow(1 + K.atk, L);
  m.spawns.forEach((sp) => { if (!sp.spire) return; for (let i = 0; i < sp.n; i++) { const type = sp.boss ? 'spire_boss' : A.pick(A.SPIRE_POOL); const e = A.combat.spawnMon(type, 28 + L * 2, sp.x + (Math.random() - 0.5) * 4, sp.y + (Math.random() - 0.5) * 3, { hpMul: hpM * (sp.boss && L >= 10 ? 1.3 : 1), atkMul: atkM * (sp.boss && L >= 10 ? 1.15 : 1), noElite: 1 }); e.keystone = 1; e.hx = e.x; e.hy = e.y; if (sp.boss) ks.boss = e; else ks.need++; } sp.used = 1; });
  U.toast(`🗝️ Echo Keystone +${L} · เวลา ${K.limit} วิ · Affix: ${ks.affix.map((a) => a[0]).join(', ') || 'ไม่มี'}`, 'gold');
};
D.keystoneTick = (dt) => {
  const ks = G().ks; if (ks.done) return; ks.t += dt; const used = ks.t + ks.penalty; const left = ks.limit - used;
  const killed = G().ents.filter((e) => e.keystone && e.dead && e !== ks.boss).length; ks.forces = Math.min(100, (killed / Math.max(1, ks.need)) * 100);
  if (ks.boss) { ks.boss.timerText = `⏱ ${Math.max(0, Math.floor(left / 60))}:${String(Math.max(0, Math.floor(left % 60))).padStart(2, '0')} · Forces ${Math.round(ks.forces)}%`; if (G().bossEnt !== ks.boss && Math.hypot(ks.boss.x - G().P.x, ks.boss.y - G().P.y) < 14) A.ui.bossBar(ks.boss); }
  if (ks.affix.some((a) => a[0] === 'Storm-Charged')) { ks.storm = (ks.storm || 0) + dt; if (ks.storm > 20) { ks.storm = 0; const p = G().P; const x = p.x, y = p.y; A.fx.tele({ kind: 'circle', x, y, r: 2.6, dur: 1.2, col: '#b56cff' }); setTimeout(() => { A.fx.ring(x, y, 2.6, '#b56cff', 0.4, { w: 6 }); if (Math.hypot(G().P.x - x, G().P.y - y) < 2.6) A.player.hurt(160 * Math.pow(1.05, ks.L), 'over', {}); }, 1200); } }
  if (ks.boss && ks.boss.dead && ks.forces >= 100) { ks.done = true; const frac = used / ks.limit; const K = A.CFG.keystone; const up = frac <= K.t3 ? 3 : frac <= K.t2 ? 2 : frac <= K.t1 ? 1 : 0; const s = S(); s.keystone.best = Math.max(s.keystone.best, ks.L); s.keystone.level = Math.max(2, ks.L + (up || -1)); s.weekly.keystone = Math.max(s.weekly.keystone || 0, ks.L); const reward = 6000 + ks.L * 1500; A.addGold(reward); A.player.gainExp(3000 + ks.L * 900); IT.add('astral_dust', 2 + Math.floor(ks.L / 3)); IT.add(ks.L >= 10 ? 'mat_core' : 'mat_crystal', 2); if (Math.random() < 0.3 + ks.L * 0.02) { const pool = Object.values(A.ITEMS).filter((x) => x.type === 'weapon' && x.rarity === 'epic'); IT.add(A.pick(pool).id, 1); } if (ks.L >= 10 && up) A.story.giveTitle('spire_10'); U.talk([{ who: 'หอคอยเสียงสะท้อน', emoji: '🗝️', text: up ? `จับเวลาผ่าน! ใช้ ${Math.round(frac * 100)}% ของเวลา → กุญแจ +${up} (ระดับใหม่ +${s.keystone.level})\nรางวัล ${A.fmt(reward)} 🪙 · Astral Dust · แร่ตีบวก` : `เคลียร์ได้แต่เกินเวลา — กุญแจลดลง 1 ระดับ (+${s.keystone.level})`, choices: [{ t: 'กลับแคมป์', fn: () => A.game.travel('camp') }, { t: 'อยู่ต่อ', end: 1 }] }]); if (A.econ2) A.econ2.bpExp(800); }
  if (left <= 0 && !ks.over) { ks.over = true; U.toast('⏱ หมดเวลา! ยังเคลียร์ต่อได้แต่กุญแจจะลดระดับ', 'bad'); }
};
A.on('kill', (e) => { const ks = G().ks; if (!ks || !e.keystone) return; if (ks.affix.some((a) => a[0] === 'Bolstering')) A.combat.monsNear(e.x, e.y, 6).forEach((m) => { m.atk = Math.round(m.atk * 1.2); m.maxHp = Math.round(m.maxHp * 1.2); m.hp = Math.round(m.hp * 1.2); A.fx.ring(m.x, m.y, 0.8, '#f43f5e', 0.4); }); if (ks.affix.some((a) => a[0] === 'Sanguine Ichor')) { const pool = { x: e.x, y: e.y, t: 8 }; const iv = setInterval(() => { pool.t -= 1; A.fx.ring(pool.x, pool.y, 1.5, '#dc2626', 0.6, { w: 3 }); A.combat.monsNear(pool.x, pool.y, 1.5).forEach((m) => (m.hp = Math.min(m.maxHp, m.hp + m.maxHp * 0.05))); if (pool.t <= 0) clearInterval(iv); }, 1000); } });

// ------------------------------------------------------------------ cast bar helper
U.castBar = (txt, dur, done, cancel) => {
  const bar = A.$('castBar'); bar.classList.remove('hidden'); A.$('castTxt').textContent = txt; const p = G().P; const sx = p.x, sy = p.y; let t = 0;
  const iv = setInterval(() => { t += 0.05; A.$('castFill').style.width = Math.min(100, (t / dur) * 100) + '%'; if (Math.hypot(p.x - sx, p.y - sy) > 0.6 || p.dead) { clearInterval(iv); bar.classList.add('hidden'); U.toast('ถูกขัดจังหวะ', 'bad'); if (cancel) cancel(); return; } if (t >= dur) { clearInterval(iv); bar.classList.add('hidden'); done(); } }, 50);
};
})();
