// =====================================================================
// NETWORK — transports: WebSocket relay (Render) · Artifact room (presence +
// events) · BroadcastChannel (local tabs) · offline. Remote players,
// chat channels, party, trade window, duels (PvP Elo), guild/mentor invites,
// spire broadcast, ping HUD & graceful reconnect
// =====================================================================
(() => {
const A = window.A, U = A.ui, IT = A.items, h = (...a) => U.h(...a);
const S = () => A.S;
const N = (A.net = { connected: false, ping: 0, mode: 'local', channel: 'CH1', peers: {} });
const myId = (() => { try { let v = localStorage.getItem('AST_PID'); if (!v) { v = A.uid(); localStorage.setItem('AST_PID', v); } return v; } catch (e) { return A.uid(); } })();
N.id = myId;
let ws = null, bc = null, room = null, lastSent = 0, lastState = '', retry = 0, dropAt = 0;
const party = (N.party = []); let trade = null, duel = null;

// ------------------------------------------------------------------ transports
const send = (pkt) => { pkt.id = myId; pkt.ts = Date.now(); const s = JSON.stringify(pkt); if (N.mode === 'ws' && ws && ws.readyState === 1) ws.send(s); else if (N.mode === 'room' && room) { if (pkt.t === 'state') room.presence({ p: pkt }).catch(() => {}); else room.emit('net', pkt).catch(() => {}); } if (bc) bc.postMessage(s); };
N.init = async () => {
  try { bc = new BroadcastChannel('asterfall_v2'); bc.onmessage = (e) => { try { recv(JSON.parse(e.data)); } catch (er) {} }; } catch (e) {}
  if (window.AST_TARGET === 'render' && /^https?:/.test(location.protocol)) { connectWS(); return; }
  try { if (window.claude && window.claude.use) { room = await window.claude.use('room'); } } catch (e) { room = null; }
  if (room) {
    N.mode = 'room';
    room.onConnection((c) => { N.connected = c; if (c) { A.$('reconnect').classList.add('hidden'); N.sendState(true); } });
    room.onPeers((ch) => { const seen = {}; ch.peers.forEach((p) => { if (p.isMe && p.sameTab) return; const st = p.presence && p.presence.p; if (st && st.id && st.id !== myId) { seen[st.id] = 1; recv(st); } }); for (const id in N.peers) if (!seen[id] && N.peers[id].via === 'room') delete N.peers[id]; });
    room.on('net', (m) => { const d = m.data; if (!d) return; if (m.isMe && m.sameTab) { if (d.t === 'echo') N.ping = Date.now() - d.ts; return; } if (d.t === 'echo') return; recv(d); }, () => (N.connected = false));
    setInterval(() => { if (N.connected) room.emit('net', { t: 'echo', ts: Date.now(), id: myId }).catch(() => {}); }, 3000);
  } else N.mode = 'local';
};
function connectWS() {
  N.mode = 'ws'; const url = (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws';
  try { ws = new WebSocket(url); } catch (e) { return scheduleRetry(); }
  ws.onopen = () => { N.connected = true; retry = 0; dropAt = 0; A.$('reconnect').classList.add('hidden'); N.sendState(true); };
  ws.onmessage = (e) => { let p; try { p = JSON.parse(e.data); } catch (er) { return; } if (p.t === 'pong') { N.ping = Date.now() - p.ts; N.srvCount = p.count; return; } if (p.t === 'hello') { N.srvCount = p.count; return; } recv(p); };
  ws.onclose = () => { N.connected = false; if (!dropAt) dropAt = Date.now(); scheduleRetry(); };
  ws.onerror = () => { try { ws.close(); } catch (e) {} };
}
function scheduleRetry() {
  retry++; const rc = A.$('reconnect'); rc.classList.remove('hidden'); A.$('rcText').textContent = 'สัญญาณขาดหาย กำลังเชื่อมต่อใหม่...'; A.$('rcSub').textContent = `ครั้งที่ ${retry} · เล่นต่อได้ระหว่างรอ (เซฟอยู่ในเครื่อง)`;
  setTimeout(connectWS, Math.min(15000, 1000 * Math.pow(1.6, retry)));
  if (retry > 8) setTimeout(() => rc.classList.add('hidden'), 4000);
}
setInterval(() => { if (N.mode === 'ws' && ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'ping', ts: Date.now() })); }, 4000);

// ------------------------------------------------------------------ receive
function recv(p) {
  if (!p || !p.id || p.id === myId) return;
  switch (p.t) {
    case 'state': { const r = N.peers[p.id] || (N.peers[p.id] = { id: p.id, via: N.mode }); Object.assign(r, p, { seen: Date.now() }); break; }
    case 'leave': delete N.peers[p.id]; break;
    case 'chat': if (p.ch === 'whisper' && p.to !== S().name) return; if (p.ch === 'party' && !party.includes(p.n)) return; if (p.ch === 'guild' && (!S().guild || (N.peers[p.id] || {}).g !== S().guild.name)) return; U.chatLine(p.n, p.msg, p.ch === 'whisper' ? 'whisper' : p.ch === 'party' ? 'party' : p.ch === 'guild' ? 'guild' : 'all'); { const e = A.G.ents.find((x) => x.rid === p.id); if (e && p.ch !== 'whisper') A.fx.bubble(e, p.msg); } break;
    case 'fx': if (p.m === A.G.map.id) { A.fx.ring(p.x, p.y, 2, p.k === 'chord' ? '#b56cff' : '#3ad1ff', 0.6); } break;
    case 'req': onReq(p); break;
    case 'trade': onTrade(p); break;
    case 'pvp': onPvp(p); break;
    case 'spire': if (A.world) A.world.netAlign(p.prov, p.al); break;
    case 'mentor': if (p.to === S().name) { const m = S().mentor; if (m.week !== A.weekKey()) { m.week = A.weekKey(); m.weekHonor = 0; } const add = Math.min(p.lv >= 60 ? 1000 : 200, A.CFG.newbie.honorCap - m.weekHonor); if (add > 0) { m.weekHonor += add; IT.add('honor_emblem', add); U.toast(`🎖️ ศิษย์ ${p.n} ถึงเลเวล ${p.lv} — ได้รับแต้มเกียรติยศ ${add}`, 'gold'); } } break;
  }
}
// ------------------------------------------------------------------ outgoing
N.sendState = (force) => {
  const s = S(), P = A.G.P; if (!P || !A.G.map) return; const st = A.stats();
  const look = A.game.playerLook();
  const pkt = { t: 'state', n: s.name, lv: s.level, x: Math.round(P.x * 100) / 100, y: Math.round(P.y * 100) / 100, m: A.G.map.id, f: P.face, mv: !!P.moving, a: P.atkT > 0, hp: Math.round(P.hp), mhp: P.maxHp, mt: A.G.mounted && s.activeMount ? s.activeMount.kind : '', wc: st.wcls || '', el: st.el, ws: s.cosmetics.look.weaponSkin || '', ti: s.activeTitle && A.TITLES[s.activeTitle] ? A.TITLES[s.activeTitle].th : '', pw: st.power, g: s.guild ? s.guild.name : '', cl: s.cls || '', hair: look.hair, sk: look.skin, hs: look.hs, bd: look.body, ey: look.eye, out: look.outfit, trim: look.trim, back: s.cosmetics.look.back || '', ar: st.weight, pr: s.pvp.rating };
  const key = JSON.stringify(pkt); const now = Date.now();
  if (!force && (key === lastState || now - lastSent < 100)) { if (now - lastSent < 2500) return; }
  lastSent = now; lastState = key; send(pkt);
};
N.chat = (msg, ch = 'all', to = null, quiet) => { msg = String(msg).slice(0, 140); if (!msg) return; send({ t: 'chat', n: S().name, msg, ch, to }); if (!quiet) { U.chatLine(S().name, msg, ch === 'party' ? 'party' : ch === 'guild' ? 'guild' : ch === 'whisper' ? 'whisper' : 'me'); if (ch === 'all') A.fx.bubble(A.G.P, msg); } };
N.sendFx = (k, x, y) => send({ t: 'fx', k, x, y, m: A.G.map.id });
N.spire = (prov, al) => send({ t: 'spire', prov, al });
N.mentorMilestone = (lv) => send({ t: 'mentor', n: S().name, to: S().mentor.apprenticeOf, lv });
N.wbossHit = () => {};
N.count = () => 1 + Object.values(N.peers).filter((p) => Date.now() - p.seen < 15000).length;
N.players = () => Object.values(N.peers).filter((p) => Date.now() - p.seen < 15000).map((p) => ({ name: p.n, lv: p.lv, pw: p.pw, m: p.m, id: p.id, ti: p.ti, g: p.g, pr: p.pr }));
N.levels = () => N.players().map((p) => p.lv || 1);
N.byName = (n) => Object.values(N.peers).find((p) => p.n === n);
// ------------------------------------------------------------------ requests (party / trade / duel / guild / mentor)
const KIND = { party: 'ปาร์ตี้', trade: 'แลกเปลี่ยน', duel: 'ประลอง', guild: 'เข้ากิลด์', mentor: 'เป็นศิษย์' };
N.request = (kind, name) => { if (!name) return U.toast('ระบุชื่อผู้เล่น', 'bad'); if (!N.byName(name)) return U.toast(`ไม่พบผู้เล่น "${A.esc(name)}" ออนไลน์`, 'bad'); send({ t: 'req', n: S().name, kind, to: name }); U.toast(`ส่งคำขอ${KIND[kind]}ถึง ${A.esc(name)}`, ''); };
function onReq(p) {
  if (p.to !== S().name) return;
  if (p.ans) { if (p.ans === 'yes') accepted(p.kind, p.n); else U.toast(`${A.esc(p.n)} ปฏิเสธคำขอ${KIND[p.kind]}`, 'bad'); return; }
  U.talk([{ who: 'คำขอจากผู้เล่น', emoji: '📨', text: `${p.n} ขอ${KIND[p.kind] || p.kind}กับคุณ`, timer: 20, choices: [{ t: '✔ ตอบรับ', fn: () => { send({ t: 'req', n: S().name, kind: p.kind, to: p.n, ans: 'yes' }); accepted(p.kind, p.n, true); } }, { t: '✖ ปฏิเสธ', fn: () => send({ t: 'req', n: S().name, kind: p.kind, to: p.n, ans: 'no' }) }] }]);
}
function accepted(kind, name, iAmTarget) {
  if (kind === 'party') { if (!party.includes(name)) party.push(name); U.toast(`👥 ${A.esc(name)} อยู่ในปาร์ตี้ (แชท /p)`, 'good'); renderParty(); }
  if (kind === 'trade') openTrade(name);
  if (kind === 'duel') { duel = { with: name, hp0: A.G.P.hp }; A.G.P.hp = A.G.P.maxHp; U.toast(`⚔️ เริ่มประลองกับ ${A.esc(name)}! โจมตีเมื่ออยู่ใกล้ (HP ≤10% = แพ้)`, 'gold'); A.audio.fanfare(); }
  if (kind === 'guild') { const g = S().guild; if (iAmTarget) { if (!S().guild) { S().guild = { name: (N.byName(name) || {}).g || 'กิลด์ของ ' + name, lv: 1, xp: 0, treasury: 0, tax: 0.02, members: [name, S().name], research: { atk: 0, exp: 0, drop: 0 }, territory: [], lastWeek: A.weekKey(), decay: false }; U.toast('🏰 เข้าร่วมกิลด์แล้ว', 'good'); } } else if (g && !g.members.includes(name)) { g.members.push(name); U.toast(`🏰 ${A.esc(name)} เข้าร่วมกิลด์`, 'good'); } }
  if (kind === 'mentor') { const s = S(); if (iAmTarget) { if (s.level >= A.CFG.newbie.mentorMin) s.mentor.apprentice = name; else s.mentor.apprenticeOf = name; } else { if (s.level >= A.CFG.newbie.mentorMin) s.mentor.apprentice = name; else s.mentor.apprenticeOf = name; } U.toast(`🎓 จับคู่อาจารย์-ศิษย์กับ ${A.esc(name)}`, 'good'); }
}
function renderParty() { const pf = A.$('partyFrames'); pf.innerHTML = ''; party.forEach((n) => { const p = N.byName(n); const el = h('div.pf' + (p && p.hp < p.mhp * 0.3 ? '.alert' : ''), null, `${n} ${p ? 'Lv' + p.lv : '(ออฟไลน์)'}`, h('div.bar', null, h('i', { style: `width:${p ? (p.hp / p.mhp) * 100 : 0}%` }))); pf.appendChild(el); }); }
setInterval(() => { if (party.length) renderParty(); }, 1000);
// ------------------------------------------------------------------ trade (trust-based relay — warned)
function openTrade(name) { trade = { with: name, my: { items: [], gold: 0, lock: false, ok: false }, their: { items: [], gold: 0, lock: false, ok: false } }; U.openWin('trade', { title: `แลกเปลี่ยนกับ ${name}` }); }
function pushTrade() { send({ t: 'trade', n: S().name, to: trade.with, items: trade.my.items.map((x) => ({ id: x.id, n: x.n || 1, ref: x.ref || 0 })), gold: trade.my.gold, lock: trade.my.lock, ok: trade.my.ok }); U.refresh('trade'); }
function onTrade(p) {
  if (p.to !== S().name || !trade || trade.with !== p.n) return;
  if (p.cancel) { U.toast('การแลกเปลี่ยนถูกยกเลิก', 'bad'); trade = null; U.closeWin('trade'); return; }
  trade.their = { items: p.items || [], gold: p.gold || 0, lock: p.lock, ok: p.ok };
  if (trade.my.ok && trade.their.ok) finishTrade(); else U.refresh('trade');
}
function finishTrade() {
  const s = S(); if (s.gold < trade.my.gold) { U.toast('เหรียญไม่พอ — ยกเลิก', 'bad'); return; }
  trade.my.items.forEach((it) => { if (it.uid && !it.n) IT.removeInst(it); else IT.remove(it.id, it.n); }); s.gold -= trade.my.gold; s.gold += trade.their.gold;
  trade.their.items.forEach((x) => { if (!A.ITEMS[x.id]) return; const inst = IT.add(x.id, x.n || 1, { silent: true }); if (inst && x.ref) inst.ref = x.ref; });
  U.toast(`🤝 แลกเปลี่ยนกับ ${A.esc(trade.with)} สำเร็จ`, 'gold'); A.audio.coin(); trade = null; U.closeWin('trade'); A.save();
}
U.WINS.trade = { title: 'แลกเปลี่ยน (Safe Trade)', icon: '🤝', w: 620, onClose: () => { if (trade) { send({ t: 'trade', n: S().name, to: trade.with, cancel: true }); trade = null; } }, render(b) {
  if (!trade) return; const s = S();
  const side = (who, o, mine) => { const c = h('div.card', null, h('div.h', null, `${who} ${o.lock ? '🔒 ล็อกแล้ว' : ''} ${o.ok ? '✅' : ''}`)); const g = h('div.inv-grid'); o.items.forEach((it, i) => { const d = A.ITEMS[it.id]; if (!d) return; g.append(U.cell({ id: it.id, n: it.n, ref: it.ref, uid: it.uid, subs: it.subs || [] }, { onclick: () => { if (mine && !o.lock) { o.items.splice(i, 1); pushTrade(); } } })); }); c.append(g, h('div', null, `🪙 ${A.fmt(o.gold)}`)); return c; };
  const inv = h('div.inv-grid'); s.inv.filter((x) => !A.ITEMS[x.id].bound && !x.bound && A.ITEMS[x.id].type !== 'quest' && !trade.my.items.includes(x)).forEach((x) => inv.append(U.cell(x, { onclick: () => { if (trade.my.lock || trade.my.items.length >= 12) return; trade.my.items.push(x); pushTrade(); } })));
  b.append(h('div.grid2', null, side('ข้อเสนอของคุณ', trade.my, true), side(trade.with, trade.their, false)), h('div.row', { style: 'gap:6px;margin:8px 0;flex-wrap:wrap' }, h('button.btn.sm', { onclick: () => { const v = Math.max(0, Math.round(+prompt('ใส่เหรียญ', trade.my.gold) || 0)); trade.my.gold = Math.min(v, s.gold); pushTrade(); } }, '🪙 ใส่เหรียญ'), h('button.btn.sm', { onclick: () => { trade.my.lock = !trade.my.lock; trade.my.ok = false; pushTrade(); } }, trade.my.lock ? '🔓 ปลดล็อก' : '🔒 ล็อกข้อเสนอ'), h('button.btn.sm.gold', { disabled: trade.my.lock && trade.their.lock ? null : 'disabled', onclick: () => { trade.my.ok = true; pushTrade(); if (trade.their.ok) finishTrade(); } }, '✅ ยืนยัน (ทั้งสองฝ่ายต้องล็อก)')), h('div.sub', null, '⚠ เซิร์ฟเวอร์เป็นแบบรีเลย์ (ไม่ได้ตรวจสอบกลาง) — แลกเปลี่ยนกับคนที่ไว้ใจเท่านั้น · ไอเทมผูกมัดแลกไม่ได้'), h('div.sub', { style: 'margin-top:6px' }, 'กระเป๋า (คลิกเพื่อใส่)'), inv);
} };
// ------------------------------------------------------------------ duels (PvP)
const _attack = A.combat.attack;
A.combat.attack = (target) => {
  if (duel && (!target || target.dead)) { const r = A.G.ents.find((e) => e.type === 'remote' && e.name === duel.with); const P = A.G.P; if (r && Math.hypot(r.x - P.x, r.y - P.y) < A.stats().range + 1.2 && !A.combat.monsNear(P.x, P.y, A.stats().range + 0.5).length) { if (P.atkCd > 0) return; const st = A.stats(); P.atkCd = 1 / st.aspd; P.atkDur = 0.3; P.atkT = 0.3; A.audio.swoosh(); const hit = A.combat.calcHit(null, { onBeat: A.combat.onBeat() }); const dmg = Math.round(hit.dmg * 0.6); send({ t: 'pvp', n: S().name, to: duel.with, dmg, el: hit.el }); A.fx.num(r.x, r.y, A.fmt(dmg), hit.crit ? '#ffb347' : '#fff', { crit: hit.crit }); return; } }
  return _attack(target);
};
N.pvpHit = (r, dmg, el) => { if (duel && r.name === duel.with) send({ t: 'pvp', n: S().name, to: duel.with, dmg, el }); };
function onPvp(p) {
  if (p.to !== S().name || !duel || duel.with !== p.n) return;
  if (p.end) { const opp = (N.byName(p.n) || {}).pr || 1200; const d = A.econ2.elo(p.end === 'lose', opp); U.toast(p.end === 'lose' ? `🏆 ชนะการประลอง! เรตติ้ง +${d}` : `ประลองจบ`, 'gold'); if (p.end === 'lose') S().gems += 20; duel = null; return; }
  const P = A.G.P; const before = P.hp; A.player.hurt(p.dmg, p.el, { pvp: 1 }); if (P.hp <= P.maxHp * 0.1 || P.dead) { P.dead = false; P.hp = Math.max(1, before * 0 + P.maxHp * 0.1); const opp = (N.byName(p.n) || {}).pr || 1200; const d = A.econ2.elo(false, opp); send({ t: 'pvp', n: S().name, to: p.n, end: 'lose' }); U.toast(`แพ้การประลอง เรตติ้ง ${d}`, 'bad'); duel = null; }
}
// ------------------------------------------------------------------ remote entities sync
N.update = (dt) => {
  const G = A.G; if (!G.map) return; const now = Date.now();
  for (const id in N.peers) if (now - N.peers[id].seen > 20000) delete N.peers[id];
  const want = Object.values(N.peers).filter((p) => p.m === G.map.id);
  G.ents = G.ents.filter((e) => e.type !== 'remote' || want.some((p) => p.id === e.rid));
  want.forEach((p) => {
    let e = G.ents.find((x) => x.rid === p.id);
    if (!e) { e = { type: 'remote', rid: p.id, x: p.x, y: p.y, face: 1 }; G.ents.push(e); }
    e.x = A.lerp(e.x, p.x, Math.min(1, dt * 10)); e.y = A.lerp(e.y, p.y, Math.min(1, dt * 10)); if (Math.hypot(e.x - p.x, e.y - p.y) > 6) { e.x = p.x; e.y = p.y; }
    Object.assign(e, { name: p.n, face: p.f || 1, moving: p.mv, atkT: p.a ? 0.2 : 0, swing: p.a ? (now % 300) / 300 : 0, hp: p.hp, maxHp: p.mhp, mount: p.mt || null, wcls: p.wc, wel: p.el, wskin: p.ws, title: p.ti, aura: p.back || null, look: { spr: p.cl ? p.cl + '_' + (p.bd || 'm') : null, hair: p.hair, skin: p.sk, hs: p.hs, body: p.bd, eye: p.ey, outfit: p.out, trim: p.trim, armorW: p.ar } });
  });
  N.sendState(false);
};
// ------------------------------------------------------------------ social window
U.WINS.social = { title: 'สังคม · ปาร์ตี้ · กิลด์ · ประลอง', icon: '👥', w: 580, render(b) {
  const ps = N.players(); const s = S();
  b.append(h('div.sub', null, `โหมดเครือข่าย: ${{ ws: 'เซิร์ฟเวอร์ออนไลน์ (WebSocket)', room: 'ห้องอาร์ติแฟกต์ (ผู้ที่เปิดหน้านี้พร้อมกัน)', local: 'ออฟไลน์ / หลายแท็บในเครื่อง' }[N.mode]} · ออนไลน์ ${N.count()} คน · ปาร์ตี้: ${party.join(', ') || '—'}`));
  if (!ps.length) b.append(h('div.mut', { style: 'margin:10px 0' }, 'ยังไม่มีผู้เล่นอื่นออนไลน์ในตอนนี้'));
  ps.forEach((p) => b.append(h('div.card', null, h('div.row', { style: 'justify-content:space-between' }, h('b', null, `${p.name} `, h('span.sub', null, `Lv${p.lv} · ${A.MAPS[p.m] ? A.MAPS[p.m].th : p.m}${p.g ? ' · 🏰' + p.g : ''} · ⚔️${p.pr || 1200}`)), h('span.sub', null, p.ti || '')), h('div.row', { style: 'gap:4px;flex-wrap:wrap;margin-top:4px' }, h('button.btn.sm', { onclick: () => { A.$('chatInput').value = `/w ${p.name} `; A.$('chatInput').focus(); } }, '💬 กระซิบ'), h('button.btn.sm', { onclick: () => N.request('party', p.name) }, '👥 ชวนปาร์ตี้'), h('button.btn.sm', { onclick: () => N.request('trade', p.name) }, '🤝 แลกเปลี่ยน'), h('button.btn.sm', { onclick: () => N.request('duel', p.name) }, '⚔️ ท้าดวล'), s.guild ? h('button.btn.sm', { onclick: () => N.request('guild', p.name) }, '🏰 ชวนเข้ากิลด์') : '', h('button.btn.sm', { onclick: () => N.request('mentor', p.name) }, '🎓 อาจารย์-ศิษย์'), h('button.btn.sm', { onclick: () => { if (A.MAPS[p.m] && !A.MAPS[p.m].dungeon) A.game.warp(p.m); } }, '🧭 วาร์ปไปหา')))));
  b.append(h('div.row', { style: 'gap:6px;margin-top:8px;flex-wrap:wrap' }, h('button.btn.sm', { onclick: () => U.openWin('guild') }, '🏰 กิลด์'), h('button.btn.sm', { onclick: () => U.openWin('ranks') }, '🏆 ฉายา & อันดับ'), h('button.btn.sm', { onclick: () => U.openWin('mentor') }, '🎓 ผู้บุกเบิก/อาจารย์'), h('button.btn.sm', { onclick: () => U.openWin('colosseum') }, '⚔️ ลานประลอง'), party.length ? h('button.btn.sm.red', { onclick: () => { party.length = 0; renderParty(); U.refresh('social'); } }, 'ออกจากปาร์ตี้') : ''));
} };
N.partyBonus = () => party.some((n) => { const p = N.byName(n); return p && p.m === A.G.map.id; }) ? 1.1 : 1;
})();
