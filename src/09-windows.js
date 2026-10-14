// =====================================================================
// WINDOWS — Character (paper doll, attributes, chord spectrum), Inventory,
// Acoustic Anvil (tuning interface + Harmonic Calibration minigame),
// Constellation skill tree, World map & warp, Codex, Loadouts, Wardrobe,
// Vault, NPC shops, Settings & keymap
// =====================================================================
(() => {
const A = window.A, U = A.ui, h = (...a) => U.h(...a), IT = A.items;
const S = () => A.S;
const W = U.WINS;
const ATTR = { RES: ['Resonance', 'แอมพลิจูดคลื่นกระแทก (แทน STR)'], PIT: ['Pitch', 'ความถี่สั้น ความเร็ว/คม (แทน AGI)'], TIM: ['Timbre', 'ความหนาแน่นกายเนื้อ (แทน VIT)'], HAR: ['Harmony', 'ซิงค์ไอเคอร์ เวทเสียง/ธาตุ (แทน INT)'], SIL: ['Silence Affinity', 'คริติคอล/เจาะเกราะ (สายลอบเร้น)'] };
const cell = (inst, opts = {}) => {
  const d = A.ITEMS[inst.id]; const el = h('div.inv-cell.bd-' + d.rarity + (d.rarity === 'legend' ? '.legend' : '') + (inst.bound || d.bound ? '.bound' : ''));
  el.innerHTML = `${d.icon}${inst.ref ? `<span class="rf">+${inst.ref}</span>` : ''}${inst.n > 1 ? `<span class="q">${inst.n}</span>` : ''}`;
  U.tip(el, () => (inst.uid && !inst.n ? U.itemTip(inst) : U.itemTip({ id: inst.id, subs: [] }, false)));
  if (opts.onclick) el.onclick = opts.onclick; return el;
};
U.cell = cell;
const bar = (pct, col) => h('div.prog', null, h('i', { style: `width:${A.clamp(pct, 0, 100)}%;background:${col}` }));

// ------------------------------------------------------------------ Character
W.char = { title: 'ตัวละคร · Resonant Vessel', icon: '👤', w: 720, render(b) {
  const s = S(), st = A.stats();
  const slot = (sl, lab) => { const it = s.equip[sl]; const el = h('div.slotc' + (it ? '.filled.bd-' + A.ITEMS[it.id].rarity : ''), { onclick: () => slotMenu(sl, lab, it) }); el.innerHTML = it ? `${A.ITEMS[it.id].icon}<small>${it.ref ? '+' + it.ref : lab}</small>` : `<small>${lab}</small>`; if (it) U.tip(el, () => U.itemTip(it, false) + ''); return el; };
  const relic = (i) => { const it = s.relics[i]; const el = h('div.slotc' + (it ? '.filled.bd-' + A.ITEMS[it.id].rarity : ''), { onclick: () => slotMenu('relic', 'เครื่องราง', it, i) }); el.innerHTML = it ? `${A.ITEMS[it.id].icon}<small>${A.ITEMS[it.id].note}</small>` : '<small>เครื่องราง</small>'; if (it) U.tip(el, () => U.itemTip(it, false)); return el; };
  const look = h('canvas', { width: 120, height: 150 }); const lc = look.getContext('2d'); lc.translate(60, 132); lc.scale(2, 2); A.drawHuman(lc, A.game.playerLook(), { face: 1, weapon: st.wcls, el: st.el });
  const doll = h('div.doll', null, h('div.doll-col', null, slot('head', 'ศีรษะ'), slot('body', 'ลำตัว'), slot('arms', 'แขน'), slot('legs', 'ขา')), h('div.doll-mid', null, look, h('div.row', null, slot('weapon', 'อาวุธ'), slot('offhand', 'มือซ้าย'))), h('div.doll-col', null, relic(0), relic(1), relic(2), relic(3)));
  // attributes
  const attrs = h('div.card', null, h('div.h', null, `ค่าสถานะ (Octave) · แต้มคงเหลือ ${s.attrPts}`));
  for (const k in ATTR) { const r = h('div.row', { style: 'justify-content:space-between;margin:3px 0' }, h('span', null, h('b', null, k), ` ${ATTR[k][0]} `, h('span.sub', null, ATTR[k][1])), h('span', null, h('b', null, String(st.attrs[k])), st.attrBonus[k] ? h('span.green', null, ` (+${st.attrBonus[k]})`) : '', ' ', h('button.btn.sm', { disabled: s.attrPts <= 0 ? 'disabled' : null, onclick: (e) => { const n = e.shiftKey ? Math.min(5, s.attrPts) : 1; s.attrs[k] += n; s.attrPts -= n; A.invalidate(); U.refresh('char'); } }, '+'))); if (s.attrPts <= 0) r.querySelector('button').disabled = true; attrs.appendChild(r); }
  attrs.appendChild(h('div.row', { style: 'gap:6px;margin-top:6px' }, h('button.btn.sm', { onclick: () => { const cost = 2000 * s.level; if (!confirm(`รีเซ็ตแต้มค่าสถานะ ใช้ ${A.fmt(cost)} 🪙?`)) return; if (!A.spendGold(cost)) return U.toast('เหรียญไม่พอ', 'bad'); const tot = Object.values(s.attrs).reduce((a, b) => a + b, 0) - 23; s.attrs = { RES: 5, PIT: 5, TIM: 5, HAR: 5, SIL: 3 }; s.attrPts += tot; A.invalidate(); U.refresh('char'); } }, '↺ รีเซ็ตแต้ม'), h('span.sub', null, 'Shift+คลิก = +5')));
  // derived
  const kv = h('div.kv'); const add = (k, v) => kv.append(h('span', null, k), h('span', null, v));
  add('พลังโจมตี (AR)', `${A.fmt(st.physAR)} กายภาพ + ${A.fmt(st.elAR)} ${A.EL[st.el] ? A.EL[st.el].n : ''}`); add('ความเร็วโจมตี', st.aspd.toFixed(2) + ' ตี/วิ (SPD ' + Math.round(st.spd) + ')'); add('คริติคอล', `${(st.crit * 100).toFixed(1)}% · ×${st.critDmg.toFixed(2)}`); add('HP / สตามินา', `${A.fmt(st.maxHp)} / ${st.maxSt}`); add('DEF (ลดดาเมจ)', `${st.def} (${Math.round((st.def / (st.def + 500)) * 100)}%)`); add('Decibel Absorption', st.db + ' dB'); add('น้ำหนักรวม', `${st.kg} kg (${A.WEIGHT[st.weight].n})`); add('เสียงฝีเท้า', `×${st.noiseMul.toFixed(2)}`); add('Effect Hit / RES', `${st.effHit}% / ${st.effRes}%`); add('พลังรวม (Power)', h('b.gold', null, A.fmt(st.power)));
  // chord spectrum
  const spec = h('div.card', null, h('div.h', null, 'กราฟวิเคราะห์ความถี่รวม (CHORD SPECTRUM)'));
  ['infra', 'ultra', 'over', 'sil'].forEach((k) => spec.append(h('div.row', { style: 'gap:6px;font-size:11px' }, h('span', { style: 'width:86px', class: 'el-' + k }, A.EL[k].n.toUpperCase()), h('div', { style: 'flex:1' }, bar(st.spectrum[k], A.ELC[k])), h('span', null, st.spectrum[k] + '%'))));
  spec.append(h('div', { style: 'margin-top:6px' }, h('b.gold', null, 'สถานะคอร์ดเครื่องราง: ' + st.chord.name)), h('div.sub', null, st.chord.desc || 'ใส่เครื่องรางที่โน้ตต่างกันเพื่อค้นหา Passive Accord'));
  if (st.dissonance) spec.append(h('div.red', null, '⚠ Dissonance: ส้อมเสียง Ultrasound + Infrasound ในอาวุธเดียวกัน (−15% ดาเมจ)'));
  st.setBonus.forEach((t) => spec.append(h('div.green', { style: 'font-size:11px' }, '✓ ' + t)));
  // titles
  const tsel = h('select', { onchange: (e) => { s.activeTitle = e.target.value || null; A.invalidate(); A.net && A.net.sendState(true); } }); tsel.append(h('option', { value: '' }, '— ไม่ใช้ฉายา —')); s.titles.forEach((t) => { const o = h('option', { value: t }, A.TITLES[t] ? A.TITLES[t].th : t); if (s.activeTitle === t) o.selected = true; tsel.append(o); });
  b.append(h('div.row', { style: 'justify-content:space-between;margin-bottom:6px' }, h('span.sub', null, 'คลิกช่องอุปกรณ์เพื่อดู/ถอด/เปลี่ยน · ของที่ถอดจะไปอยู่ในกระเป๋า'), h('button.btn.sm.gold', { onclick: () => U.openWin('inv') }, '🎒 เปิดกระเป๋า (I)')));
  b.append(h('div.grid2', null, h('div', null, doll, h('div.card', { style: 'margin-top:8px' }, h('div.h', null, `Lv.${s.level} ${A.esc(s.name)}`), bar((s.exp / A.reqExp(s.level)) * 100, 'linear-gradient(90deg,#d97706,#facc15)'), h('div.sub', null, `Echo Dust ${A.fmt(s.exp)} / ${A.fmt(A.reqExp(s.level))}`), h('div.row', { style: 'margin-top:6px;gap:6px' }, h('span.sub', null, 'ฉายา'), tsel)), spec), h('div', null, attrs, h('div.card', null, h('div.h', null, 'สถานะสุทธิ'), kv), h('div.card', null, h('div.h', null, 'Resonance Loadout'), h('div.row', { style: 'gap:4px;flex-wrap:wrap' }, ...[0, 1, 2].map((i) => h('button.btn.sm', { onclick: () => IT.applyLoadout(i) }, '▶ ' + (s.loadouts[i] ? s.loadouts[i].name : `ช่อง ${i + 1} (ว่าง)`))), h('button.btn.sm.gold', { onclick: () => U.openWin('loadout') }, '💾 จัดการ'))))));
} };
// slot popup: equipped item -> info + unequip; empty slot -> list matching items from the bag to equip
function slotMenu(sl, lab, it, idx) {
  const s = S(); const fits = (d) => sl === 'relic' ? d.type === 'relic' : d.slot === sl && d.type !== 'tack';
  const cands = s.inv.filter((x) => { const d = A.ITEMS[x.id]; return d && A.isEquip(d) && fits(d); });
  U.closeWin('itemmenu'); U.openWin('itemmenu', { title: it ? IT.name(it) : 'ช่อง' + lab, w: 320, render: (b) => {
    const btn = (t, f) => b.append(h('button.btn', { style: 'display:block;width:100%;margin-top:5px;text-align:left', onclick: () => { f(); U.closeWin('itemmenu'); } }, t));
    if (it) { b.innerHTML = U.itemTip(it, false); btn('⬇️ ถอดเก็บเข้ากระเป๋า', () => { IT.unequip(sl, idx); U.toast(IT.name(it) + ' ถูกเก็บในกระเป๋าแล้ว — กด I หรือปุ่ม 🎒 เพื่อใส่กลับ'); }); }
    else b.append(h('div.sub', null, cands.length ? 'เลือกของจากกระเป๋าเพื่อสวมใส่:' : 'ไม่มีของที่ใส่ช่องนี้ได้ในกระเป๋า'));
    cands.slice(0, 8).forEach((x) => btn(`${A.ITEMS[x.id].icon} สวม ${IT.name(x)}${x.ref ? ' +' + x.ref : ''}`, () => IT.equip(x)));
    btn('🎒 เปิดกระเป๋าทั้งหมด', () => U.openWin('inv'));
  } });
}
// ------------------------------------------------------------------ Inventory
let invFilter = 'all';
const FILT = { all: 'ทั้งหมด', gear: 'อุปกรณ์', fork: 'ส้อม/เครื่องราง', use: 'ยา/อาหาร', mat: 'วัสดุ', quest: 'เควสต์' };
const fOk = (d) => invFilter === 'all' || (invFilter === 'gear' && ['weapon', 'armor', 'shield', 'tack'].includes(d.type)) || (invFilter === 'fork' && ['fork', 'relic'].includes(d.type)) || (invFilter === 'use' && d.type === 'consumable') || (invFilter === 'mat' && ['mat', 'plant', 'seed', 'fish'].includes(d.type)) || (invFilter === 'quest' && d.type === 'quest');
W.inv = { title: 'กระเป๋า', icon: '🎒', w: 470, render(b) {
  const s = S();
  const tabs = h('div.tabs'); for (const k in FILT) tabs.append(h('button.tab' + (invFilter === k ? '.on' : ''), { onclick: () => { invFilter = k; U.refresh('inv'); } }, FILT[k]));
  const grid = h('div.inv-grid'); s.inv.forEach((inst) => { const d = A.ITEMS[inst.id]; if (!d || !fOk(d)) return; grid.append(cell(inst, { onclick: (e) => itemMenu(inst, e) })); });
  b.append(tabs, grid, h('div.row', { style: 'margin-top:8px;justify-content:space-between' }, h('span.sub', null, `${s.inv.length}/${IT.cap()} ช่อง · 🪙 ${A.fmt(s.gold)} · ✨ Astral Dust ${IT.count('astral_dust')}`), h('span', null, h('button.btn.sm', { onclick: IT.sort }, '⇅ เรียง'), ' ', h('button.btn.sm', { onclick: () => U.toggleWin('vault') }, '🏦 คลัง'))));
} };
A.on('inv', () => { U.refresh('inv'); U.renderHotbar(); }); A.on('equip', () => { U.refresh('char'); U.refresh('inv'); U.refresh('anvil'); });
function itemMenu(inst, e) {
  const d = A.ITEMS[inst.id]; const acts = [];
  if (A.isEquip(d)) { if (d.type === 'fork') { const w = S().equip.weapon; if (w) acts.push(['🔩 ใส่ในร่องอาวุธที่สวม', () => IT.socket(w, inst)]); } else acts.push(['🛡️ สวมใส่', () => IT.equip(inst)]); }
  if (d.type === 'consumable') { acts.push(['🧪 ใช้', () => IT.use(inst.id)]); acts.push(['⭐ ตั้งในฮอตบาร์ช่อง 6', () => { S().hotbar[5] = 'item:' + inst.id; U.renderHotbar(); }]); }
  if (d.type === 'seed') acts.push(['🌱 ไปที่เรือนเพาะชำ', () => U.openWin('greenhouse')]);
  if (d.type === 'fish') acts.push(['🐟 ปล่อยลงตู้ปลา (ถ้าอยู่แคมป์)', () => A.life.toAquarium(inst.id)]);
  if (inst.uid && !inst.n && A.isEquip(d) && !d.bound) acts.push(['⚒️ ย่อยสลาย (Salvage)', () => { const y = IT.salvageYield(inst); if (!y) return U.toast('ย่อยไม่ได้', 'bad'); if (!confirm(`ย่อย ${IT.name(inst)} ?\nได้: ${A.fmt(y.gold)} 🪙 + ${Object.entries(y.items).map(([k, v]) => A.ITEMS[k].th + ' ×' + v).join(', ')}`)) return; const r = IT.salvage(inst); if (r.crit) U.toast('💥 Salvage Critical ×1.5!', 'gold'); }]);
  if (!d.bound && d.type !== 'quest') acts.push(['🪙 ขายให้ร้านค้า', () => { const v = IT.sell(inst); U.toast(`ขายได้ ${A.fmt(v)} 🪙`); }]);
  if (!d.bound && d.type !== 'quest') acts.push(['⚖️ ลงขายตลาดกลาง', () => { A.econ2 && A.econ2.listDialog(inst); }]);
  if (!acts.length) return;
  U.closeWin('itemmenu'); U.openWin('itemmenu', { title: IT.name(inst), w: 300, render: (b) => { b.innerHTML = U.itemTip(inst, false); acts.forEach(([t, f]) => b.append(h('button.btn', { style: 'display:block;width:100%;margin-top:5px;text-align:left', onclick: () => { U.closeWin('itemmenu'); f(); } }, t))); } });
}
// ------------------------------------------------------------------ Acoustic Anvil
let anvilSel = null, anvilTab = 'tune', rerollLocks = [];
W.anvil = { title: 'ACOUSTIC ANVIL // RE-CALIBRATION MATRIX', icon: '🔨', w: 820, render(b) {
  const s = S();
  const tabs = h('div.tabs'); [['tune', '🎼 เทียบเสียง/ตีบวก'], ['reroll', '🎲 รีโรลออปชั่น'], ['salvage', '⚒️ ย่อยสลาย'], ['craft', '🔥 หลอมสร้าง'], ['work', '📋 สัญญาจ้างผลิต']].forEach(([k, n]) => tabs.append(h('button.tab' + (anvilTab === k ? '.on' : ''), { onclick: () => { anvilTab = k; U.refresh('anvil'); } }, n)));
  b.append(tabs);
  if (anvilTab === 'craft') return craftPanel(b);
  if (anvilTab === 'work') return A.econ2 ? A.econ2.workPanel(b) : null;
  const gear = [...Object.values(s.equip).filter(Boolean), ...s.relics.filter(Boolean), ...s.inv.filter((x) => x.uid && !x.n && ['weapon', 'armor', 'shield', 'relic'].includes(A.ITEMS[x.id].type))];
  if (!anvilSel || !gear.includes(anvilSel)) anvilSel = s.equip.weapon || gear[0] || null;
  const list = h('div', { style: 'max-height:430px;overflow:auto;padding-right:4px' }); gear.forEach((g) => { const d = A.ITEMS[g.id]; const r = h('div.card' + (g === anvilSel ? '.bd-' + d.rarity : ''), { style: 'cursor:pointer;padding:6px 8px', onclick: () => { anvilSel = g; rerollLocks = []; U.refresh('anvil'); } }, h('span', { class: 'r-' + d.rarity }, `${d.icon} ${IT.name(g)}`), Object.values(s.equip).includes(g) || s.relics.includes(g) ? h('span.sub', null, ' (สวม)') : ''); list.append(r); });
  const right = h('div');
  if (!anvilSel) right.append(h('div.mut', null, 'ไม่มีอุปกรณ์'));
  else if (anvilTab === 'tune') tunePanel(right, anvilSel);
  else if (anvilTab === 'reroll') rerollPanel(right, anvilSel);
  else salvagePanel(right, anvilSel);
  b.append(h('div', { style: 'display:grid;grid-template-columns:240px 1fr;gap:12px' }, h('div', null, h('div.h', null, '◄ แผงเลือกอุปกรณ์'), list), right));
} };
function oscilloscope(w) {
  const cv = h('canvas', { width: 520, height: 110, style: 'width:100%;border-radius:10px;background:#070b14' }); const c = cv.getContext('2d');
  const cs = IT.chordStatus(w); const st = w.stab ?? 100; let t = 0;
  const draw = () => { if (!cv.isConnected) return; t += 0.05; c.clearRect(0, 0, 520, 110); c.strokeStyle = 'rgba(255,255,255,0.08)'; for (let x = 0; x < 520; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 110); c.stroke(); }
    c.strokeStyle = cs.ok ? '#3ad1ff' : '#ef4444'; c.shadowColor = c.strokeStyle; c.shadowBlur = 8; c.lineWidth = 2; c.beginPath();
    for (let x = 0; x < 520; x++) { let y = Math.sin(x * 0.05 + t * 3) * 30; if (cs.ok) y += Math.sin(x * 0.1 + t * 6) * 8 * (1 - st / 100); else { if ((x + t * 40) % 70 < 10) continue; y += (Math.random() - 0.5) * 30; } y += (100 - st) / 100 * Math.sin(x * 0.37) * 10; x ? c.lineTo(x, 55 + y) : c.moveTo(x, 55 + y); } c.stroke(); c.shadowBlur = 0; requestAnimationFrame(draw); };
  requestAnimationFrame(draw); return cv;
}
function tunePanel(r, inst) {
  const d = A.ITEMS[inst.id], s = S();
  r.append(h('div.card', null, h('div.h', null, `${d.icon} ${IT.name(inst)}`), h('div.sub', null, d.type === 'weapon' ? `ประเภท: ${A.WCLASS[d.cls].n}` : d.type)));
  if (d.type === 'weapon') {
    const stab = Math.round(inst.stab ?? 100);
    r.append(h('div.card', null, h('div.row', { style: 'justify-content:space-between' }, h('span', null, 'ความเสถียร (Tuning Stability)'), h('b', { class: stab < 50 ? 'red' : '' }, stab + '%')), bar(stab, stab < 50 ? '#ef4444' : '#ffb347'), h('div.row', { style: 'gap:6px;margin-top:6px' }, h('button.btn.sm', { onclick: () => { inst.stab = 100; A.audio.bell(392, 0.05); U.toast('เวเลนเคาะรีเซ็ตความถี่ — ความเสถียร 100%', 'good'); A.invalidate(); U.refresh('anvil'); } }, '🔔 เคาะรีเซ็ตความถี่ (ฟรี)'), h('span.sub', null, `ความถี่รวม: ${IT.freqHz(inst)} Hz`))));
    r.append(oscilloscope(inst));
    const cs = IT.chordStatus(inst); r.append(h('div', { style: 'margin:4px 0;font-weight:700', class: cs.ok ? 'green' : 'red' }, 'สถานะคอร์ด: ' + cs.name));
    const socks = h('div.grid3'); [['fund', 'SLOT 1: FUNDAMENTAL'], ['harm', 'SLOT 2: HARMONIC'], ['reso', 'SLOT 3: RESONATOR']].forEach(([k, lab]) => {
      const f = inst.forks[k]; const un = IT.forkUnlocked(inst, k);
      const card = h('div.card', null, h('div.sub', null, lab));
      if (!un) card.append(h('div.mut', null, k === 'harm' ? '🔒 ปลดล็อกที่ +4' : '🔒 ปลดล็อกที่ +10'));
      else if (f) { const fd = A.ITEMS[f.id]; const n = h('div', null, `${fd.icon} ${fd.th}`); U.tip(n, () => U.itemTip(f, false)); card.append(n, h('button.btn.sm', { onclick: () => IT.unsocket(inst, k) }, 'ถอด')); }
      else { const opts = S().inv.filter((x) => A.ITEMS[x.id].type === 'fork' && A.ITEMS[x.id].fslot === k); if (!opts.length) card.append(h('div.mut', null, 'ว่าง — ไม่มีส้อมที่เข้ากันในกระเป๋า')); opts.forEach((o) => { const od = A.ITEMS[o.id]; const bt = h('button.btn.sm', { style: 'display:block;margin:2px 0', onclick: () => IT.socket(inst, o) }, `${od.icon} ${od.th}`); U.tip(bt, () => U.itemTip(o, false) + previewFork(inst, o)); card.append(bt); }); }
      socks.append(card);
    });
    r.append(socks);
  }
  const c = IT.refineCost(inst);
  if (!c) r.append(h('div.card.gold', null, '★ ระดับสูงสุด +10 — เสียงคำรามของสัตว์ร้ายบรรพกาลก้องกังวาน'));
  else {
    const have = IT.count(c.mat) + (c.mat === 'mat_shard' ? IT.count('iron_bone') * 2 : 0);
    const prot = h('input', { type: 'checkbox', id: 'protChk' }); const sap = h('input', { type: 'checkbox', id: 'sapChk' });
    r.append(h('div.card', null, h('div.h', null, `ตีบวก +${c.L - 1} → +${c.L}`), h('div', null, `โอกาสสำเร็จ ${Math.round(c.rate * 100)}% · ล้มเหลว: ${{ NONE: 'คงระดับ', DOWNGRADE_1: 'ลด 1 ขั้น', DESTROY: 'แตกเป็นผงผลึก (Dissonant Fracture)' }[c.fail]}`), h('div', null, `ต้นทุน: ${A.fmt(c.gold)} 🪙 + ${A.ITEMS[c.mat].icon} ${A.ITEMS[c.mat].th} ×${c.qty} `, h('span', { class: have >= c.qty ? 'green' : 'red' }, `(มี ${have})`)), h('div.sub', null, `โบนัสสเตตัสสะสม: ×${c.mult} · Perfect Sync เพิ่มอีก +5%`), c.fail === 'DESTROY' ? h('label.row', { style: 'gap:6px;margin-top:4px' }, prot, `ใช้คัมภีร์คุ้มครอง (มี ${IT.count('protect_scroll')})`) : '', h('label.row', { style: 'gap:6px' }, sap, `ใช้น้ำยางทองเหลืองหลอม (Perfect zone +15%, มี ${IT.count('molten_sap')})`), h('button.btn.gold.big', { style: 'margin-top:8px', onclick: () => forgeMinigame(inst, { protect: prot.checked, sap: sap.checked }) }, '🔨 เทียบเสียง / FORGE (Space)')));
  }
}
function previewFork(w, f) { const cur = A.stats(); const fd = A.ITEMS[f.id]; return `<div class="tt"><div class="sub">พรีวิว:</div>${fd.flat ? `<div class="up">+${fd.flat} ดาเมจธาตุ</div>` : ''}${fd.crit ? `<div class="up">+${fd.crit}% คริ</div>` : ''}${fd.aspd < 0 ? `<div class="dn">${fd.aspd}% ความเร็ว</div>` : fd.aspd ? `<div class="up">+${fd.aspd}% ความเร็ว</div>` : ''}${fd.pure ? '<div class="dn">ลบเอฟเฟกต์ธาตุทั้งหมด</div>' : ''}${fd.el === 'ultra' && (A.ITEMS[w.id].el || A.WCLASS[A.ITEMS[w.id].cls].el) === 'infra' ? '<div class="dn">⚠ จะเกิด Dissonance −15%</div>' : ''}</div>`; }
function forgeMinigame(inst, o) {
  const c = IT.refineCost(inst); if (!c) return;
  if (S().gold < c.gold) return U.toast('เหรียญทองเหลืองไม่พอ', 'bad');
  const have = IT.count(c.mat) + (c.mat === 'mat_shard' ? IT.count('iron_bone') * 2 : 0); if (have < c.qty) return U.toast('วัตถุดิบตีบวกไม่พอ', 'bad');
  if (o.protect && !IT.has('protect_scroll')) return U.toast('ไม่มีคัมภีร์คุ้มครอง', 'bad');
  U.minigame('แท่นปรับเทียบเสียง: HARMONIC SYNC', 'เวเลนเคาะนำ 3 ครั้ง (ติ๊ง… ติ๊ง… ติ๊ง…) จากนั้นกด <kbd>Space</kbd> / แตะ เมื่อมาร์กเกอร์ส้อมเสียงอยู่ใน <b class="gold">PERFECT ZONE</b> ให้ครบ 3 จังหวะ', (api) => {
    const { ctx: g } = api; let phase = 'lead', t = 0, taps = 0, hits = [], marker = 0, done = false, flash = 0, result = null;
    const zone = 0.07 * (o.sap ? 1.15 : 1) * (A.S.flags.mineGuardian ? 1 : 1);
    const zoneC = () => 0.5 + Math.sin(hits.length * 2.1) * 0.25;
    api.onKey((e, down) => { if (!down || e.code !== 'Space' || phase !== 'play') return; const d = Math.abs(marker - zoneC()); const q = d < zone * 0.5 ? 'PERFECT' : d < zone ? 'GOOD' : 'MISS'; hits.push(q); flash = 1; if (q === 'PERFECT') { A.audio.chord([523, 659, 784], 0.4, 'sine', 0.05); A.fx.flash('#3ad1ff', 0.08); } else if (q === 'GOOD') A.audio.clink(); else { A.audio.tone(2200, 0.3, 'sawtooth', 0.04, 0, 2600); if (inst.stab != null) inst.stab = Math.max(0, inst.stab - 4); } marker = 0; if (hits.length >= 3) { phase = 'hold'; t = 0; } });
    return (dt) => {
      t += dt; g.clearRect(0, 0, 600, 280); const bgc = phase === 'hold' ? `rgba(0,0,0,${Math.min(0.5, t * 0.6)})` : '#070b14'; g.fillStyle = '#070b14'; g.fillRect(0, 0, 600, 280); g.fillStyle = bgc; g.fillRect(0, 0, 600, 280);
      // target & current waves
      g.lineWidth = 2; g.strokeStyle = '#ffb347'; g.beginPath(); for (let x = 0; x < 600; x++) { const y = 60 + Math.sin(x * 0.06 + t * 4) * 18; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.fillStyle = '#ffb347'; g.font = '11px Chakra Petch'; g.fillText('TARGET WAVE (คลื่นเป้าหมายของเวเลน)', 10, 20);
      const sync = hits.filter((x) => x !== 'MISS').length / 3; g.strokeStyle = '#3ad1ff'; g.beginPath(); for (let x = 0; x < 600; x++) { const y = 130 + Math.sin(x * 0.06 + t * 4 + (1 - sync) * 2.4) * 18 + (hits.includes('MISS') ? Math.sin(x * 0.5) * 4 : 0); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.fillStyle = '#3ad1ff'; g.fillText('CURRENT WAVE (คลื่นของคุณ)', 10, 100);
      if (phase === 'lead') { const k = Math.floor(t / 0.55); if (k > taps && k <= 3) { taps = k; A.audio.clang(); } g.fillStyle = '#fde68a'; g.font = '700 22px Chakra Petch'; g.fillText('ติ๊ง… '.repeat(Math.min(3, taps)), 200, 220); if (t > 2.0) { phase = 'play'; t = 0; } }
      if (phase === 'play') { marker += dt * 0.9; if (marker > 1) { hits.push('MISS'); marker = 0; A.audio.tone(2200, 0.2, 'sawtooth', 0.03); if (hits.length >= 3) { phase = 'hold'; t = 0; } } const zc = zoneC(); g.fillStyle = 'rgba(250,204,21,0.25)'; g.fillRect(40 + (zc - zone) * 520, 190, zone * 2 * 520, 34); g.strokeStyle = '#facc15'; g.strokeRect(40 + (zc - zone) * 520, 190, zone * 2 * 520, 34); g.fillStyle = 'rgba(255,255,255,0.15)'; g.fillRect(40, 205, 520, 4); g.font = '20px serif'; g.fillText('🍴', 32 + marker * 520, 216); }
      g.font = '700 14px Chakra Petch'; hits.forEach((q, i) => { g.fillStyle = q === 'PERFECT' ? '#3ad1ff' : q === 'GOOD' ? '#4ade80' : '#ef4444'; g.fillText(q, 160 + i * 110, 256); });
      if (phase === 'hold' && !done) { g.fillStyle = `rgba(255,255,255,${Math.min(0.6, t / 1.2 * 0.6)})`; g.beginPath(); g.arc(300, 150, 60 * (1 - Math.min(1, t / 1.2)) + 8, 0, 7); g.fill(); if (t > 1.2) { done = true; result = IT.refine(inst, { protect: o.protect, sap: o.sap, perfect: hits.filter((x) => x === 'PERFECT').length }); showForgeResult(api, inst, result); } }
    };
  });
}
function showForgeResult(api, inst, r) {
  api.close(); if (r.err) return U.toast(r.err, 'bad');
  const box = h('div.forge' + (r.success ? '.success' : '.fail'), null, h('div.forge-core'), h('div.forge-txt', null, r.success ? `+${inst.ref} SUCCESS` : r.destroyed ? 'FRACTURED' : 'DISSONANT'));
  A.ui.minigame(r.success ? 'การจูนระดับเสียงขั้นสุดท้าย — สำเร็จ!' : 'การตีบวกล้มเหลว', '', (api2) => { api2.cv.replaceWith(box); api2.info.innerHTML = r.success ? `เวเลนยกค้อนพยักหน้า และสลักตัวเลข <b class="gold">+${inst.ref}</b> ลงบนโคนอาวุธ${r.perfect >= 2 ? '<br>✦ Perfect Sync: โบนัสสเตตัส +5%' : ''}${r.proc ? '<br>✦ ' + A.esc(r.proc) : ''}${r.unlock ? '<br>🔓 ' + r.unlock : ''}` : `${A.esc(r.result)}${r.dust ? `<br>ได้ Dust of Creation ×${r.dust}` : ''}`; api2.btn('ปิด', () => { api2.close(); U.refresh('anvil'); }, 'gold'); });
  if (r.success) { A.audio.success(); A.fx.flash('#fde68a', 0.3); A.fx.shake(6); if (inst.ref >= 7) A.net && A.net.chat(`✨ ตีบวก ${IT.name(inst)} สำเร็จ!`, 'all', null, true); } else { A.audio.fail(); A.fx.shake(10); }
}
function rerollPanel(r, inst) {
  if (!inst.subs || !inst.subs.length) return r.append(h('div.mut', null, 'อุปกรณ์นี้ไม่มีออปชั่นย่อย'));
  const c = IT.rerollCost(inst, rerollLocks);
  r.append(h('div.h', null, 'Targeted Modification with Slot Locking'));
  inst.subs.forEach((sb, i) => { const lab = A.CFG.substat.pool.find((p) => p.id === sb.id); const chk = h('input', { type: 'checkbox' }); chk.checked = rerollLocks.includes(i); chk.onchange = () => { if (chk.checked) { if (rerollLocks.length >= 3) { chk.checked = false; return; } rerollLocks.push(i); } else rerollLocks = rerollLocks.filter((x) => x !== i); U.refresh('anvil'); }; r.append(h('label.card.row', { style: 'gap:8px' }, chk, `${lab.label} +${sb.val}${lab.pct ? '%' : ''}`, h('span.sub', null, `T${sb.tier} · ${lab.cat}`))); });
  r.append(h('div.card', null, `ล็อก ${rerollLocks.length} ช่อง (×${A.CFG.substat.reroll.lock[rerollLocks.length]}) · รีโรลมาแล้ว ${inst.rr || 0} ครั้ง`, h('div', null, `ต้นทุน: ${A.fmt(c.gold)} 🪙 + ✨ Astral Dust ×${c.dust} (มี ${IT.count('astral_dust')})`), h('button.btn.gold', { style: 'margin-top:6px', onclick: () => { const res = IT.reroll(inst, rerollLocks); if (res.err) U.toast(res.err, 'bad'); else { A.audio.chord([440, 554, 659]); U.toast('🎲 สุ่มออปชั่นใหม่แล้ว', 'good'); } U.refresh('anvil'); } }, '🎲 รีโรล')));
}
function salvagePanel(r, inst) {
  const y = IT.salvageYield(inst); if (!y) return r.append(h('div.mut', null, 'ไอเทมนี้ย่อยไม่ได้ (ผูกมัด/อุปกรณ์ผู้บุกเบิก)'));
  r.append(h('div.card', null, h('div.h', null, 'ผลตอบแทนการย่อย (Refined Recovery Engine)'), h('div', null, `🪙 ${A.fmt(y.gold)}`), ...Object.entries(y.items).map(([k, v]) => h('div', null, `${A.ITEMS[k].icon} ${A.ITEMS[k].th} ×${v}`)), h('div.sub', null, 'โอกาส Salvage Critical 5% (×1.5) · ส้อมเสียงที่ติดอยู่จะคืนเข้ากระเป๋า'), h('button.btn.red', { style: 'margin-top:6px', onclick: () => { if (Object.values(S().equip).includes(inst) || S().relics.includes(inst)) return U.toast('ถอดอุปกรณ์ก่อนย่อย', 'bad'); if (!confirm('ยืนยันการย่อย?')) return; const res = IT.salvage(inst); if (res.crit) U.toast('💥 Salvage Critical!', 'gold'); anvilSel = null; U.refresh('anvil'); } }, '⚒️ ย่อยสลาย')));
}
let craftCat = 'boss';
function craftPanel(b) {
  const cats = { boss: 'ระดับบอส', weapon: 'อาวุธ', armor: 'เกราะ/โล่', fork: 'ส้อมเสียง', relic: 'เครื่องราง', tack: 'อุปกรณ์พาหนะ', misc: 'แร่/อื่น ๆ' };
  const t = h('div.tabs'); for (const k in cats) t.append(h('button.tab' + (craftCat === k ? '.on' : ''), { onclick: () => { craftCat = k; U.refresh('anvil'); } }, cats[k])); b.append(t);
  A.RECIPES.filter((r) => r.cat === craftCat).forEach((r) => {
    const d = A.ITEMS[r.out[0]]; const ok = IT.canCraft(r);
    const needs = Object.entries(r.need).filter(([, v]) => v).map(([k, v]) => h('span', { class: IT.has(k, v) ? 'green' : 'red', style: 'margin-right:8px' }, `${A.ITEMS[k].icon}${A.ITEMS[k].th} ${IT.count(k)}/${v}`));
    const ich = Object.entries(r.ichor || {}).map(([k, v]) => h('span', { class: (S().ichor[k] || 0) >= v ? 'green' : 'red', style: 'margin-right:8px' }, `💧ไอเคอร์ ${k} ${S().ichor[k] || 0}/${v} mL`));
    const nm = h('b', { class: 'r-' + d.rarity }, `${d.icon} ${r.th || d.th}${r.qty ? ' ×' + r.qty : ''}`); U.tip(nm, () => U.itemTip({ id: d.id, subs: [] }, false));
    b.append(h('div.card', null, h('div.row', { style: 'justify-content:space-between' }, nm, h('button.btn.sm' + (ok ? '.gold' : ''), { disabled: ok ? null : 'disabled', onclick: () => { if (r.cat === 'boss') craftQuench(r); else { IT.craft(r); U.refresh('anvil'); } } }, '🔥 หลอม')), h('div', { style: 'font-size:11.5px;margin-top:4px' }, ...needs, ...ich, h('span', null, `🪙 ${A.fmt(r.gold || 0)}`), r.dust ? h('span', { class: S().dust >= r.dust ? 'green' : 'red' }, ` ✧ ${A.fmt(r.dust)} Dust`) : '')));
  });
}
function craftQuench(r) { // Acoustic Quenching: march rhythm 4 beats → Major Triad
  U.minigame('การหล่อเย็นด้วยเสียง (Acoustic Quenching)', 'เวเลนเคาะทั่งจังหวะมาร์ช 4 ครั้ง — กด <kbd>Space</kbd> ตามจังหวะ ถ้าครบ ท่อไอเสียจะพ่นไอน้ำเป็นคอร์ด Major Triad', (api) => {
    let t = 0, beats = 0, ok = 0, last = -1, fin = false; const per = 0.6;
    api.onKey((e, d) => { if (!d || e.code !== 'Space' || fin) return; const ph = (t % per) / per; const good = ph < 0.18 || ph > 0.82; if (good && last !== Math.round(t / per)) { ok++; last = Math.round(t / per); A.audio.onBeat(); } else A.audio.tone(200, 0.1, 'square', 0.02); });
    return (dt) => { t += dt; const g = api.ctx; g.fillStyle = '#0c0a05'; g.fillRect(0, 0, 600, 280); const b2 = Math.floor(t / per); if (b2 > beats && b2 <= 4) { beats = b2; A.audio.clang(); } const ph = (t % per) / per; g.fillStyle = '#f59e0b'; g.beginPath(); g.arc(300, 140, 40 + (1 - ph) * 30, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '700 18px Chakra Petch'; g.fillText(`จังหวะ ${Math.min(4, beats)}/4 · ตรงจังหวะ ${ok}`, 210, 250); if (beats >= 4 && t > per * 4.6 && !fin) { fin = true; api.close(); if (IT.craft(r)) { if (ok >= 3) { A.audio.chord([261.6, 329.6, 392], 1.5, 'triangle', 0.06); U.toast('♨️ ไอน้ำพ่นเป็นคอร์ด Major Triad — การสร้างสมบูรณ์แบบ!', 'gold'); const it = S().inv[S().inv.length - 1]; if (it && it.subs) A.items.rollNewSub(it); } } U.refresh('anvil'); } };
  });
}
// ------------------------------------------------------------------ Skills constellation
let draft = {};
W.skills = { title: 'ผังทักษะ: เส้นทางขับขาน (The Paths of the Cadence)', icon: '✨', w: 760, render(b) {
  const s = S(); const spent = Object.keys(draft).reduce((a, k) => a + A.SKILLS[k].cost, 0); const pts = s.skillPts - spent;
  const wrap = h('div.const-wrap'); const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none'); wrap.append(svg);
  for (const id in A.SKILLS) { const n = A.SKILLS[id]; if (!n.req) continue; const p = A.SKILLS[n.req]; const ln = document.createElementNS('http://www.w3.org/2000/svg', 'line'); ln.setAttribute('x1', p.x); ln.setAttribute('y1', p.y); ln.setAttribute('x2', n.x); ln.setAttribute('y2', n.y); const got = s.skills[id] || draft[id]; ln.setAttribute('stroke', got ? '#ffcc00' : 'rgba(255,255,255,.18)'); ln.setAttribute('stroke-width', got ? 0.6 : 0.3); if (got) ln.setAttribute('style', 'filter:drop-shadow(0 0 1px #ffcc00)'); svg.append(ln); }
  for (const id in A.SKILLS) {
    const n = A.SKILLS[id]; const got = s.skills[id], dr = draft[id]; const reqOk = !n.req || s.skills[n.req] || draft[n.req]; const can = !got && !dr && reqOk && s.level >= n.lv && pts >= n.cost;
    const el = h('div.node.' + n.shape + (got ? '.got' : '') + (dr ? '.draft' : '') + (!got && !reqOk ? '.locked' : '') + (can ? '.ready' : ''), { style: `left:${n.x}%;top:${n.y}%`, onclick: () => { if (can) { draft[id] = 1; A.audio.tone(660, 0.1); } else if (dr) delete draft[id]; U.refresh('skills'); } });
    el.innerHTML = n.shape === 'active' ? `<span>${n.icon || '◆'}</span>` : n.shape === 'keystone' ? '' : '';
    U.tip(el, () => `<div class="tt"><div class="tt-n">${n.th}</div><div class="sub">${n.n} · ${n.pass ? 'พาสซีฟ' : n.ult ? 'อัลติเมต' : 'แอ็กทีฟ'} · ต้องการ Lv${n.lv} · ${n.cost} แต้ม</div><hr><div>${n.d}</div>${n.arc ? `<div class="sub">Arc ${n.arc} · CD ${n.cd} วิ</div>` : ''}</div>`);
    wrap.append(el, h('div.node-lab', { style: `left:${n.x}%;top:calc(${n.y}% + 20px)` }, n.th));
  }
  ['Percussive · ค้อน/แรงสั่น', 'Harmonic · ส้อมเสียง/สั่นพ้อง', 'Taciturn · กริชไร้เสียง/ดูดคลื่น'].forEach((t, i) => wrap.append(h('div.node-lab', { style: `left:${[16, 50, 84][i]}%;top:2%;color:${['#ff7a3d', '#b56cff', '#94a3b8'][i]};font-size:11px` }, t)));
  const n = Object.keys(draft).length;
  b.append(h('div.row', { style: 'justify-content:space-between;margin-bottom:8px' }, h('span', null, `แต้มทักษะ: `, h('b.gold', null, String(pts)), n ? h('span.sub', null, ` (ร่าง ${n} โหนด — ยังไม่ยืนยัน)`) : ''), h('span', null, h('button.btn.sm.gold', { disabled: n ? null : 'disabled', onclick: () => { for (const k in draft) { s.skills[k] = 1; s.skillPts -= A.SKILLS[k].cost; if (!A.SKILLS[k].pass) { const free = s.hotbar.indexOf(null); if (free >= 0) s.hotbar[free] = k; } } draft = {}; A.invalidate(); A.audio.levelup(); U.renderHotbar(); U.refresh('skills'); } }, '✓ ยืนยัน'), ' ', h('button.btn.sm', { onclick: () => { draft = {}; U.refresh('skills'); } }, 'ยกเลิกร่าง'), ' ', h('button.btn.sm.red', { onclick: () => { const cost = 3000 * s.level; if (!confirm(`รีเซ็ตผังทักษะทั้งหมด (${A.fmt(cost)} 🪙)?`)) return; if (!A.spendGold(cost)) return U.toast('เหรียญไม่พอ', 'bad'); let back = 0; for (const k in s.skills) if (k !== 'origin') back += A.SKILLS[k].cost; s.skills = { origin: 1 }; s.skillPts += back; s.hotbar = s.hotbar.map((x) => (x && A.SKILLS[x] ? null : x)); A.invalidate(); U.renderHotbar(); U.refresh('skills'); } }, '↺ Respec'))), wrap, h('div.sub', { style: 'margin-top:6px' }, '◯ พาสซีฟ · ◆ แอ็กทีฟ · ★ คีย์สโตน/อัลติเมต — คลิกเพื่อร่าง แล้วกดยืนยัน (Respec Safety) · คลิกขวาที่ฮอตบาร์เพื่อจัดสกิล'));
} };
// ------------------------------------------------------------------ World map & warp
const MAPPOS = { camp: [50, 46], groves: [50, 62], mining: [70, 62], chalk: [80, 44], trenches: [28, 72], steppes: [78, 24], caldera: [90, 14], precinct: [60, 22], tower1: [60, 10], peaks: [36, 18] };
W.map = { title: 'แผนที่เสียง · เอเธลการ์ด (Acoustic Cartography)', icon: '🗺️', w: 760, render(b) {
  const s = S(); const cur = A.G.map.id; const box = h('div', { style: 'position:relative;height:420px;border-radius:12px;background:radial-gradient(ellipse at 50% 60%,#1d2b3a,#05070c);overflow:hidden' });
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); svg.setAttribute('viewBox', '0 0 100 100'); svg.setAttribute('preserveAspectRatio', 'none'); svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; box.append(svg);
  [['camp', 'groves'], ['groves', 'mining'], ['groves', 'trenches'], ['mining', 'chalk'], ['chalk', 'precinct'], ['chalk', 'steppes'], ['steppes', 'caldera'], ['steppes', 'peaks'], ['precinct', 'tower1']].forEach(([a, c]) => { const l = document.createElementNS('http://www.w3.org/2000/svg', 'line'); l.setAttribute('x1', MAPPOS[a][0]); l.setAttribute('y1', MAPPOS[a][1]); l.setAttribute('x2', MAPPOS[c][0]); l.setAttribute('y2', MAPPOS[c][1]); l.setAttribute('stroke', 'rgba(201,161,74,.35)'); l.setAttribute('stroke-width', 0.4); l.setAttribute('stroke-dasharray', '1 1'); svg.append(l); });
  for (const id in MAPPOS) { const d = A.MAPS[id]; const [x, y] = MAPPOS[id]; const disc = s.flags['disc_' + id] || id === 'camp'; const al = A.world.spireAlign(id); const col = { orth: '#ffcc00', drift: '#94a3b8', chitin: '#d97706', silent: '#334155' }[al] || '#3ad1ff';
    const el = h('div', { style: `position:absolute;left:${x}%;top:${y}%;transform:translate(-50%,-50%);text-align:center;cursor:${disc ? 'pointer' : 'default'};opacity:${disc ? 1 : 0.45}` }); el.innerHTML = `<div style="width:${id === cur ? 18 : 12}px;height:${id === cur ? 18 : 12}px;margin:auto;border-radius:50%;background:${col};box-shadow:0 0 12px ${col};border:2px solid ${id === cur ? '#fff' : 'transparent'}"></div><div style="font:600 10.5px var(--font-h);white-space:nowrap;text-shadow:0 1px 3px #000">${d.th}</div><div class="sub" style="font-size:9.5px">Lv ${d.lv[0]}-${d.lv[1]}${d.prov ? ' · ' + A.world.weatherOf(id).short : ''}</div>`;
    U.tip(el, () => `<div class="tt"><div class="tt-n">${d.th}</div><div class="sub">${d.name}</div>${d.prov ? `<div>หอคอยกระจายเสียง: <b>${A.world.alignName(al)}</b></div><div>สภาพอากาศ: ${A.world.weatherOf(id).label}</div>` : ''}${disc ? '<div class="gold">คลิกเพื่อวาร์ป</div>' : '<div class="mut">ยังไม่ค้นพบ — เดินทางไปถึงเพื่อปลดล็อกจุดวาร์ป</div>'}</div>`);
    if (disc && id !== cur) el.onclick = () => A.game.warp(id);
    box.append(el); }
  b.append(box, h('div.sub', { style: 'margin-top:6px' }, 'วาร์ปผ่านเสาจูนวิญญาณ: ค่าธรรมเนียมตามระยะ (ภาษีเมืองเข้ากองคลังกิลด์ผู้ครองหอคอย) · ดันเจี้ยนใช้พลังงาน'));
} };
// ------------------------------------------------------------------ Codex (Bestiary & Resonance Fork sockets)
W.codex = { title: 'สมุดภาพ: Bestiary of the Cacophony', icon: '📖', w: 640, render(b) {
  const s = S(); const all = Object.keys(A.MONS).filter((k) => k !== 'phantom' && k !== 'spire_boss'); const seen = all.filter((k) => s.codex.seen[k]);
  b.append(h('div.row', { style: 'justify-content:space-between' }, h('div.h', null, `ค้นพบ ${seen.length}/${all.length}`), h('span.sub', null, 'ล่า 10 ตัว = เปิดลอร์ · 50 = เปิดจุดอ่อน · 100 = Codex Resonance (+3% ดาเมจต่อชนิดนั้น)')));
  const grid = h('div.grid2');
  all.forEach((k) => { const d = A.MONS[k], n = s.codex.kills[k] || 0, sn = s.codex.seen[k]; const c = h('div.card', { style: sn ? '' : 'opacity:.45' }); c.append(h('div.row', { style: 'justify-content:space-between' }, h('b', null, sn ? `${d.th}` : '???'), h('span.sub', null, `ล่าแล้ว ${n}`)), h('div.sub', null, sn ? d.name + ` · Lv${d.lv} · ${A.EL[d.el].n}` : 'ยังไม่พบ'));
    if (n >= 10) c.append(h('div', { style: 'font-size:11.5px;margin-top:4px' }, d.lore));
    if (n >= 50) c.append(h('div.sub', null, 'ตอบสนองธาตุ: ' + Object.entries(d.res).map(([e, v]) => `${A.EL[e].n} ×${v}`).join(' · ')));
    if (n >= 100) c.append(h('div.gold', { style: 'font-size:11px' }, '✦ Codex Resonance ทำงาน'));
    grid.append(c); });
  b.append(grid);
} };
// ------------------------------------------------------------------ Loadout manager
W.loadout = { title: 'RESONANCE LOADOUT PRESET', icon: '🎼', w: 560, render(b) {
  const s = S(), st = A.stats();
  [0, 1, 2].forEach((i) => { const L = s.loadouts[i]; const inp = h('input', { value: L ? L.name : ['Seismic Breaker', 'Ultrasonic Phantom', 'Void Executioner'][i], style: 'background:rgba(0,0,0,.3);border:1px solid var(--line);border-radius:6px;padding:4px 6px;color:var(--text)' });
    b.append(h('div.card.row', { style: 'gap:8px' }, h('b', null, `SLOT ${i + 1}`), inp, h('button.btn.sm', { onclick: () => { IT.saveLoadout(i, inp.value); U.refresh('loadout'); } }, '💾 บันทึกชุดปัจจุบัน'), L ? h('button.btn.sm.gold', { onclick: () => IT.applyLoadout(i) }, '▶ ใช้') : '')); });
  b.append(h('div.card', null, h('div.h', null, 'ผลลัพธ์รวม (TOTAL SUMMARY)'), h('div.kv', null, h('span', null, 'Physical DEF'), h('span', null, String(st.def)), h('span', null, 'Decibel Absorp'), h('span', null, st.db + ' dB'), h('span', null, 'Total Weight'), h('span', null, `${st.kg} kg (${A.WEIGHT[st.weight].n})`), h('span', null, 'สถานะคอร์ดรวม'), h('span.gold', null, st.chord.name))));
} };
// ------------------------------------------------------------------ Wardrobe & cosmetic vault (Gold-to-Cosmetic sink)
W.wardrobe = { title: 'ตู้เสื้อผ้า & Gold-to-Cosmetic Vault', icon: '👗', w: 600, render(b) {
  const s = S(), cs = s.cosmetics;
  const prev = h('canvas', { width: 140, height: 170 }); const pc = prev.getContext('2d'); pc.translate(70, 150); pc.scale(2.2, 2.2); A.drawHuman(pc, A.game.playerLook(), { face: 1, weapon: A.stats().wcls, el: A.stats().el, skin: cs.look.weaponSkin });
  const hairs = h('div.row', { style: 'gap:4px;flex-wrap:wrap' }); A.HAIRS.forEach(([c, n], i) => hairs.append(h('button.btn.sm', { style: `border-color:${c};${cs.look.hair === i ? 'box-shadow:0 0 0 2px ' + c : ''}`, onclick: () => { cs.look.hair = i; A.net.sendState(true); U.refresh('wardrobe'); } }, n)));
  const list = h('div');
  for (const k in A.COSMETICS) { const C = A.COSMETICS[k]; const own = cs.owned.includes(k); const kind = C.back ? 'back' : C.weaponSkin ? 'weaponSkin' : C.mountSkin ? 'mountSkin' : 'outfit'; const on = (kind === 'outfit' && cs.look.outfit === k) || cs.look[kind] === (C.back || C.weaponSkin || C.mountSkin);
    list.append(h('div.card.row', { style: 'justify-content:space-between' }, h('span', null, (on ? '✓ ' : '') + C.n), own ? h('button.btn.sm', { onclick: () => { if (kind === 'outfit') cs.look.outfit = k; else cs.look[kind] = on ? null : C.back || C.weaponSkin || C.mountSkin; A.net.sendState(true); U.refresh('wardrobe'); } }, on ? 'ถอด' : 'สวม') : C.honor ? h('span.sub', null, `ร้านเกียรติยศ ${C.honor} แต้ม`) : C.price ? h('button.btn.sm.gold', { onclick: () => { if (!A.spendGold(C.price)) return U.toast('เหรียญไม่พอ', 'bad'); cs.owned.push(k); A.audio.coin(); U.refresh('wardrobe'); } }, `${A.fmt(C.price)} 🪙`) : h('span.sub', null, 'กาชา/กิจกรรม'))); }
  b.append(h('div', { style: 'display:grid;grid-template-columns:160px 1fr;gap:12px' }, h('div', null, prev, h('button.btn.sm.gold', { style: 'width:100%;margin:4px 0', onclick: () => { U.closeWin('wardrobe'); A.creator.open({ edit: true }, () => A.net.sendState(true)); } }, '✂️ ปรับรูปลักษณ์ตัวละคร'), h('div.sub', null, 'สีผม'), hairs), list));
} };
// ------------------------------------------------------------------ Celestial Vault
let vtab = 0;
W.vault = { title: 'คลังเทพ (Celestial Vault)', icon: '🏦', w: 520, render(b) {
  const s = S(); const t = h('div.tabs'); ['แท็บ 1 · วัสดุ', 'แท็บ 2 · อุปกรณ์', 'แท็บ 3 · คลังบัญชี'].forEach((n, i) => t.append(h('button.tab' + (vtab === i ? '.on' : ''), { onclick: () => { vtab = i; U.refresh('vault'); } }, n)));
  const grid = h('div.inv-grid'); s.vault.tabs[vtab].forEach((it, i) => grid.append(cell(it, { onclick: () => { if (s.inv.length >= IT.cap()) return U.toast('กระเป๋าเต็ม', 'bad'); s.vault.tabs[vtab].splice(i, 1); if (it.n) IT.add(it.id, it.n, { silent: true }); else s.inv.push(it); U.refresh('vault'); } })));
  const inv = h('div.inv-grid'); s.inv.forEach((it) => inv.append(cell(it, { onclick: () => { IT.removeInst(it); if (it.n) { const ex = s.vault.tabs[vtab].find((v) => v.id === it.id && v.n); if (ex) ex.n += it.n; else s.vault.tabs[vtab].push(it); } else s.vault.tabs[vtab].push(it); U.refresh('vault'); } })));
  b.append(t, h('div.sub', null, 'คลิกเพื่อถอน'), grid, h('div.row', { style: 'margin:8px 0;gap:6px' }, h('button.btn.sm.gold', { onclick: () => { const n = IT.quickStack(); U.toast(`Quick Stack: ฝากวัตถุดิบ ${n} ชนิด`, 'good'); U.refresh('vault'); } }, '⇣ Quick Stack'), h('span.sub', null, `เงินในคลัง ${A.fmt(s.vault.gold)} 🪙`), h('button.btn.sm', { onclick: () => { const v = Math.floor(s.gold / 2); s.gold -= v; s.vault.gold += v; U.refresh('vault'); } }, 'ฝากครึ่งหนึ่ง'), h('button.btn.sm', { onclick: () => { s.gold += s.vault.gold; s.vault.gold = 0; U.refresh('vault'); } }, 'ถอนทั้งหมด')), h('div.sub', null, 'กระเป๋า — คลิกเพื่อฝาก'), inv);
} };
// ------------------------------------------------------------------ NPC shops
A.SHOPS = {
  quartermaster: { th: 'ร้านเสบียงแคมป์', items: ['vocal_tonic', 'cadence_tonic', 'dampening_drops', 'dampening_salt', 'shatter_resin', 'flash_flask', 'cryo_geode', 'pet_biscuit', 'mat_shard', 'w_rust_clapper', 'w_tin_sword', 'w_reed_estoc', 'w_bent_sickle', 'w_copper_rod', 'w_brass_knuckle', 'a_patch_hood', 'a_patch_vest', 'a_patch_gloves', 'a_patch_boots', 's_buckler', 'seed_bamboo', 'seed_lily', 'seed_reed'] },
  mine_warden: { th: 'ร้านแร่ตีบวก (ผู้คุมเหมือง)', items: ['mat_shard', 'mat_crystal', 'mat_core', 'ivory_resonite', 'sulfur_echo'], disc: () => (A.S.titles.includes('mine_guardian') ? 0.7 : 1) },
  orth_quartermaster: { th: 'ร้านค้านิกายสัตยประฆัง', items: ['a_orth_helm', 'a_orth_plate', 'a_reson_gaunt', 'a_orth_greaves', 's_aegis', 'f_holy_chord', 'w_holy_chord', 'w_sanctum_clapper', 't_brass_barding'], disc: () => (A.world.spireAlign('precinct') === 'orth' ? 0.6 : 1), need: () => A.world.spireAlign('precinct') !== 'drift' || 'นิกายปิดร้านในเขตที่ถูกคนไร้คลื่นยึด' },
  drifter_scout: { th: 'ตลาดมืดสมาพันธ์คนไร้คลื่น', items: ['w_drifter_dirk', 'f_void_vessel', 'null_slate', 'black_resin', 'deaf_draught', 'a_drift_mask', 'a_drift_garb'], need: () => A.PROVINCES.some((p) => A.world.spireAlign(p) === 'drift') || A.S.flags.gorg_C || 'ร้านเปิดเมื่อมีหอคอยมณฑลใดจูนเข้ากับคนไร้คลื่น' },
  chitin_elder: { th: 'ของแลกเผ่านิรันดร์ใต้พิภพ', items: ['t_web_saddle', 'harp_harpoon', 'seed_sponge', 'seed_orchid', 'seed_lichen', 'fish_coela'], need: () => true },
  skimmer_trader: { th: 'คอกค้าพาหนะ', mounts: true, items: ['cryo_geode', 't_tuning_bridle', 't_spring_stirrups'] },
  stormwatcher: { th: 'คลังนักพยากรณ์คลื่น', items: ['quartz', 'legend_resonite', 'prism_scales', 'standing_vial', 'r_csharp_shard'] },
  thomas_monk: { th: 'บริการล้างคำสาปอุปกรณ์ (ฟรี)', cleanse: true, items: [] },
  vern: { th: 'เมล็ดพันธุ์ของเมสโตรแวร์น', items: ['seed_bamboo', 'seed_lily', 'seed_reed', 'seed_polypore', 'seed_thistle', 'seed_moss', 'seed_fern', 'seed_bulb', 'seed_tendril'] },
  kelgan_camp: { th: 'ของจากพรานเฒ่า', items: ['pet_biscuit', 'cryo_geode', 'fillet', 'harp_harpoon'] }
};
let shopId = null;
U.openShop = (id) => { shopId = id; U.closeWin('shop'); U.openWin('shop', { title: A.SHOPS[id].th, icon: '🛒' }); };
W.shop = { title: 'ร้านค้า', icon: '🛒', w: 520, render(b) {
  const sh = A.SHOPS[shopId]; if (!sh) return; const s = S();
  if (sh.need) { const ok = sh.need(); if (ok !== true) { b.append(h('div.mut', null, ok)); return; } }
  if (sh.cleanse) { b.append(h('div', null, 'ภราดาโทมัสเคาะส้อมเสียงทวนจังหวะเพลงกล่อมเด็กเหนืออาวุธของคุณ...'), h('button.btn.gold', { onclick: () => { [...Object.values(s.equip), ...s.inv].forEach((x) => { if (x && x.stab != null) x.stab = 100; }); s.toxicity = 0; A.audio.chord([392, 494, 587], 1.4); U.toast('ล้างคำสาป: ความเสถียรอาวุธทั้งหมด 100% และล้างพิษเสียง', 'good'); } }, '🙏 ล้างคำสาปทั้งหมด (ฟรีตลอดเกม)')); return; }
  if (sh.mounts) { for (const k in A.MOUNTS) { const M = A.MOUNTS[k]; if (!M.price) continue; const own = s.mounts.some((m) => m.kind === k); const rep = M.price.rep; const ok = (s.rep[rep[0]] || 0) >= rep[1]; b.append(h('div.card.row', { style: 'justify-content:space-between' }, h('span', null, `${M.icon} ${M.th}`, h('div.sub', null, `${M.perk} · ต้องการชื่อเสียง ${A.world.alignName(rep[0])} ${rep[1]}`)), own ? h('span.green', null, 'มีแล้ว') : h('button.btn.sm.gold', { disabled: ok ? null : 'disabled', onclick: () => { if (!A.spendGold(M.price.gold)) return U.toast('เหรียญไม่พอ', 'bad'); A.life.giveMount(k); U.refresh('shop'); } }, `${A.fmt(M.price.gold)} 🪙`))); } }
  const disc = sh.disc ? sh.disc() : 1; if (disc < 1) b.append(h('div.green', null, `ส่วนลด ${Math.round((1 - disc) * 100)}%`));
  sh.items.forEach((id) => { const d = A.ITEMS[id]; if (!d) return; const price = Math.max(1, Math.round((d.price || 100) * disc * (A.econ2 ? A.econ2.priceIndex() : 1)));
    const nm = h('span', { class: 'r-' + d.rarity }, `${d.icon} ${d.th}`); U.tip(nm, () => U.itemTip({ id, subs: [] }, false));
    b.append(h('div.card.row', { style: 'justify-content:space-between;padding:6px 10px' }, nm, h('span', null, h('span.sub', null, `${A.fmt(price)} 🪙 `), h('button.btn.sm', { onclick: (e) => { const n = e.shiftKey ? 10 : 1; if (!A.spendGold(price * n)) return U.toast('เหรียญไม่พอ', 'bad'); IT.add(id, n); A.audio.coin(); U.refresh('shop'); } }, 'ซื้อ'))));
  });
  b.append(h('div.sub', null, 'Shift+คลิก = ซื้อ 10 ชิ้น · ขายของได้จากเมนูไอเทมในกระเป๋า'));
} };
// ------------------------------------------------------------------ Settings & keymap
W.settings = { title: 'ตั้งค่า (Accessibility & Comfort)', icon: '⚙️', w: 560, render(b) {
  const s = S(), st = s.settings;
  const slider = (lab, k, min, max, step, after) => { const i = h('input', { type: 'range', min, max, step, value: st[k], style: 'flex:1' }); i.oninput = () => { st[k] = +i.value; if (after) after(); }; return h('div.row', { style: 'gap:8px;margin:5px 0' }, h('span', { style: 'width:170px' }, lab), i); };
  const chk = (lab, k, after) => { const i = h('input', { type: 'checkbox' }); i.checked = !!st[k]; i.onchange = () => { st[k] = i.checked; if (after) after(); }; return h('label.row', { style: 'gap:8px;margin:4px 0' }, i, lab); };
  const cb = h('select', { onchange: (e) => { st.colorblind = e.target.value; U.applyHud(); } }); [['off', 'ปิด'], ['prot', 'Protanopia/Deuteranopia'], ['trit', 'Tritanopia']].forEach(([v, n]) => { const o = h('option', { value: v }, n); if (st.colorblind === v) o.selected = true; cb.append(o); });
  const name = h('input', { value: s.name, maxlength: 16, style: 'background:rgba(0,0,0,.3);border:1px solid var(--line);border-radius:6px;padding:4px 6px;color:var(--text)' });
  b.append(h('div.card', null, h('div.h', null, 'เสียง'), slider('เอฟเฟกต์ (SFX)', 'sfx', 0, 1, 0.05, A.audio.applyVol), slider('ดนตรี (BGM)', 'bgm', 0, 1, 0.05, A.audio.applyVol)),
    h('div.card', null, h('div.h', null, 'การมองเห็น & ความสบายตา'), slider('สั่นหน้าจอ', 'shake', 0, 1, 0.1), slider('ความเข้มเอฟเฟกต์', 'fxAlpha', 0.2, 1, 0.1), slider('ขนาด UI (80-120%)', 'uiScale', 0.8, 1.2, 0.05, U.applyHud), chk('แฟลชหน้าจอ', 'flash'), chk('แสดงตัวเลขดาเมจ', 'showDmg'), chk('เก็บของอัตโนมัติ', 'autoLoot'), h('div.row', { style: 'gap:8px' }, 'โหมดตาบอดสี', cb), h('div.sub', null, 'เสียงทุกชนิดมีสัญญาณภาพคู่กัน: วงแหวนเตือนสีส้ม, แถบจังหวะกระพริบ, ขอบจอสั่นสำหรับ Infrasound')),
    h('div.card', null, h('div.h', null, 'HUD'), h('div.row', { style: 'gap:6px;flex-wrap:wrap' }, h('button.btn.sm', { onclick: () => { U.closeWin('settings'); U.hudEdit(true); } }, '🛠️ โหมดแก้ไข HUD (`)'), h('button.btn.sm', { onclick: () => U.hudPreset('default') }, 'Preset: มาตรฐาน'), h('button.btn.sm', { onclick: () => U.hudPreset('compact') }, 'Preset: กะทัดรัด'), h('button.btn.sm', { onclick: () => U.hudPreset('stream') }, 'Preset: สตรีมเมอร์'), h('button.btn.sm', { onclick: () => U.toggleWin('keys') }, '⌨️ ปุ่มลัด / จอย (F1)'))),
    h('div.card', null, h('div.h', null, 'บัญชี & เซฟ'), h('div.row', { style: 'gap:6px' }, 'ชื่อ', name, h('button.btn.sm', { onclick: () => { s.name = name.value.trim().slice(0, 16) || s.name; A.net.sendState(true); A.save(); U.toast('บันทึกชื่อแล้ว', 'good'); } }, 'บันทึก')), h('div.row', { style: 'gap:6px;margin-top:6px;flex-wrap:wrap' }, h('button.btn.sm', { onclick: () => { A.save(); U.toast('💾 บันทึกแล้ว', 'good'); } }, '💾 บันทึกตอนนี้'), h('button.btn.sm', { onclick: () => { const c = A.exportSave(); navigator.clipboard && navigator.clipboard.writeText(c); prompt('คัดลอกรหัสเซฟนี้เก็บไว้:', c); } }, '📤 ส่งออกเซฟ'), h('button.btn.sm', { onclick: () => { const c = prompt('วางรหัสเซฟ:'); if (!c) return; try { A.importSave(c); location.reload(); } catch (e) { U.toast('รหัสเซฟไม่ถูกต้อง', 'bad'); } } }, '📥 นำเข้าเซฟ'), h('button.btn.sm.red', { onclick: () => { if (confirm('ลบเซฟทั้งหมดและเริ่มใหม่?')) A.resetSave(); } }, '🗑️ เริ่มใหม่'))));
} };
W.keys = { title: 'ปุ่มลัด & จอยสติ๊ก (Keymap Overlay)', icon: '⌨️', w: 620, render(b) {
  const rows = [['WASD / ลูกศร / คลิกพื้น', 'เดิน'], ['Space / คลิกศัตรู', 'โจมตี (ตรงจังหวะ = ดาเมจทอง ×1.25)'], ['Shift', 'กลิ้งหลบ (Perfect Dodge)'], ['F (ค้าง)', 'บล็อก · กดตรงจังหวะ = Parry'], ['1-9', 'ฮอตบาร์ (คลิกขวาเพื่อจัด)'], ['E', 'โต้ตอบ/คุย/เก็บเกี่ยว'], ['T', 'คลื่นเคาะสแกน (Echolocation 30 ม.)'], ['V', 'แว่นเลนส์ปรับคลื่น (Spectrogram)'], ['G', 'ตะขอย่านเสียง (ที่หินคีย์โน้ต)'], ['Q', 'วงล้อนกหวีดสั่งสัตว์'], ['R', 'ขึ้น/ลงพาหนะ'], ['Z', 'ย่องเบา / (บนพาหนะ) กระทืบคลื่น'], ['H', 'ฉมวกสายฮาร์ป (บนพาหนะ)'], ['X', 'ท่าไม้ตายประจำอาวุธ'], ['Tab', 'สลับเป้าหมาย'], ['C / I / K / J / M / B / P', 'ตัวละคร / กระเป๋า / ทักษะ / เควสต์ / แผนที่ / สมุดภาพ / ชีวิตแคมป์'], ['N / U / Y / O / L', 'ตลาด / อัญเชิญ / Pass / สังคม / Loadout'], ['Enter', 'แชท (/w ชื่อ, /p, /g, /duel, /trade, /party, /name)'], ['`', 'โหมดแก้ไข HUD'], ['ล้อเมาส์', 'ซูม'], ['🎮 A / B / X / Y', 'โจมตี / กลิ้ง / โต้ตอบ / สกิล 2'], ['🎮 LB / RB / LT / RT', 'สกิล 3 / 4 / สแกน / สกิล 5'], ['🎮 Start / Select / D-pad', 'ตั้งค่า / ตัวละคร / กระเป๋า-แผนที่']];
  const t = h('div.kv'); rows.forEach(([k, v]) => t.append(h('span', null, h('b', null, k)), h('span', null, v))); b.append(t);
} };
})();
