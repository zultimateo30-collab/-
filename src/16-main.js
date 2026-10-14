// =====================================================================
// MAIN — game runtime (A.G), map travel & portals, spawns, interaction,
// warp, mood/BGM, colosseum AI duel, main loop, splash & boot
// =====================================================================
(() => {
const A = window.A, U = A.ui, IT = A.items;
const S = () => A.S;
const G = (A.G = { map: null, ents: [], loot: [], projs: [], drones: [], domes: [], boils: [], P: A.player.P, combatT: 0, fps: 60, portalCd: 0, spawnT: {} });
const GM = (A.game = {});
A.ASSETS = window.AST_ASSETS || {};

// ------------------------------------------------------------------ look
const SET_COL = { ironclad: ['#d9c27a', '#8a6a25'], cantor: ['#e9e6df', '#7f1d1d'], drifter: ['#1f1f24', '#52525b'], cauldron: ['#3a3634', '#b45309'], patch: ['#6b5b4b', '#a16207'], pioneer: ['#1e3a8a', '#facc15'] };
GM.playerLook = () => {
  const s = S(), cs = s.cosmetics.look, eq = s.equip; const C = A.COSMETICS[cs.outfit] || A.COSMETICS.default;
  const body = eq.body ? A.ITEMS[eq.body.id] : null, head = eq.head ? A.ITEMS[eq.head.id] : null;
  const sc = body && body.set ? SET_COL[body.set] : null;
  const custom = cs.outfit && cs.outfit !== 'default';
  const CL = A.CLASSES[s.cls];
  return { spr: s.cls ? s.cls + '_' + (cs.body || 'm') : null, hair: (A.HAIRS[cs.hair || 0] || A.HAIRS[0])[0], skin: A.SKINS[cs.skin || 0], hs: cs.hs || 0, body: cs.body || 'm', eye: (A.EYES[cs.eye || 0] || A.EYES[0])[0], outfit: custom ? C.outfit : sc ? sc[0] : CL ? CL.outfit : C.outfit, trim: custom ? C.trim : sc ? sc[1] : CL ? CL.trim : C.trim, helm: head && head.weight === 'heavy', mask: head && head.id === 'a_drift_mask', hood: head && (head.id === 'a_cantor_cowl' || head.id === 'a_patch_hood'), armorW: A.stats().weight, cape: body && body.set === 'cantor' ? '#7f1d1d' : null, shield: !!eq.offhand };
};
// ------------------------------------------------------------------ travel
GM.travel = (id, pos, force, cb) => {
  const d = A.MAPS[id]; if (!d) return;
  if (d.energy && !force && G.map && G.map.id !== id) { if (!A.econ2.spendEnergy(d.energy)) return; }
  const from = G.map ? G.map.id : null;
  if (d.dungeon) A.clearMapCache(id);
  G.transit = true; const fade = A.$('vignette'); fade.style.transition = 'background .25s'; fade.style.background = '#000';
  setTimeout(() => {
    const m = A.buildMap(id); G.map = m; S().map = id; S().flags['disc_' + id] = 1;
    G.ents = []; G.loot = []; G.projs = []; G.drones = []; G.domes = []; G.boils = []; G.spawnT = {}; G.target = null; G.bossEnt = null; U.bossBar(null);
    let p = pos;
    if (!p && from) { const back = m.portals.find((q) => q.to === from); if (back) { const dx = back.side === 'S' ? 0 : back.side === 'N' ? 0 : back.side === 'E' ? -1.6 : 1.6, dy = back.side === 'S' ? -1.6 : back.side === 'N' ? 1.6 : 0; p = [back.x + dx, back.y + dy]; } }
    if (!p) p = m.entry || (() => { const mo = m.objs.find((o) => o.kind === 'monolith'); return mo ? [mo.x, mo.y + 1.5] : [m.w / 2, m.h / 2]; })();
    G.P.x = p[0]; G.P.y = p[1]; G.portalCd = 1.2; A.R.cam.px = 0; A.R.cam.py = 0;
    if (G.mounted && (m.def.pvp || id.startsWith('tower') || id === 'mine')) A.life.dismount(false);
    // spawns
    m.spawns.forEach((sp, i) => { if (sp.spire) return; if (sp.story === 'mia' && S().flags.mia_resolved) return; if (sp.story === 'gorgoroth' && S().flags.gorg_done) return; if (sp.story === 'aurelius' && S().flags.aurelius_dead) return; for (let k = 0; k < sp.n; k++) GM.spawnAt(sp, i); });
    A.combat.spawnCompanion(); A.life.spawnFam();
    A.dungeon.onEnter(m); GM.applyMood();
    A.$('zoneName').textContent = d.th; U.banner(d.th, d.name + (d.lv ? ` · Lv ${d.lv[0]}-${d.lv[1]}` : ''));
    A.R.miniReset(); A.story.check(); A.save(); A.net.sendState(true);
    fade.style.background = ''; G.transit = false; if (cb) cb();
  }, 260);
};
GM.spawnAt = (sp, i) => {
  if (!A.MONS[sp.type]) return null;
  for (let t = 0; t < 20; t++) { const x = sp.x + (Math.random() - 0.5) * 2 * sp.r, y = sp.y + (Math.random() - 0.5) * 2 * sp.r; if (!A.solidAt(x, y) && G.map.tileAt(x, y) !== A.T.BOG || sp.type === 'gorgoroth') { const e = A.combat.spawnMon(sp.type, sp.lv + A.randi(-1, 1) * (sp.boss ? 0 : 1), x, y, { spawn: i }); return e; } }
  return null;
};
GM.updateSpawns = (dt) => {
  const m = G.map; m.spawns.forEach((sp, i) => {
    if (sp.spire || sp.respawn >= 9999) return;
    const alive = G.ents.filter((e) => e.type === 'mon' && e.spawn === i && !e.dead).length;
    if (alive < sp.n) { G.spawnT[i] = (G.spawnT[i] || 0) + dt; if (G.spawnT[i] > (sp.respawn || 25)) { G.spawnT[i] = 0; if (Math.hypot(G.P.x - sp.x, G.P.y - sp.y) > 9) GM.spawnAt(sp, i); } }
  });
  G.ents = G.ents.filter((e) => !(e.type === 'mon' && e.dead && e.deadT > 1.5));
};
GM.usePortal = (p) => {
  const d = A.MAPS[p.to]; if (G.combatT > 0 && G.map.def.dungeon && G.map.id === 'spire') { /* leaving keystone */ }
  if (d.energy) { G.portalCd = 2; U.talk([{ who: d.th, emoji: '🌀', text: `${d.name}\nแนะนำเลเวล ${d.lv[0]}-${d.lv[1]} · ใช้พลังงาน ⚡${d.energy} (มี ${Math.floor(S().energy)})`, choices: [{ t: '▶ เข้า', fn: () => GM.travel(p.to) }, { t: 'ยกเลิก', end: 1 }] }]); return; }
  GM.travel(p.to);
};
const MAPDIST = { camp: 0, groves: 1, mining: 2, trenches: 2, chalk: 3, steppes: 4, precinct: 4, peaks: 5 };
GM.warp = (id) => {
  if (G.map.def.dungeon && G.map.id !== 'colosseum') return U.toast('วาร์ปออกจากดันเจี้ยนไม่ได้ — ใช้ทางออก', 'bad');
  if (A.MAPS[id].dungeon) return U.toast('วาร์ปตรงเข้าดันเจี้ยนไม่ได้', 'bad');
  if (G.combatT > 0) return U.toast('วาร์ประหว่างต่อสู้ไม่ได้', 'bad');
  const fee = id === 'camp' ? 0 : 150 * (1 + Math.abs((MAPDIST[id] || 0) - (MAPDIST[G.map.id] || 0))) * Math.max(1, Math.floor(S().level / 10));
  if (fee && !A.spendGold(fee)) return U.toast(`ค่าวาร์ป ${A.fmt(fee)} 🪙 ไม่พอ`, 'bad');
  if (fee && S().guild && (S().flags.mySpires || {})[id]) S().guild.treasury += Math.round(fee * S().guild.tax);
  U.closeWin('map'); A.audio.chord([523, 659, 784], 0.6, 'sine', 0.04); GM.travel(id);
};
GM.applyMood = () => {
  const m = G.map; const al = m.def.prov ? A.world.spireAlign(m.id) : null;
  let mood = A.BIOMES[m.biome].mood; if (al === 'orth') mood = 'orth'; if (al === 'drift') mood = 'drift'; if (al === 'silent' || S().flags.ending === 'silence') mood = 'silent';
  if (m.id === 'camp' && A.life.aquariumCalm()) mood = 'camp';
  A.audio.setMood(mood);
};
// ------------------------------------------------------------------ interaction
const INTERACT_R = 1.9;
GM.objAt = (wx, wy) => { let best = null, bd = 1.2; for (const o of G.map.objs) { if (A.objHidden(o) || o.kind === 'spire' && false) continue; const d = Math.hypot(o.x - wx, o.y - wy + 0.3); if (d < bd) { bd = d; best = o; } } return best; };
GM.nearest = () => { let best = null, bd = INTERACT_R; for (const o of G.map.objs) { if (A.objHidden(o)) continue; if ((o.kind === 'plant' || o.kind === 'ore') && o.cd > 0) continue; if (o.kind === 'lore' && o.read && !o.give) continue; const d = Math.hypot(o.x - G.P.x, o.y - G.P.y); if (d < bd) { bd = d; best = o; } } return best; };
GM.interactNearest = () => {
  if (G.P.dead || G.cutscene) return;
  const strider = G.ents.find((e) => e.kind === 'organ_strider' && !e.dead && Math.hypot(e.x - G.P.x, e.y - G.P.y) < 3.2); if (strider) return A.dungeon.plugPipe(strider);
  if (A.combat.breakHollow()) return;
  if ((G.map.flagAt(G.P.x, G.P.y) & 16) && A.world.ebbTide()) { const k = Math.floor(G.P.x) + ',' + Math.floor(G.P.y); G.fossil = G.fossil || {}; if (!G.fossil[k]) { G.fossil[k] = 1; IT.add('fossil_root', 1); A.life && S().ichor && (S().ichor.prismatic += 5); return; } }
  const o = GM.nearest(); if (o) GM.interact(o); else U.toast('ไม่มีอะไรให้โต้ตอบใกล้ ๆ');
};
const STATION_WIN = { anvil: 'anvil', greenhouse: 'greenhouse', kitchen: 'kitchen', fillet: 'kitchen', aquarium: 'life', alembic: 'alchemy', paddock: 'paddock', market: 'market', vault: 'vault', mentor: 'mentor', gacha: 'gacha', guild: 'guild', wardrobe: 'wardrobe', spiregate: 'spiregate', colosseum: 'colosseum', blackmarket: 'blackmarket', worldboss: 'worldboss' };
GM.interact = (o) => {
  const P = G.P; if (Math.hypot(o.x - P.x, o.y - P.y) > 2.4) { A.input.clickTarget = { x: o.x, y: o.y + 0.8 }; return; }
  A.audio.tap();
  switch (o.kind) {
    case 'npc': return A.story.talkNpc(o.npc);
    case 'monolith': return U.talk([{ who: 'เสาจูนวิญญาณ', emoji: '🗿', text: 'อนุภาคไอเคอร์รอบเสาสั่นพ้องกับคลื่นจิตของคุณ (จุดคืนชีพ · ฟื้นฟู · เทียบเสียงอาวุธ)', choices: [{ t: '🛌 พักฟื้น (HP/สตามินาเต็ม · รีเซ็ตความเสถียรอาวุธ)', fn: () => { P.hp = P.maxHp; P.st = A.stats().maxSt; const w = S().equip.weapon; if (w) w.stab = 100; A.fx.ring(P.x, P.y, 2, '#3ad1ff', 0.8); A.audio.bell(392, 0.05); A.save(); U.toast('พักฟื้นและเทียบเสียงอาวุธแล้ว · บันทึกเกม', 'good'); } }, { t: '🧭 วาร์ป (แผนที่โลก)', fn: () => U.openWin('map'), end: 1 }, { t: '🎒 จัดกระเป๋า/ส้อมเสียง', fn: () => U.openWin('anvil'), end: 1 }, { t: 'ปิด', end: 1 }] }]);
    case 'station': { if (o.st === 'anvil' && !S().flags.met_vaelen) return A.story.talkNpc('vaelen'); const w = STATION_WIN[o.st]; if (w) U.openWin(w); return; }
    case 'plant': return A.life.harvest(o);
    case 'ore': return A.life.mine(o);
    case 'fish': return A.life.fish(o);
    case 'wildfam': return A.life.tame(o);
    case 'spire': return A.world.spireInfiltrate(o);
    case 'chest': if (o.opened) return U.toast('ว่างเปล่า'); o.opened = true; A.audio.success(); IT.add(A.pick(['mat_crystal', 'astral_dust', 'f_echo_delay', 'r_bell_pendant', 'quartz', 'protect_scroll']), 1); A.addGold(2000 + S().level * 120); return;
    case 'lore': return A.story.readLore(o);
    case 'pitcher': return A.dungeon.pitcher(o);
    case 'door': return U.toast(G.doorOpen && G.doorOpen[o.door] ? 'ประตูเปิดอยู่' : '🔒 ' + o.label, 'bad');
    case 'lift': return A.dungeon.useLift(o);
    case 'mirror': return A.dungeon.mirrorToggle(o);
    case 'emitter': case 'filterobj': case 'rlock': return U.toast(o.label);
    case 'fork3': return A.dungeon.fork3(o);
    case 'bigfork': return A.dungeon.bigFork(o);
    case 'winch': A.player.heat = 0; A.player.saddle = 100; return U.toast('⚙️ แท่นรอกโบราณ — ระบายความร้อนกีบเท้าและซ่อมอาน', 'good');
    case 'pitchnode': return A.world.grapple();
    case 'altar': return A.story.ending();
  }
};
// hint near interactables
let hintAcc = 0;
GM.updateHint = (dt) => {
  hintAcc += dt; if (hintAcc < 0.15) return; hintAcc = 0; const el = A.$('hint');
  if (G.P.dead || G.cutscene) return el.classList.add('hidden');
  const strider = G.ents.find((e) => e.kind === 'organ_strider' && !e.dead && e.pipeShield && Math.hypot(e.x - G.P.x, e.y - G.P.y) < 3.2);
  const o = GM.nearest();
  const txt = strider ? '<kbd>E</kbd> ปีนขาอุดท่อเสียง' : o ? `<kbd>E</kbd> ${A.esc(o.kind === 'npc' ? A.NPCS[o.npc].th + ' — ' + A.NPCS[o.npc].title : o.label || o.kind)}` : (G.map.flagAt(G.P.x, G.P.y) & 16) && A.world.ebbTide() ? '<kbd>E</kbd> ขุดรากไผ่ดึกดำบรรพ์ (น้ำลงไอเคอร์)' : null;
  if (txt) { el.innerHTML = txt; el.classList.remove('hidden'); } else el.classList.add('hidden');
};
// ------------------------------------------------------------------ colosseum AI duel
GM.startDuelAI = () => {
  const st = A.stats(), p = S().pvp; const m = G.map;
  const e = A.combat.spawnMon('phantom', S().level, m.w / 2 + 6, m.h / 2, { noElite: 1, hpMul: (st.maxHp * 1.1) / A.MONS.phantom.hp * (p.rating / 1200), atkMul: (st.maxHp * 0.06) / A.MONS.phantom.atk * (p.rating / 1200) });
  const ws = ['hammer', 'broadsword', 'estoc', 'scythe', 'knuckles'][A.randi(0, 4)]; e.look = { outfit: '#312e81', trim: '#c4b5fd', hair: '#e0e7ff', weapon: ws, helm: Math.random() < 0.5 };
  e.alert = true; e.state = 'chase'; e.duel = 1; e.oppRating = p.rating + A.randi(-80, 80); G.duelAI = e; U.toast(`⚔️ ภาพลวงคู่ประลอง (เรต ${e.oppRating}) ปรากฏตัว!`, 'gold');
};
A.on('kill', (e) => { if (!e.duel) return; const d = A.econ2.elo(true, e.oppRating); S().gems += 15; U.toast(`🏆 ชนะ! เรตติ้ง +${d} (+15 💠)`, 'gold'); G.duelAI = null; setTimeout(() => GM.travel('camp'), 1500); });
const _onDeath = A.dungeon.onDeath; A.dungeon.onDeath = () => { if (G.duelAI && G.map.def.pvp) { const d = A.econ2.elo(false, G.duelAI.oppRating); G.P.dead = false; G.P.hp = G.P.maxHp * 0.5; G.duelAI = null; U.toast(`แพ้การประลอง เรตติ้ง ${d}`, 'bad'); GM.travel('camp'); return true; } return _onDeath(); };
const _hurt = A.player.hurt; A.player.hurt = (d, el, o) => { if (el === 'infra') G.lastInfra = A.now(); return _hurt(d, el, o); };

// ------------------------------------------------------------------ main loop
let last = performance.now(), saveAcc = 0, miniAcc = 0, fpsAcc = 0, fpsN = 0;
function frame(t) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.05, (t - last) / 1000); last = t;
  fpsAcc += dt; fpsN++; if (fpsAcc >= 1) { G.fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; }
  if (!G.map || !G.started) return;
  if (G.slowmo > 0) { G.slowmo -= dt; dt *= 0.35; }
  try {
    A.input.pollPad();
    G.combatT = Math.max(0, G.combatT - dt); G.portalCd = Math.max(0, G.portalCd - dt);
    A.world.update(dt); A.combat.tickBeat(dt);
    if (!G.cutscene) { A.player.update(dt); A.combat.updateMons(dt); A.combat.updateProjs(dt); A.combat.updateFields(dt); A.builds && A.builds.update(dt); A.combat.updateCompanions(dt); }
    A.life.update(dt); A.dungeon.update(dt); A.econ2.update(dt); A.net.update(dt); GM.updateSpawns(dt); GM.updateHint(dt);
    if (G.P.hitFlash > 0) G.P.hitFlash -= dt;
    G.P.glow = A.stats().buff('food_trout');
    G.lookAcc = (G.lookAcc || 0) + dt; if (G.lookAcc > 0.5 || !G.P.look) { G.lookAcc = 0; const st = A.stats(), s = S(); Object.assign(G.P, { look: GM.playerLook(), wcls: st.wcls, wel: st.el, wskin: s.cosmetics.look.weaponSkin, name: s.name, title: s.activeTitle && A.TITLES[s.activeTitle] ? A.TITLES[s.activeTitle].th : '', aura: s.cosmetics.look.back }); }
    G.P.mount = G.mounted && S().activeMount ? S().activeMount.kind : null;
    U.updateHud(dt);
    if (G.bossEnt && (G.bossEnt.dead || Math.hypot(G.bossEnt.x - G.P.x, G.bossEnt.y - G.P.y) > 22)) { U.bossBar(null); G.bossEnt = null; } else if (!G.bossEnt) { const b = G.ents.find((e) => e.type === 'mon' && e.def.boss && !e.dead && e.alert && Math.hypot(e.x - G.P.x, e.y - G.P.y) < 18); if (b) U.bossBar(b); } else U.bossBar(G.bossEnt);
  } catch (e) { console.error(e); }
  A.R.draw(dt);
  miniAcc += dt; if (miniAcc > 0.1) { miniAcc = 0; A.R.drawMini(); }
  saveAcc += dt; if (saveAcc > 20) { saveAcc = 0; S().playSec += 20; A.save(); }
}
// ------------------------------------------------------------------ boot
// one active tab per browser: a newer tab takes over, older tabs save and go dormant (no duplicate online ghost / save clobbering)
const TAB = { id: Math.random().toString(36).slice(2), ch: null, released: false };
const goDormant = () => {
  if (A.dormant) return; try { if (G.P && G.started) { S().x = G.P.x; S().y = G.P.y; A.save(); } } catch (e) {}
  A.dormant = true; A.save = () => {}; try { TAB.ch && TAB.ch.postMessage({ t: 'released', id: TAB.id }); sessionStorage.setItem('af_dormant', '1'); } catch (e) {}
  location.reload();
};
try { TAB.ch = new BroadcastChannel('af_tab'); TAB.ch.onmessage = (ev) => { const m = ev.data || {}; if (m.id === TAB.id) return; if (m.t === 'claim' && !sessionStorage.getItem('af_dormant')) goDormant(); if (m.t === 'released') TAB.released = true; }; } catch (e) {}
const dormantScreen = () => {
  const d = document.createElement('div'); d.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;background:#0b0d17;color:#e5e7eb;font:16px sans-serif;text-align:center;padding:16px';
  d.innerHTML = '<div style="font-size:42px">🔔</div><div style="font-size:20px;font-weight:bold">เกมเปิดอยู่ในแท็บอื่น</div><div style="opacity:.75;max-width:420px">ตัวละครเดียวกันเล่นได้ทีละแท็บ เพื่อไม่ให้ออนไลน์ซ้ำและเซฟทับกัน</div>';
  const b = document.createElement('button'); b.className = 'btn gold'; b.textContent = 'เล่นในแท็บนี้'; b.style.cssText = 'padding:10px 22px;font-size:16px;cursor:pointer';
  b.onclick = () => { try { sessionStorage.removeItem('af_dormant'); } catch (e) {} location.reload(); };
  d.appendChild(b); document.body.appendChild(d);
};
GM.boot = () => {
  try { if (sessionStorage.getItem('af_dormant')) { A.dormant = true; A.save = () => {}; return dormantScreen(); } } catch (e) {}
  try { TAB.ch && TAB.ch.postMessage({ t: 'claim', id: TAB.id }); } catch (e) {}
  const fresh = !A.load();
  if (A.S.inv && A.S.inv.some((x) => !A.ITEMS[x.id])) A.S.inv = A.S.inv.filter((x) => A.ITEMS[x.id]);
  A.R.init(); A.input.init(); U.buildHud(); A.world.init();
  if (A.ASSETS.keyart) document.querySelector('.splash-bg').style.backgroundImage = `url(${A.ASSETS.keyart})`;
  A.newPlayerRuntime(); G.P.hp = A.stats().maxHp;
  let s = S(); const start = () => {
    A.audio.ensure(); A.$('splash').classList.add('gone'); setTimeout(() => A.$('splash').remove(), 1100);
    if (fresh || !s.flags.named || !s.cls) return A.creator.open({ fresh: fresh || !s.flags.named }, enter);
    enter();
  };
  const enter = () => {
    if (TAB.released && !fresh && s.flags.named) { A.load(); s = S(); A.newPlayerRuntime(); A.invalidate && A.invalidate(); }
    G.started = true; A.invalidate && A.invalidate(); G.P.hp = A.stats().maxHp; GM.travel(A.MAPS[s.map] && !A.MAPS[s.map].dungeon ? s.map : 'camp', s.map && !A.MAPS[s.map].dungeon ? [s.x, s.y] : null, true, () => { A.story.init(); A.story.ftue(); });
    A.net.init();
    U.chatLine('ระบบ', `ยินดีต้อนรับสู่ ASTERFALL · เอเธลการ์ด: The Shattered Resonance — กด F1 ดูปุ่มลัด`, 'sys');
  };
  A.$('startBtn').onclick = start;
  addEventListener('beforeunload', () => { S().x = G.P.x; S().y = G.P.y; A.save(); });
  setInterval(() => { if (G.map) { S().x = G.P.x; S().y = G.P.y; } }, 2000);
  A.on('levelup', () => { if (S().level >= 5) A.econ2.grantPioneer(); });
  A.on('flag', () => {}); A.QUESTS.m0 && A.on('flag', (k) => {});
  requestAnimationFrame(frame);
};
// completion of the prologue grants pioneer kit if behind the server
A.on('flag', (k) => { if (k === 'lyra_core_done') A.econ2.grantPioneer(); });
A.on('refine', () => A.econ2.checkAch());
if (document.readyState === 'loading') addEventListener('DOMContentLoaded', GM.boot); else GM.boot();
})();
