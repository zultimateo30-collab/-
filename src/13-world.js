// =====================================================================
// DYNAMIC WORLD — day/night & Glass Moon, Cacophony Storms (Low Drone →
// Shattered Tempest → Solid Sound), Ichor Ebb Tide, geysers & vents,
// levitating platforms, Broadcast Spire faction warfare (7 provinces),
// echolocation tools: Tuning Monocle & Harmonic Grapple
// =====================================================================
(() => {
const A = window.A, U = A.ui;
const S = () => A.S;
const W = (A.world = {});
const DAY = 24 * 60; // seconds per in-game day
let clock = 0;
const WX = {
  clear: { label: 'ฟ้าโปร่ง', short: '☀️' }, aurora: { label: 'คลื่นแสงออโรร่า', short: '🌌' },
  drone: { label: 'ลมครวญคราง (Low Drone)', short: '🌫️' }, tempest: { label: 'พายุคลื่นแตกสลาย', short: '⛈️' }, solid: { label: 'คลื่นควบแน่น (Solid Sound)', short: '💠' }
};
const wx = {}; // per province weather state
W.init = () => { clock = ((Date.now() / 1000) % DAY); A.PROVINCES.concat(['camp', 'caldera']).forEach((p) => (wx[p] = { s: 'clear', t: 60 + Math.random() * 240 })); if (!S().flags.spires) S().flags.spires = {}; };
W.hour = () => (clock / DAY) * 24;
W.clockLabel = () => { const h = Math.floor(W.hour()), m = Math.floor((W.hour() % 1) * 60); return `${h >= 6 && h < 18 ? '☀️' : W.glassMoon() ? '🌕' : '🌙'} ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; };
W.dayIdx = () => Math.floor(Date.now() / 1000 / DAY);
W.glassMoon = () => W.dayIdx() % 4 === 0 && (W.hour() < 5 || W.hour() > 19);
W.night = () => { const h = W.hour(); return h < 5 || h > 19 ? 1 : h < 7 ? (7 - h) / 2 : h > 17 ? (h - 17) / 2 : 0; };
const curWx = () => { const id = A.G.map && A.G.map.id; return wx[id] || null; };
W.weatherOf = (id) => WX[(wx[id] || { s: 'clear' }).s];
W.weatherLabel = () => { const w = curWx(); if (A.G.map && A.G.map.def.dungeon) return A.G.map.def.drone ? 'B♭ Drone' : 'ใต้ดิน'; return (w ? WX[w.s].label : 'ฟ้าโปร่ง') + (W.glassMoon() ? ' · คืนพระจันทร์แก้ว' : ''); };
W.weatherFx = (k) => { const w = curWx(); if (!w) return false; const s = w.s; if (S().flags.ending === 'chaos' && k === 'rich') return true; return (k === 'noise2x' && s === 'drone') || (k === 'arc2x' && s === 'tempest') || (k === 'resonance' && s === 'tempest') || (k === 'storm' && (s === 'drone' || s === 'tempest' || s === 'solid')) || (k === 'rich' && s === 'solid') || (k === 'hot' && A.G.map.id === 'caldera'); };
W.bridgesOpen = (m) => { const w = wx[m.id]; return !!(w && w.s === 'solid'); };
W.ebbTide = () => (Date.now() / 1000) % 600 < 180;
W.inSilentZone = (m, x, y) => (m.silentZones || []).some(([cx, cy, r]) => Math.hypot(x - cx, y - cy) < r);
W.platformUp = (m, x, y) => { const v = m.v[y * m.w + x] % 3; const ph = Math.floor(Date.now() / 2400) % 3; return v !== ph; };
W.ventState = (m, x, y) => {
  if (m.id === 'tower2') { const per = 1.6; const ph = ((Date.now() / 1000 + (x * 0.4)) % per) / per; return ph > 0.75 ? 1 : ph > 0.55 ? 0.4 : 0; }
  const per = 7 + A.hash2(x, y, 3) * 6; const ph = ((Date.now() / 1000 + A.hash2(x, y, 9) * 20) % per) / per; return ph > 0.88 ? 1 : ph > 0.7 ? 0.4 : 0;
};
// ------------------------------------------------------------------ spires (Faction Warfare)
const ALN = { orth: 'นิกายสัตยประฆัง', drift: 'สมาพันธ์คนไร้คลื่น', chitin: 'เผ่านิรันดร์ใต้พิภพ', silent: 'ความเงียบสัมบูรณ์ (ใบ้)' };
W.alignName = (a) => ALN[a] || 'เป็นกลาง';
W.spireAlign = (id) => (S().flags.spires || {})[id] || null;
W.setAlign = (prov, al, silent) => {
  const s = S(); s.flags.spires = s.flags.spires || {}; s.flags.spires[prov] = al;
  if (!silent) { s.rep[al === 'silent' ? 'drift' : al] = (s.rep[al === 'silent' ? 'drift' : al] || 0) + 150; s.flags.spire_aligned = true; A.emit('flag', 'spire_aligned'); U.toast(`📡 เสียงระฆังเปลี่ยนผ่าน — ${A.MAPS[prov].th} จูนเข้ากับ ${ALN[al]}`, 'gold'); A.audio.bell(al === 'orth' ? 233 : al === 'drift' ? 164 : al === 'chitin' ? 110 : 58, 0.08); A.net && A.net.spire(prov, al); }
  if (al === 'chitin') s.flags.chitinPeace = true;
  if (A.G.map && A.G.map.id === prov) A.game.applyMood();
};
W.netAlign = (prov, al) => { const s = S(); s.flags.spires = s.flags.spires || {}; if (s.flags.spires[prov] !== al) { s.flags.spires[prov] = al; U.toast(`📡 ผู้เล่นอื่นจูนหอคอย ${A.MAPS[prov] ? A.MAPS[prov].th : prov} → ${ALN[al]}`, ''); if (A.G.map && A.G.map.id === prov) A.game.applyMood(); } };
W.spireInfiltrate = (o) => {
  const prov = o.prov; if (A.G.combatT > 0) return U.toast('ฝ่าด่านทหารยามให้ได้ก่อน (ยังอยู่ในการต่อสู้)', 'bad');
  U.minigame('SPIRE INFILTRATION · ปริศนาเฟืองเสียง', 'หมุนเฟืองทั้งสาม (<kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd>) ให้ร่องเสียงเรียงตรงกับลูกตุ้มจูนความถี่หลัก (Master Tuning Fork) ที่ด้านบน', (api) => {
    const g = [Math.floor(Math.random() * 6), Math.floor(Math.random() * 6), Math.floor(Math.random() * 6)]; let solved = false, t = 0;
    api.onKey((e, d) => { if (!d || solved) return; const i = parseInt(e.key) - 1; if (i >= 0 && i < 3) { g[i] = (g[i] + 1) % 6; if (i < 2) g[i + 1] = (g[i + 1] + 1) % 6; A.audio.clink(); if (g.every((x) => x === 0)) { solved = true; setTimeout(() => { api.close(); chooseCylinder(prov); }, 500); } } });
    return (dt) => { t += dt; const c = api.ctx; c.fillStyle = '#0b0d12'; c.fillRect(0, 0, 600, 280); c.fillStyle = '#facc15'; c.beginPath(); c.moveTo(300, 20); c.lineTo(290, 40); c.lineTo(310, 40); c.fill(); g.forEach((v, i) => { const x = 150 + i * 150, y = 140; c.save(); c.translate(x, y); c.rotate((v / 6) * Math.PI * 2); c.fillStyle = '#a16207'; for (let k = 0; k < 10; k++) { c.rotate(Math.PI / 5); c.fillRect(-5, -60, 10, 12); } c.beginPath(); c.arc(0, 0, 50, 0, 7); c.fill(); c.fillStyle = '#0b0d12'; c.fillRect(-4, -50, 8, 26); c.restore(); c.fillStyle = '#fff'; c.font = '700 14px Chakra Petch'; c.fillText(`[${i + 1}]`, x - 10, 230); }); };
  });
};
function chooseCylinder(prov) {
  U.talk([{ who: 'Resonant Broadcast Spire', emoji: '📡', text: `คุณเข้าถึงลูกตุ้มจูนความถี่หลักของ ${A.MAPS[prov].th} — เลือกแผ่นจานเสียง (Punch-Card Cylinder) ที่จะใส่ลงเครื่องส่งสัญญาณ`, choices: [
    { t: '⛪ นิกายสัตยประฆัง — ลานประหารเปิด อัศวินหนาแน่น เกราะทองเหลือง/ส้อมศักดิ์สิทธิ์ลด 40% (เควสต์คนไร้คลื่นถูกยกเลิก)', fn: () => W.setAlign(prov, 'orth') },
    { t: '🗡️ สมาพันธ์คนไร้คลื่น — ตลาดมืดเปิด อาวุธลอบสังหาร/ส้อมสุญญากาศหายาก (ค่าหัวในนิกายพุ่งสูง)', fn: () => W.setAlign(prov, 'drift') },
    { t: '🪲 เผ่านิรันดร์ใต้พิภพ — ปิดท่อไอเคอร์ มอนสเตอร์ในป่าสงบลง ไม่โจมตีก่อน', fn: () => W.setAlign(prov, 'chitin') },
    { t: '🔇 ปิดการทำงาน (ใบ้) — ความเงียบสัมบูรณ์: ไร้ดนตรี ไร้คลื่น', fn: () => W.setAlign(prov, 'silent') },
    { t: 'ถอยออกมา', end: 1 }] }]);
}
// ------------------------------------------------------------------ tools
W.toggleMonocle = () => { const g = A.G; g.monocle = !g.monocle; A.audio.tone(g.monocle ? 1320 : 660, 0.15); U.toast(g.monocle ? '🧐 Tuning Monocle: มุมมองสเปกโตรแกรม — เห็นรอยเท้า กับดักเสียง และคลื่นหัวใจ' : 'ถอดแว่นเลนส์ปรับคลื่น'); };
W.grapple = () => {
  const g = A.G, p = g.P; const n = g.map.objs.find((o) => o.kind === 'pitchnode' && Math.hypot(o.x - p.x, o.y - p.y) < 2.2);
  if (!n) return U.toast('ตะขอย่านเสียงยิงได้เฉพาะ "หินคีย์โน้ต" ที่สั่นพ้องเท่านั้น', 'bad'); if (g.mounted) return U.toast('ลงจากพาหนะก่อน', 'bad');
  const [tx, ty] = n.pair; const sx = p.x, sy = p.y; let t = 0; g.cutscene = true; p.iframe = 2; A.audio.tone(523, 0.6, 'sine', 0.05, 0, 1046); A.fx.beam(sx, sy, tx, ty, '#a5b4fc', 0.8, 2);
  const iv = setInterval(() => { t += 0.03; const k = Math.min(1, t / 0.7); p.x = A.lerp(sx, tx, k); p.y = A.lerp(sy, ty, k); p.z = Math.sin(k * Math.PI) * 40; if (k >= 1) { clearInterval(iv); p.z = 0; g.cutscene = false; A.fx.ring(tx, ty, 1, '#a5b4fc', 0.4); } }, 30);
};
// ------------------------------------------------------------------ update
let overloadT = 0;
W.update = (dt) => {
  clock = (clock + dt) % DAY;
  for (const id in wx) { const w = wx[id]; w.t -= dt; if (w.t <= 0) { const stormy = id === 'peaks' ? 0.6 : S().flags.ending === 'chaos' ? 0.5 : 0.25; const next = { clear: Math.random() < stormy ? 'aurora' : 'clear', aurora: 'drone', drone: 'tempest', tempest: Math.random() < 0.6 ? 'solid' : 'clear', solid: 'clear' }[w.s]; w.s = next; w.t = { clear: 180 + Math.random() * 240, aurora: 40, drone: 90, tempest: 80, solid: 60 }[next]; if (A.G.map && A.G.map.id === id && next !== 'clear') { U.toast(`${WX[next].short} ${WX[next].label}${next === 'drone' ? ' — เสียงฝีเท้าดังไกลขึ้น 2 เท่า' : next === 'tempest' ? ' — Arc ได้ไวขึ้น 2 เท่า แต่ถ้าเต็มค้างไว้จะระเบิดย้อนกลับ!' : next === 'solid' ? ' — สะพานคลื่นนิ่งทอดข้ามเหว! (ดรอปแร่หายากเพิ่ม)' : ''}`, next === 'solid' ? 'gold' : 'bad'); if (next === 'drone') A.audio.tone(45, 4, 'sine', 0.05); } } }
  // Tempest overload
  const p = A.G.P; if (W.weatherFx('arc2x') && p.arc >= 100) { overloadT += dt; if (overloadT > 4) { overloadT = 0; p.arc = 0; A.player.hurt(p.maxHp * 0.25, 'over', { noVar: 1 }); A.fx.ring(p.x, p.y, 2, '#b56cff', 0.5, { w: 8 }); U.toast('⚡ OVERLOAD — Resonance Arc ระเบิดสะท้อนกลับ!', 'bad'); } } else overloadT = 0;
  // monocle reveal
  if (A.G.monocle) A.G.ents.forEach((e) => { if (e.type === 'mon' && Math.hypot(e.x - p.x, e.y - p.y) < 10) e.revealed = Math.max(e.revealed || 0, 0.3); });
  // silent zone veil
  const sil = A.G.map && W.inSilentZone(A.G.map, p.x, p.y); A.$('silenceVeil').style.opacity = A.G.zeroDb > 0 ? 0.92 : sil ? 0.35 : W.spireAlign(A.G.map && A.G.map.id) === 'silent' ? 0.12 : 0;
  if (A.G.zeroDb > 0) A.G.zeroDb -= dt;
  // fossil roots during ebb tide → harvest by E handled in game.interact
};
// ------------------------------------------------------------------ sky & screen fx
const ALCOL = { orth: ['#5a4a1a', '#d9b45a'], drift: ['#1f2430', '#4b5563'], chitin: ['#2a1a0a', '#7c4a1e'], silent: ['#111', '#2a2a2a'] };
W.skyColors = (B) => {
  const m = A.G.map; const al = m && m.def.prov ? W.spireAlign(m.id) : null; let [a, b] = al ? ALCOL[al] : B.sky;
  const n = m && m.def.dungeon ? 0 : W.night(); if (n > 0) { a = A.mix(a, '#03040b', n * 0.7); b = A.mix(b, '#0a0d1f', n * 0.6); }
  const w = curWx(); if (w && (w.s === 'drone' || w.s === 'tempest')) { a = A.mix(a, '#1a1030', 0.5); b = A.mix(b, '#2a2040', 0.4); }
  if (S().flags.ending === 'silence') { a = A.mix(a, '#444', 0.6); b = A.mix(b, '#666', 0.6); }
  return [a, b];
};
W.tint = (B) => { const m = A.G.map, al = m && m.def.prov ? W.spireAlign(m.id) : null; return al === 'orth' ? 'rgba(255,215,120,0.06)' : al === 'chitin' ? 'rgba(180,90,20,0.06)' : al === 'drift' ? 'rgba(100,110,130,0.08)' : B.tint; };
W.darkness = (m) => { if (m.biome === 'trenches' || m.biome === 'mining' && m.def.dungeon) return 0.55; if (m.def.dungeon) return m.biome === 'foundry' ? 0.3 : m.biome === 'spire' ? 0.35 : 0.1; let d = W.night() * 0.62; const w = wx[m.id]; if (w && w.s === 'drone') d += 0.2; if (W.glassMoon()) d *= 0.7; return Math.min(0.8, d); };
W.drawSkyFx = (c, Wd, H, t) => {
  const w = curWx(); if (!w) return;
  if (w.s === 'aurora' || w.s === 'tempest' || w.s === 'solid') { c.save(); c.globalAlpha = 0.35; for (let k = 0; k < 3; k++) { c.strokeStyle = ['#34d399', '#a78bfa', '#38bdf8'][k]; c.lineWidth = 6 - k * 1.5; c.beginPath(); for (let x = 0; x <= Wd; x += 8) { const y = 70 + k * 18 + Math.sin(x * 0.01 + t * (0.8 + k * 0.3)) * 20 + Math.sin(x * 0.033 + t * 2) * 6; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } c.restore(); }
  if (W.glassMoon() && !A.G.map.def.dungeon) { c.save(); c.fillStyle = 'rgba(224,242,254,0.85)'; c.shadowColor = '#bae6fd'; c.shadowBlur = 40; c.beginPath(); c.arc(Wd - 160, 110, 34, 0, 7); c.fill(); c.restore(); }
};
W.drawScreenFx = (c, Wd, H, t) => {
  const w = curWx(), now = Date.now();
  if (w && w.s === 'tempest') { c.save(); c.strokeStyle = 'rgba(255,255,255,0.05)'; for (let k = 0; k < 14; k++) { const y = (k * 73 + t * 120) % H; c.beginPath(); c.moveTo(0, y); for (let x = 0; x < Wd; x += 30) c.lineTo(x, y + Math.sin(x * 0.05 + t * 9) * 3); c.stroke(); } if (Math.random() < 0.01) A.fx.flash('#bfdbfe', 0.25); c.restore(); }
  if (S().flags.tinnitus > now || S().toxicity >= 75) { const a = 0.1 + Math.sin(t * 20) * 0.05; c.save(); c.strokeStyle = `rgba(255,255,255,${a})`; c.lineWidth = 2; for (let k = 0; k < 4; k++) { c.strokeRect(6 + k * 5 + Math.sin(t * 30 + k) * 2, 6 + k * 5, Wd - 12 - k * 10, H - 12 - k * 10); } c.restore(); if (Math.random() < 0.02) A.audio.tone(6000, 0.4, 'sine', 0.004); }
  // accessibility: infrasound/ultrasound visual cues (bottom dust shake / edge shimmer)
  if (A.G.lastInfra > A.now() - 300) { c.fillStyle = 'rgba(255,122,61,0.12)'; c.fillRect(0, H - 14 + Math.sin(t * 60) * 3, Wd, 14); }
  if (A.G.monocle) { c.save(); c.fillStyle = 'rgba(30,64,175,0.10)'; c.fillRect(0, 0, Wd, H); c.strokeStyle = 'rgba(201,161,74,0.9)'; c.lineWidth = 10; c.beginPath(); c.arc(Wd / 2, H / 2, Math.min(Wd, H) * 0.47, 0, 7); c.stroke(); c.font = '600 11px Chakra Petch'; c.fillStyle = '#93c5fd';
    A.G.ents.forEach((e) => { if (e.type !== 'mon' || e.dead) return; const [sx, sy] = A.R.toScreen(e.x, e.y); if (sx < 0 || sy < 0 || sx > Wd || sy > H) return; c.fillText(`${A.EL[e.def.el].n} ~${{ infra: 40, ultra: 1800, over: 440, sil: 0 }[e.def.el]}Hz`, sx - 30, sy + 14); });
    A.G.map.objs.forEach((o) => { if (o.kind !== 'plant' && o.kind !== 'fish' && o.kind !== 'wildfam') return; const [sx, sy] = A.R.toScreen(o.x, o.y); if (sx < 0 || sy < 0 || sx > Wd || sy > H) return; const txt = o.kind === 'plant' ? `${A.PLANTS[o.plant].hz || 0} Hz · โน้ต ${A.PLANTS[o.plant].note} · ≤${A.PLANTS[o.plant].db}dB` : o.kind === 'fish' ? `${A.ITEMS[o.fish].hz} Hz · ${A.EL[A.ITEMS[o.fish].el].n}` : `หัวใจ: โน้ต ${A.FAMS[o.fam].note}`; c.fillText(txt, sx - 40, sy + 16); });
    c.restore(); }
};
})();
