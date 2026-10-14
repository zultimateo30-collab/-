// =====================================================================
// GEAR LOGIC — inventory, item instances, sub-stats (weighted w/o replacement),
// tuning fork sockets, refine (+1..+10), reroll w/ slot locks, salvage,
// crafting at Vaelen's forge, loot & PRD drops, consumables, loadouts
// =====================================================================
(() => {
const A = window.A, CF = A.CFG;
const IT = (A.items = {});
const S = () => A.S;
IT.cap = () => 64 + (A.S.familiars.some((f) => f.kind === 'hound' && f.active) ? 16 : 0);
IT.rarClass = (d) => (d.rarity === 'legend' ? 'LEGENDARY' : d.rarity === 'epic' ? 'EPIC' : 'MAGIC');
const SUBBED = ['weapon', 'armor', 'shield', 'relic'];
IT.mainStat = (d) => (d.type === 'weapon' ? 'FLAT_ATK' : d.type === 'relic' ? null : 'FLAT_DEF');
IT.rollSubValue = (id) => { const t = A.randi(0, 3); return { id, tier: t + 1, val: CF.substat.tiers[id][t] }; };
IT.rollNewSub = (inst) => {
  const d = A.ITEMS[inst.id]; const have = new Set((inst.subs || []).map((s) => s.id)); const main = IT.mainStat(d);
  const pool = CF.substat.pool.filter((p) => !have.has(p.id) && p.id !== main); if (!pool.length) return null;
  const pick = A.weighted(pool); const s = IT.rollSubValue(pick.id); (inst.subs = inst.subs || []).push(s); return s;
};
IT.makeInst = (id, o = {}) => {
  const d = A.ITEMS[id]; const inst = { uid: A.uid(), id, ref: 0, subs: [], bound: !!d.bound || !!o.bound };
  if (d.type === 'weapon') { inst.forks = { fund: null, harm: null, reso: null }; inst.stab = 100; inst.pf = 0; inst.rr = 0; }
  if (SUBBED.includes(d.type) && !o.noSubs) { const rc = CF.substat.rarity[IT.rarClass(d)]; let n = d.rarity === 'uncommon' ? 1 : rc.start; for (let i = 0; i < n; i++) IT.rollNewSub(inst); }
  return inst;
};
IT.isStack = (d) => d && d.stack !== false && !A.isEquip(d);
IT.count = (id) => S().inv.reduce((s, x) => s + (x.id === id ? x.n || 1 : 0), 0);
IT.has = (id, n = 1) => IT.count(id) >= n;
IT.slotsUsed = () => S().inv.length;
IT.add = (id, n = 1, o = {}) => {
  const d = A.ITEMS[id]; if (!d) { console.warn('no item', id); return null; }
  const inv = S().inv; let made = null;
  if (IT.isStack(d)) { const st = inv.find((x) => x.id === id && !x.uid); if (st) st.n += n; else { if (inv.length >= IT.cap()) { IT.overflow(id, n); return null; } inv.push({ id, n }); } }
  else for (let i = 0; i < n; i++) { if (inv.length >= IT.cap()) { IT.overflow(id, 1); break; } made = o.inst || IT.makeInst(id, o); inv.push(made); }
  if (!o.silent) { const col = A.RARITY[d.rarity].c; A.ui.toast(`${d.icon} ได้รับ <b style="color:${col}">${A.esc(d.th || d.name)}</b>${n > 1 ? ' ×' + n : ''}`, ['epic', 'legend'].includes(d.rarity) ? 'gold' : ''); if (d.rarity === 'legend') { A.audio.fanfare(); A.fx.pillar(A.G.P.x, A.G.P.y, '#f5b301', 4); } }
  if (d.type === 'quest') A.emit('questItem', id);
  A.emit('inv'); return made;
};
IT.overflow = (id, n) => { S().vault.tabs[0].push({ id, n, uid: A.uid() }); A.ui.toast('กระเป๋าเต็ม — ส่งไอเทมเข้าคลังเทพอัตโนมัติ', 'bad'); };
IT.remove = (id, n = 1) => { const inv = S().inv; for (let i = inv.length - 1; i >= 0 && n > 0; i--) { const x = inv[i]; if (x.id !== id) continue; if (x.uid && !x.n) { inv.splice(i, 1); n--; } else { const k = Math.min(n, x.n); x.n -= k; n -= k; if (x.n <= 0) inv.splice(i, 1); } } A.emit('inv'); return n <= 0; };
IT.removeInst = (inst) => { const i = S().inv.indexOf(inst); if (i >= 0) S().inv.splice(i, 1); A.emit('inv'); };
IT.findInst = (uid) => { const s = S(); return s.inv.find((x) => x.uid === uid) || Object.values(s.equip).find((x) => x && x.uid === uid) || s.relics.find((x) => x && x.uid === uid); };
IT.name = (inst) => { const d = A.ITEMS[inst.id]; return (inst.ref ? '+' + inst.ref + ' ' : '') + (d.th || d.name); };
IT.price = (inst) => { const d = A.ITEMS[inst.id]; return Math.round((d.price || 10) * (1 + (inst.ref || 0) * 0.4)); };

// ------------------------------------------------------------------ equip
IT.equip = (inst) => {
  const s = S(), d = A.ITEMS[inst.id];
  if (d.type === 'relic') { let i = s.relics.findIndex((r) => !r); if (i < 0) i = 3; const old = s.relics[i]; IT.removeInst(inst); s.relics[i] = inst; if (old) s.inv.push(old); }
  else if (d.type === 'tack') { const sl = d.tslot; const old = s.tack[sl]; IT.removeInst(inst); s.tack[sl] = inst; if (old) s.inv.push(old); }
  else { const sl = d.slot; if (!sl) return; const old = s.equip[sl]; IT.removeInst(inst); s.equip[sl] = inst; if (old) s.inv.push(old); }
  A.audio.clink(); A.invalidate(); A.emit('equip'); A.net && A.net.sendState(true);
};
IT.unequip = (slot, idx) => {
  const s = S(); if (s.inv.length >= IT.cap()) { A.ui.toast('กระเป๋าเต็ม', 'bad'); return; }
  if (slot === 'relic') { const r = s.relics[idx]; if (r) { s.relics[idx] = null; s.inv.push(r); } }
  else if (slot.startsWith('tack:')) { const k = slot.slice(5); if (s.tack[k]) { s.inv.push(s.tack[k]); s.tack[k] = null; } }
  else { const it = s.equip[slot]; if (it) { s.equip[slot] = null; s.inv.push(it); } }
  A.invalidate(); A.emit('equip'); A.net && A.net.sendState(true);
};
// ------------------------------------------------------------------ tuning fork sockets
IT.forkUnlocked = (w, slot) => { const d = A.ITEMS[w.id]; if (slot === 'fund') return true; if (d.slots3) return true; if (slot === 'harm') return (w.ref || 0) >= 4; return (w.ref || 0) >= 10; };
IT.socket = (w, fork) => {
  const fd = A.ITEMS[fork.id]; const sl = fd.fslot;
  if (!IT.forkUnlocked(w, sl)) { A.ui.toast(sl === 'harm' ? 'ร่องที่ 2 ปลดล็อกที่ +4' : 'ร่องที่ 3 ปลดล็อกที่ +10', 'bad'); return false; }
  const old = w.forks[sl]; IT.removeInst(fork); w.forks[sl] = fork; if (old) S().inv.push(old);
  A.audio.chord([392, 523, 659], 0.6, 'sine', 0.04); A.invalidate(); A.emit('equip'); return true;
};
IT.unsocket = (w, sl) => { const f = w.forks[sl]; if (!f) return; if (S().inv.length >= IT.cap()) return A.ui.toast('กระเป๋าเต็ม', 'bad'); w.forks[sl] = null; S().inv.push(f); A.invalidate(); A.emit('equip'); };
IT.chordStatus = (w) => {
  const d = A.ITEMS[w.id]; const els = [d.el || A.WCLASS[d.cls].el, d.el2]; ['fund', 'harm', 'reso'].forEach((k) => { const f = w.forks && w.forks[k]; if (f && A.ITEMS[f.id].el) els.push(A.ITEMS[f.id].el); });
  const e = els.filter(Boolean); const mod = w.forks && w.forks.reso && A.ITEMS[w.forks.reso.id].modulator;
  if (e.includes('ultra') && e.includes('infra') && !mod) return { name: 'DISSONANCE (คอร์ดขัดแย้ง) −15% ดาเมจ', ok: false };
  if (mod && e.includes('ultra') && e.includes('infra')) return { name: 'MODULATED CHORD (แปลงคอร์ดสำเร็จ) +8%', ok: true };
  const uniq = [...new Set(e)]; if (uniq.length === 1) return { name: 'UNISON (เอกภาพ)', ok: true };
  if (uniq.includes('over')) return { name: 'MAJOR OCTAVE (คู่แปด)', ok: true };
  return { name: 'PERFECT FIFTH (ประสานสมบูรณ์)', ok: true };
};
IT.freqHz = (w) => { const d = A.ITEMS[w.id]; const base = { infra: 42.5, ultra: 1760, over: 440, sil: 0, phys: 220 }[d.el || A.WCLASS[d.cls].el]; return Math.round(base * (1 + (w.ref || 0) * 0.03) * 10) / 10; };

// ------------------------------------------------------------------ refine (+1..+10)
IT.refineCost = (inst) => { const L = (inst.ref || 0) + 1; if (L > 10) return null; const r = CF.refine[L]; let gold = r.gold; if (A.S.titles.includes('mine_guardian') && A.G.map && A.G.map.id === 'mining') gold = Math.round(gold * 0.7); return Object.assign({ L }, r, { gold }); };
IT.refine = (inst, o = {}) => {
  const c = IT.refineCost(inst); if (!c) return { err: 'ถึงขีดสุด +10 แล้ว' };
  const s = S(); const matN = IT.count(c.mat) + (c.mat === 'mat_shard' ? IT.count('iron_bone') * 2 : 0);
  if (s.gold < c.gold) return { err: 'เหรียญทองเหลืองไม่พอ' };
  if (matN < c.qty) return { err: `ต้องการ ${A.ITEMS[c.mat].th} ×${c.qty}` };
  if (o.protect && !IT.has('protect_scroll')) return { err: 'ไม่มีคัมภีร์คุ้มครอง' };
  A.spendGold(c.gold);
  let need = c.qty; const own = Math.min(need, IT.count(c.mat)); IT.remove(c.mat, own); need -= own; if (need > 0) IT.remove('iron_bone', Math.ceil(need / 2));
  if (o.sap && IT.has('molten_sap')) IT.remove('molten_sap', 1);
  if (o.protect) IT.remove('protect_scroll', 1);
  const success = Math.random() < c.rate;
  const res = { success, from: inst.ref, perfect: o.perfect || 0 };
  if (success) {
    inst.ref = c.L; inst.pf = (inst.pf || 0) + (o.perfect >= 2 ? 1 : 0);
    if ([3, 6, 9].includes(inst.ref)) { const d = A.ITEMS[inst.id]; if (SUBBED.includes(d.type)) { const rc = CF.substat.rarity[IT.rarClass(d)]; if ((inst.subs || []).length < Math.max(rc.max, 4) && inst.subs.length < 4) { const ns = IT.rollNewSub(inst); res.proc = ns ? `ออปชั่นใหม่: ${CF.substat.pool.find((p) => p.id === ns.id).label} +${ns.val}` : null; } else if (inst.subs.length) { const sb = A.pick(inst.subs); const add = CF.substat.tiers[sb.id][A.randi(0, 3)]; sb.val = Math.round((sb.val + add) * 10) / 10; sb.procs = (sb.procs || 0) + 1; res.proc = `Stat Proc: ${CF.substat.pool.find((p) => p.id === sb.id).label} +${add}`; } } }
    if (inst.ref >= 4 && res.from < 4 && A.ITEMS[inst.id].type === 'weapon') res.unlock = 'ปลดล็อกร่องส้อมเสียงที่ 2 (Harmonic)';
    if (inst.ref >= 10 && A.ITEMS[inst.id].type === 'weapon') res.unlock = 'ปลดล็อกร่องส้อมเสียงที่ 3 (Resonator)';
    s.counters.refineMax = Math.max(s.counters.refineMax, inst.ref);
  } else {
    if (c.fail === 'NONE') res.result = 'คงระดับเดิม';
    else if (c.fail === 'DOWNGRADE_1') { inst.ref = Math.max(0, inst.ref - 1); res.result = 'ลดลง 1 ขั้น'; }
    else if (c.fail === 'DESTROY') {
      if (o.protect) { inst.ref = 0; res.result = 'คัมภีร์คุ้มครองทำงาน — กลับเป็น +0'; }
      else { res.result = 'DISSONANT FRACTURE — อุปกรณ์แตกสลายเป็นผงผลึก'; res.destroyed = true; const back = Math.max(1, Math.floor(c.qty * 0.15 * 3)); IT.destroyInst(inst); IT.add('dust_creation', back, { silent: true }); res.dust = back; }
    }
    if (inst.stab != null && !res.destroyed) inst.stab = Math.max(0, inst.stab - 5);
  }
  A.econ.sink(c.gold); A.invalidate(); A.emit('refine', res); A.save();
  return res;
};
IT.destroyInst = (inst) => { const s = S(); IT.removeInst(inst); for (const k in s.equip) if (s.equip[k] === inst) s.equip[k] = null; s.relics = s.relics.map((r) => (r === inst ? null : r)); if (inst.forks) for (const k in inst.forks) if (inst.forks[k]) s.inv.push(inst.forks[k]); A.invalidate(); };
// ------------------------------------------------------------------ reroll (Targeted Modification with Slot Locking)
IT.rerollCost = (inst, locks) => { const R = CF.substat.reroll, n = inst.rr || 0, L = locks.length; const lm = R.lock[Math.min(3, L)]; return { gold: Math.round(R.baseGold * (1 + 0.4 * Math.pow(n, R.goldExp)) * lm), dust: Math.ceil(R.baseDust * (1 + R.dustSlope * n) * lm) }; };
IT.reroll = (inst, locks) => {
  const c = IT.rerollCost(inst, locks);
  if (S().gold < c.gold) return { err: 'เหรียญไม่พอ' }; if (!IT.has('astral_dust', c.dust)) return { err: `ต้องการ Astral Dust ×${c.dust}` };
  A.spendGold(c.gold); IT.remove('astral_dust', c.dust);
  const keep = inst.subs.filter((s, i) => locks.includes(i)); const n = inst.subs.length; inst.subs = keep.slice();
  while (inst.subs.length < n) if (!IT.rollNewSub(inst)) break;
  inst.rr = (inst.rr || 0) + 1; A.invalidate(); A.save(); return { ok: 1 };
};
// ------------------------------------------------------------------ salvage
IT.salvageYield = (inst) => {
  const d = A.ITEMS[inst.id]; const sv = CF.salvage, rc = sv[IT.rarClass(d)]; if (!rc || d.bound || d.type === 'quest') return null;
  const L = inst.ref || 0; let goldSpent = 0; const stones = { mat_shard: 0, mat_crystal: 0, mat_core: 0 };
  for (let k = 1; k <= L; k++) { goldSpent += CF.refine[k].gold; stones[CF.refine[k].mat] += CF.refine[k].qty; }
  const out = { gold: rc.gold + Math.floor(sv.goldRate * goldSpent), items: {} };
  out.items[rc.mat] = (d.rarity === 'legend' ? A.randi(1, 2) : 1);
  for (const k in stones) { const back = Math.floor(sv.stoneRate * stones[k]); if (back) out.items[k] = (out.items[k] || 0) + back; }
  const dust = A.randi(rc.dust[0], rc.dust[1]) + (L >= sv.bonus.thr ? Math.floor(sv.bonus.coef * Math.pow(L - 3, sv.bonus.exp)) : 0);
  if (dust) out.items.astral_dust = dust;
  if (d.type === 'weapon' && inst.forks) out.forks = Object.values(inst.forks).filter(Boolean);
  return out;
};
IT.salvage = (inst) => {
  const y = IT.salvageYield(inst); if (!y) return { err: 'ไอเทมนี้ย่อยไม่ได้ (ผูกมัด/เควสต์)' };
  const crit = Math.random() < CF.salvage.crit.rate; const m = crit ? CF.salvage.crit.mult : 1;
  IT.removeInst(inst); A.addGold(Math.round(y.gold * m)); for (const k in y.items) IT.add(k, Math.max(1, Math.floor(y.items[k] * m)), { silent: true });
  (y.forks || []).forEach((f) => S().inv.push(f));
  A.audio.crack(); A.save(); return { ok: 1, crit, y };
};
IT.sell = (inst) => { const v = Math.round((inst.n ? A.ITEMS[inst.id].price * inst.n : IT.price(inst)) * 0.3); if (inst.uid && !inst.n) IT.removeInst(inst); else IT.remove(inst.id, inst.n || 1); A.addGold(v); A.audio.coin(); return v; };

// ------------------------------------------------------------------ crafting (Vaelen's forge: Acoustic Quenching & more)
A.RECIPES = [
  // Gorgoroth set & armaments (Narrative doc Material Requirements)
  { id: 'c_cauldron', out: ['a_gorg_visor', 'a_gorg_cuirass', 'a_gorg_vamb', 'a_gorg_greaves'], need: { basalt_frag: 4, vent_valve: 2, heavy_brass_plate: 12 }, ichor: { cerulean: 200 }, dust: 2500, gold: 50000, cat: 'boss', th: 'ชุดเกราะ Cauldron-Plate (ครบเซต 4 ชิ้น)' },
  { id: 'c_steam', out: ['w_steam_clapper'], need: { core_piston: 1, silt_tooth: 2, ivory_resonite: 6 }, ichor: { crimson: 150 }, dust: 1800, gold: 30000, cat: 'boss', th: "Gorgoroth's Steam-Clapper" },
  { id: 'c_lance', out: ['w_cauldron_lance'], need: { tail_spike: 1, steam_pipe: 2, marrow_stave: 2, mat_crystal: 4 }, dust: 1800, gold: 30000, cat: 'boss', th: 'Cauldron-Breach Lance' },
  { id: 'c_sinkhole', out: ['f_sinkhole'], need: { sinkhole_core: 1, mat_core: 2 }, dust: 1200, gold: 20000, cat: 'fork', th: 'ส้อมเสียง Core of the Boiling Sinkhole' },
  { id: 'c_heartstone', out: ['w_heartstone'], need: { mia_heartstone: 1, mat_crystal: 6, fish_oil: 4 }, dust: 1500, gold: 25000, cat: 'boss', th: 'คาตานะ Heartstone Requiem' },
  { id: 'c_titan', out: ['a_orth_plate'], need: { titan_core: 1, heavy_brass_plate: 6 }, dust: 800, gold: 15000, cat: 'armor', th: 'Orthodox Breastplate (จากแกนปอดไททัน)' },
  // forks
  { id: 'c_bonechill', out: ['f_bone_chill'], need: { vibrating_feather: 6, mat_crystal: 2 }, gold: 6000, cat: 'fork' },
  { id: 'c_deepdrone', out: ['f_deep_drone'], need: { iron_bone: 3, sulfur_echo: 3, mat_crystal: 1 }, gold: 6000, cat: 'fork' },
  { id: 'c_voidvessel', out: ['f_void_vessel'], need: { null_eye: 1, null_slate: 4, silence_dust: 4 }, gold: 18000, cat: 'fork' },
  { id: 'c_echodelay', out: ['f_echo_delay'], need: { bell_petal: 4, clock_gear: 3 }, gold: 7000, cat: 'fork' },
  { id: 'c_doppler', out: ['f_doppler'], need: { vibrating_feather: 4, mirror_fin: 3 }, gold: 7000, cat: 'fork' },
  { id: 'c_sine', out: ['f_sine_stab'], need: { crystal_spine: 4, quartz: 1 }, gold: 7000, cat: 'fork' },
  { id: 'c_overdrive', out: ['f_overdrive'], need: { clock_gear: 4, brass_pipe: 2 }, gold: 8000, cat: 'fork' },
  { id: 'c_modulator', out: ['f_modulator'], need: { singing_bladder: 1, prism_scales: 2, mat_core: 1 }, gold: 22000, cat: 'fork' },
  // relics
  { id: 'c_bladder', out: ['r_bladder_dia'], need: { singing_bladder: 1, quartz: 1 }, gold: 9000, cat: 'relic' },
  { id: 'c_pendant', out: ['r_bell_pendant'], need: { bell_petal: 3, brass_scrap: 6 }, gold: 2500, cat: 'relic' },
  { id: 'c_whistle', out: ['r_brass_whistle'], need: { brass_scrap: 8, reed_fork: 2 }, gold: 1200, cat: 'relic' },
  { id: 'c_tremor', out: ['r_tremor_core'], need: { echo_core: 10, sulfur_echo: 2 }, gold: 5000, cat: 'relic' },
  { id: 'c_leadclap', out: ['r_lead_clapper'], need: { brass_scrap: 10, iron_bone: 1 }, gold: 5000, cat: 'relic' },
  // weapons & armor
  { id: 'c_sanctum', out: ['w_sanctum_clapper'], need: { heavy_brass_plate: 4, mat_crystal: 4, echo_core: 12 }, gold: 18000, cat: 'weapon' },
  { id: 'c_render', out: ['w_echo_render'], need: { ivory_resonite: 4, mat_crystal: 4, echo_core: 12 }, gold: 16000, cat: 'weapon' },
  { id: 'c_needle', out: ['w_needle_cadence'], need: { vibrating_feather: 6, mat_crystal: 4, quartz: 1 }, gold: 17000, cat: 'weapon' },
  { id: 'c_widow', out: ['w_widow_crescent'], need: { null_slate: 4, silence_dust: 6, mat_crystal: 4 }, gold: 18000, cat: 'weapon' },
  { id: 'c_orch', out: ['w_orchestrator'], need: { bamboo_shoot: 6, clock_gear: 4, mat_crystal: 4 }, gold: 18000, cat: 'weapon' },
  { id: 'c_tremorg', out: ['w_tremor_gaunt'], need: { brass_pipe: 3, iron_bone: 3, mat_crystal: 3 }, gold: 16000, cat: 'weapon' },
  { id: 'c_cantor', out: ['a_cantor_cowl', 'a_cantor_mail', 'a_cantor_bracer', 'a_cantor_legs'], need: { anti_fiber: 6, prism_scales: 2, mat_crystal: 4 }, gold: 30000, cat: 'armor', th: 'เซตนักขับขานพเนจร (4 ชิ้น)' },
  { id: 'c_drifter', out: ['a_drift_mask', 'a_drift_garb', 'a_drift_wraps', 'a_drift_treads'], need: { black_resin: 6, void_fish_oil: 1, null_slate: 4 }, gold: 30000, cat: 'armor', th: 'เซตคนไร้คลื่นแดนเถื่อน (4 ชิ้น)' },
  { id: 'c_aegis', out: ['s_aegis'], need: { heavy_brass_plate: 5, crystal_spine: 3 }, gold: 9000, cat: 'armor' },
  { id: 'c_buckler', out: ['s_buckler'], need: { brass_scrap: 10 }, gold: 800, cat: 'armor' },
  // tack
  { id: 'c_bridle', out: ['t_tuning_bridle'], need: { reed_fork: 3, brass_scrap: 6 }, gold: 2500, cat: 'tack' },
  { id: 'c_cryo', out: ['t_cryo_stirrups'], need: { quartz: 2, fish_oil: 2, mat_crystal: 2 }, gold: 12000, cat: 'tack' },
  { id: 'c_web', out: ['t_web_saddle'], need: { anti_fiber: 4, black_resin: 3 }, gold: 12000, cat: 'tack' },
  { id: 'c_spring', out: ['t_spring_stirrups'], need: { clock_gear: 3, brass_scrap: 6 }, gold: 3000, cat: 'tack' },
  { id: 'c_barding', out: ['t_brass_barding'], need: { heavy_brass_plate: 8, brass_pipe: 2 }, gold: 18000, cat: 'tack' },
  { id: 'c_cryofeed', out: ['cryo_geode'], need: { quartz: 1, fish_oil: 1 }, gold: 300, cat: 'tack', qty: 3 },
  // refine helpers
  { id: 'c_protect', out: ['protect_scroll'], need: { dust_creation: 6, astral_dust: 10, mat_core: 2 }, gold: 40000, cat: 'misc' },
  { id: 'c_shard', out: ['mat_shard'], need: { brass_scrap: 5, echo_core: 2 }, gold: 200, cat: 'misc' },
  { id: 'c_crystal', out: ['mat_crystal'], need: { mat_shard: 4, fossil_root: 0, ivory_resonite: 1 }, gold: 1500, cat: 'misc' },
  { id: 'c_core', out: ['mat_core'], need: { mat_crystal: 3, legend_resonite: 0, prism_scales: 1, boiling_geode: 1 }, gold: 5000, cat: 'misc' }
];
IT.canCraft = (r) => { const s = S(); if (s.gold < (r.gold || 0)) return false; if ((r.dust || 0) > s.dust) return false; for (const k in r.need) if (r.need[k] && !IT.has(k, r.need[k])) return false; for (const k in r.ichor || {}) if ((s.ichor[k] || 0) < r.ichor[k]) return false; return true; };
IT.craft = (r) => {
  if (!IT.canCraft(r)) return false; const s = S();
  A.spendGold(r.gold || 0); s.dust -= r.dust || 0; for (const k in r.need) if (r.need[k]) IT.remove(k, r.need[k]); for (const k in r.ichor || {}) s.ichor[k] -= r.ichor[k];
  // crafting stats (Work Order economy): inspiration = chance for higher quality, resourcefulness = refund
  const insp = Math.random() < s.craft.insp / 100; const res = Math.random() < s.craft.res / 100;
  r.out.forEach((id) => { const inst = IT.add(id, r.qty || 1); if (insp && inst && inst.subs) { IT.rollNewSub(inst); A.ui.toast('✨ Inspiration! ได้ออปชั่นเพิ่ม 1 แถว', 'gold'); } });
  if (res) { const k = Object.keys(r.need).find((x) => r.need[x]); if (k) { IT.add(k, Math.max(1, Math.floor(r.need[k] * 0.3)), { silent: true }); A.ui.toast('♻️ Resourcefulness — ได้วัตถุดิบคืนบางส่วน', 'good'); } }
  s.craft.crafts++; s.craft.xp += 10; A.audio.clang(); A.emit('craft', r.id); A.save(); return true;
};

// ------------------------------------------------------------------ loot & PRD drops
IT.prdRoll = (cls, key, mult = 1) => {
  const s = S(); const P = CF.prd[cls] || CF.prd.COMMON; const n = (s.prd[key] = (s.prd[key] || 0) + 1);
  const p = Math.min(1, P.c * n * mult); if (Math.random() < p) { s.prd[key] = 0; return true; } return false;
};
IT.rollDrops = (e) => {
  const d = e.def, fat = A.econ2 ? A.econ2.fatigueMult() : 1, boss = d.boss ? 15 : e.elite ? 4 : 1;
  (d.drops || []).forEach(([id, cls, a = 1, b = 1]) => { if (IT.prdRoll(cls, e.kind + ':' + id, boss * fat * (A.world && A.world.weatherFx('rich') ? 1.5 : 1))) IT.dropItem(e.x, e.y, id, A.randi(a, b)); });
  if (Math.random() < 0.04 * fat) IT.dropItem(e.x, e.y, A.pick(['vocal_tonic', 'cadence_tonic', 'dampening_drops']), 1);
  if (d.boss && !d.story) { IT.dropItem(e.x, e.y, A.pick(['f_echo_delay', 'f_doppler', 'f_sine_stab', 'f_overdrive', 'r_tremor_core', 'r_lead_clapper']), 1); }
  // random equipment drop (scaled by level band)
  if (Math.random() < (e.elite ? 0.35 : d.boss ? 1 : 0.025) * fat) { const pool = Object.values(A.ITEMS).filter((x) => (x.type === 'weapon' || x.type === 'armor' || x.type === 'relic') && x.price > 0 && !x.pioneer && x.rarity !== 'legend' && (e.lv < 20 ? x.rarity !== 'epic' : true)); IT.dropItem(e.x, e.y, A.pick(pool).id, 1); }
  if (e.lv >= 15 && Math.random() < 0.03 * fat) IT.dropItem(e.x, e.y, 'astral_dust', 1);
  if (Math.random() < 0.06) IT.dropItem(e.x, e.y, 'seed_' + A.pick(Object.keys(A.PLANTS).filter((k) => !A.PLANTS[k].hybrid)), 1);
};
IT.dropItem = (x, y, id, n = 1) => {
  const d = A.ITEMS[id]; if (!d) return;
  A.G.loot.push({ x: x + (Math.random() - 0.5) * 1.2, y: y + (Math.random() - 0.5) * 1.2, id, n, seed: Math.random() * 6 });
  if (['rare', 'epic', 'legend'].includes(d.rarity)) { A.fx.pillar(x, y, A.RARITY[d.rarity].c, d.rarity === 'legend' ? 8 : 4); if (d.rarity === 'legend') A.audio.bell(523, 0.06); else A.audio.clink(); }
};
IT.dropGold = (x, y, n) => A.G.loot.push({ x: x + (Math.random() - 0.5), y: y + (Math.random() - 0.5), gold: n, seed: Math.random() * 6 });
IT.pickup = (l) => {
  if (l.taken) return; l.taken = true; A.G.loot = A.G.loot.filter((x) => x !== l);
  if (l.gold) { A.addGold(l.gold); A.audio.coin(); A.fx.num(A.G.P.x, A.G.P.y, '+' + A.fmt(l.gold) + ' 🪙', '#facc15', { small: 1 }); return; }
  IT.add(l.id, l.n || 1);
};

// ------------------------------------------------------------------ consumables
const tox = (n) => { const s = S(); if (!n) return; s.toxicity = Math.min(100, s.toxicity + n); if (s.toxicity >= 100) A.ui.toast('☠️ CACOPHONIC OVERLOAD — กระอักเลือดผลึก! ใช้เกลือซับเสียงด่วน', 'bad'); else if (s.toxicity >= 75) A.ui.toast('🔔 Harmonic Strain — หูอื้อ (Tinnitus) สตามินาฟื้นช้าลง แต่เวทเสียงแรงขึ้น 10%', 'bad'); };
IT.addBuff = (id, sec) => { const s = S(); s.buffs = s.buffs.filter((b) => b.id !== id && b.until > Date.now()); s.buffs.push({ id, until: Date.now() + sec * 1000 }); A.invalidate(); };
IT.useCd = {};
IT.use = (id, o = {}) => {
  const d = A.ITEMS[id], s = S(), p = A.G.P; if (!d || !IT.has(id)) { A.ui.toast('ไม่มีไอเทมนี้', 'bad'); return false; }
  if ((IT.useCd[id] || 0) > A.now()) return false;
  const st = A.stats();
  switch (d.use) {
    case 'heal': A.player.heal(p.maxHp * d.val); break;
    case 'cadence': A.player.heal(p.maxHp * 0.4); IT.addBuff('cadence', 60); A.audio.chord([261.6, 329.6, 392], 0.6, 'triangle', 0.04); break;
    case 'deaf': s.flags.deafUntil = Date.now() + 45000; A.audio.setDeaf(true); setTimeout(() => A.audio.setDeaf(false), 45000); A.ui.toast('🔇 หูหนวก 45 วินาที — ต้านดาเมจคลื่นเสียงและสตั๊น 100%', 'good'); break;
    case 'oil': IT.addBuff('oil_shatter', 90); A.ui.toast('อาวุธเคลือบยางไม้สะท้อนกระดูก 90 วิ', 'good'); break;
    case 'flash': { const tg = A.combat.monsNear(p.x, p.y, 7)[0]; const x = tg ? tg.x : p.x + (p.dirX || 1) * 4, y = tg ? tg.y : p.y + (p.dirY || 0) * 4; A.combat.proj({ x: p.x, y: p.y, vx: (x - p.x) / 0.5, vy: (y - p.y) / 0.5, el: 'ultra', kind: 'flask', icon: '💥', life: 0.5, lob: 1, ghost: 1, onEnd: (pr) => { A.fx.ring(pr.x, pr.y, 3, '#3aa8ff', 0.5, { w: 8 }); A.fx.flash('#e0f2fe', 0.2); A.combat.monsNear(pr.x, pr.y, 3).forEach((e) => { e.status.blind = 4; e.status.bleed = 6; e.alert = false; A.combat.applyDmg(e, Math.round(st.ar * 0.8), 'ultra'); }); } }); break; }
    case 'standing': A.G.standingDome = { x: p.x, y: p.y, t: 8 }; A.fx.ring(p.x, p.y, 4, '#e9d5ff', 0.8, { w: 6 }); A.audio.chord([392, 587], 1.4, 'sine', 0.05); break;
    case 'salt': s.toxicity = 0; A.ui.toast('🧂 ล้างพิษเสียงแล้ว', 'good'); break;
    case 'stam': p.st = st.maxSt; if (A.G.ents.some((e) => e.type === 'companion' && e.cid === 'lyra')) { s.flags.lyraDrops = Date.now(); A.fx.bubble(A.G.ents.find((e) => e.cid === 'lyra'), 'ขอบใจ... เสียงพวกนั้นเงียบลงแล้ว'); } break;
    case 'limit': if ((s.flags.limitUsed || 0) >= 5) { A.ui.toast('ใช้ครบ 5 ครั้งแล้ว', 'bad'); return false; } s.flags.limitUsed = (s.flags.limitUsed || 0) + 1; s.attrPts += 2; A.ui.toast('🏆 ขีดจำกัดวิญญาณขยาย +2 แต้มค่าสถานะ', 'gold'); break;
    case 'food': IT.addBuff(d.buff, d.dur); A.ui.toast(`🍽️ ${d.th}: บัฟ ${Math.round(d.dur / 60)} นาที`, 'good'); if (d.buff === 'food_trout') A.G.P.glow = true; break;
    case 'energy': s.energy = Math.min(999, s.energy + A.CFG.energy.grant); break;
    case 'mountCool': A.player.heat = Math.max(0, A.player.heat - 60); A.ui.toast('🧊 กีบเท้าเย็นลง 60%', 'good'); break;
    case 'petfood': return A.life.feedFam(id);
    case 'passiveRevive': A.ui.toast('ยานี้จะทำงานอัตโนมัติเมื่อคุณตาย', ''); return false;
    default: A.ui.toast('ใช้ที่สถานีที่เกี่ยวข้องแทน', ''); return false;
  }
  tox(d.tox); IT.remove(id, 1); IT.useCd[id] = A.now() + 1200; A.emit('use', id); return true;
};

// ------------------------------------------------------------------ loadouts (Resonance Loadout presets)
IT.saveLoadout = (i, name) => { const s = S(); s.loadouts[i] = { name: name || `ชุดที่ ${i + 1}`, equip: Object.fromEntries(Object.entries(s.equip).map(([k, v]) => [k, v ? v.uid : null])), relics: s.relics.map((r) => (r ? r.uid : null)) }; A.save(); A.ui.toast(`💾 บันทึก ${s.loadouts[i].name}`, 'good'); };
IT.applyLoadout = (i) => {
  const s = S(), L = s.loadouts[i]; if (!L) return;
  const take = (uid) => { if (!uid) return null; const k = s.inv.findIndex((x) => x.uid === uid); if (k >= 0) return s.inv.splice(k, 1)[0]; for (const sl in s.equip) if (s.equip[sl] && s.equip[sl].uid === uid) { const it = s.equip[sl]; s.equip[sl] = null; return it; } const r = s.relics.findIndex((x) => x && x.uid === uid); if (r >= 0) { const it = s.relics[r]; s.relics[r] = null; return it; } return null; };
  const want = {}; for (const sl in L.equip) want[sl] = take(L.equip[sl]); const wr = L.relics.map(take);
  for (const sl in s.equip) { if (s.equip[sl]) s.inv.push(s.equip[sl]); s.equip[sl] = want[sl] || null; }
  s.relics.forEach((r) => r && s.inv.push(r)); s.relics = [0, 1, 2, 3].map((k) => wr[k] || null);
  A.invalidate(); A.emit('equip'); A.audio.chord([330, 415, 494], 0.5); A.ui.toast(`🎼 สลับเป็น ${L.name}`, 'good');
};
IT.sort = () => { const order = { weapon: 0, shield: 1, armor: 2, relic: 3, fork: 4, tack: 5, consumable: 6, fish: 7, plant: 8, seed: 9, mat: 10, quest: 11 }; const rr = { legend: 0, epic: 1, rare: 2, uncommon: 3, common: 4 }; S().inv.sort((a, b) => { const da = A.ITEMS[a.id], db = A.ITEMS[b.id]; return (order[da.type] ?? 9) - (order[db.type] ?? 9) || rr[da.rarity] - rr[db.rarity] || da.name.localeCompare(db.name); }); A.emit('inv'); };
// Vault quick stack
IT.quickStack = () => { const s = S(); const tab = s.vault.tabs[0]; let moved = 0; s.inv = s.inv.filter((x) => { if (x.n && (A.ITEMS[x.id].type === 'mat' || A.ITEMS[x.id].type === 'plant' || A.ITEMS[x.id].type === 'fish') && tab.some((v) => v.id === x.id)) { tab.find((v) => v.id === x.id).n += x.n; moved++; return false; } return true; }); A.emit('inv'); return moved; };
})();
