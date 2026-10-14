// =====================================================================
// LIFE — Harmonic harvesting, mining, Acoustic Alchemy (alembic + standing
// wave brewing + toxicity), Resonant Conservatory (greenhouse, hybridization,
// tiers), Harp-Rod angling, fillet / kitchen / aquarium, Bio-Acoustic
// familiars (Calliope whistle, taming, purity perks, breeding), Resonant
// Megafauna (mounts, boiling bog, kinetic cadence, jousting, harpoon, tack)
// =====================================================================
(() => {
const A = window.A, U = A.ui, IT = A.items, h = (...a) => U.h(...a);
const S = () => A.S, G = () => A.G;
const LF = (A.life = {});
const NOTES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B', 'Silent'];
const SEMI = (n) => NOTES.indexOf(n);
const ICH = { cerulean: ['Pale Cerulean', 'ultra', '#7dd3fc'], crimson: ['Deep Crimson', 'infra', '#dc2626'], prismatic: ['Prismatic Aevum', 'over', '#e879f9'], null: ['Pitch-Black Null', 'sil', '#334155'] };
const flag = (k) => { S().flags[k] = true; A.emit('flag', k); };

// ------------------------------------------------------------------ field harvesting (Harmonic Extraction)
LF.harvest = (o) => {
  if (o.cd > 0) return U.toast('พืชยังไม่ฟื้นตัว', 'bad');
  const P = A.PLANTS[o.plant], pl = A.player, st = A.stats();
  const noise = pl.noise * (LF.famHush() ? 0.4 : 1);
  if (noise > P.db && !LF.famPerk(50)) { plantHazard(o, P, 'ตกใจเสียงดัง'); return; }
  const target = P.hz || 520; const tol = target ? target * 0.012 : 6;
  U.minigame(`HARVESTING: ${P.name.toUpperCase()} (${P.th})`, `ปรับความถี่กรรไกร <kbd>A</kbd>/<kbd>D</kbd> (หรือ ←/→) ให้ตรงกับเสียงหวีดของพืช แล้วกด <kbd>Space</kbd> ขลิบก้านตอนคลื่นหักล้าง (RESONANT NULL) · ขีดจำกัดเดซิเบล ${P.db} dB`, (api) => {
    let shears = target ? target * (0.6 + Math.random() * 0.8) : 200, vel = 0, t = 0, done = false; const keys = {};
    api.onKey((e, d) => { keys[e.code] = d; if (d && e.code === 'Space' && !done) { done = true; const diff = Math.abs(shears - (target || 0)); const q = target ? (diff < tol ? 'perfect' : diff < tol * 4 ? 'imperfect' : 'botched') : (diff < 25 ? 'perfect' : diff < 70 ? 'imperfect' : 'botched'); api.close(); finishHarvest(o, P, LF.famPerk(75) && q !== 'botched' ? 'perfect' : q); } });
    return (dt) => {
      t += dt; const sp = target ? target * 0.5 : 120; if (keys.KeyA || keys.ArrowLeft) vel -= sp * dt * 3; if (keys.KeyD || keys.ArrowRight) vel += sp * dt * 3; vel *= 0.86; shears = Math.max(20, shears + vel * dt + Math.sin(t * 3) * (target ? target * 0.002 : 0.4));
      const g = api.ctx; g.fillStyle = '#05080e'; g.fillRect(0, 0, 600, 280);
      const db = Math.round(A.player.noise); g.fillStyle = '#93a0b8'; g.font = '12px Chakra Petch'; g.fillText(`เกจระดับเสียงรอบตัว: ${db} dB (ขีดจำกัด ${P.db} dB)`, 14, 22); g.fillStyle = db > P.db ? '#ef4444' : '#4ade80'; g.fillRect(14, 30, Math.min(570, (db / 100) * 570), 6);
      const fP = target || 0, ph = (x, f) => Math.sin(x * 0.03 * (f / 260 + 0.5) + t * 6);
      g.lineWidth = 2; g.strokeStyle = A.ELC[P.el]; g.beginPath(); for (let x = 0; x < 600; x++) { const y = 95 + ph(x, fP || 200) * 22; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.fillStyle = A.ELC[P.el]; g.fillText(`ความถี่ของพืช: ${target ? target.toFixed(1) + ' Hz (โน้ต ' + P.note + ')' : 'Silent — ต้องลดความถี่กรรไกรลงใกล้ 0'}`, 14, 64);
      g.strokeStyle = '#facc15'; g.beginPath(); for (let x = 0; x < 600; x++) { const y = 185 + ph(x, shears) * 22; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.fillStyle = '#facc15'; g.fillText(`ความถี่กรรไกร: ${shears.toFixed(1)} Hz`, 14, 154);
      const diff = Math.abs(shears - (target || 0)); const ok = target ? diff < tol : diff < 25; g.font = '700 14px Chakra Petch'; g.fillStyle = ok ? '#4ade80' : diff < (target ? tol * 4 : 70) ? '#fbbf24' : '#ef4444'; g.fillText(ok ? '[ สถานะ: RESONANT NULL (คลื่นหักล้างสมบูรณ์) ] — กด Space!' : '[ สถานะ: คลื่นยังไม่หักล้าง ]', 120, 250);
      if (A.player.noise > P.db * 1.4 && !done) { done = true; api.close(); plantHazard(o, P, 'เสียงดังเกินกำหนดระหว่างจูน'); }
    };
  });
};
function finishHarvest(o, P, q) {
  const s = S(); o.cd = 120; s.counters.harvest++; s.daily.harvest = (s.daily.harvest || 0) + 1;
  if (q === 'botched') return plantHazard(o, P, 'Botched Cut');
  const n = q === 'perfect' ? A.randi(2, 3) : 1; IT.add(P.prod, n);
  if (q === 'perfect') { if (Math.random() < 0.6) IT.add('seed_' + o.plant, 1); U.toast('✂️ PERFECT HARVEST — วัตถุดิบระดับ Flawless', 'gold'); A.audio.chord([A.audio.NOTE[P.note] || 440, (A.audio.NOTE[P.note] || 440) * 1.5], 0.8, 'sine', 0.04); }
  else U.toast('Imperfect Cut — พืชส่งเสียงเตือน ได้วัตถุดิบคุณภาพต่ำ', '');
  if (o.plant === 'polypore' && A.world.weatherFx('storm') && Math.random() < 0.5) IT.add('golden_spore', 1);
  A.player.gainExp(20 + A.G.map.def.lv[0] * 3); if (A.econ2) A.econ2.bpExp(20);
}
function plantHazard(o, P, why) {
  const p = A.G.P; o.cd = 30;
  switch (o.plant) {
    case 'polypore': p.status.blind = 3; A.combat.monsNear(o.x, o.y, 10).forEach((m) => { m.alert = true; m.state = 'chase'; }); A.fx.burst(o.x, o.y, '#d97706', 30, 3); break;
    case 'lily': A.fx.ring(o.x, o.y, 1, '#e0f2fe', 0.5); break;
    case 'reed': case 'thistle': p.hp -= p.maxHp * 0.06; A.fx.num(p.x, p.y, 'Bleed', '#3aa8ff'); break;
    case 'bamboo': A.player.hurt(p.maxHp * 0.12, 'phys', { knock: 1, fromX: o.x, fromY: o.y }); break;
    case 'moss': case 'tendril': { const w = S().equip.body; if (w) A.ui.toast('ไอระเหยกัดกร่อนเกราะ', 'bad'); p.hp -= p.maxHp * 0.05; break; }
    case 'bulb': A.player.hurt(p.maxHp * 0.15, 'infra', { knock: 1, fromX: o.x, fromY: o.y }); A.fx.ring(o.x, o.y, 2, '#fb923c', 0.4); break;
    case 'fern': p.hp -= p.maxHp * 0.08; break;
    case 'sponge': p.arc = Math.max(0, p.arc - 50); break;
    case 'orchid': A.fx.burst(o.x, o.y, '#e5e7eb', 20); o.cd = 240; break;
    case 'lichen': p.status.slow = 4; break;
  }
  U.toast(`💥 ${P.th}: ${why} — ${P.hazard}`, 'bad'); A.audio.fail();
}
// ------------------------------------------------------------------ mining
LF.mine = (o) => {
  if (o.cd > 0) return U.toast('สายแร่หมดชั่วคราว', 'bad');
  const d = A.ITEMS[o.ore];
  U.minigame(`ขุดสายแร่: ${d.th}`, 'เคาะค้อนตรงจังหวะ 3 ครั้ง (<kbd>Space</kbd>) — ตรงจังหวะ = แร่ไม่แตกเสียหาย', (api) => {
    let t = 0, hits = 0, good = 0, last = -1; const per = 0.55;
    api.onKey((e, dn) => { if (!dn || e.code !== 'Space') return; const ph = (t % per) / per; const k = Math.round(t / per); if (k === last) return; last = k; hits++; if (ph < 0.2 || ph > 0.8) { good++; A.audio.clink(); } else A.audio.tap(); if (hits >= 3) { api.close(); const n = 1 + good + (LF.famPerk(75) ? 1 : 0) + (LF.activeFam() && LF.activeFam().kind === 'badger' ? 1 : 0); IT.add(o.ore, Math.max(1, Math.floor(n * (o.rare ? 0.5 : 0.7)))); if (good === 3) IT.add('mat_shard', 1, { silent: true }); o.cd = o.rare ? 1800 : 90; A.player.gainExp(25); } });
    return (dt) => { t += dt; const g = api.ctx; g.fillStyle = '#0b0b10'; g.fillRect(0, 0, 600, 280); const ph = (t % per) / per; g.fillStyle = '#4b5563'; g.beginPath(); g.moveTo(220, 220); g.lineTo(260, 90); g.lineTo(360, 80); g.lineTo(390, 220); g.fill(); g.fillStyle = A.RARITY[d.rarity].c; g.shadowColor = g.fillStyle; g.shadowBlur = 20 * (1 - ph); [[280, 140], [320, 120], [340, 170]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x - 8, y + 14); g.lineTo(x, y - 18); g.lineTo(x + 8, y + 14); g.fill(); }); g.shadowBlur = 0; g.fillStyle = '#fff'; g.font = '700 16px Chakra Petch'; g.fillText(`เคาะ ${hits}/3 · ตรงจังหวะ ${good}`, 230, 260); };
  });
};
// ------------------------------------------------------------------ fishing (Harmonic Angling)
const STRING = { ultra: ['E', 0], over: ['A', 1], infra: ['D', 2], sil: ['G', 3] };
LF.fish = (o) => {
  const s = S(); let fid = o.fish; if (LF.activeFam() && LF.activeFam().kind === 'hound' && Math.random() < 0.3) fid = A.pick(['fish_trout', 'fish_coela', fid]);
  const F = A.ITEMS[fid]; const [str, si] = STRING[F.el]; const rod = s.rod.stave;
  U.minigame('ACOUSTIC ANGLING // HARMONIC TENSION MATCHING', `① ดีดสาย <b>${str}</b> (ปุ่ม <kbd>${si + 1}</kbd>) ตามจังหวะ 3 ครั้งเพื่อล่อปลา · ② เมื่อติดเบ็ด: เอียงคัน <kbd>A</kbd>/<kbd>D</kbd> สวนทางปลา, ค้าง <kbd>Space</kbd> เก็บสายเฉพาะตอน <b class="green">คลื่นหักล้าง</b> · ③ ความล้าเต็ม → กด <kbd>F</kbd> ดีดคอร์ดช็อกปิดฉาก`, (api) => {
    let phase = 'lure', t = 0, lures = 0, tension = 30, fatigue = 0, dist = 18, fishX = 0, fishDir = 1, reel = false, tilt = 0, done = false; const keys = {};
    const heavy = F.el === 'infra' || F.el === 'sil'; const rodMul = (rod === 'brass') === heavy ? 0.75 : 1.15;
    api.onKey((e, d) => { keys[e.code] = d; if (!d) return; if (phase === 'lure') { const n = parseInt(e.key); if (n >= 1 && n <= 4) { const ph = (t % 0.8) / 0.8; if (n - 1 === si && (ph < 0.2 || ph > 0.8)) { lures++; A.audio.tone([329.6, 440, 293.7, 392][si] * 2, 0.4, 'triangle', 0.05); if (lures >= 3) { phase = 'reel'; t = 0; A.audio.tone(200, 0.2, 'square', 0.05); U.toast('🐟 ปลาติดเบ็ด!', 'good'); } } else A.audio.tone(150, 0.15, 'square', 0.03); } } if (phase === 'land' && e.code === 'KeyF' && !done) { done = true; api.close(); catchFish(fid); } });
    return (dt) => {
      t += dt; const g = api.ctx; g.fillStyle = '#04111c'; g.fillRect(0, 0, 600, 280);
      g.fillStyle = '#e0f2fe'; g.font = '12px Chakra Petch'; g.fillText(`( TARGET FISH: ${F.name.toUpperCase()} ) · ${F.hz} Hz · สาย ${str}`, 14, 20);
      if (phase === 'lure') { const ph = (t % 0.8) / 0.8; g.fillStyle = ph < 0.2 || ph > 0.8 ? '#facc15' : '#334155'; g.beginPath(); g.arc(300, 140, 20 + (1 - ph) * 40, 0, 7); g.fill(); ['E', 'A', 'D', 'G'].forEach((n, i) => { g.fillStyle = i === si ? '#facc15' : '#64748b'; g.fillText(`[${i + 1}] ${n}${i === si ? ' ★' : ''}`, 40 + i * 140, 250); }); g.fillStyle = '#fff'; g.fillText(`ดีดคอร์ดล่อ ${lures}/3`, 260, 220); if (t > 14) { api.close(); U.toast('ปลาว่ายหนีไป...', 'bad'); } return; }
      if (phase === 'reel') {
        fishX += fishDir * dt * (heavy ? 0.8 : 1.4); if (Math.abs(fishX) > 1 || Math.random() < dt * 0.6) fishDir *= -1; fishX = A.clamp(fishX, -1, 1);
        if (keys.KeyA) tilt = Math.max(-1, tilt - dt * 3); else if (keys.KeyD) tilt = Math.min(1, tilt + dt * 3); else tilt *= 0.9;
        const opposed = Math.sign(tilt) === -Math.sign(fishX) && Math.abs(tilt) > 0.3;
        const destructive = Math.sin(t * 2.2) > 0.2; reel = keys.Space;
        tension += dt * (opposed ? -6 : 10 * Math.abs(fishX)) * rodMul; if (reel) { if (destructive) { fatigue += dt * 18 / rodMul; dist = Math.max(0, dist - dt * 2.2); tension -= dt * 4; } else tension += dt * 55 * rodMul; }
        tension = A.clamp(tension, 0, 120);
        if (tension >= 100) { api.close(); A.audio.crack(); U.toast('💥 สายฮาร์ปขาด! (หมุนรอกตอนคลื่นเสริมกัน)', 'bad'); return; }
        if (fatigue >= 100) { phase = 'land'; A.audio.chord([392, 494, 587]); }
        // draw waves
        g.lineWidth = 2; g.strokeStyle = A.ELC[F.el]; g.beginPath(); for (let x = 0; x < 600; x++) { const y = 70 + Math.sin(x * 0.05 + t * 5) * 18; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
        g.strokeStyle = destructive ? '#4ade80' : '#ef4444'; g.beginPath(); for (let x = 0; x < 600; x++) { const y = 120 + Math.sin(x * 0.05 + t * 5 + (destructive ? Math.PI : 0)) * 18; x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
        g.fillStyle = destructive ? '#4ade80' : '#ef4444'; g.fillText(destructive ? 'คลื่นหักล้าง (DESTRUCTIVE) — หมุนรอกได้!' : 'คลื่นเสริมกัน (CONSTRUCTIVE) — ห้ามหมุนรอก!', 14, 160);
        g.fillStyle = '#334155'; g.fillRect(100, 180, 400, 10); g.fillStyle = '#7dd3fc'; g.fillRect(300 + fishX * 190 - 6, 176, 12, 18); g.fillStyle = '#facc15'; g.fillRect(300 + tilt * 190 - 2, 172, 4, 26);
        g.fillStyle = '#e0f2fe'; g.fillText(`ความตึงสาย ${Math.round(tension)}% · ความล้าของปลา ${Math.round(fatigue)}% · ระยะ ${dist.toFixed(1)} ม.`, 100, 220);
        g.fillStyle = tension > 75 ? '#ef4444' : '#4ade80'; g.fillRect(100, 230, tension * 4, 8); g.fillStyle = '#a78bfa'; g.fillRect(100, 244, fatigue * 4, 8);
        return;
      }
      if (phase === 'land') { g.fillStyle = '#facc15'; g.font = '700 20px Chakra Petch'; g.fillText('ปลาลอยขึ้นผิวน้ำ! กด F ดีดคอร์ดปิดฉาก', 120, 150); if (t > 30) { api.close(); } }
    };
  });
};
function catchFish(id) { const s = S(); IT.add(id, 1); s.counters.fish++; s.codex.seen[id] = 1; flag('fish_caught'); A.audio.success(); A.player.gainExp(40); const kinds = ['fish_guppy', 'fish_bullhead', 'fish_trout', 'fish_coela'].filter((k) => s.codex.seen[k]); if (kinds.length >= 4) A.story.giveTitle('angler'); if (A.econ2) A.econ2.bpExp(30); }
// ------------------------------------------------------------------ fillet / kitchen / aquarium
const FILLET = { fish_guppy: [['fillet', 1], ['mirror_fin', 1], ['cerulean_roe', 1]], fish_bullhead: [['fillet', 2], ['barbel', 1], ['iron_bone', 1]], fish_trout: [['fillet', 2], ['singing_bladder', 1], ['prism_scales', 1]], fish_coela: [['fillet', 2], ['void_fish_oil', 1], ['null_eye', 1]] };
const COOK = [
  { out: 'crispy_trout', need: { fish_trout: 1, bamboo_shoot: 2 }, th: 'ย่างบนกระทะทองเหลืองที่สั่นด้วยคลื่นคู่ห้า' },
  { out: 'deep_stew', need: { fish_bullhead: 1, hf_needle: 1 }, th: 'เคี่ยวปลาดุกกับหนามปูนสั่นสะเทือน' },
  { out: 'void_sashimi', need: { fish_coela: 1 }, th: 'สไลซ์ซีลาแคนธ์บางเฉียบ' },
  { out: 'guppy_sashimi', need: { fish_guppy: 2 }, th: 'ซาชิมิครีบกระจก' },
  { out: 'pet_biscuit', need: { bamboo_shoot: 1, fillet: 1 }, th: 'ขนมไผ่ไขกระดูกสำหรับสัตว์สถิตคลื่น', qty: 3 }
];
LF.toAquarium = (id) => { if (A.G.map.id !== 'camp') return U.toast('ต้องอยู่ในแคมป์', 'bad'); if (!IT.has(id)) return; IT.remove(id, 1); S().aquarium.push(id); flag('aquarium_fish'); U.toast(`🐠 ปล่อย ${A.ITEMS[id].th} ลงตู้ปลาสะท้อนเสียง`, 'good'); U.refresh('life'); };
LF.aquariumCalm = () => S().aquarium.filter((x) => x === 'fish_trout').length >= 3;
U.WINS.kitchen = { title: 'ครัวแคมป์ & โต๊ะแล่ปลา', icon: '🍳', w: 560, render(b) {
  b.append(h('div.h', null, '🔪 โต๊ะแล่ปลาฮาร์โมนิก (Tuning Cleaver)'));
  Object.keys(FILLET).forEach((f) => { const n = IT.count(f); b.append(h('div.card.row', { style: 'justify-content:space-between' }, h('span', null, `${A.ITEMS[f].icon} ${A.ITEMS[f].th} ×${n}`, h('div.sub', null, '→ ' + FILLET[f].map(([i, q]) => `${A.ITEMS[i].th} ×${q}`).join(', '))), h('button.btn.sm', { disabled: n ? null : 'disabled', onclick: () => { IT.remove(f, 1); FILLET[f].forEach(([i, q]) => IT.add(i, q, { silent: true })); A.audio.swoosh(); U.toast('แล่ปลาเรียบร้อย', 'good'); U.refresh('kitchen'); } }, 'แล่'))); });
  b.append(h('div.h', { style: 'margin-top:10px' }, '🍲 การทำอาหารคีตา (Resonant Gastronomy)'));
  COOK.forEach((r) => { const d = A.ITEMS[r.out]; const ok = Object.entries(r.need).every(([k, v]) => IT.has(k, v)); const nm = h('b', { class: 'r-' + d.rarity }, `${d.icon} ${d.th}`); U.tip(nm, () => U.itemTip({ id: d.id, subs: [] }, false)); b.append(h('div.card', null, h('div.row', { style: 'justify-content:space-between' }, nm, h('button.btn.sm' + (ok ? '.gold' : ''), { disabled: ok ? null : 'disabled', onclick: () => { for (const k in r.need) IT.remove(k, r.need[k]); IT.add(r.out, r.qty || 1); A.audio.chord([392, 587], 0.6); U.refresh('kitchen'); } }, 'ปรุง')), h('div.sub', null, r.th + ' · ' + Object.entries(r.need).map(([k, v]) => `${A.ITEMS[k].th} ${IT.count(k)}/${v}`).join(', ')))); });
} };
// ------------------------------------------------------------------ Acoustic Alchemy
const BREW = [
  { out: 'vocal_tonic', car: ['cerulean', 10], sol: { bell_petal: 1 }, ch: 'C' },
  { out: 'cadence_tonic', car: ['cerulean', 20], sol: { reed_fork: 1 }, ch: 'C' },
  { out: 'deaf_draught', car: ['null', 20], sol: { black_resin: 1 }, ch: 'Silent' },
  { out: 'shatter_resin', car: ['crimson', 20], sol: { silt_tooth: 0, iron_bone: 0, echo_core: 2 }, ch: 'Infra' },
  { out: 'flash_flask', car: ['cerulean', 15], sol: { spore_sac: 1 }, ch: 'Ultra' },
  { out: 'standing_vial', car: ['prismatic', 20], sol: { mat_crystal: 1 }, ch: 'Perfect Fifth' },
  { out: 'dampening_salt', car: ['null', 10], sol: { anti_fiber: 1 }, ch: 'Silent' },
  { out: 'dampening_drops', car: ['cerulean', 10], sol: { orchid_nectar: 0, bell_petal: 1, spore_sac: 0 }, ch: 'Minor Third' },
  { out: 'revive_lotus', car: ['prismatic', 60], sol: { lotus_bloom: 1, orchid_nectar: 1 }, ch: 'Unison' },
  { out: 'limit_brew', car: ['prismatic', 80], sol: { golden_spore: 1, chimereed_essence: 1 }, ch: 'Octave' },
  { out: 'cadence_tonic', car: ['prismatic', 10], sol: { chimereed_essence: 1 }, ch: 'C+G', note: 'สูตรบัวขลุ่ย: ไม่ลดเกจจังหวะเมื่อโดนตี' }
];
const EXTRACT = [{ id: 'echo_core', give: () => (Math.random() < 0.5 ? ['cerulean', 15] : ['crimson', 15]) }, { id: 'boiling_geode', give: () => ['crimson', 60] }, { id: 'fossil_root', give: () => ['prismatic', 40] }, { id: 'prism_scales', give: () => ['prismatic', 15] }, { id: 'silence_dust', give: () => ['null', 12] }, { id: 'null_slate', give: () => ['null', 25] }, { id: 'cerulean_roe', give: () => ['cerulean', 25] }];
U.WINS.alchemy = { title: 'THE CYMATIC CRUCIBLE · หม้อกลั่นเรโซแนนซ์', icon: '⚗️', w: 600, render(b) {
  const s = S();
  b.append(h('div.row', { style: 'gap:10px;flex-wrap:wrap' }, ...Object.entries(ICH).map(([k, [n, el, c]]) => h('span.chip', { style: `border-color:${c}` }, `💧 ${n}: ${s.ichor[k] || 0} mL`)), h('span.chip', null, `☣️ Toxicity ${Math.round(s.toxicity)}%`)));
  b.append(h('div.h', { style: 'margin-top:8px' }, '① สกัดไอเคอร์ดิบ (Acoustic Cavitation)'));
  EXTRACT.forEach((x) => { const n = IT.count(x.id); if (!n) return; b.append(h('button.btn.sm', { style: 'margin:3px', onclick: () => { IT.remove(x.id, 1); const [k, v] = x.give(); s.ichor[k] = (s.ichor[k] || 0) + v; A.audio.tone(880, 0.3, 'sine', 0.03); U.refresh('alchemy'); } }, `${A.ITEMS[x.id].icon} ${A.ITEMS[x.id].th} (${n})`)); });
  b.append(h('div.h', { style: 'margin-top:8px' }, '② ปรุงยาเคมีเสียง = สารละลายไอเคอร์ + ผงเรโซไนต์/สมุนไพร + คอร์ดกระตุ้น'));
  BREW.forEach((r) => { const d = A.ITEMS[r.out]; const sol = Object.entries(r.sol).filter(([, v]) => v); const ok = (s.ichor[r.car[0]] || 0) >= r.car[1] && sol.every(([k, v]) => IT.has(k, v)); const nm = h('b', { class: 'r-' + d.rarity }, `${d.icon} ${d.th}`); U.tip(nm, () => U.itemTip({ id: d.id, subs: [] }, false));
    b.append(h('div.card', null, h('div.row', { style: 'justify-content:space-between' }, nm, h('button.btn.sm' + (ok ? '.gold' : ''), { disabled: ok ? null : 'disabled', onclick: () => brew(r) }, '⚗️ ปรุง')), h('div.sub', null, `${ICH[r.car[0]][0]} ${r.car[1]} mL + ${sol.map(([k, v]) => `${A.ITEMS[k].th} ${IT.count(k)}/${v}`).join(', ')} + คอร์ด ${r.ch}${r.note ? ' · ' + r.note : ''}`))); });
} };
function brew(r) {
  const s = S(); s.ichor[r.car[0]] -= r.car[1]; Object.entries(r.sol).filter(([, v]) => v).forEach(([k, v]) => IT.remove(k, v));
  U.minigame('STANDING WAVE TUNING · มินิเกมประคองคลื่นนิ่ง', 'หมุนจานความถี่ <kbd>A</kbd>/<kbd>D</kbd> ให้เข็มแอมพลิจูดอยู่ใน <b class="green">STABLE ZONE</b> นาน 5 วินาที · กึ่งกลางเป๊ะ = <b class="gold">ดาวหกแฉกผลึก</b> (+1 ขวด)', (api) => {
    let needle = 0.5, drift = 0, t = 0, inZone = 0, center = 0, done = false; const keys = {};
    api.onKey((e, d) => { keys[e.code] = d; });
    return (dt) => {
      t += dt; drift += (Math.random() - 0.5) * dt * 2.2; drift *= 0.96; needle += drift * dt + ((keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0)) * dt * 0.7; needle = A.clamp(needle, 0, 1);
      const inS = Math.abs(needle - 0.5) < 0.14, inC = Math.abs(needle - 0.5) < 0.04; if (inS) inZone += dt; if (inC) center += dt;
      const g = api.ctx; g.fillStyle = '#05080e'; g.fillRect(0, 0, 600, 280); g.fillStyle = 'rgba(74,222,128,0.2)'; g.fillRect(50 + 0.36 * 500, 40, 0.28 * 500, 30); g.strokeStyle = '#4ade80'; g.strokeRect(50 + 0.36 * 500, 40, 0.28 * 500, 30); g.fillStyle = '#facc15'; g.fillRect(50 + needle * 500 - 2, 34, 4, 42);
      // cymatic geometry
      const cx = 300, cy = 170, R = 60, sides = 6, distort = Math.abs(needle - 0.5) * 3; g.strokeStyle = inC ? '#7dd3fc' : inS ? '#a5b4fc' : '#ef4444'; g.lineWidth = 2; g.beginPath(); for (let k = 0; k <= sides * 4; k++) { const a = (k / (sides * 4)) * Math.PI * 2; const r = R * (1 + Math.sin(a * sides) * 0.15 + (Math.random() - 0.5) * distort * 0.5); const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.8; k ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
      g.fillStyle = '#e8ecf4'; g.font = '12px Chakra Petch'; g.fillText(`คงที่ ${inZone.toFixed(1)}/5.0 วิ · กึ่งกลาง ${center.toFixed(1)} วิ · เวลา ${Math.max(0, 9 - t).toFixed(1)}`, 160, 262);
      if (!done && (inZone >= 5 || t >= 9)) { done = true; api.close(); if (inZone >= 5) { const crit = center >= 3.2; IT.add(r.out, crit ? 2 : 1); s.counters.brews++; s.daily.brew = (s.daily.brew || 0) + 1; if (crit) U.toast('✡️ Critical Harmonic — ดาวหกแฉกผลึก! ได้ยาเพิ่ม 1 ขวด', 'gold'); A.audio.success(); } else { A.audio.fail(); U.toast('คลื่นเพี้ยน — ยาเสีย/ระเบิด!', 'bad'); A.player.hurt(A.G.P.maxHp * 0.05, 'true', { noVar: 1 }); } U.refresh('alchemy'); }
    };
  });
}
// ------------------------------------------------------------------ Resonant Conservatory (greenhouse)
const GH_TIERS = [null, { n: 'Rustic Garden', plots: 4, sil: 0, cost: null }, { n: 'Clockwork Sump', plots: 8, sil: 0, auto: 1, speed: 1.25, cost: { brass_pipe: 8, clock_gear: 15 }, ichor: { crimson: 100 } }, { n: 'Hermetic Vacuum Pod', plots: 8, sil: 4, hybrid: 1, speed: 1.25, cost: { null_slate: 20, quartz: 5 } }, { n: 'Aeolian Conservatory', plots: 12, sil: 4, hybrid: 1, storm: 1, speed: 1.25, cost: { titan_core: 1, legend_resonite: 3 } }];
const HYBRID = [['bamboo', 'lily', 'chimereed'], ['thistle', 'polypore', 'terror'], ['fern', 'tendril', 'molten'], ['orchid', 'sponge', 'lotus']];
const ghPlots = () => { const g = S().greenhouse; const T = GH_TIERS[g.tier]; while (g.plots.length < T.plots + T.sil) g.plots.push({ plant: null }); return g.plots; };
LF.ghRate = (pl, i) => {
  const s = S(), P = A.PLANTS[pl.plant], T = GH_TIERS[s.greenhouse.tier]; if (!P) return 0;
  let r = 1 / (P.grow || 300);
  r *= pl.note === P.note || (P.hybrid && pl.note) ? 1 : 0.3;
  const plots = ghPlots(); const nb = [plots[i - 1], plots[i + 1]].filter(Boolean);
  const ich = ICH[pl.ichor]; if (ich && ich[1] === P.el) r *= 1.5; else if (!pl.ichor && !nb.some((n) => n.plant === 'sponge')) r *= 0.4;
  r *= T.speed || 1; if ((s.aquarium.length >= 1) && (pl.plant === 'lily' || pl.plant === 'bamboo')) r *= 1.2;
  if (s.familiars.some((f) => f.kind === 'fox' && f.inGreenhouse)) r *= 1.15;
  if (T.storm && A.world.weatherFx('storm')) r *= 2;
  return r;
};
LF.ghTick = () => { const s = S(), now = Date.now(); ghPlots().forEach((pl, i) => { if (!pl.plant || pl.prog >= 1) return; const dt = (now - (pl.at || now)) / 1000; pl.at = now; pl.prog = Math.min(1, (pl.prog || 0) + dt * LF.ghRate(pl, i)); }); };
U.WINS.greenhouse = { title: 'THE RESONANT CONSERVATORY // AUTOMATION CONSOLE', icon: '🌿', w: 760, render(b) {
  LF.ghTick(); const s = S(), g = s.greenhouse, T = GH_TIERS[g.tier]; const plots = ghPlots();
  b.append(h('div.row', { style: 'justify-content:space-between;flex-wrap:wrap;gap:6px' }, h('div.h', null, `Tier ${g.tier}: ${T.n} · แปลง ${T.plots}${T.sil ? ' + สุญญากาศ ' + T.sil : ''}`), h('div.row', { style: 'gap:6px' }, ...Object.entries(ICH).map(([k, [n, , c]]) => h('span.chip', { style: `border-color:${c}` }, `${n.split(' ').pop()} ${s.ichor[k] || 0} mL`)))));
  const grid = h('div', { style: 'display:grid;grid-template-columns:repeat(4,1fr);gap:8px' });
  plots.forEach((pl, i) => {
    const silent = i >= T.plots; const P = A.PLANTS[pl.plant]; const c = h('div.card', { style: silent ? 'background:rgba(15,15,25,.6)' : '' });
    c.append(h('div.sub', null, `${silent ? '🔇 สุญญากาศ' : 'แปลง'} ${i + 1}`));
    if (!P) { const seeds = S().inv.filter((x) => A.ITEMS[x.id].type === 'seed' && (silent ? A.PLANTS[A.ITEMS[x.id].plant].note === 'Silent' || A.PLANTS[A.ITEMS[x.id].plant].note === 'Unison' : A.PLANTS[A.ITEMS[x.id].plant].note !== 'Silent' || g.tier >= 3)); if (!seeds.length) c.append(h('div.mut', null, 'ว่าง — ไม่มีเมล็ดที่เหมาะ')); seeds.forEach((sd) => c.append(h('button.btn.sm', { style: 'display:block;margin:2px 0', onclick: () => { if (A.PLANTS[A.ITEMS[sd.id].plant].hybrid && g.tier < 3) return U.toast('พืชลูกผสมต้องการ Tier 3', 'bad'); IT.remove(sd.id, 1); Object.assign(pl, { plant: A.ITEMS[sd.id].plant, prog: 0, at: Date.now(), note: null, ichor: null }); S().flags.gh_planted_seed = 1; U.refresh('greenhouse'); } }, `🌰 ${A.ITEMS[sd.id].th.replace('เมล็ด', '')}`))); }
    else {
      const pct = Math.round((pl.prog || 0) * 100); c.append(h('div', null, `${P.icon} ${P.th}`), bar2(pct), h('div.sub', null, `${pct}% · ต้องการโน้ต ${P.note} · ${A.EL[P.el].n}`));
      const ns = h('select', { onchange: (e) => { LF.ghTick(); pl.note = e.target.value || null; if (pl.note === P.note || P.hybrid) { S().flags.gh_planted = true; A.emit('flag', 'gh_planted'); } A.audio.tone(A.audio.NOTE[pl.note] || 200, 0.5); U.refresh('greenhouse'); } }); ns.append(h('option', { value: '' }, '🎚 ตั้งโน้ตเสาส้อม')); NOTES.forEach((n) => { const o = h('option', { value: n }, n + (n === P.note ? ' ✓' : '')); if (pl.note === n) o.selected = true; ns.append(o); }); c.append(ns);
      const is = h('select', { onchange: (e) => { LF.ghTick(); const k = e.target.value; if (k && (s.ichor[k] || 0) < 20) return U.toast('ไอเคอร์ไม่พอ (20 mL)', 'bad'); if (k) s.ichor[k] -= 20; pl.ichor = k || null; U.refresh('greenhouse'); } }); is.append(h('option', { value: '' }, '💧 รดไอเคอร์ (20 mL)')); Object.entries(ICH).forEach(([k, [n]]) => { const o = h('option', { value: k }, n + (ICH[k][1] === P.el ? ' (+50%)' : '')); if (pl.ichor === k) o.selected = true; is.append(o); }); c.append(is);
      if (pct >= 100) c.append(h('button.btn.sm.gold', { onclick: () => ghHarvest(i, 1) }, '✂️ เก็บเกี่ยว (Flawless)')); else c.append(h('button.btn.sm', { onclick: () => ghHarvest(i, 0.5) }, 'เก็บล่วงหน้า (Yield −50%)'));
    }
    grid.append(c);
  });
  b.append(grid);
  const nx = GH_TIERS[g.tier + 1]; if (nx) { const ok = Object.entries(nx.cost).every(([k, v]) => IT.has(k, v)) && Object.entries(nx.ichor || {}).every(([k, v]) => (s.ichor[k] || 0) >= v); b.append(h('div.card', { style: 'margin-top:8px' }, h('b', null, `อัปเกรดเป็น Tier ${g.tier + 1}: ${nx.n}`), h('div.sub', null, Object.entries(nx.cost).map(([k, v]) => `${A.ITEMS[k].th} ${IT.count(k)}/${v}`).join(' · ') + Object.entries(nx.ichor || {}).map(([k, v]) => ` · ไอเคอร์ ${k} ${s.ichor[k] || 0}/${v}`).join('')), h('button.btn.sm' + (ok ? '.gold' : ''), { disabled: ok ? null : 'disabled', onclick: () => { Object.entries(nx.cost).forEach(([k, v]) => IT.remove(k, v)); Object.entries(nx.ichor || {}).forEach(([k, v]) => (s.ichor[k] -= v)); g.tier++; A.audio.fanfare(); U.toast(`🏛️ เรือนเพาะชำ Tier ${g.tier}: ${nx.n}`, 'gold'); U.refresh('greenhouse'); } }, '⬆ อัปเกรด'))); }
  b.append(h('div.sub', { style: 'margin-top:6px' }, 'ผสมข้ามสายพันธุ์ (Tier 3+): ปลูกคู่คอร์ดติดกัน — C+G → บัวขลุ่ยผลึก · F+B (Tritone) → หนามสปอร์กัมปนาท · D+A → เถาทองเหลืองหลอม · Ghost-Orchid+Void Sponge (Unison) → บัวนิลกาฬ · คู่ Infrasound+Ultrasound อื่น ๆ: 40% ระเบิดตาย / 60% ได้พืชพิษกลายพันธุ์'));
} };
const bar2 = (pct) => U.h('div.prog', null, U.h('i', { style: `width:${pct}%` }));
function ghHarvest(i, mult) {
  LF.ghTick(); const s = S(), plots = ghPlots(), pl = plots[i], P = A.PLANTS[pl.plant], T = GH_TIERS[s.greenhouse.tier];
  let n = Math.max(1, Math.round(A.randi(2, 3) * mult * (P.hybrid ? 2 : 1))); IT.add(P.prod, n);
  if (mult === 1) { s.flags.gh_harvested = true; A.emit('flag', 'gh_harvested'); if (Math.random() < 0.5) IT.add('seed_' + pl.plant, 1, { silent: true }); }
  if (T.hybrid && mult === 1) { [plots[i - 1], plots[i + 1]].filter((x) => x && x.plant).forEach((nb) => { const pair = HYBRID.find(([a, b2]) => (a === pl.plant && b2 === nb.plant) || (b2 === pl.plant && a === nb.plant)); if (pair) { IT.add('seed_' + pair[2], 1); A.story.giveTitle('maestro'); U.toast(`🧬 คลื่นแทรกสอดเกิดเมล็ดลูกผสม: ${A.PLANTS[pair[2]].th}`, 'gold'); } else { const e1 = A.PLANTS[pl.plant].el, e2 = A.PLANTS[nb.plant].el; if ((e1 === 'infra' && e2 === 'ultra') || (e1 === 'ultra' && e2 === 'infra')) { if (Math.random() < 0.4) { nb.plant = null; U.toast('💥 คู่เสียงขัดแย้ง — พืชข้างเคียงระเบิดตาย', 'bad'); } else { IT.add('cacophonic', 1); U.toast('☠️ ได้พืชพิษกลายพันธุ์ (Cacophonic Strain)', 'gold'); } } } }); }
  Object.assign(pl, { plant: null, prog: 0, note: null, ichor: null }); A.audio.chord([392, 494]); U.refresh('greenhouse');
}
// ------------------------------------------------------------------ familiars
LF.activeFam = () => S().familiars.find((f) => f.active) || null;
LF.famPerk = (lvl) => { const f = LF.activeFam(); return f && f.purity >= lvl; };
LF.famHush = () => (A.G.famHushT || 0) > 0;
LF.tame = (o) => {
  const F = A.FAMS[o.fam]; if (A.player.noise > 20 && !LF.famHush()) { o.spook = (o.spook || 0) + 1; U.toast(`${F.icon} ลูกสัตว์ตกใจเสียงฝีเท้า (${Math.round(A.player.noise)} dB) — ย่องเข้าหา (Z) และใส่เกราะเบา`, 'bad'); return; }
  U.minigame(`Harmonic Imprinting · ${F.th}`, `ใช้แว่นปรับคลื่นส่องคลื่นหัวใจของมัน (โน้ต ${F.note}) แล้วกด <kbd>Space</kbd> เป่านกหวีด Calliope ให้ตรงจังหวะชีพจร 4 ครั้ง`, (api) => {
    let t = 0, ok = 0, miss = 0, last = -1; const per = 0.7 + Math.random() * 0.2;
    api.onKey((e, d) => { if (!d || e.code !== 'Space') return; const k = Math.round(t / per); if (k === last) return; last = k; const ph = (t % per) / per; if (ph < 0.18 || ph > 0.82) { ok++; A.audio.tone(A.audio.NOTE[F.note] * 2 || 900, 0.25, 'sine', 0.05); } else { miss++; A.audio.tone(200, 0.2, 'square', 0.03); } if (ok >= 4) { api.close(); const fam = { id: A.uid(), kind: o.fam, name: F.th, purity: 10, gen: 1, active: !LF.activeFam(), cd: 0 }; S().familiars.push(fam); o.tamed = true; flag('fam_tamed'); U.toast(`${F.icon} ${F.th} เดินเข้ามาดมนกหวีด — ประทับคลื่นสำเร็จ!`, 'gold'); A.audio.success(); LF.spawnFam(); } if (miss >= 4) { api.close(); U.toast('คอร์ดไม่ตรง ลูกสัตว์หนีไปซ่อน', 'bad'); } });
    return (dt) => { t += dt; const g = api.ctx; g.fillStyle = '#05080e'; g.fillRect(0, 0, 600, 280); const ph = (t % per) / per; g.strokeStyle = '#f472b6'; g.lineWidth = 2; g.beginPath(); for (let x = 0; x < 600; x++) { const k = ((x / 600) * 4 + t / per) % 1; const y = 120 - (k < 0.08 ? Math.sin((k / 0.08) * Math.PI) * 60 : 0); x ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.fillStyle = ph < 0.18 || ph > 0.82 ? '#f472b6' : '#334155'; g.beginPath(); g.arc(300, 200, 18, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = '700 15px Chakra Petch'; g.fillText(`ตรงจังหวะ ${ok}/4 · พลาด ${miss}/4`, 220, 260); };
  });
};
LF.spawnFam = () => { const g = A.G; g.ents = g.ents.filter((e) => e.type !== 'fam'); const f = LF.activeFam(); if (!f) return; g.ents.push({ type: 'fam', kind: f.kind, fam: f, x: g.P.x - 0.8, y: g.P.y + 0.6, face: 1, task: null }); };
LF.feedFam = (id) => { const f = LF.activeFam(); if (!f) { U.toast('ยังไม่มีสัตว์คู่ใจ', 'bad'); return false; } const d = A.ITEMS[id]; const fav = A.FAMS[f.kind].food === id; const v = (d.val || d.petVal || 3) * (fav ? 2 : 1); IT.remove(id, 1); const before = f.purity; f.purity = Math.min(100, f.purity + v); A.FAM_PERKS.forEach((pk) => { if (before < pk.at && f.purity >= pk.at) U.toast(`✨ ${f.name} ปลดล็อก ${pk.th}: ${pk.d}`, 'gold'); }); U.toast(`${A.FAMS[f.kind].icon} Resonance Purity ${Math.round(f.purity)}%${fav ? ' (อาหารโปรด ×2)' : ''}`, 'good'); A.audio.tone(880, 0.2); U.refresh('paddock'); return true; };
LF.command = (k) => {
  const f = LF.activeFam(), g = A.G, p = g.P; if (!f) return; const e = g.ents.find((x) => x.type === 'fam'); if (!e) return;
  const nodes = g.map.objs.filter((o) => (o.kind === 'plant' || o.kind === 'ore') && !(o.cd > 0)).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y));
  A.audio.tone(k === 'trill' ? 1200 : k === 'legato' ? 900 : k === 'staccato' ? 600 : 400, k === 'legato' || k === 'fermata' ? 0.8 : 0.12, 'sine', 0.05);
  if (k === 'trill') { const n = nodes[0]; if (!n) return U.toast('ไม่พบทรัพยากรใกล้ ๆ', 'bad'); e.task = { kind: 'goto', x: n.x, y: n.y, t: 8 }; g.navTarget = { x: n.x, y: n.y }; A.fx.ring(n.x, n.y, 1.2, '#facc15', 2); U.toast(`🎵 TRILL: ${f.name} วิ่งนำทางไปยัง ${n.label || 'ทรัพยากร'}`, 'good'); }
  if (k === 'legato') { const n = nodes.find((o) => Math.hypot(o.x - p.x, o.y - p.y) < 14); if (!n) return U.toast('ไม่มีของให้เก็บในระยะ', 'bad'); e.task = { kind: 'fetch', node: n, t: 10 }; U.toast(`〰️ LEGATO: ${f.name} ไปเก็บ ${n.label}`, 'good'); }
  if (k === 'staccato') { if (A.combat.breakHollow()) return; const m = A.combat.monsNear(p.x, p.y, 4).find((x) => !x.def.boss); if (m) { m.status.stun = 2; A.fx.ring(m.x, m.y, 1, A.ELC[A.FAMS[f.kind].el], 0.4); U.toast(`❗ STACCATO: ${f.name} กระแทกคลื่นใส่ ${m.def.th}`, 'good'); return; } const bam = g.map.props.find((pr) => pr.type === 'bamboo' && Math.hypot(pr.x - p.x, pr.y - p.y) < 3 && !(pr.shook > Date.now())); if (bam) { bam.shook = Date.now() + 60000; IT.add('bamboo_shoot', 1); U.toast('❗ STACCATO: เขย่าไผ่ไขกระดูก น้ำค้างไอเคอร์ร่วงลงมา', 'good'); S().ichor.cerulean += 10; return; } U.toast('ไม่มีอะไรให้ทุบ', ''); }
  if (k === 'fermata') { g.famHushT = 20; U.toast(`🤫 FERMATA: ${f.name} หมอบปล่อยคลื่นหักล้าง กลบเสียงฝีเท้า 20 วิ`, 'good'); }
};
LF.famHowl = () => { const f = LF.activeFam(); const p = A.G.P; if (!f || f.purity < 100 || (f.howlCd || 0) > Date.now()) return; if (p.hp > p.maxHp * 0.25 && !(p.status.stun > 0)) return; f.howlCd = Date.now() + 600000; A.fx.ring(p.x, p.y, 5, A.ELC[A.FAMS[f.kind].el], 0.7, { w: 6 }); A.combat.monsNear(p.x, p.y, 5).forEach((m) => { const dx = m.x - p.x, dy = m.y - p.y, l = Math.hypot(dx, dy) || 1; if (!m.def.boss) A.moveEnt(m, (dx / l) * 3, (dy / l) * 3); }); A.player.heal(p.maxHp * 0.2); U.toast(`🐾 Sympathetic Howl — ${f.name} ขับไล่ศัตรูและฟื้นฟูคุณ 20%`, 'gold'); };
LF.updateFam = (dt) => {
  const g = A.G; g.famHushT = Math.max(0, (g.famHushT || 0) - dt); const e = g.ents.find((x) => x.type === 'fam'); if (!e) return; const p = g.P;
  let tx = p.x - 0.9 * (p.face || 1), ty = p.y + 0.7;
  if (e.task) { e.task.t -= dt; if (e.task.kind === 'goto') { tx = e.task.x; ty = e.task.y; } if (e.task.kind === 'fetch') { const n = e.task.node; tx = n.x; ty = n.y; if (Math.hypot(e.x - n.x, e.y - n.y) < 0.7) { if (n.kind === 'plant') { const P = A.PLANTS[n.plant]; IT.add(P.prod, LF.famPerk(75) ? 2 : 1); n.cd = 120; } else { IT.add(n.ore, 1); n.cd = 90; } A.fx.burst(n.x, n.y, '#facc15', 10); e.task = null; } } if (e.task && e.task.t <= 0) e.task = null; }
  const dx = tx - e.x, dy = ty - e.y, l = Math.hypot(dx, dy); if (l > 0.3) { const sp = l > 5 ? 8 : 4.5; e.x += (dx / l) * sp * dt; e.y += (dy / l) * sp * dt; e.moving = true; e.face = dx - dy > 0 ? 1 : -1; if (l > 16) { e.x = p.x; e.y = p.y; } } else e.moving = false;
};
// ------------------------------------------------------------------ mounts (Resonant Megafauna)
LF.giveMount = (kind, name) => { const s = S(); if (s.mounts.some((m) => m.kind === kind)) return; s.mounts.push({ id: A.uid(), kind, name: name || A.MOUNTS[kind].th }); if (!s.activeMount) s.activeMount = s.mounts[s.mounts.length - 1]; U.toast(`${A.MOUNTS[kind].icon} ได้รับสัตว์พาหนะ: ${name || A.MOUNTS[kind].th}`, 'gold'); A.audio.fanfare(); };
LF.toggleMount = () => {
  const g = A.G, s = S(); if (!s.activeMount) return U.toast('ยังไม่มีสัตว์พาหนะ — ซื้อที่คอกค้าพาหนะ หรือรับจากเคลแกน', 'bad');
  if (g.map.def.pvp || g.map.id.startsWith('tower') || g.map.id === 'mine') return U.toast('ขี่พาหนะในพื้นที่นี้ไม่ได้', 'bad');
  if (g.mounted) return LF.dismount(false);
  if (g.combatT > 0 && !g.map.id.includes('caldera')) return U.toast('ขึ้นพาหนะไม่ได้ระหว่างต่อสู้', 'bad');
  U.castBar(`${A.MOUNTS[s.activeMount.kind].icon} เรียกพาหนะ...`, 0.9, () => { g.mounted = true; A.player.heat = 0; A.player.saddle = 100; A.player.kinetic = 0; A.audio.tone(80, 0.5, 'sawtooth', 0.05); A.net && A.net.sendState(true); });
};
LF.dismount = (thrown) => { const g = A.G; if (!g.mounted) return; g.mounted = false; A.player.kinetic = 0; if (thrown) { A.fx.burst(g.P.x, g.P.y, '#fb923c', 20); } A.net && A.net.sendState(true); };
LF.mountSpeed = () => { const s = S(), M = A.MOUNTS[s.activeMount.kind]; let sp = M.speed * (1 + Math.min(1, A.player.kinetic / 3) * 0.35); if (s.equip.weapon && s.equip.weapon.id === 'w_cauldron_lance' && LF.cadenceTier() >= 2) sp *= 1.15; if (s.tack.barding && A.G.map.tileAt(A.G.P.x, A.G.P.y) === A.T.BOG) sp *= 0.85; if (s.tack.bridle) sp *= 1.03; if (A.G.gallopT > 0) sp *= 1.6; return sp; };
LF.cadenceTier = () => (A.player.kinetic >= 3 ? 2 : A.player.kinetic >= 1 ? 1 : 0);
LF.mountCanAttack = () => true;
LF.mountedStrike = (target, onBeat) => {
  const tier = LF.cadenceTier(), p = A.G.P, s = S(); if (!target || Math.hypot(target.x - p.x, target.y - p.y) > 2.6) return false;
  if (A.dungeon.gorgVentHit(target)) return true;
  const lance = A.stats().wcls === 'lance'; const kin = s.tack.stirrups && s.tack.stirrups.id === 't_spring_stirrups' ? 1.15 : 1; const grip = S().equip.arms && S().equip.arms.id === 'a_gorg_vamb' ? 1.25 : 1;
  const coef = (tier >= 2 ? 3 : tier === 1 ? 1.5 : 1) * (lance ? 1.25 : 1) * kin * grip;
  A.combat.hitMon(target, { onBeat, coef });
  if (tier >= 2) { A.fx.ring(target.x, target.y, 2.2, '#fde68a', 0.4, { w: 6 }); A.combat.monsNear(target.x, target.y, 2.2).forEach((m) => m !== target && A.combat.hitMon(m, { coef: 0.8, noDoppler: 1, small: 1 })); A.fx.num(p.x, p.y, 'ACOUSTIC JOUST ×3', '#fde68a', { force: 1, z: 90 }); A.fx.shake(8); }
  return true;
};
LF.gallop = () => { const g = A.G; if ((g.gallopCd || 0) > A.now()) return; g.gallopCd = A.now() + 1200; g.gallopT = 0.6; g.P.iframe = 0.45; A.player.kinetic = Math.max(A.player.kinetic, 1.5); A.fx.ring(g.P.x, g.P.y, 1.2, '#7dd3fc', 0.4); A.audio.swoosh(); };
LF.trample = () => { const g = A.G, p = g.P; if (!g.mounted) return A.combat.attack(); if ((g.trampleCd || 0) > A.now()) return; g.trampleCd = A.now() + 7000; const r = 4; A.fx.ring(p.x, p.y, r, '#ff7a3d', 0.6, { w: 10 }); A.fx.shake(10); A.audio.tone(50, 0.7, 'sawtooth', 0.09); A.combat.monsNear(p.x, p.y, r).forEach((m) => { A.combat.hitMon(m, { coef: 1.8, el: 'infra', noDoppler: 1 }); if (!m.def.boss) m.status.stun = 1.8; }); U.toast('🦶 SEISMIC TRAMPLE', 'gold'); };
LF.harpoon = () => {
  const g = A.G, p = g.P; if (!g.mounted) return U.toast('ใช้ฉมวกได้เฉพาะบนหลังพาหนะ', 'bad'); if (!IT.has('harp_harpoon') && !(S().activeMount.kind === 'behemoth')) return U.toast('ต้องมีฉมวกสายฮาร์ปยักษ์ (จากเคลแกน)', 'bad');
  if ((g.harpCd || 0) > A.now()) return; g.harpCd = A.now() + 1500;
  const tg = g.ents.filter((e) => e.type === 'mon' && !e.dead && (e.kind === 'gorgoroth' || e.def.fly) && Math.hypot(e.x - p.x, e.y - p.y) < (e.kind === 'gorgoroth' ? 7.5 : 8)).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0];
  if (!tg) return U.toast('ไม่มีเป้าหมายในระยะฉมวก', 'bad');
  A.fx.beam(p.x, p.y, tg.x, tg.y, '#facc15', 0.5, 3); A.audio.tone(1200, 0.3, 'triangle', 0.05, 0, 400);
  if (A.dungeon.harpoonHit(tg)) return;
  tg.status.stun = 3; tg.z = 0; tg.grounded = 1; A.combat.hitMon(tg, { coef: 1.2, harpoon: 1 }); U.toast(`🔱 ตรึง ${tg.def.th} ลงพื้นดิน!`, 'gold');
};
LF.update = (dt) => {
  const g = A.G, pl = A.player; LF.updateFam(dt); g.gallopT = Math.max(0, (g.gallopT || 0) - dt);
  if (g.mounted) { if (g.P.moving) pl.kinetic = Math.min(4, pl.kinetic + dt * 0.8); else pl.kinetic = Math.max(0, pl.kinetic - dt * 2.5); pl.saddle = Math.min(100, pl.saddle + dt * 4); }
  // node cooldowns
  g.map.objs.forEach((o) => { if (o.cd > 0) o.cd -= dt; });
  if (Math.random() < dt * 0.2) LF.ghTick();
};
// ------------------------------------------------------------------ paddock & life overview windows
let breedSel = [];
U.WINS.paddock = { title: 'คอกแคมป์ (The Paddock)', icon: '🐾', w: 680, render(b) {
  const s = S(); b.append(h('div.h', null, '🐾 สัตว์สถิตคลื่น (Familiars)'));
  if (!s.familiars.length) b.append(h('div.mut', null, 'ยังไม่มี — หาลูกสัตว์ในมณฑลต่าง ๆ (จิ้งจอก: ป่าไผ่ · แบดเจอร์: เหมือง/หุบเขาปูน · นกฮูก: ร่องเหว · หมาป่า: ที่ราบสูง) แล้วย่องเข้าไปประทับคลื่น'));
  s.familiars.forEach((f) => { const F = A.FAMS[f.kind]; const perks = A.FAM_PERKS.filter((p) => f.purity >= p.at).map((p) => p.th).join(', ') || '—'; const sel = h('input', { type: 'checkbox' }); sel.checked = breedSel.includes(f.id); sel.onchange = () => { breedSel = sel.checked ? [...breedSel, f.id].slice(-2) : breedSel.filter((x) => x !== f.id); };
    b.append(h('div.card', null, h('div.row', { style: 'justify-content:space-between' }, h('b', null, `${F.icon} ${f.name} ${f.active ? '★' : ''}`, h('span.sub', null, ` · ${F.name} · Gen ${f.gen}${f.mutant ? ' · 🧬 กลายพันธุ์' : ''}`)), h('span', null, sel, ' ผสม')), U.h('div.prog', null, U.h('i', { style: `width:${f.purity}%;background:linear-gradient(90deg,#f472b6,#a78bfa)` })), h('div.sub', null, `Resonance Purity ${Math.round(f.purity)}% · ${F.role} · Perks: ${perks}`),
      h('div.row', { style: 'gap:4px;margin-top:4px;flex-wrap:wrap' }, h('button.btn.sm', { onclick: () => { s.familiars.forEach((x) => (x.active = x === f)); LF.spawnFam(); U.refresh('paddock'); } }, 'พาออกภาคสนาม'), f.kind === 'fox' ? h('button.btn.sm', { onclick: () => { f.inGreenhouse = !f.inGreenhouse; U.refresh('paddock'); } }, f.inGreenhouse ? 'เลิกเฝ้าเรือนกระจก' : 'ให้เล่นในเรือนกระจก (+15%)') : '', ...['pet_biscuit', 'fillet', 'crispy_trout', 'deep_stew', 'void_sashimi', 'guppy_sashimi'].filter((x) => IT.has(x)).map((x) => h('button.btn.sm', { onclick: () => { s.familiars.forEach((y) => (y.active = y === f)); LF.feedFam(x); } }, `🍖 ${A.ITEMS[x].th}`)), h('button.btn.sm.red', { onclick: () => { if (!confirm(`ย่อยสลาย ${f.name} เป็นแก่นวิวัฒนาการ?`)) return; s.familiars = s.familiars.filter((x) => x !== f); IT.add('essence_evo', 1 + Math.floor(f.purity / 25) + f.gen); LF.spawnFam(); U.refresh('paddock'); } }, 'ปล่อยคืนธรรมชาติ'))));
  });
  if (s.familiars.length >= 2) { const C = A.CFG.breed; const pair = s.familiars.filter((f) => breedSel.includes(f.id)); const gen = pair.length === 2 ? Math.max(pair[0].gen, pair[1].gen) : 1; const cost = Math.round(C.base * Math.pow(C.mult, gen - 1)); b.append(h('div.card', null, h('b', null, '🧬 Genetic Transmutation (เพาะพันธุ์)'), h('div.sub', null, `เลือก 2 ตัวชนิดเดียวกัน · ค่าใช้จ่าย ${A.fmt(cost)} 🪙 · Gen สูงสุด ${C.max} · โอกาสกลายพันธุ์ ${C.mutation * 100}%`), h('button.btn.sm.gold', { onclick: () => { if (pair.length !== 2 || pair[0].kind !== pair[1].kind) return U.toast('เลือก 2 ตัวชนิดเดียวกัน', 'bad'); if (gen >= C.max) return U.toast('ถึงรุ่นสูงสุดแล้ว', 'bad'); if (!A.spendGold(cost)) return U.toast('เหรียญไม่พอ', 'bad'); const mut = Math.random() < C.mutation; const pur = Math.min(100, Math.round(((pair[0].purity + pair[1].purity) / 2) * (1 + C.gen) * (mut ? 1.3 : 1))); s.familiars.push({ id: A.uid(), kind: pair[0].kind, name: A.FAMS[pair[0].kind].th + ' รุ่น ' + (gen + 1), purity: pur, gen: gen + 1, mutant: mut }); A.audio.fanfare(); U.toast(`🧬 ลูกสัตว์รุ่น ${gen + 1}${mut ? ' (กลายพันธุ์!)' : ''} — Purity ${pur}%`, 'gold'); breedSel = []; U.refresh('paddock'); } }, 'เพาะพันธุ์'))); }
  b.append(h('div.h', { style: 'margin-top:10px' }, '🐎 สัตว์พาหนะยักษ์ (Resonant Megafauna)'));
  if (!s.mounts.length) b.append(h('div.mut', null, 'ยังไม่มี — ซื้อจากคอกค้าพาหนะ (เซเบิล ที่ราบสูงทองเหลือง) หรือรับจากเคลแกน'));
  s.mounts.forEach((m) => { const M = A.MOUNTS[m.kind]; b.append(h('div.card.row', { style: 'justify-content:space-between' }, h('span', null, `${M.icon} ${m.name} ${s.activeMount === m || (s.activeMount && s.activeMount.id === m.id) ? '★' : ''}`, h('div.sub', null, `${M.th} · ${A.EL[M.el].n} · ความเร็ว ${M.speed} · ทนร้อน ${M.heatSec === 999 ? '∞' : M.heatSec + ' วิ'} · Poise ${M.poise} · ${M.perk}`)), h('button.btn.sm', { onclick: () => { s.activeMount = m; U.refresh('paddock'); } }, 'เลือก'))); });
  b.append(h('div.h', { style: 'margin-top:10px' }, '🪢 อุปกรณ์บังคับ อาน และเกราะสัตว์ (Tack & Barding)'));
  const tk = h('div.grid2'); ['bridle', 'saddle', 'stirrups', 'barding'].forEach((sl) => { const it = s.tack[sl]; const opts = s.inv.filter((x) => A.ITEMS[x.id].type === 'tack' && A.ITEMS[x.id].tslot === sl); tk.append(h('div.card', null, h('div.sub', null, { bridle: '1. บังเหียนเทียบเสียง', saddle: '2. อานฮาร์โมนิก', stirrups: '3. โกลนสายสปริง', barding: '4. เกราะอกสะท้อนคลื่น' }[sl]), it ? h('div', null, `${A.ITEMS[it.id].icon} ${A.ITEMS[it.id].th} `, h('button.btn.sm', { onclick: () => IT.unequip('tack:' + sl) }, 'ถอด')) : h('div.mut', null, 'ว่าง'), ...opts.map((o) => h('button.btn.sm', { onclick: () => { IT.equip(o); U.refresh('paddock'); } }, `ใส่ ${A.ITEMS[o.id].th}`)))); }); b.append(tk);
} };
A.on('equip', () => U.refresh('paddock'));
U.WINS.life = { title: 'ชีวิตแคมป์ · Life Skills', icon: '🌿', w: 560, render(b) {
  const s = S(); LF.ghTick();
  const g = s.greenhouse; const ready = ghPlots().filter((p) => p.plant && p.prog >= 1).length;
  b.append(h('div.card', null, h('div.h', null, '🌿 เรือนเพาะชำ'), h('div', null, `Tier ${g.tier} · ปลูกอยู่ ${ghPlots().filter((p) => p.plant).length} แปลง · พร้อมเก็บ ${ready}`), h('button.btn.sm', { onclick: () => U.openWin('greenhouse') }, 'เปิดแผงควบคุม (ระยะไกล)')),
    h('div.card', null, h('div.h', null, '🐠 ตู้ปลาสะท้อนเสียง'), h('div', null, s.aquarium.length ? s.aquarium.map((x) => A.ITEMS[x].icon).join(' ') : 'ว่าง'), h('div.sub', null, `${LF.aquariumCalm() ? '✓ เทราต์ 3 ตัว: BGM ผ่อนคลาย + ล้างพิษเสียงอัตโนมัติขณะพักในแคมป์' : 'ปล่อยเทราต์ 3 ตัวเพื่อบัฟแคมป์'} · ตู้ปลาเชื่อมท่อเสียงไปเรือนกระจก: บัวระฆัง/ไผ่ไขกระดูก +20%`), ...['fish_guppy', 'fish_bullhead', 'fish_trout', 'fish_coela'].filter((f) => IT.has(f)).map((f) => h('button.btn.sm', { onclick: () => LF.toAquarium(f) }, `ปล่อย ${A.ITEMS[f].th}`))),
    h('div.card', null, h('div.h', null, '⚗️ เคมีเสียง'), h('div', null, `Toxicity ${Math.round(s.toxicity)}% ${s.toxicity >= 100 ? '(Cacophonic Overload!)' : s.toxicity >= 75 ? '(Harmonic Strain)' : '(Safe Resonance)'}`), h('div.sub', null, Object.entries(ICH).map(([k, [n]]) => `${n}: ${s.ichor[k] || 0} mL`).join(' · '))),
    h('div.card', null, h('div.h', null, '🐾 สัตว์ & พาหนะ'), h('div', null, `${s.familiars.length} ตัว · คู่ใจ: ${LF.activeFam() ? LF.activeFam().name : '—'} · พาหนะ: ${s.activeMount ? s.activeMount.name : '—'}`), h('button.btn.sm', { onclick: () => U.openWin('paddock') }, 'เปิดคอกแคมป์')),
    h('div.card', null, h('div.h', null, '🎣 คันเบ็ดสายฮาร์ป'), h('div', null, `โครงคัน: ${s.rod.stave === 'brass' ? 'Brass Orthodoxy Pole (แข็ง ดึงปลาใหญ่สาย Infrasound)' : 'Flexible Marrow Stave (อ่อน เหมาะปลาเล็ก Ultrasound)'}`), h('button.btn.sm', { onclick: () => { if (s.rod.stave === 'marrow') { if (!IT.has('brass_pipe', 2)) return U.toast('ต้องการท่อทองเหลือง ×2', 'bad'); IT.remove('brass_pipe', 2); s.rod.stave = 'brass'; } else s.rod.stave = 'marrow'; U.refresh('life'); } }, s.rod.stave === 'marrow' ? 'เปลี่ยนเป็นคันทองเหลือง (ท่อทองเหลือง ×2)' : 'เปลี่ยนกลับเป็นคันไผ่')),
    h('div.card', null, h('div.h', null, '🛠️ สถิติช่างฝีมือ (Work Order)'), h('div', null, `Inspiration ${s.craft.insp}% · Resourcefulness ${s.craft.res}% · คราฟต์แล้ว ${s.craft.crafts} ครั้ง`)));
} };
})();
