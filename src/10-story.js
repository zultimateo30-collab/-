// =====================================================================
// STORY — "The Lost Resonant Hymn" main quest, branching side quests
// (Bellmaker's Lament, Scalding Dirge, Creditor's Ledger...), NPC dialogue,
// FTUE spotlight, journal & tracker, endings, titles
// =====================================================================
(() => {
const A = window.A, U = A.ui, h = (...a) => U.h(...a), IT = A.items;
const S = () => A.S;
const ST = (A.story = {});
const flag = (k, v = true) => { S().flags[k] = v; A.emit('flag', k); };
const has = (k) => !!S().flags[k];

// ------------------------------------------------------------------ titles
A.TITLES = {
  listener: { th: 'ผู้ฟังเสียง', d: 'เริ่มต้นการเดินทาง' },
  mine_guardian: { th: 'ผู้พิทักษ์แห่งเหมือง', d: 'ตีแผ่ความจริงของโทมัส · ซื้อแร่ตีบวกจากผู้คุมเหมืองลด 30%', bonus: { TIM: 2 } },
  calm_brother: { th: 'ภราดรแห่งคลื่นสงบ', d: 'ปลดปล่อยวิญญาณโกกอร์กอน', bonus: { HAR: 3 } },
  loyal_brass: { th: 'ผู้ภักดีแผ่นทองเหลือง', d: 'มอบแกนเตาหลอมให้ศาสนจักร', bonus: { RES: 3 } },
  void_broker: { th: 'นายหน้าเลือดดำ', d: 'ขายเลือดพิษให้สมาพันธ์คนไร้คลื่น', bonus: { SIL: 3 } },
  bell_breaker: { th: 'ผู้ทำลายมหาระฆัง', d: 'ล้มสังฆราชออเรเลียส', bonus: { RES: 2, PIT: 2, HAR: 2 } },
  one_voice: { th: 'วาทยกรแห่งเสียงเดียว', d: 'ฉากจบ Enforced Harmony', bonus: { HAR: 6 } },
  absolute_silence: { th: 'ผู้ดับบทเพลงโลก', d: 'ฉากจบ Absolute Silence', bonus: { SIL: 6 } },
  chaos_herald: { th: 'ผู้ประกาศความโกลาหลกังวาน', d: 'ฉากจบ The Resonant Chaos', bonus: { PIT: 6 } },
  ledger_breaker: { th: 'ผู้ฉีกสมุดหนี้', d: 'ทลายเครือข่ายค้ามนุษย์ของเจ้าหนี้' },
  titan_slayer: { th: 'ผู้อุดท่อไททัน', d: 'ล้มยักษ์ออร์แกนสนิม' },
  maestro: { th: 'นักพฤกษ์คีตา', d: 'ผสมพันธุ์พืชลูกผสมสำเร็จ' },
  angler: { th: 'นักตกปลาสายฮาร์ป', d: 'ตกปลาครบ 4 สายพันธุ์' },
  forge_10: { th: 'ผู้ตั้งสายอาวุธสังหาร', d: 'ตีบวกอาวุธถึง +10', bonus: { RES: 2, PIT: 2 } },
  on_beat: { th: 'ผู้รักษาจังหวะหัวใจ', d: 'โจมตีตรงจังหวะ 500 ครั้ง', bonus: { PIT: 2 } },
  guide: { th: 'แสงนำทางผู้มาใหม่', d: 'อาจารย์ที่ศิษย์จบการศึกษา' },
  pioneer: { th: 'ผู้บุกเบิก', d: 'ผู้เล่นที่เข้ามาหลังเซิร์ฟเวอร์เปิด' },
  spire_10: { th: 'ผู้พิชิตเสียงสะท้อน +10', d: 'ผ่านหอคอยเสียงสะท้อนระดับ 10 ทันเวลา' },
  colosseum: { th: 'แชมป์ลานประลอง', d: 'เรตติ้ง PvP 1600+' }
};
ST.giveTitle = (id) => { const s = S(); if (s.titles.includes(id)) return; s.titles.push(id); U.toast(`🏅 ได้รับฉายา «${A.TITLES[id].th}»`, 'gold'); A.audio.fanfare(); if (!s.activeTitle) s.activeTitle = id; A.invalidate(); };

// ------------------------------------------------------------------ quest defs
// step kinds: talk(npc) | kill(type,n) | item(id,n) | reach(map) | flag(k) | killAny(n, map)
A.QUESTS = {
  m0: { th: 'บทนำ: ภาชนะแห่งคลื่นเสียง', main: 1, steps: [{ k: 'talk', npc: 'vaelen', t: 'คุยกับเวเลนที่โรงตีเหล็ก' }, { k: 'talk', npc: 'lyra', t: 'คุยกับซิสเตอร์ไลรา' }, { k: 'reach', map: 'groves', t: 'ออกไปยังป่าไผ่ไขกระดูก (ทางใต้ของแคมป์)' }, { k: 'kill', mon: 'hollow_clapper', n: 3, t: 'ปราบซากสถิตระฆัง (ย่อง Z เข้าใกล้ · ตีตรงจังหวะ)' }, { k: 'item', id: 'echo_core', n: 1, t: 'เก็บแกนเสียงวิบัติ (Echo-Core)' }, { k: 'talk', npc: 'lyra_field', alt: 'lyra', t: 'นำแกนเสียงไปให้ไลรา (ในป่า หรือที่แคมป์)' }], reward: { exp: 400, gold: 1500, items: [['cadence_tonic', 3], ['mat_shard', 3]] }, next: 'm1' },
  m1: { th: 'บทเพลงปฐมกาลที่สาบสูญ', main: 1, steps: [{ k: 'reach', map: 'mining', t: 'เดินทางไปหมู่บ้านเหมืองหินแกรนิตดำ' }, { k: 'talk', npc: 'thomas', t: 'คุยกับโทมัส ช่างหล่อระฆังชรา', optional: 1 }, { k: 'reach', map: 'chalk', t: 'ไปหุบเขาปูนขาวเสียงเพี้ยน' }, { k: 'talk', npc: 'drifter_scout', t: 'สอบถามหน่วยสอดแนมนิกซ์เรื่องแตรบรรพกาล' }], reward: { exp: 2200, gold: 4000 }, next: 'm2' },
  m2: { th: 'ชิ้นส่วนแตร: โน้ตราก (Root)', main: 1, steps: [{ k: 'kill', mon: 'organ_strider', n: 1, t: 'ล้มยักษ์ออร์แกนสนิม (อุดท่อเสียงที่ขาทั้ง 4 ด้วย E)' }, { k: 'item', id: 'frag_root', n: 1, t: 'เก็บชิ้นส่วนแตร (Root)' }], reward: { exp: 6000, gold: 9000, items: [['mat_crystal', 4]] }, next: 'm3' },
  m3: { th: 'ชิ้นส่วนแตร: โน้ตคู่สาม (Third)', main: 1, steps: [{ k: 'reach', map: 'steppes', t: 'เดินทางสู่ที่ราบสูงทองเหลือง' }, { k: 'talk', npc: 'kelgan', t: 'พบพรานเฒ่าเคลแกนที่ขอบผาบึงเดือด' }, { k: 'flag', f: 'gorg_done', t: 'ล่าโกกอร์กอนใจกลางบึงเดือด (ต้องขี่พาหนะ!)' }], reward: { exp: 16000, gold: 15000 }, next: 'm4' },
  m4: { th: 'ชิ้นส่วนแตร: โน้ตคู่ห้า (Fifth)', main: 1, steps: [{ k: 'reach', map: 'precinct', t: 'แทรกซึมเขตอารามนักบุญคาเดนซ์' }, { k: 'reach', map: 'tower1', t: 'เข้าสู่มหาหอระฆังคีตาพิสุทธิ์' }, { k: 'item', id: 'tuning_key_c', n: 1, t: 'ค้นหาคีย์ปรับเทียบระดับ C จากกิลเลียต' }, { k: 'reach', map: 'tower2', t: 'ขึ้นสู่ชั้น 2: โรงงานกลั่นความถี่' }, { k: 'flag', f: 'mirror_solved', t: 'ไขปริศนากระจกสะท้อนคลื่น เพื่อเปิดลิฟต์' }, { k: 'reach', map: 'tower3', t: 'ชั้น 3: มหาวิหารบทเพลงนิรันดร์' }, { k: 'flag', f: 'tritone_solved', t: 'ไขประตูสามคอร์ด (Root – Major Third – Perfect Fifth)' }, { k: 'kill', mon: 'aurelius', n: 1, t: 'ชั้น 4: ล้มสังฆราชออเรเลียส' }], reward: { exp: 40000, gold: 30000 }, next: 'm5' },
  m5: { th: 'บทเพลงปฐมกาล: การตัดสินใจครั้งสุดท้าย', main: 1, steps: [{ k: 'talk', npc: 'lyra', t: 'นำชิ้นส่วนแตรทั้งสามกลับไปหาไลราที่แคมป์' }, { k: 'flag', f: 'ending_done', t: 'ขับขานบทเพลงปฐมกาลที่แท่นบูชา' }], reward: { exp: 60000, gold: 50000, items: [['summon_ticket', 5]] } },
  // side
  s_bell: { th: 'เสียงขับขานของบุตรีช่างระฆัง', steps: [{ k: 'talk', npc: 'thomas', t: 'ฟังคำขอของโทมัส' }, { k: 'reach', map: 'mine', t: 'ลงไปในเหมืองร้างชั้นลึก (ทางใต้ของหมู่บ้าน)' }, { k: 'item', id: 'mia_diary', n: 1, t: 'ค้นพบสมุดบันทึกเปื้อนเลือด' }, { k: 'flag', f: 'pitcher_solved', t: 'ปรับโอ่งปรับระดับเสียงให้ได้คอร์ด เพื่อเปิดประตูผนึก' }, { k: 'flag', f: 'mia_resolved', t: 'เผชิญหน้ามีอา ระฆังร่ำไห้' }], reward: { exp: 3500, gold: 5000 } },
  s_ledger: { th: 'สมุดบัญชีเจ้าหนี้', steps: [{ k: 'kill', mon: 'drifter_cutthroat', n: 6, t: 'จัดการนักเลงทวงหนี้ (โจรคนไร้คลื่น) ในที่ราบสูง' }, { k: 'item', id: 'debt_ledger', n: 1, t: 'ยึดสมุดบัญชีเจ้าหนี้' }, { k: 'talk', npc: 'mine_warden', t: 'ส่งหลักฐานให้ผู้คุมเหมืองฮอลลิส' }], reward: { exp: 9000, gold: 20000, title: 'ledger_breaker' } },
  s_vern: { th: 'เสียงกระซิบของแปลงปลูก', steps: [{ k: 'talk', npc: 'vern', t: 'คุยกับเมสโตรแวร์นที่เรือนเพาะชำ' }, { k: 'flag', f: 'gh_planted', t: 'หยอดเมล็ดและตั้งโน้ตเสาส้อมเสียงให้ตรงกับพืช' }, { k: 'flag', f: 'gh_harvested', t: 'เก็บเกี่ยวผลผลิตเมื่อบาน 100%' }], reward: { exp: 800, gold: 2000, items: [['seed_lily', 2], ['seed_bamboo', 2]] } },
  s_fam: { th: 'นกหวีดสองลิ้น', steps: [{ k: 'talk', npc: 'kelgan_camp', alt: 'kelgan', t: 'เรียนวิธีประทับคลื่นจากเคลแกน' }, { k: 'flag', f: 'fam_tamed', t: 'ย่องเข้าหาลูกสัตว์สถิตคลื่นแล้วเป่านกหวีดประทับวิญญาณ' }], reward: { exp: 1200, gold: 2500, items: [['pet_biscuit', 5]] } },
  s_spire: { th: 'สงครามหอส่งสัญญาณ', steps: [{ k: 'flag', f: 'spire_aligned', t: 'ปีนหอคอยกระจายเสียงในมณฑลใดก็ได้ แล้วสลักรหัสความถี่ฝ่ายที่คุณเลือก' }], reward: { exp: 3000, gold: 6000 } },
  s_lyra: { th: 'หยดใบ้ของไลรา', steps: [{ k: 'item', id: 'dampening_drops', n: 5, t: 'ปรุงหรือหาหยดใบ้ 5 ขวด (โต๊ะเคมีเสียง)' }, { k: 'talk', npc: 'lyra', t: 'มอบหยดใบ้ให้ไลรา' }], reward: { exp: 2500, gold: 3000 } },
  s_fish: { th: 'คันเบ็ดสายฮาร์ป', steps: [{ k: 'flag', f: 'fish_caught', t: 'ตกปลาผลึกเสียงสักตัว (จุด 🎣 ริมน้ำ)' }, { k: 'flag', f: 'aquarium_fish', t: 'ปล่อยปลาลงตู้ปลาสะท้อนเสียงที่แคมป์' }], reward: { exp: 900, gold: 1500, items: [['crispy_trout', 1]] } }
};
ST.state = (id) => S().quests[id];
ST.start = (id, silent) => { const s = S(); if (s.quests[id]) return; s.quests[id] = { step: 0, prog: 0, done: false, t: Date.now() }; if (!silent) { U.toast(`📜 เควสต์ใหม่: ${A.QUESTS[id].th}`, 'gold'); A.audio.bell(392, 0.05); } ST.check(); };
ST.active = () => Object.entries(S().quests).filter(([, q]) => !q.done).map(([id]) => id);
ST.step = (id) => { const q = S().quests[id]; return q && !q.done ? A.QUESTS[id].steps[q.step] : null; };
ST.advance = (id) => {
  const s = S(), q = s.quests[id], Q = A.QUESTS[id]; if (!q || q.done) return;
  q.step++; q.prog = 0;
  if (q.step >= Q.steps.length) { q.done = true; const r = Q.reward || {}; if (r.exp) A.player.gainExp(r.exp); if (r.gold) A.addGold(r.gold); (r.items || []).forEach(([i, n]) => IT.add(i, n, { silent: true })); if (r.title) ST.giveTitle(r.title); U.toast(`✅ สำเร็จ: ${Q.th} (+${A.fmt(r.exp || 0)} ✧, +${A.fmt(r.gold || 0)} 🪙)`, 'gold'); A.audio.success(); if (A.econ2) A.econ2.bpExp(400); if (Q.next) setTimeout(() => ST.start(Q.next), 1200); }
  else A.audio.tone(784, 0.15, 'triangle', 0.04);
  ST.check(); U.renderTracker(); U.refresh('quests'); A.save();
};
ST.check = () => {
  for (const id of ST.active()) {
    const st = ST.step(id); if (!st) continue; const q = S().quests[id];
    if (st.k === 'reach' && A.G.map && A.G.map.id === st.map) ST.advance(id);
    else if (st.k === 'item' && IT.has(st.id, st.n)) ST.advance(id);
    else if (st.k === 'flag' && has(st.f)) ST.advance(id);
  }
  ST.updateNav();
};
A.on('kill', (e) => { for (const id of ST.active()) { const st = ST.step(id); if (st && st.k === 'kill' && (st.mon === e.kind)) { const q = S().quests[id]; q.prog++; if (q.prog >= st.n) ST.advance(id); else U.renderTracker(); } } });
A.on('questItem', () => ST.check()); A.on('inv', () => ST.check()); A.on('flag', () => ST.check());
ST.onTalk = (npc) => { for (const id of ST.active()) { const st = ST.step(id); if (st && st.k === 'talk' && (st.npc === npc || st.alt === npc)) { ST.advance(id); return true; } } return false; };
ST.trackerHtml = () => {
  const act = ST.active(); if (!act.length) return '';
  const main = act.filter((id) => A.QUESTS[id].main), side = act.filter((id) => !A.QUESTS[id].main);
  const show = [...main.slice(0, 1), ...side.slice(0, 2)];
  return `<div class="trk-h"><span>เควสต์</span><span class="ico" onclick="A.ui.toggleWin('quests')">J ▸</span></div>` + show.map((id) => { const Q = A.QUESTS[id], q = S().quests[id], st = Q.steps[q.step]; return `<div class="trk-q"><b>${Q.main ? '◆' : '◇'} ${A.esc(Q.th)}</b><div class="trk-step">▸ ${A.esc(st.t)}${st.k === 'kill' ? ` (${q.prog}/${st.n})` : st.k === 'item' ? ` (${Math.min(IT.count(st.id), st.n)}/${st.n})` : ''}</div></div>`; }).join('');
};
// smart navigation: target object/portal for the current main step
ST.updateNav = () => {
  const G = A.G; G.navTarget = null; const m = G.map; if (!m) return;
  for (const id of ST.active()) { const st = ST.step(id); if (!st) continue;
    if (st.k === 'talk') { const o = m.objs.find((o) => o.kind === 'npc' && (o.npc === st.npc || o.npc === st.alt) && !A.objHidden(o)); if (o) { G.navTarget = { x: o.x, y: o.y }; return; } }
    if (st.k === 'reach') { const route = ST.routeTo(m.id, st.map); const p = m.portals.find((p) => p.to === route); if (p) { G.navTarget = { x: p.x, y: p.y }; return; } }
  }
};
const LINKS = { camp: ['groves'], groves: ['camp', 'mining', 'trenches'], mining: ['groves', 'chalk', 'mine'], chalk: ['mining', 'steppes', 'precinct'], trenches: ['groves'], steppes: ['chalk', 'caldera', 'peaks'], precinct: ['chalk', 'tower1'], peaks: ['steppes'], caldera: ['steppes'], mine: ['mining'], tower1: ['precinct', 'tower2'], tower2: ['tower1', 'tower3'], tower3: ['tower2', 'tower4'], tower4: ['tower3'] };
ST.routeTo = (from, to) => { if (from === to) return null; const prev = { [from]: null }, q = [from]; while (q.length) { const c = q.shift(); if (c === to) break; (LINKS[c] || []).forEach((n) => { if (!(n in prev)) { prev[n] = c; q.push(n); } }); } let c = to; if (!(to in prev)) return null; while (prev[c] !== from && prev[c] != null) c = prev[c]; return c; };

// ------------------------------------------------------------------ NPC dialogue
const L = (npc, text, extra) => Object.assign({ npc, text }, extra || {});
const WEAPON_PICK = [['w_rust_clapper', 'ค้อนระฆัง — ทุบหนัก Infrasound (สาย Percussive)'], ['w_tin_sword', 'ดาบใหญ่ผลึกเสียง — ฟันกวาดสมดุล'], ['w_reed_estoc', 'เรเปียร์ส้อมเสียง — แทงเร็ว Ultrasound'], ['w_bent_sickle', 'เคียวเงียบงัน — คริติคอลสาย Silence'], ['w_copper_rod', 'คทาส้อมเสียงหมุน — เวทระยะไกล Overtone'], ['w_brass_knuckle', 'สนับมือกระดิ่ง — หมัดรัวสะสมคลื่น']];
ST.talkNpc = (id) => {
  const s = S(), N = A.NPCS[id]; const advanced = ST.onTalk(id);
  const shopBtn = A.SHOPS[id] ? [{ t: '🛒 ' + A.SHOPS[id].th, fn: () => U.openShop(id), end: 1 }] : [];
  const bye = { t: 'ลาก่อน', end: 1 };
  switch (id) {
    case 'vaelen':
      if (!has('met_vaelen')) { flag('met_vaelen'); return U.talk([
        { npc: 'vaelen', text: '(เวเลนยืนอยู่หน้าเตาหลอม เปลวไฟสีครามสะท้อนในตาของเขา เขาวางดาบที่หักครึ่งของคุณลงบนทั่ง จากนั้นใช้ค้อนเคาะแผ่นเหล็กข้างเตาเป็นจังหวะ ช้า... หนัก... แล้วเร็วขึ้น ก่อนหยิบชอล์กขึ้นมาเขียนบนโต๊ะไม้)' },
        { npc: 'vaelen', text: '[กระดานชนวน] "เจ้าไม่ได้ฟันด้วยความตั้งใจ ดาบเล่มนี้ไม่ได้หักเพราะเกราะศัตรูหนา... แต่เพราะจิตใจของเจ้าส่งเสียงขัดแย้งกับคมดาบ เจ้าลังเลในวินาทีที่ฟาดลงไป"' },
        { npc: 'vaelen', text: '(เขาชี้ไปที่เศษแร่เรโซไนต์สีเลือดในมือคุณ แล้วกวาดเศษดาบลงถังขยะ)' },
        { npc: 'vaelen', text: '[กระดานชนวน] "อยากให้ข้าตีใหม่? วางแร่นั่นลง แล้วจำไว้: ถ้าวันใดที่เจ้าหยิบดาบที่ข้าตี จงฟันด้วยความเงียบงัน อย่าให้ความกลัวส่งเสียงดังกว่าคมเหล็ก ไม่อย่างนั้น... ครั้งหน้า สิ่งที่จะแตกละเอียดไม่ใช่ดาบ แต่เป็นกระดูกของเจ้าเอง"', choices: S().cls ? [{ t: '🔨 รับอาวุธที่ตีใหม่คืน', fn: () => A.audio.clang() }] : WEAPON_PICK.map(([w, t]) => ({ t: (A.ITEMS[w].icon) + ' ' + t, fn: () => { const inst = IT.add(w, 1); if (inst) IT.equip(inst); ['a_patch_hood', 'a_patch_vest', 'a_patch_gloves', 'a_patch_boots'].forEach((a) => { const x = IT.add(a, 1, { silent: true }); if (x) IT.equip(x); }); IT.add('cadence_tonic', 3, { silent: true }); A.audio.clang(); } })) },
        { npc: 'vaelen', text: '[กระดานชนวน] "อาวุธไม่ใช่แท่งเหล็ก มันคือส้อมเสียงสังหาร ใช้บ่อยจนเสียงเพี้ยน ก็กลับมาให้ข้าเคาะรีเซ็ต... หรือแตะเสาจูนวิญญาณ" (เขาเคาะทั่งสองครั้ง: ไปได้)' }
      ], () => { U.toast('เคล็ดลับ: โจมตีตอนจุดทองบนแถบใต้เท้าบรรจบกัน = ดาเมจทอง ×1.25', 'good'); }); }
      return U.talk([{ npc: 'vaelen', text: A.pick(['(เวเลนเคาะทั่งเป็นจังหวะมอร์ส: "อาวุธ... เอามา")', '[กระดานชนวน] "เสียงดาบเจ้ายังเพี้ยน ฟังมันให้ดี"', '[กระดานชนวน] "ข้าจะสร้าง Silence Edge เล่มสุดท้าย... ไว้ปิดปากสังฆราช"']), choices: [{ t: '🔨 โต๊ะเทียบเสียง (ตีบวก/ส้อมเสียง/หลอมสร้าง)', fn: () => U.openWin('anvil'), end: 1 }, ...compChoice('vaelen'), bye] }]);
    case 'lyra': case 'lyra_field': {
      if (!has('met_lyra')) { flag('met_lyra'); return U.talk([
        { npc: 'lyra', text: '(ไลรานั่งอยู่บนลังไม้ เอียงศีรษะฟังเสียงฝีเท้าของคุณ มือข้างหนึ่งกำลังหยอดยาลงในหูของตัวเอง)' },
        { npc: 'lyra', text: '"ก้าวเท้าซ้ายหนักกว่าเท้าขวาประมาณสามกระเบียด... หัวใจเต้น 92 ครั้งต่อนาที มีกลิ่นควันไอเคอร์ไหม้เกรียมติดมากับผ้าคลุม เจ้าเพิ่งรอดชีวิตมาจากเหมืองผลึกสินะ สหายผู้ฟังเสียง?"' },
        { npc: 'lyra', text: '"อย่าทำหน้าหวาดระแวงแบบนั้นเลย ข้าไม่ได้ยินเสียงความคิดของเจ้าหรอก... ข้าได้ยินแค่ความโง่เขลาที่สั่นสะเทือนออกมาจากกระเป๋าของเจ้าต่างหาก ออกไปที่ป่าไผ่ทางใต้ ฆ่าซากสถิตระฆังสักสองสามตัว แล้วเอาแกนเสียงวิบัติกลับมา... ข้ามีเรื่องจะคุย"' }
      ]); }
      const st = ST.step('m0');
      if (S().quests.m0 && S().quests.m0.step >= 5 && !has('lyra_core_done') && IT.has('echo_core')) return U.talk([
        { npc: 'lyra', text: '"เจ้าเก็บแกนเสียงวิบัตินั่นกลับมาด้วยใช่ไหม? คิดจะเอาไปให้พวกนักบวชที่หอคอยรึ? พวกนั้นคงสรรเสริญเจ้ายกใหญ่ ก่อนจะใช้เสียงระฆังสลักจิตสั่งให้เจ้าเชือดคอตัวเองเพื่อบูชาบทเพลงศักดิ์สิทธิ์..."' },
        { npc: 'lyra', text: '"ส่งมันมาให้ข้าเสียดีกว่า ข้ารู้วิธีทำให้เสียงคร่ำครวญในแกนนั้นสงบลงได้ โดยที่สมองของเจ้าไม่ต้องไหลออกทางรูหู"', choices: [
          { t: '🤝 มอบแกนเสียงให้ไลรา (+ชื่อเสียงคนไร้คลื่น)', fn: () => { IT.remove('echo_core', 1); S().rep.drift += 60; flag('lyra_core_done'); flag('lyra_trust'); U.toast('ไลราเชื่อใจคุณมากขึ้น', 'good'); } },
          { t: '⛪ ฉันจะขายมันให้นิกาย (+ชื่อเสียงนิกาย, +1,500 🪙)', fn: () => { IT.remove('echo_core', 1); S().rep.orth += 60; A.addGold(1500); flag('lyra_core_done'); flag('lyra_scorn'); U.toast('ไลราหัวเราะเย้ยหยัน... แต่ยังไม่ทิ้งคุณไป', 'bad'); } },
          { t: '🔒 เก็บไว้เอง', fn: () => { flag('lyra_core_done'); U.toast('คุณเก็บแกนเสียงไว้ใช้สกัดไอเคอร์ที่หม้อกลั่น', ''); } }] },
        { npc: 'lyra', text: '"เอาล่ะ... ข้ากับเจ้าช่างตีเหล็กใบ้นั่นจะไปกับเจ้า เลือกเอาว่าจะให้ใครเดินข้าง ๆ ระฆังบ้านี่"', choices: [{ t: '🎭 ให้ไลราร่วมทาง (ซัพพอร์ต · Ultrasound · ฮีล)', fn: () => setComp('lyra') }, { t: '🔨 ให้เวเลนร่วมทาง (แทงก์ · Infrasound · ป้องกัน)', fn: () => setComp('vaelen') }] }
      ], () => { ST.onTalk(id); ST.start('s_vern'); ST.start('s_fam'); ST.start('s_fish'); });
      if (S().quests.m5 && !S().quests.m5.done && IT.has('frag_root') && IT.has('frag_third') && IT.has('frag_fifth')) return U.talk([
        { npc: 'lyra', text: '"สามโน้ต... ราก คู่สาม คู่ห้า เจ้าถือคอร์ดที่ทำลายโลกไว้ในมือ ได้ยินไหม มันฮัมเพลงอยู่"' },
        { npc: 'lyra', text: '"แท่นบทเพลงปฐมกาลอยู่ใต้รากของเสาจูนวิญญาณ ข้าจะเปิดทางให้ แต่เมื่อเจ้าเป่าแตรแล้ว... ไม่มีอะไรย้อนคืน"', choices: [{ t: '🎺 พาฉันไปที่แท่นบูชา', fn: () => A.game.travel('ending'), end: 1 }, { t: 'ยังไม่พร้อม', end: 1 }] }
      ]);
      if (S().quests.s_lyra && ST.step('s_lyra') && ST.step('s_lyra').k === 'talk') return U.talk([{ npc: 'lyra', text: '"หยดใบ้... ห้าขวด เจ้าจำได้ด้วยรึ" (เธอหัวเราะเบา ๆ แต่ไม่ได้เย้ยหยัน) "ขอบใจ... บางทีเสียงกรีดร้องพวกนั้นอาจเงียบลงสักพัก"', choices: [{ t: 'มอบให้', fn: () => { IT.remove('dampening_drops', 5); flag('lyraDrops'); ST.advance('s_lyra'); } }] }]);
      return U.talk([{ npc: id, text: A.pick(['"เสียงฝีเท้าเจ้าดีขึ้นแล้ว... นิดหน่อย"', '"ได้ยินเสียงระฆังจากทางเหนือไหม? พวกนักบวชกำลังจูนอะไรบางอย่าง"', '"อย่ามองข้าแบบนั้น ข้าแค่กำลังฟังว่าหัวใจเจ้าโกหกหรือเปล่า"']), choices: [...compChoice('lyra'), ...(S().quests.s_lyra ? [] : [{ t: '💧 มีอะไรให้ช่วยไหม?', fn: () => ST.start('s_lyra') }]), bye] }]);
    }
    case 'thomas':
      if (!S().quests.s_bell) return U.talk([
        { npc: 'thomas', text: '(ชายชรานั่งกอดค้อนหักอยู่หน้าบ้าน ดวงตาแดงก่ำ)' },
        { npc: 'thomas', text: '"ได้โปรด... ลูกสาวข้า มีอา เธอติดอยู่ในเหมืองชั้นลึกตั้งแต่แผ่นดินไหวเมื่อปีก่อน ข้าแก่เกินจะลงไป ช่วยนำ ‘ผลึกดวงใจ’ ของเธอกลับมาให้ข้าทีเถิด... อย่างน้อยข้าจะได้ฝังมันไว้ข้างหลุมแม่ของนาง"', choices: [{ t: '⛏️ ข้าจะลงไปเอง', fn: () => ST.start('s_bell') }, { t: 'ไว้ก่อน', end: 1 }] }
      ], () => ST.onTalk('thomas'));
      return U.talk([{ npc: 'thomas', text: has('mia_resolved') ? '"..."' : '"เหมืองอยู่ทางใต้ของหมู่บ้าน... ระวังซากสถิตระฆังพวกนั้น พวกมันเคยเป็นคนงานของข้า"', choices: [bye] }]);
    case 'thomas_monk': return U.talk([{ npc: 'thomas_monk', text: '"ข้าทุบค้อนทิ้งแล้ว... สิ่งเดียวที่ข้ายังตีได้คือคำสาปที่ฝังในเหล็ก ให้ข้าล้างมันให้เถิด ไม่ต้องจ่ายอะไร"', choices: [...shopBtn, bye] }]);
    case 'mine_warden': return U.talk([{ npc: 'mine_warden', text: A.S.titles.includes('mine_guardian') ? '"ผู้พิทักษ์แห่งเหมือง! แร่ทุกก้อนลดให้สามสิบส่วนร้อย"' : '"แร่ตีบวกสด ๆ จากหน้าเหมือง เรโซไนต์ชิ้นต้นถึงแกนขับขาน"', choices: [...shopBtn, bye] }]);
    case 'drifter_scout': return U.talk([{ npc: 'drifter_scout', text: S().quests.m1 && !S().quests.m1.done ? '"แตรบรรพกาล? ฮึ... ชิ้นแรกกลืนอยู่ในท้องยักษ์ออร์แกนสนิมทางตอนใต้ของหุบเขานี้ ชิ้นที่สองหลอมอยู่ในหัวใจของสัตว์ใต้บึงเดือด ส่วนชิ้นสุดท้าย... สังฆราชแขวนมันไว้ข้างมหาระฆัง โชคดีนะ คนมีคลื่น"' : '"พวกเราไม่มีความถี่วิญญาณ — เวทของเจ้าไม่ระคายผิวพวกเรา แต่เหรียญทองเหลืองระคายเสมอ"', choices: [...shopBtn, bye] }]);
    case 'kelgan':
      if (!has('kelgan_met')) { flag('kelgan_met'); ST.start('m3', true); return U.talk([
        { npc: 'kelgan', text: '(ชายชรานั่งรักษาแผลไฟลวกไอเคอร์ที่ขอบผาบึงเดือด สัตว์พาหนะของเขาถูกลากลงไปในโคลน)' },
        { npc: 'kelgan', text: '"ไม่มีใครเดินสองขาลงไปรอดชีวิตในบ่อต้มนั้นได้... เจ้าต้องควบเงาของเจ้าไปบนฟองเดือด แล้วตรึงมันขึ้นมาจากนรกโคลน"' },
        { npc: 'kelgan', text: '"นี่ ฉมวกสายฮาร์ปยักษ์ของข้า (กด H บนหลังพาหนะ) และถ้าเจ้ายังไม่มีสัตว์พาหนะ... เอายักษ์ก้านขายาวของหลานข้าไป มันชื่อ ‘เอคโค่’ ดูแลมันให้ดี"', choices: [{ t: 'รับไว้', fn: () => { IT.add('harp_harpoon', 1); if (!S().mounts.length) A.life.giveMount('strider', 'Echo'); IT.add('cryo_geode', 5); } }] },
        { npc: 'kelgan', text: '"ฟังให้ดี: บนบึงเดือด กีบเท้าจะร้อนขึ้นเรื่อย ๆ ขึ้นโขดหินบะซอลต์เพื่อระบาย หรือกระทืบผลึกน้ำแข็งไอเคอร์ ถ้าเกจเต็ม มันจะสะบัดเจ้าลงบ่อต้ม... ไปเถอะ ทางใต้คือใจกลางบึง"' }
      ], () => ST.onTalk('kelgan')); }
      return U.talk([{ npc: 'kelgan', text: '"วิ่งขนานกับมัน สะสมความเร็วให้สุด แล้วยิงฉมวกใส่รอยแตกที่โคนหาง..."', choices: [...shopBtn, bye] }]);
    case 'kelgan_camp': return U.talk([{ npc: 'kelgan_camp', text: '"สัตว์ป่าไม่ได้เชื่องเพราะความหิว แต่เพราะคลื่นของเจ้าตรงกับมัน ย่องเข้าไปใกล้ลูกสัตว์ ใส่เกราะเบา อย่าให้ฝีเท้าดัง แล้วเป่านกหวีดตามจังหวะหัวใจของมัน"', choices: [{ t: '🐾 คอกแคมป์ (สัตว์เลี้ยง/พาหนะ)', fn: () => U.openWin('paddock'), end: 1 }, ...shopBtn, bye] }], () => ST.onTalk('kelgan_camp'));
    case 'vern': return U.talk([{ npc: 'vern', text: '(ชายชราเอียงหูแนบกระถางดิน กระซิบกับต้นไม้เหมือนคุยกับเด็กเล็ก) "ชู่ว... เธอกำลังร้องเพลงคู่ห้าอยู่ ได้ยินไหม? มนุษย์ร้องเพี้ยนกันหมดแล้ว แต่พืชยังจำบทเพลงปฐมกาลได้"', choices: [{ t: '🌿 แท่นควบคุมเรือนเพาะชำ', fn: () => U.openWin('greenhouse'), end: 1 }, ...shopBtn, bye] }], () => ST.onTalk('vern'));
    case 'valthor': return U.talk([{ npc: 'valthor', text: '"พลเมืองผู้ภักดี จงจูนหูให้ตรงกับเสียงแห่งพระสังฆราช ทุกสิ่งนอกเหนือจากนั้นคือมลพิษทางเสียง"', choices: [bye] }]);
    case 'chitin_elder': return U.talk([{ npc: 'chitin_elder', text: '(เขาเคาะเปลือกที่ผิวหนังเป็นภาษา: ต๊อก-ต๊อก-ต๊อก) "หอคอยกำลังเร่งให้โลกแตกสลาย... ปิดท่อไอเคอร์ ให้ป่าได้หลับ"', choices: [...shopBtn, bye] }]);
    case 'skimmer_trader': case 'quartermaster': case 'orth_quartermaster': case 'stormwatcher':
      return U.talk([{ npc: id, text: { skimmer_trader: '"กระเบนทรายของข้าร่อนเร็วกว่าลมครวญคราง อยากได้ก็ต้องเป็นเพื่อนคนไร้คลื่นก่อน"', quartermaster: '"เสบียงครบ ยาครบ อาวุธฝึกก็มี — เหรียญทองเหลืองเท่านั้นนะ"', orth_quartermaster: '"สินค้าศักดิ์สิทธิ์สำหรับผู้มีความถี่บริสุทธิ์"', stormwatcher: '"ใจกลางพายุ คลื่นความถี่สูงบีบอากาศจนเป็นสะพาน... เกาะลอยฟ้ามีแร่ตำนานรออยู่"' }[id], choices: [...shopBtn, bye] }]);
  }
  U.talk([{ npc: id, text: '...', choices: [...shopBtn, bye] }]);
};
const compChoice = (id) => (S().companion !== id && has('lyra_core_done') ? [{ t: `🤝 ให้${id === 'lyra' ? 'ไลรา' : 'เวเลน'}ร่วมทาง`, fn: () => setComp(id) }] : S().companion === id ? [{ t: '👋 ให้พักที่แคมป์', fn: () => setComp(null) }] : []);
const setComp = (id) => { S().companion = id; A.combat.spawnCompanion(); U.toast(id ? `${A.COMP[id].name} ร่วมทางกับคุณ` : 'เพื่อนร่วมทางพักที่แคมป์', 'good'); };

// ------------------------------------------------------------------ lore props
const LORE = {
  mia_diary: ['บันทึกของมีอา', '"...พ่อไม่ได้เสียข้าไปเพราะแผ่นดินไหว พ่อติดหนี้การพนัน เจ้าหนี้บีบให้พ่อสร้างระฆังวิเศษ คืนนั้นพ่อให้ข้าดื่มชาที่ขมผิดปกติ... ข้าตื่นขึ้นมาพร้อมเสียงระฆังทองเหลืองในหัวใจ ทุกครั้งที่ข้าร้องไห้ ระฆังจะร้องตาม พ่อบอกว่ามันคือผลึกเสียงสะท้อนความเจ็บปวดอันมีค่าที่สุด... ต่ำ-กลาง-สูง พ่อเคยร้องเพลงกล่อมแบบนั้นให้ข้าฟัง"'],
  earplugs: ['แท่นแจกจุกขี้ผึ้งหล่อตะกั่ว', 'ป้ายสลัก: "สำหรับผู้มีศรัทธาต่ำต้อย จงปิดกั้นหูของตน เพื่อมิให้วิญญาณแหลกสลายก่อนเวลาอันควร" — คุณหยิบจุกอุดหูตะกั่วมาคู่หนึ่ง (ลดดาเมจเสียงระฆังล้างวิญญาณ 50%)'],
  missing: ['ใบปลิวแจ้งคนหาย', 'ภาพวาดครอบครัวที่ถูกขีดฆ่าหน้าทิ้ง ใต้ภาพเขียนว่า "ค่าความบริสุทธิ์ของเสียงกระดูก: ต่ำกว่าเกณฑ์"'],
  sorting: ['บันทึกคัดแยกพลเมือง', 'ตารางคัดแยกพลเมืองตาม "ค่าความบริสุทธิ์ของเสียงกระดูก" — ผู้ต่ำกว่าเกณฑ์ถูกส่งไป "ปรับเทียบใหม่" ที่ชั้นสอง'],
  gilliat: ['ร่างของกิลเลียต', '(อดีตนายทะเบียนแขวนคออยู่ใต้ระเบียงกระจกสี ในมือกำคีย์ทองเหลืองแน่น) บนข้อมือสลักว่า "ข้าลงทะเบียนพวกเขาทุกคน"... คุณได้รับ คีย์ปรับเทียบระดับ C'],
  chairs: ['เก้าอี้ปรับความถี่', 'ห้องกระจกปิดตาย เก้าอี้โลหะมีส้อมเสียงมหึมาตรึงระดับขมับทั้งสองข้าง บนพื้นมีคราบเลือดแห้งที่ขัดออกไม่หมด และเศษฟันที่หักจากแรงสั่นสะเทือนของกะโหลก'],
  choir: ['โลงแก้วนักร้องสังเวย', 'นักบวชหญิงแช่อยู่ในของเหลวใส ลำคอถูกเจาะติดท่อทองเหลือง ดึงเสียงร้องบริสุทธิ์ไปป้อนออร์แกนยักษ์โดยไม่หยุดพัก'],
  tritone: ['รอยขูดเลือดบนกำแพง', 'นักโทษขูดเป็นกราฟคลื่นสามช่วง: คลื่นยาวสุด (ราก) → คลื่นที่สั้นลงหนึ่งในห้า (คู่สาม) → คลื่นที่สั้นลงหนึ่งในสาม (คู่ห้า) — ส้อม I · II · III']
};
ST.readLore = (o) => {
  const [t, txt] = LORE[o.lore] || ['?', '...'];
  U.talk([{ who: t, emoji: '📜', text: txt }], () => {
    if (o.give && !o.read) { if (o.give === 'lead_plugs') { flag('lead_plugs'); U.toast('🔇 ได้รับจุกอุดหูตะกั่ว (ลดดาเมจเสียงระฆัง 50%)', 'good'); } else IT.add(o.give, 1); }
    o.read = true; S().flags['lore_' + o.lore] = 1;
  });
};

// ------------------------------------------------------------------ endings
ST.ending = () => {
  U.talk([
    { who: 'แท่นบทเพลงปฐมกาล', emoji: '🎺', text: 'ชิ้นส่วนแตรทั้งสามสั่นพ้องเป็นคอร์ดสมบูรณ์ เสียงของมหาเทพเอเวียมรอให้คุณเลือกว่าโลกจะร้องเพลงแบบไหนต่อไป' },
    { who: 'ไลรา', por: 'lyra', text: '"ไม่ว่าเจ้าเลือกอะไร... อย่าให้ความกลัวส่งเสียงดังกว่าคำตอบ"', choices: [
      { t: '⛪ ENFORCED HARMONY — กลืนทุกวิญญาณเป็นเสียงเดียว (ไร้สงคราม แต่ไร้เจตจำนงเสรี)', fn: () => endWith('harmony') },
      { t: '🔇 ABSOLUTE SILENCE — ระเบิดไอเคอร์และคลื่นเสียงทั้งหมด (มนตราหายไป แต่ทุกคนเท่าเทียม)', fn: () => endWith('silence') },
      { t: '🌩️ THE RESONANT CHAOS — ปลดปล่อยคลื่นเสียงอิสระ (ภัยพิบัติและวิวัฒนาการ)', fn: () => endWith('chaos') }] }
  ]);
};
function endWith(k) {
  const s = S(); s.flags.ending = k; flag('ending_done');
  const E = { harmony: { title: 'one_voice', item: 'a_harmony_crown', align: 'orth', text: 'เสียงระฆังเดียวดังก้องทั่วทวีป ทุกหัวใจเต้นพร้อมกัน สงครามสิ้นสุด... และไม่มีใครถามคำถามอีกเลย' }, silence: { title: 'absolute_silence', item: 'a_silence_shroud', align: 'silent', text: 'แตรบรรพกาลกลืนทุกคลื่นเข้าไป ไอเคอร์หยุดไหล ฟ้ากลายเป็นสีเทาธรรมดา โลกเงียบ... และเท่าเทียม' }, chaos: { title: 'chaos_herald', item: 'r_great_octave', align: null, text: 'คลื่นเสียงอิสระพุ่งทะลุฟ้า พายุคลื่นกระจายไปทั่ว เวทมนตร์ไร้การควบคุมปะทุ แต่สิ่งมีชีวิตเริ่มร้องเพลงใหม่ที่ไม่เคยมีใครได้ยิน' } }[k];
  ['frag_root', 'frag_third', 'frag_fifth'].forEach((f) => IT.remove(f, 1));
  IT.add(E.item, 1); ST.giveTitle(E.title); if (E.align) A.PROVINCES.forEach((p) => A.world.setAlign(p, E.align, true));
  A.fx.flash(k === 'silence' ? '#000' : '#fde68a', 0.8); A.audio.chord([261.6, 329.6, 392, 523.3], 3, 'triangle', 0.07);
  setTimeout(() => U.talk([{ who: '— ฉากจบ —', emoji: '🌌', text: E.text }, { who: 'เสียงสะท้อนใต้พิภพ', emoji: '🌑', text: 'แต่ลึกลงไปใต้รากของโลก... คลื่นรบกวนโบราณที่ถูกมหาระฆังกดทับไว้ เริ่มลืมตาตื่น (หอคอยเสียงสะท้อนไร้สิ้นสุดเปิดเต็มรูปแบบ · เกมยังเล่นต่อได้)' }], () => A.game.travel('camp')), 1200);
}

// ------------------------------------------------------------------ journal window
U.WINS.quests = { title: 'บันทึกเควสต์', icon: '📜', w: 560, render(b) {
  const s = S(); const act = ST.active(); const done = Object.keys(s.quests).filter((k) => s.quests[k].done);
  if (!act.length) b.append(h('div.mut', null, 'ไม่มีเควสต์ที่กำลังทำ'));
  act.forEach((id) => { const Q = A.QUESTS[id], q = s.quests[id]; const c = h('div.card', null, h('div.h', null, (Q.main ? '◆ ' : '◇ ') + Q.th)); Q.steps.forEach((st, i) => c.append(h('div.trk-step' + (i < q.step ? '.done' : ''), { style: i > q.step ? 'opacity:.4' : '' }, (i < q.step ? '✓ ' : i === q.step ? '▸ ' : '· ') + st.t + (i === q.step && st.k === 'kill' ? ` (${q.prog}/${st.n})` : '')))); const r = Q.reward || {}; c.append(h('div.sub', { style: 'margin-top:4px' }, `รางวัล: ${A.fmt(r.exp || 0)} ✧ · ${A.fmt(r.gold || 0)} 🪙${(r.items || []).map(([i, n]) => ' · ' + A.ITEMS[i].th + ' ×' + n).join('')}${r.title ? ' · ฉายา ' + A.TITLES[r.title].th : ''}`)); b.append(c); });
  if (A.econ2) A.econ2.dailyPanel(b);
  if (done.length) b.append(h('div.h', { style: 'margin-top:10px' }, 'สำเร็จแล้ว'), h('div.sub', null, done.map((k) => A.QUESTS[k].th).join(' · ')));
} };

// ------------------------------------------------------------------ FTUE (First-Time User Experience)
ST.ftue = () => {
  const s = S(); if (s.onboarding >= 5) return;
  const steps = [
    ['#vitals', 'นี่คือ <b>เส้นเลือดไอเคอร์ (HP)</b>, <b>ขดลวดทองเหลือง (สตามินา)</b> และ <b>Resonance Arc</b> — Arc เพิ่มเมื่อโจมตีโดน ใช้ปล่อยสกิล'],
    ['#hotbar', '<b>ฮอตบาร์</b>: Space = โจมตี · Shift = กลิ้ง · 1-9 = สกิล/ยา<br>โจมตีตอนจุดทองบนแถบใต้เท้าบรรจบกัน = <b class="gold">ตรงจังหวะ ดาเมจทอง</b>'],
    ['#mini', '<b>เรดาร์</b>: จุดเหลือง = NPC · ม่วง = ทางออก · แดง = มอนสเตอร์ · กด T เพื่อส่งคลื่นสแกน'],
    ['#dock', '<b>เมนูด่วน</b>: ตัวละคร กระเป๋า ผังทักษะ แผนที่ และระบบอื่น ๆ (ดูปุ่มลัดที่ F1)'],
    ['#tracker', '<b>ติดตามเควสต์</b>: เริ่มด้วยการคุยกับ <b>เวเลน</b> ที่โรงตีเหล็ก (กด E ใกล้ NPC)']
  ];
  const go = (i) => { if (i >= steps.length) { s.onboarding = 5; A.save(); return; } s.onboarding = i; U.spotlight(steps[i][0], steps[i][1], () => go(i + 1), i === steps.length - 1 ? 'เริ่มเล่น ▶' : 'ถัดไป ▶'); };
  setTimeout(() => go(s.onboarding || 0), 900);
};
ST.init = () => { if (!S().quests.m0) ST.start('m0', true); ST.check(); };
})();
