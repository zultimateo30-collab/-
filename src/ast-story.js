// ============================================================================
// ASTERFALL EXPANSION — PART 2: STORY (Aethelgard) + GRAND BELL TOWER DUNGEON
// ============================================================================
(function () {
  'use strict';
  const AST = window.AST;
  const S = AST.S;
  const esc = AST.esc, fmt = AST.fmt;
  const $ = (id) => document.getElementById(id);
  S.mq = S.mq || 0;          // เควสหลัก: 0 ยังไม่รับ, 1 ตามหาชิ้นส่วน, 2 หอระฆังเปิด, 3 ปราบบอสแล้ว, 4 จบแล้ว
  S.frag = S.frag || { root: false, third: false, fifth: false };
  S.sq = S.sq || 0;          // เควสรอง Bellmaker's Lament: 0..4
  S.sqKills = S.sqKills || 0;

  // ---------------------------------------------------------------- new items
  const add = (id, o) => { ITEMS_DB[id] = Object.assign({ id }, o); };
  add('fragRoot', { name: 'ชิ้นส่วนแตรบรรพกาล: Root', icon: '🔔', type: 'etc', price: 0, quest: true, desc: 'โน้ตตัวที่ 1 ของบทเพลงปฐมกาล (จากป่าดาวตก)' });
  add('fragThird', { name: 'ชิ้นส่วนแตรบรรพกาล: Third', icon: '🔔', type: 'etc', price: 0, quest: true, desc: 'โน้ตตัวที่ 2 ของบทเพลงปฐมกาล (จากโบราณสถาน)' });
  add('fragFifth', { name: 'ชิ้นส่วนแตรบรรพกาล: Fifth', icon: '🔔', type: 'etc', price: 0, quest: true, desc: 'โน้ตตัวที่ 3 ของบทเพลงปฐมกาล (จากทะเลดวงดาว)' });
  add('tuningKeyC', { name: 'Tuning Key: C', icon: '🗝️', type: 'etc', price: 0, quest: true, desc: 'คีย์ปรับเทียบระดับ C จากมือกิลเลียด ใช้ปลดล็อกลิฟต์ขึ้นชั้น 2' });
  add('bloodDiary', { name: 'บันทึกเปื้อนเลือดของมีอา', icon: '📕', type: 'etc', price: 0, quest: true, desc: 'ความจริงของโทมัสและระฆังทองเหลือง' });
  add('miaHeartstone', { name: "Mia's Heartstone", icon: '❤️‍🔥', type: 'etc', price: 0, quest: true, desc: 'ผลึกเลือดสะท้อนความเจ็บปวด ใช้สร้างดาบ Heartstone Requiem' });
  add('heartstoneRequiem', { name: 'Heartstone Requiem', icon: '🗡️', type: 'equip', slot: 'weapon', weaponStyle: 'katana', bladeColor: '#ef4444', atk: 235, crit: 28, luk: 6, slots: 1, rarity: 'LEGENDARY', legendary: true, desc: 'ดาบคาตานะเสียงสะท้อน Critical สูงสุดในเกม ATK+235 CRIT+28 [1]' });
  add('lullabyTalisman', { name: 'Lullaby of the Depths', icon: '🪬', type: 'equip', slot: 'acc', def: 6, spBonus: 180, vit: 6, slots: 1, rarity: 'EPIC', desc: 'ทาลิสมันเพลงกล่อม: ใช้ SP สกิลน้อยลง 15% ต้านสถานะ (EFFECT RES) +50%' });
  add('clapperOfAurelius', { name: 'Clapper of Aurelius', icon: '🔨', type: 'equip', slot: 'weapon', weaponStyle: 'mace', bladeColor: '#fde047', atk: 320, str: 10, int: 6, slots: 2, rarity: 'LEGENDARY', legendary: true, desc: 'ลูกตุ้มระฆังของสังฆราช ATK+320 STR+10 [2]' });
  add('harmonyCrown', { name: 'Crown of Enforced Harmony', icon: '👑', type: 'equip', slot: 'head', def: 22, int: 12, matk: 80, slots: 1, rarity: 'LEGENDARY', legendary: true, desc: '[ฉากจบ: Enforced Harmony] มงกุฎทองเหลือง MATK+80 INT+12' });
  add('silenceCloak', { name: 'Shroud of Absolute Silence', icon: '🧥', type: 'equip', slot: 'armor', def: 40, agi: 12, slots: 1, rarity: 'LEGENDARY', legendary: true, desc: '[ฉากจบ: Absolute Silence] ผ้าคลุมไร้เสียง DEF+40 AGI+12' });
  add('chaosRing', { name: 'Ring of Resonant Chaos', icon: '💍', type: 'equip', slot: 'acc', atk: 60, crit: 15, luk: 10, slots: 1, rarity: 'LEGENDARY', legendary: true, desc: '[ฉากจบ: Resonant Chaos] แหวนคลื่นอิสระ ATK+60 CRIT+15' });

  // ไอเทมเควสห้ามขาย
  const _origSell = window.sellItem;
  window.sellItem = function (id) { const db = ITEMS_DB[id]; if (db && db.quest) { showBanner('🔒 ไอเทมเควสขายไม่ได้'); return; } return _origSell.apply(this, arguments); };
  // ทาลิสมันลด SP 15%
  AST.statHooks = AST.statHooks || [];
  AST.statHooks.push((st) => {
    const acc = player.equipment.acc;
    if (acc && acc.id === 'lullabyTalisman') st.effectRes = (st.effectRes || 0) + 50;
  });
  const giveEquip = (id, refine = 0) => {
    const eq = { instanceId: ++nextInstanceId, id, refine, cards: [] };
    AST.ensureEq(eq); player.equipBag.push(eq); return eq;
  };
  AST.giveEquip = giveEquip;

  // ---------------------------------------------------------------- DIALOGUE ENGINE
  const box = document.createElement('div');
  box.id = 'astDialog'; box.hidden = true;
  box.innerHTML = `<div class="ast-dlg-por" id="astDlgPor"></div><div class="ast-dlg-main"><div class="ast-dlg-who" id="astDlgWho"></div><div class="ast-dlg-text" id="astDlgText"></div><div class="ast-dlg-ch" id="astDlgCh"></div></div><button class="ast-dlg-x" onclick="AST.closeDialog()">✕</button>`;
  document.body.appendChild(box);
  let dlgTimer = null;
  AST.closeDialog = () => { box.hidden = true; clearInterval(dlgTimer); };
  // node: { who, icon, text, choices:[{t, fn}] , timer?:{sec, onTimeout} }
  AST.say = function (node) {
    clearInterval(dlgTimer);
    box.hidden = false;
    const PMAP = [['Lyra', 'lyra'], ['Vaelen', 'vaelen'], ['Thomas', 'thomas'], ['Aurelius', 'aurelius'], ['Mia', 'mia']];
    const pk = node.portrait || (PMAP.find(([k]) => (node.who || '').includes(k)) || [])[1];
    const A = window.AST_ASSETS || {};
    const por = $('astDlgPor');
    if (pk && A[pk]) { por.innerHTML = `<img src="${A[pk]}" alt="">`; por.classList.add('img'); }
    else { por.textContent = node.icon || '💬'; por.classList.remove('img'); }
    $('astDlgWho').textContent = node.who || '';
    $('astDlgText').innerHTML = node.text || '';
    const ch = $('astDlgCh'); ch.innerHTML = '';
    (node.choices || [{ t: 'ปิด', fn: () => AST.closeDialog() }]).forEach((c) => {
      const b = document.createElement('button');
      b.className = 'ro-btn ' + (c.cls || ''); b.innerHTML = c.t;
      b.onclick = () => { if (c.close !== false) AST.closeDialog(); c.fn && c.fn(); };
      ch.appendChild(b);
    });
    if (node.timer) {
      let left = node.timer.sec;
      const tEl = document.createElement('div'); tEl.className = 'ast-dlg-timer'; ch.appendChild(tEl);
      const upd = () => { tEl.textContent = `⏳ ${left} วินาที`; };
      upd();
      dlgTimer = setInterval(() => { left--; upd(); if (left <= 0) { clearInterval(dlgTimer); AST.closeDialog(); node.timer.onTimeout && node.timer.onTimeout(); } }, 1000);
    }
  };
  const chain = (nodes, end) => { // แสดงหลายหน้าต่อกัน
    const step = (i) => {
      if (i >= nodes.length) { end && end(); return; }
      const n = Object.assign({}, nodes[i]);
      if (!n.choices) n.choices = [{ t: i === nodes.length - 1 && !end ? 'ปิด' : 'ต่อไป ▶', fn: () => step(i + 1) }];
      AST.say(n);
    };
    step(0);
  };

  // ---------------------------------------------------------------- NPCs
  const NPCS = [
    ['prontera', { name: 'Vaelen (ช่างตีเหล็กไร้เสียง)', role: 'quest', questNpc: 'vaelen', model: 'smith', x: 7, y: 12, bubble: '(ต๊ง... ต๊ง... ชอล์กขีดบนกระดาน)' }],
    ['prontera', { name: 'Sister Lyra (ผู้แปรพักตร์)', role: 'quest', questNpc: 'lyra', model: 'valkyrie', x: 17, y: 12, bubble: 'หัวใจเจ้าเต้น 92 ครั้งต่อนาที...' }],
    ['prontera', { name: 'กระดานภารกิจรายวัน', role: 'quest', questNpc: 'board', model: 'merchant', x: 12, y: 8, bubble: 'ภารกิจรายวัน รับ Zeny!' }],
    ['prontera', { name: 'ประตูหอระฆังคีตาพิสุทธิ์', role: 'quest', questNpc: 'towerGate', model: 'valkyrie', x: 13, y: 18, bubble: 'The Apex Campanile' }],
    ['morroc', { name: 'Thomas (ช่างหล่อระฆัง)', role: 'quest', questNpc: 'thomas', model: 'merchant', x: 13, y: 16, bubble: 'ได้โปรด... ช่วยลูกสาวข้าที' }]
  ];
  NPCS.forEach(([mapId, npc]) => { if (MAPS[mapId] && !MAPS[mapId].npcs.some((n) => n.questNpc === npc.questNpc)) MAPS[mapId].npcs.push(npc); });
  const _origInteract = window.interactWithNpc;
  window.interactWithNpc = function (npc) {
    if (npc && npc.role === 'quest') { talk(npc.questNpc, npc); return; }
    return _origInteract.apply(this, arguments);
  };

  function talk(key, npc) {
    const T = TALK[key];
    if (T) T(npc); else AST.say({ who: npc ? npc.name : '', text: '...' });
  }

  // ---------------------------------------------------------------- QUEST LOGIC
  const fragMap = { prt_fild08: 'root', moc_pryd04: 'third', glast_01: 'fifth' };
  const fragItem = { root: 'fragRoot', third: 'fragThird', fifth: 'fragFifth' };
  const fragsDone = () => S.frag.root && S.frag.third && S.frag.fifth;
  AST.killHooks = AST.killHooks || [];
  AST.killHooks.push((m) => {
    // ชิ้นส่วนบทเพลง
    const f = fragMap[currentMapId];
    if (S.mq === 1 && f && !S.frag[f] && (m.mvp || Math.random() < 0.15)) {
      S.frag[f] = true; addItemToInventory(fragItem[f], 1);
      showBanner(`🔔 พบ ${ITEMS_DB[fragItem[f]].name}!`);
      addChatLog(`🔔 <b>[เควสหลัก]</b> ได้รับ ${ITEMS_DB[fragItem[f]].name} (${[S.frag.root, S.frag.third, S.frag.fifth].filter(Boolean).length}/3)`, '#fde68a');
      AST.chord([261.63, 329.63, 392], 1.2);
      if (fragsDone()) addChatLog('✨ ครบ 3 ชิ้นแล้ว! กลับไปหา <b>Sister Lyra</b> ที่เมือง Promilia', '#fde68a');
      AST.saveExp(); updateTracker();
    }
    // เควสรอง: ลงเหมือง
    if (S.sq === 1 && currentMapId === 'morroc') {
      S.sqKills++;
      if (S.sqKills >= 5) { S.sq = 2; AST.saveExp(); setTimeout(findDiary, 400); }
      updateTracker();
    }
    // รายวัน
    const d = daily(); d.kills++; if (m.mvp) d.mvp++;
    // บอสหอระฆัง
    if (m.typeId === 'aurelius') onAureliusDefeated();
  });
  AST.onSalvage = (n) => { daily().salvage += n; };

  // ---------------------------------------------------------------- daily board (Faucet ≤ 40,000/วัน)
  function daily() {
    if (!S.daily || S.daily.date !== AST.todayKey()) S.daily = { date: AST.todayKey(), kills: 0, mvp: 0, salvage: 0, claimed: {} };
    return S.daily;
  }
  const DAILIES = [
    { k: 'kills', need: 30, label: 'กำจัดมอนสเตอร์ 30 ตัว', z: 15000 },
    { k: 'mvp', need: 1, label: 'ปราบ MVP 1 ตัว', z: 15000 },
    { k: 'salvage', need: 3, label: 'ย่อยอุปกรณ์ 3 ชิ้น', z: 10000 }
  ];
  AST.claimDaily = (k) => {
    const d = daily(); const q = DAILIES.find((x) => x.k === k);
    if (!q || d.claimed[k] || d[k] < q.need) return;
    d.claimed[k] = true; player.zeny += q.z; AST.economy.faucet('daily', q.z);
    playSfx('levelup'); addChatLog(`📋 <b>[ภารกิจรายวัน]</b> ${q.label} สำเร็จ +${fmt(q.z)} Z`, '#86efac');
    AST.saveExp(); updateAllUI(); TALK.board();
  };

  // ---------------------------------------------------------------- TALK SCRIPTS
  const TALK = {
    vaelen() {
      const V = { who: 'Vaelen — ช่างตีเหล็กผู้เงียบงัน', icon: '⚒️' };
      chain([
        Object.assign({}, V, { text: '<i>(เวเลนยืนอยู่หน้าเตาหลอม เปลวไฟสีครามสะท้อนในตา เขาวางดาบของคุณที่บิ่นลงบนทั่ง แล้วใช้ค้อนเคาะเป็นจังหวะ ช้า... หนัก... แล้วเร็วขึ้น ก่อนจะหยิบชอล์กขึ้นมาเขียน)</i>' }),
        Object.assign({}, V, { text: '<b>(ข้อความบนกระดาน):</b> "เจ้าไม่ได้ฟันด้วยความตั้งใจ ดาบเล่มนี้มันไม่ได้หักเพราะเกราะศัตรูหนา... แต่เพราะจิตใจของเจ้าส่งเสียงขัดแย้งกับคมดาบ เจ้าลังเลในวินาทีที่ฟาดลงไป"' }),
        Object.assign({}, V, {
          text: '<b>(ข้อความบนกระดาน):</b> "อยากให้ข้าต่อมันใหม่? วางแร่นั่นลง แล้วจำไว้: ถ้าวันใดที่เจ้าหยิบดาบที่ข้าตี จงฟันด้วยความเงียบงัน... ครั้งหน้า สิ่งที่จะแตกละเอียดไม่ใช่ดาบ แต่เป็นกระดูกของเจ้าเอง"',
          choices: [
            { t: '🔨 ให้เวเลนเทียบความถี่อาวุธ (ตีบวก)', cls: 'primary', fn: () => openRefineModal() },
            { t: '🎲 ปรับจูนออปชันย่อย', fn: () => AST.openReroll() },
            { t: '❓ ทำไมต้อง "ตีบวก"?', fn: () => AST.openLore('tuning') },
            { t: 'ปิด' }
          ]
        })
      ]);
      if (S.mq >= 2 && !S.vaelenTower) {
        S.vaelenTower = true; AST.saveExp();
        addChatLog('⚒️ <b>Vaelen</b> เขียนบนกระดาน: "หอระฆังนั้นไม่มีมุมฉาก เสียงจะพุ่งหาเจ้าทุกที่ ยกเว้นหลัง <b>เสาหินซับเสียง</b>"', '#cbd5e1');
      }
    },

    lyra() {
      const L = { who: 'Sister Lyra — นักร้องผู้แปรพักตร์', icon: '🎭' };
      if (S.mq === 0) {
        chain([
          Object.assign({}, L, { text: '<i>(ไลรานั่งบนลังไม้ เอียงศีรษะฟังเสียงฝีเท้าของคุณ มือข้างหนึ่งหยอดยาลงในหูตัวเอง)</i>' }),
          Object.assign({}, L, { text: '"ก้าวเท้าซ้ายหนักกว่าเท้าขวาประมาณสามกระเบียด... หัวใจเต้น 92 ครั้งต่อนาที มีกลิ่นควันไอเคอร์ไหม้เกรียมติดมากับผ้าคลุม เจ้าเพิ่งรอดชีวิตมาจากเหมืองผลึกสินะ?"' }),
          Object.assign({}, L, { text: '"ฟังนะ <b>นิกายสัตยประฆัง</b> กำลังสร้าง <b>The Grand Bell</b> — ระฆังที่จะ ‘ปรับเทียบใหม่’ จิตวิญญาณทุกดวงให้เป็นเสียงเดียว ไม่มีสงคราม ไม่มีความขัดแย้ง... และไม่มีเจตจำนงเสรี"' }),
          Object.assign({}, L, {
            text: '"ทางเดียวที่จะเข้าไปยังยอดหอได้ คือตามหา <b>ชิ้นส่วนแตรบรรพกาล 3 ชิ้น</b> — โน้ต Root, Third และ Fifth ที่กระจายอยู่ในป่าดาวตก โบราณสถาน และทะเลดวงดาว เจ้าจะช่วยข้าไหม?"',
            choices: [
              { t: '🎵 รับเควส: บทเพลงปฐมกาลที่สาบสูญ', cls: 'gold', fn: () => { S.mq = 1; AST.saveExp(); updateTracker(); showBanner('📜 รับเควสหลัก: The Lost Resonant Hymn'); addChatLog('📜 <b>[เควสหลัก]</b> ตามหาชิ้นส่วนแตรบรรพกาล: 🌠 ป่าดาวตก (prt_fild08), 🏛️ โบราณสถาน (moc_pryd04), 🌌 ทะเลดวงดาว (glast_01)', '#fde68a'); } },
              { t: 'ขอคิดดูก่อน' }
            ]
          })
        ]);
      } else if (S.mq === 1) {
        AST.say(Object.assign({}, L, {
          text: fragsDone() ? '"ข้าได้ยินมันแล้ว... เสียงคอร์ดสามโน้ตกำลังสั่นในกระเป๋าเจ้า! Root, Major Third, Perfect Fifth — กุญแจสู่ <b>ประตูสามคอร์ด</b> ในหอระฆัง"'
            : `"ยังขาดอีก ${3 - [S.frag.root, S.frag.third, S.frag.fifth].filter(Boolean).length} ชิ้น ข้าได้ยินเสียงของมันอยู่ไกล ๆ"<br><span class="ast-sub">Root (ป่าดาวตก): ${S.frag.root ? '✅' : '❌'} · Third (โบราณสถาน): ${S.frag.third ? '✅' : '❌'} · Fifth (ทะเลดวงดาว): ${S.frag.fifth ? '✅' : '❌'} — มอนสเตอร์ในแผนที่นั้นมีโอกาสดรอป 15% (MVP 100%)</span>`,
          choices: fragsDone() ? [{ t: '🔔 มอบชิ้นส่วนทั้ง 3', cls: 'gold', fn: () => { S.mq = 2; AST.saveExp(); updateTracker(); showBanner('🔔 หอระฆังคีตาพิสุทธิ์เปิดแล้ว! (ประตูกลางเมือง)'); addChatLog('🔔 <b>[เควสหลัก]</b> ไปที่ <b>ประตูหอระฆัง</b> กลางเมือง แล้วปีนขึ้นสู่ยอดหอ', '#fde68a'); } }, { t: 'ปิด' }] : [{ t: '📜 อ่าน World Bible', fn: () => AST.openLore() }, { t: 'ปิด' }]
        }));
      } else if (S.mq === 2) {
        AST.say(Object.assign({}, L, { text: '"ทุก 90 วินาที ค้อนบนเพดานจะทุบระฆังย่อย... ถ้าได้ยินเสียงเฟืองหมุนเร็วขึ้น <b>วิ่งไปหลังเสาหินซับเสียง</b> ทันที อย่าโง่ให้คลื่นนั่นล้างสมองเจ้าแบบพวกนักบวช"', choices: [{ t: '🔔 ไปหอระฆัง', cls: 'gold', fn: () => AST.enterTower() }, { t: 'ปิด' }] }));
      } else {
        AST.say(Object.assign({}, L, { text: S.ending ? `"${ENDINGS[S.ending].lyra}"` : '"ระฆังเงียบลงแล้ว... เจ้าจะเลือกอนาคตแบบไหนให้โลกใบนี้?"', choices: S.mq === 3 && !S.ending ? [{ t: '⚖️ ตัดสินชะตากรรมของ Grand Bell', cls: 'gold', fn: endingChoice }, { t: 'ปิด' }] : undefined }));
      }
    },

    board() {
      const d = daily();
      const rows = DAILIES.map((q) => {
        const done = d[q.k] >= q.need;
        return `<div class="ast-row"><span>${q.label} <span class="ast-sub">(${Math.min(d[q.k], q.need)}/${q.need})</span></span>
          ${d.claimed[q.k] ? '<span class="ast-sub">รับแล้ว ✅</span>' : `<button class="ro-btn ${done ? 'gold' : ''}" ${done ? '' : 'disabled'} onclick="AST.claimDaily('${q.k}')">+${fmt(q.z)} Z</button>`}</div>`;
      }).join('');
      openModal('📋 กระดานภารกิจรายวัน', `<div class="ast-panel">${rows}<div class="ast-sub">รีเซ็ตทุกวัน · รวมสูงสุด 40,000 Z/วัน ตามแผนเศรษฐกิจ (Faucet ถูกล็อกเพดาน)</div></div>`);
    },

    towerGate() {
      if (S.mq < 2) {
        AST.say({ who: 'ทหารยามนิกายสัตยประฆัง', icon: '🛡️', text: '"หอระฆังคีตาพิสุทธิ์เปิดให้เฉพาะผู้ศรัทธาที่ ‘ปรับเทียบ’ แล้วเท่านั้น"<br><span class="ast-sub">ต้องทำเควสหลักกับ Sister Lyra จนได้ชิ้นส่วนครบ 3 ชิ้น</span>' });
      } else {
        AST.say({ who: 'ประตูหอระฆัง', icon: '🔔', text: 'บานประตูทองเหลืองสั่นเบา ๆ ตามจังหวะหัวใจของหอคอย... เสียง B-flat ต่ำดังก้องจากด้านใน<br><span class="ast-sub">แนะนำเลเวล 70+ · ชั้น 1–3 มีเสียงระฆังล้างวิญญาณทุก 90 วินาที</span>', choices: [{ t: '🔔 เข้าสู่หอระฆัง', cls: 'gold', fn: () => AST.enterTower() }, { t: 'ยังก่อน' }] });
      }
    },

    thomas() { thomasTalk(); },

    // ----- หอระฆัง -----
    earplug() {
      AST.say({ who: 'แท่นแจก "จุกขี้ผึ้งหล่อตะกั่ว"', icon: '🕯️', text: 'ชามทองเหลืองบรรจุจุกอุดหูเคลือบตะกั่วจำนวนมาก ป้ายสลักเขียนว่า<br><i>"สำหรับผู้มีศรัทธาด้อย จงปิดกั้นหูของตน เพื่อมิให้วิญญาณแหลกสลายก่อนเวลาอันควร"</i>' });
    },
    gillead() {
      if (AST.invCount('tuningKeyC')) { AST.say({ who: 'ร่างของกิลเลียด', icon: '💀', text: 'อดีตนายทะเบียนที่แขวนคอตายใต้ระเบียงกระจกสี... มือของเขาว่างเปล่าแล้ว' }); return; }
      AST.say({ who: 'ร่างของกิลเลียด', icon: '💀', text: 'ในกำมือที่แข็งทื่อมี <b>คีย์ปรับเทียบระดับ C</b> และกระดาษจดบันทึก: <i>"คัดแยกพลเมืองตามค่าความบริสุทธิ์ของเสียงกระดูก... ข้าทนฟังไม่ไหวอีกแล้ว"</i>', choices: [{ t: '🗝️ หยิบ Tuning Key: C', cls: 'gold', fn: () => { addItemToInventory('tuningKeyC', 1); showBanner('🗝️ ได้รับ Tuning Key: C — ลิฟต์ขึ้นชั้น 2 ปลดล็อกแล้ว'); AST.saveExp(); } }] });
    },
    chairs() {
      AST.say({ who: 'ห้องกระจกปิดตาย', icon: '🪑', text: 'เก้าอี้โลหะที่มีส้อมเสียงขนาดมหึมาตรึงอยู่ระดับขมับทั้งสองข้าง บนพื้นมีคราบเลือดแห้งกรังและเศษฟันที่หักจากแรงสั่นสะเทือนของกะโหลก...' });
    },
    waveform() {
      const order = tri.order.map((n) => NOTE_NAMES[n]);
      AST.say({ who: 'รอยขีดบนกำแพง (Waveform)', icon: '〰️', text: `นักโทษใช้เล็บขีดรอยคลื่นความถี่ไว้บนกำแพงด้วยเลือด:<br><span style="font:700 18px monospace;letter-spacing:2px">∿&nbsp;&nbsp;&nbsp;&nbsp;∿∿&nbsp;&nbsp;&nbsp;∿∿∿</span><br><i>"รากฐาน → สามขั้นใหญ่ → ห้าสมบูรณ์ ... จากเสียงต่ำสุดไปสูงสุด"</i><br><span class="ast-sub">เคาะส้อมเสียงทั้ง 3 เพื่อฟังระดับเสียง แล้วเคาะเรียงจากต่ำ → กลาง → สูง</span>` });
    },
    fork(npc) { strikeFork(npc); }
  };
  AST.talk = talk;

  // ---------------------------------------------------------------- SIDE QUEST: The Bellmaker's Lament
  function thomasTalk() {
    const T = { who: 'Thomas — ช่างหล่อระฆัง', icon: '🔔' };
    if (S.sq === 0) {
      AST.say(Object.assign({}, T, {
        text: '<i>(ชายชรานั่งกอดค้อนหักอยู่หน้าบ้าน)</i> "ลูกสาวข้า... <b>มีอา</b> ติดอยู่ในเหมืองตั้งแต่แผ่นดินไหวเมื่อปีก่อน ได้โปรดลงไปเก็บกู้ <b>ผลึกดวงใจ</b> ของนางกลับมาให้ข้าที"<br><span class="ast-sub">ลงเหมือง: กำจัดมอนสเตอร์ในหุบเขาทอง 5 ตัว</span>',
        choices: [{ t: '⛏️ รับเควส: เสียงขับขานของบุตรีช่างระฆัง', cls: 'gold', fn: () => { S.sq = 1; S.sqKills = 0; AST.saveExp(); updateTracker(); showBanner('📜 รับเควสรอง: The Bellmaker\'s Lament'); } }, { t: 'ไม่ล่ะ' }]
      }));
    } else if (S.sq < 4) {
      AST.say(Object.assign({}, T, { text: S.sq === 1 ? `"ลงไปลึกอีกหน่อย... (กำจัดแล้ว ${S.sqKills}/5)"` : '"เจ้าเจอนางแล้วใช่ไหม? นางยังร้องเพลงกล่อมอยู่หรือเปล่า..."' }));
    } else {
      const msg = { sever: 'บ้านของโทมัสปิดตายเงียบสนิท... ประตูถูกตอกตะปูจากด้านใน', cleanse: '"ข้าทิ้งค้อนตีอาวุธแล้ว ต่อไปนี้ข้าจะล้างคำสาปอุปกรณ์ให้เจ้าฟรีตลอดไป (รีโรลไม่เสีย Zeny)"', expose: 'โทมัสถูกจับไปขังแล้ว ผู้คุมเหมืองยกย่องเจ้าเป็น <b>ผู้พิทักษ์แห่งเหมือง</b> (ซื้อแร่ตีบวกลด 30%)', lost: 'โทมัสนั่งเหม่อมองปากเหมือง ระฆังในร่างลูกสาวระเบิดไปพร้อมกับความจริง...' };
      AST.say(Object.assign({}, T, { text: msg[S.sqEnd] || '...', choices: S.sqEnd === 'cleanse' ? [{ t: '🎲 ล้างคำสาป (รีโรลฟรี)', cls: 'gold', fn: () => AST.openReroll() }, { t: 'ปิด' }] : undefined }));
    }
  }
  function findDiary() {
    addItemToInventory('bloodDiary', 1);
    chain([
      { who: 'บันทึกเปื้อนเลือดของมีอา', icon: '📕', text: '<i>"พ่อติดหนี้การพนัน... พวกเจ้าหนี้บีบให้พ่อสร้างระฆังพิเศษ คืนนั้นพ่อวางยาสลบข้า..."</i>' },
      { who: 'บันทึกเปื้อนเลือดของมีอา', icon: '📕', text: '<i>"...แล้วหลอมระฆังทองเหลืองผสานเข้ากับหัวใจของข้า เพื่อสร้างผลึกเสียงสะท้อนความเจ็บปวดอันทรงคุณค่า"</i><br><b>ความจริงเปิดเผย: โทมัสไม่ได้สูญเสียลูกสาวจากอุบัติเหตุ</b>' }
    ], () => {
      S.sq = 3; AST.saveExp(); updateTracker();
      const mia = spawnMonster('miaCryingBell');
      mia.x = player.x + 3; mia.y = player.y - 1; mia.tx = mia.x; mia.ty = mia.y; mia.target = player;
      monsters.push(mia);
      showBanner('🔔 Mia, The Crying Bell ปรากฏตัว!');
      AST.say({ who: 'Mia, The Crying Bell', icon: '🔔', text: '<i>(สัตว์ประหลาดโครงกระดูกผลึก ระฆังทองเหลืองฝังในช่องอก... นางไม่ได้โจมตีด้วยความแค้น แต่ส่งเสียงร้องเป็น "เพลงกล่อมเด็ก" ที่บิดเบี้ยว)</i><br><span class="ast-sub">ระวังคลื่นเพลงกล่อม (วงแหวน) ทุก 4 วินาที — ถอยออกจากรัศมี</span>' });
    });
  }
  let miaChoiceOpen = false;
  function miaChoice(m) {
    if (miaChoiceOpen) return;
    miaChoiceOpen = true;
    m.frozenTimer = 999;
    const finish = (end) => {
      miaChoiceOpen = false; S.sq = 4; S.sqEnd = end; AST.saveExp(); updateTracker();
      monsters = monsters.filter((x) => x !== m);
      if (player.targetMonster === m) player.targetMonster = null;
      const th = MAPS.morroc.npcs.find((n) => n.questNpc === 'thomas');
      if (end === 'sever') {
        addItemToInventory('miaHeartstone', 1);
        const eq = giveEquip('heartstoneRequiem');
        addChatLog(`🗡️ <b>[Bellmaker's Lament]</b> มีอาสลายไปอย่างสงบ... ได้รับ ❤️‍🔥 Mia's Heartstone → สร้าง <b>${esc(ITEMS_DB[eq.id].name)}</b> เข้ากระเป๋า`, '#fca5a5');
        addChatLog('⚰️ คืนนั้น โทมัสกินยาพิษฆ่าตัวตายด้วยความละอาย ร้านของโทมัสปิดถาวร', '#94a3b8');
        if (th) th.bubble = '(บ้านปิดตาย)';
      } else if (end === 'cleanse') {
        S.freeCleanse = true; giveEquip('lullabyTalisman');
        addChatLog('🪬 <b>[Bellmaker\'s Lament]</b> ระฆังหลุดออกจากร่าง มีอากลายเป็นวิญญาณผลึกบริสุทธิ์และให้อภัยพ่อ — ได้รับ <b>Lullaby of the Depths</b> · โทมัสเปิดบริการล้างคำสาปฟรีตลอดเกม', '#86efac');
        if (th) th.bubble = 'ข้าจะล้างคำสาปให้เจ้าฟรี';
      } else if (end === 'expose') {
        S.mineGuardian = true;
        addChatLog('⚖️ <b>[Bellmaker\'s Lament]</b> นำหลักฐานแจ้งผู้คุมเหมือง — ได้ตำแหน่ง <b>ผู้พิทักษ์แห่งเหมือง</b> ซื้อแร่ตีบวกลด 30% · ปลดล็อกการสืบสวนเครือข่ายค้ามนุษย์ของเจ้าหนี้', '#fde68a');
        if (th) th.bubble = '(ถูกจับไปขัง)';
      } else {
        player.hp = Math.max(1, player.hp - Math.floor(player.maxHp * 0.3));
        addChatLog('💥 ระฆังในร่างมีอาระเบิด! เจ้าเลือกไม่ทัน...', '#f87171');
        if (typeof triggerScreenShake === 'function') triggerScreenShake(16, 0.4);
        if (th) th.bubble = '...';
      }
      saveGameProgress(); updateAllUI();
    };
    AST.say({
      who: 'Mia, The Crying Bell', icon: '🔔',
      text: '<i>มีอาล้มลง ระฆังในร่างเริ่มสั่นสะเทือนจะระเบิด!</i> เจ้ามีเวลา 30 วินาทีในการตัดสินใจ',
      choices: [
        { t: '🗡️ A: ดับเสียงทรมาน (Sever the Chord)', fn: () => finish('sever') },
        { t: '🎵 B: ขับกล่อมและชำระล้าง (Harmonic Cleansing)', cls: 'primary', fn: () => finish('cleanse') },
        { t: '⚖️ C: ตีแผ่ความจริง (Expose the Guilt)', cls: 'gold', fn: () => finish('expose') }
      ],
      timer: { sec: 30, onTimeout: () => finish('lost') }
    });
  }

  // ---------------------------------------------------------------- MONSTERS (หอระฆัง + มีอา)
  Object.assign(MONSTER_TEMPLATES, {
    thrall: { id: 'thrall', name: 'Dissonant Thrall', modelType: 'thrall', level: 72, hp: 42000, atk: 210, def: 42, flee: 60, hit: 150, exp: 2600, jexp: 2000, zeny: 900, elem: 'Ghost', race: 'Demi-Human', color: '#a5b4fc', size: 22, aggro: true, drops: [{ id: 'awakeningEssence', chance: 0.4 }, { id: 'whitePotion', chance: 0.3 }] },
    automaton: { id: 'automaton', name: 'Automaton Choir', modelType: 'automaton', level: 82, hp: 64000, atk: 250, def: 55, flee: 70, hit: 170, exp: 3600, jexp: 2800, zeny: 1400, elem: 'Holy', race: 'Formless', color: '#fbbf24', size: 24, aggro: true, drops: [{ id: 'awakeningEssence', chance: 0.5 }, { id: 'abyssCore', chance: 0.15 }] },
    aurelius: { id: 'aurelius', name: '🔔 High Patriarch Aurelius [MVP]', modelType: 'aurelius', level: 110, hp: 1000000, atk: 380, def: 70, flee: 110, hit: 240, exp: 30000, jexp: 24000, zeny: 40000, elem: 'Holy', race: 'Demi-Human MVP', color: '#fde047', size: 40, mvp: true, aggro: true, drops: [{ id: 'awakeningEssence', chance: 1 }] },
    miaCryingBell: { id: 'miaCryingBell', name: '🔔 Mia, The Crying Bell', modelType: 'cryingBell', level: 40, hp: 80000, atk: 120, def: 25, flee: 40, hit: 110, exp: 4000, jexp: 3000, zeny: 0, elem: 'Ghost', race: 'Undead', color: '#d6d3d1', size: 26, mvp: false, aggro: true, drops: [] }
  });

  // ป้องกันมีอาตาย / Aurelius รับดาเมจ x2 ตอนหัวใจเปิด
  const _origApply = window.applyDamageToMonster;
  window.applyDamageToMonster = function (m, dmg) {
    const args = Array.from(arguments);
    if (m && m.typeId === 'aurelius' && boss.exposedUntil > performance.now()) args[1] = Math.floor(dmg * 2);
    if (m && m.typeId === 'miaCryingBell' && m.hp - args[1] <= m.maxHp * 0.1) {
      m.hp = Math.floor(m.maxHp * 0.1);
      spawnFloatingText(`${args[1]}`, m.x, m.y, '#fff', 14);
      miaChoice(m);
      return;
    }
    return _origApply.apply(this, args);
  };

  // ---------------------------------------------------------------- MAPS: GRAND BELL TOWER
  const towerMap = (id, name, tiles, sky, props, npcs, spawns, portal, portal2) => {
    const m = {
      id, name, size: 26, bg: sky[0], skyTop: sky[0], skyHorizon: sky[1], tileBase: tiles[0], tileAlt: tiles[1],
      waterTiles: [], props, portal, portal2, npcs, spawns, tower: true
    };
    m._expandedReady = true; m.waterSet = new Set(); m.tileDecor = {};
    return m;
  };
  const baffles = (pts) => pts.map(([x, y]) => ({ type: 'baffle', x, y }));
  const BAF = [[8, 8], [17, 8], [8, 17], [17, 17], [12.5, 6], [12.5, 19]];
  MAPS.bell_1 = towerMap('bell_1', '🔔 ชั้น 1: ลานสยบเสียง (The Narthex of Submission)', ['#d9d4c3', '#cdc7b4'], ['#1e1b2e', '#a8a29e'],
    baffles(BAF).concat([{ type: 'bellSmall', x: 12.5, y: 12.5 }, { type: 'torch', x: 6, y: 12 }, { type: 'torch', x: 19, y: 12 }]),
    [{ name: 'แท่นแจกจุกอุดหู', role: 'quest', questNpc: 'earplug', model: 'merchant', x: 9, y: 14, bubble: 'จุกขี้ผึ้งหล่อตะกั่ว' },
      { name: 'ร่างของกิลเลียด', role: 'quest', questNpc: 'gillead', model: 'smith', x: 18, y: 15, bubble: '(แขวนคอใต้ระเบียงกระจกสี)' }],
    [{ type: 'thrall', count: 6 }], { x: 3, y: 13, to: 'prontera', label: '<- ออกจากหอระฆัง' }, { x: 22, y: 13, to: 'bell_2', label: 'ลิฟต์ไฮดรอลิก -> ชั้น 2' });
  MAPS.bell_2 = towerMap('bell_2', '🔔 ชั้น 2: โรงงานกลั่นความถี่และคุกไร้คลื่น', ['#4a423b', '#3f3832'], ['#1c1410', '#7c2d12'],
    baffles(BAF).concat([{ type: 'bellSmall', x: 12.5, y: 12.5 }, { type: 'torch', x: 5, y: 5 }, { type: 'torch', x: 20, y: 20 }]),
    [{ name: 'ห้องกระจกปิดตาย', role: 'quest', questNpc: 'chairs', model: 'smith', x: 6, y: 18, bubble: '(เก้าอี้ปรับความถี่)' }],
    [{ type: 'thrall', count: 5 }, { type: 'automaton', count: 3 }], { x: 3, y: 13, to: 'bell_1', label: '<- ชั้น 1' }, { x: 22, y: 13, to: 'bell_3', label: '-> ชั้น 3' });
  MAPS.bell_3 = towerMap('bell_3', '🔔 ชั้น 3: มหาวิหารบทเพลงนิรันดร์', ['#4e3d5e', '#433552'], ['#120a1c', '#6b21a8'],
    baffles(BAF).concat([{ type: 'bellSmall', x: 12.5, y: 12.5 }]),
    [{ name: 'รอยขีดบนกำแพง', role: 'quest', questNpc: 'waveform', model: 'smith', x: 12, y: 21, bubble: '∿ ∿∿ ∿∿∿' },
      { name: 'ส้อมเสียง I', role: 'quest', questNpc: 'fork', fork: 0, model: 'valkyrie', x: 7, y: 10, bubble: '🔔' },
      { name: 'ส้อมเสียง II', role: 'quest', questNpc: 'fork', fork: 1, model: 'valkyrie', x: 18, y: 10, bubble: '🔔' },
      { name: 'ส้อมเสียง III', role: 'quest', questNpc: 'fork', fork: 2, model: 'valkyrie', x: 12.5, y: 4, bubble: '🔔' }],
    [{ type: 'automaton', count: 6 }], { x: 3, y: 13, to: 'bell_2', label: '<- ชั้น 2' }, { x: 22, y: 13, to: 'bell_4', label: 'ประตูสามคอร์ด -> ยอดหอ' });
  MAPS.bell_4 = towerMap('bell_4', '🔔 ชั้น 4: หอระฆังปฐมกาล (The Apex Spire)', ['#2b2541', '#241f38'], ['#0b0716', '#fbbf24'],
    [{ type: 'grandBell', x: 12.5, y: 8 }, { type: 'torch', x: 6, y: 6 }, { type: 'torch', x: 19, y: 6 }, { type: 'torch', x: 6, y: 19 }, { type: 'torch', x: 19, y: 19 }],
    [], [{ type: 'aurelius', count: 1 }], { x: 3, y: 13, to: 'bell_3', label: '<- ชั้น 3' }, null);

  MAPS.bell_3.npcs.forEach((n) => { if (n.questNpc === 'fork') n.note = n.fork; });

  // ล็อกประตู/ลิฟต์
  let lastBlockMsg = 0;
  const _origChange = window.changeMap;
  window.changeMap = function (to) {
    const from = currentMapId;
    const block = (msg) => {
      if (performance.now() - lastBlockMsg > 1500) { showBanner(msg); lastBlockMsg = performance.now(); }
      const cx = (MAPS[from] && MAPS[from].size || 26) / 2;
      player.x += (cx - player.x) * 0.15; player.y += (cx - player.y) * 0.15; player.tx = player.x; player.ty = player.y;
    };
    if (to === 'bell_1' && from !== 'bell_2' && S.mq < 2) return block('🔒 หอระฆังยังไม่เปิด (ทำเควสกับ Sister Lyra)');
    if (to === 'bell_2' && from === 'bell_1' && !AST.invCount('tuningKeyC')) return block('🔒 ลิฟต์ล็อก: ต้องใช้ Tuning Key: C (หาจากร่างของกิลเลียด)');
    if (to === 'bell_4' && from === 'bell_3' && !S.triTone) return block('🔒 ประตูสามคอร์ดยังปิด: เคาะส้อมเสียงให้เป็นคอร์ด');
    const r = _origChange.apply(this, arguments);
    onEnterMap(to);
    return r;
  };
  AST.enterTower = () => { if (S.mq < 2) { showBanner('🔒 หอระฆังยังไม่เปิด'); return; } window.changeMap('bell_1'); };

  // ---------------------------------------------------------------- DUNGEON RUNTIME
  const D = { chimeAt: 0, warnShown: false, deafUntil: 0, vents: [], ventHit: 0, shock: null };
  AST.isDeaf = () => performance.now() < D.deafUntil;
  const boss = { phase: 0, t: 0, slash: null, rings: [], beamAng: 0, beamTick: 0, collapse: null, shockAt: 0, exposedUntil: 0, fork: null, intro: false, summoned: false };
  AST.boss = boss;
  const tri = { order: [0, 1, 2], seq: [] };
  const NOTE_FREQ = [261.63, 329.63, 392.0];
  const NOTE_NAMES = ['Root (C)', 'Major Third (E)', 'Perfect Fifth (G)'];

  function onEnterMap(id) {
    const m = MAPS[id]; if (!m) return;
    if (m.tower) {
      groundDrops = []; floatingTexts = [];
      player.x = 6; player.y = 13; player.tx = 6; player.ty = 13;
      D.chimeAt = performance.now() + 45000; D.warnShown = false;
      if (id === 'bell_2') D.vents = [[10, 10], [15, 10], [10, 15], [15, 15], [12.5, 8], [12.5, 17], [7, 12.5], [18, 12.5]].map(([x, y], i) => ({ x, y, ph: i * 0.25 }));
      if (id === 'bell_3') { tri.seq = []; const idx = [0, 1, 2].sort(() => Math.random() - 0.5); m.npcs.filter((n) => n.questNpc === 'fork').forEach((n, i) => { n.note = idx[i]; }); tri.order = [0, 1, 2]; }
      if (id === 'bell_4') startBoss();
      addChatLog(`🔔 <i>เสียง B-flat ต่ำดังก้องตลอดเวลา... ทุกย่างก้าวสะท้อนกังวาน</i>`, '#a5b4fc');
    }
    $('astChime').hidden = !(m.tower && id !== 'bell_4');
    updateTracker();
  }

  function hurt(pct, label, color = '#f87171') {
    const dmg = Math.floor(player.maxHp * pct);
    player.hp -= dmg;
    spawnFloatingText(`${label} -${dmg}`, player.x, player.y - 0.3, color, 15, true);
    if (typeof triggerScreenShake === 'function') triggerScreenShake(8, 0.2);
    if (player.hp <= 0) {
      player.hp = Math.floor(player.maxHp * 0.5);
      addChatLog(`💀 พ่ายแพ้ให้กับ ${label}! ถูกส่งกลับเมือง`, '#f87171');
      window.changeMap('prontera');
    }
  }

  function inSoundShadow() {
    const m = MAPS[currentMapId]; const c = m.size / 2;
    return (m.props || []).some((p) => {
      if (p.type !== 'baffle') return false;
      const vx = player.x - p.x, vy = player.y - p.y, dx = p.x - c, dy = p.y - c;
      const vl = Math.hypot(vx, vy), dl = Math.hypot(dx, dy) || 1;
      return vl < 2.0 && (vx * dx + vy * dy) / ((vl || 1) * dl) > 0.3;
    });
  }

  // ---- Tri-Tone Seal ----
  function strikeFork(npc) {
    const note = npc.note;
    AST.tone(NOTE_FREQ[note], 1.2, 'sine', 0.12); AST.tone(NOTE_FREQ[note] * 2, 1.0, 'sine', 0.03);
    spawnSkillEffect('magicCircle', npc.x, npc.y, 1.2, '#fde047', 0.6);
    if (S.triTone) { showBanner('ประตูสามคอร์ดเปิดอยู่แล้ว'); return; }
    tri.seq.push(note);
    const i = tri.seq.length - 1;
    if (tri.seq[i] !== tri.order[i]) {
      tri.seq = [];
      hurt(0.1, 'คอร์ดเพี้ยน!', '#c084fc');
      showBanner('❌ คอร์ดเพี้ยน! เริ่มใหม่ (ต่ำ → กลาง → สูง)');
      return;
    }
    spawnFloatingText(`♪ ${i + 1}/3`, npc.x, npc.y - 0.5, '#fde68a', 14);
    if (tri.seq.length === 3) {
      S.triTone = true; AST.saveExp();
      AST.chord(NOTE_FREQ, 2.0, 'triangle', 0.08);
      showBanner('🎼 Root - Major Third - Perfect Fifth! ประตูสามคอร์ดเปิดแล้ว');
      addChatLog('🎼 <b>The Tri-Tone Seal</b> ปลดผนึก — ทางขึ้นยอดหอเปิดแล้ว (ประตูขวา)', '#fde68a');
    }
  }

  // ---- Boss: High Patriarch Aurelius ----
  function startBoss() {
    Object.assign(boss, { phase: 1, t: 0, slash: null, rings: [], beamAng: 0, collapse: null, shockAt: 0, exposedUntil: 0, fork: null, summoned: false, nextSlash: 3, nextRing: 6, nextCollapse: 6 });
    const a = monsters.find((m) => m.typeId === 'aurelius');
    if (a) { a.x = 12.5; a.y = 10; a.tx = a.x; a.ty = a.y; a.frozenTimer = 6; }
    chain([
      { who: 'High Patriarch Aurelius', icon: '🎭', text: '<i>(ออเรเลียสค่อย ๆ ลืมตาขึ้นจากใต้หน้ากากทองคำ เสียงของเขาไม่ได้ออกมาจากปาก แต่ดังก้องออกมาจากระฆังยักษ์ด้านบน)</i>' },
      { who: 'High Patriarch Aurelius', icon: '🎭', text: '"เจ้าได้ยินไหม... เสียงความเงียบที่น่ารังเกียจในใจของเจ้า? ความเงียบที่เต็มไปด้วยความสงสัย ความเห็นแก่ตัว และความสับสนอลหม่าน มนุษย์เราทนทุกข์มาสามร้อยปีเพียงเพราะเราเปล่งเสียงไม่พร้อมกัน..."' },
      { who: 'High Patriarch Aurelius', icon: '🎭', text: '"อย่ากลัวไปเลยเด็กน้อย ข้าจะไม่ฆ่าเจ้า... ข้าเพียงแค่จะจัดระเบียบกระดูกทุกชิ้น เส้นเลือดทุกสาย และเจตจำนงของเจ้าใหม่ ให้กลายเป็นตัวโน้ตที่สมบูรณ์แบบในบทเพลงสรรเสริญพระองค์... <b>จงร่วมประสานเสียงเสียเถิด!</b>"' }
    ], () => { showBanner('⚔️ เฟส 1: Adagio — หลบคลื่นดาบเสียงและวงแหวนค้อน'); });
  }
  function onAureliusDefeated() {
    boss.phase = 0;
    giveEquip('clapperOfAurelius');
    addItemToInventory('matSingingCore', 4); addItemToInventory('astralDust', 10);
    addChatLog('🏆 <b>High Patriarch Aurelius</b> ถูกปราบ! ได้รับ 🔨 Clapper of Aurelius, 🎵 Singing Core x4, ✨ Astral Dust x10', '#fde68a');
    if (S.mq < 3) S.mq = 3;
    AST.saveExp(); updateTracker();
    setTimeout(endingChoice, 1600);
  }
  const ENDINGS = {
    harmony: { name: 'Enforced Harmony', title: 'ผู้ประสานเสียงสวรรค์', item: 'harmonyCrown', text: 'เจ้าตีระฆังด้วยมือตัวเอง... คลื่นจิตวิญญาณทุกดวงกลายเป็นเสียงเดียว ไร้สงคราม ไร้ความขัดแย้ง — แต่ไม่มีใครเลือกอะไรได้อีกแล้ว', lyra: 'เจ้าทำให้โลกเงียบสงบ... แต่ข้าไม่ได้ยินเสียงหัวใจของใครเลย แม้แต่ของเจ้า' },
    silence: { name: 'Absolute Silence', title: 'ผู้นำความเงียบ', item: 'silenceCloak', text: 'เจ้าระเบิดแกนไอเคอร์ทั้งหมด... เวทมนตร์หายไป โลกกลายเป็นโลกธรรมดา ทุกคนเท่าเทียมกันในความเงียบ', lyra: 'ครั้งแรกในชีวิต... ข้าไม่ได้ยินเสียงกรีดร้องในหัวอีกแล้ว ขอบใจนะ' },
    chaos: { name: 'The Resonant Chaos', title: 'ผู้ปลดปล่อยคลื่นอิสระ', item: 'chaosRing', text: 'เจ้าปล่อยคลื่นเสียงให้เป็นอิสระ... โลกเต็มไปด้วยภัยพิบัติและเวทมนตร์ที่ไร้การควบคุม แต่วิวัฒนาการยังดำเนินต่อไป และใต้พิภพ ‘คลื่นรบกวนโบราณ’ เริ่มตื่นขึ้น...', lyra: 'โลกยังส่งเสียงดังอึกทึก... แต่อย่างน้อยทุกเสียงก็เป็นของมันเอง' }
  };
  function endingChoice() {
    if (S.ending) return;
    AST.say({
      who: 'The Grand Bell', icon: '🔔',
      text: 'ระฆังขนาดเท่าปราสาทที่สร้างจากกระดูกเทพเอเวียมสั่นสะเทือนอยู่ตรงหน้า... ชะตากรรมของเอเธลการ์ดอยู่ในมือเจ้า',
      choices: Object.keys(ENDINGS).map((k) => ({ t: `${k === 'harmony' ? '🛐' : k === 'silence' ? '🤫' : '🌪️'} ${ENDINGS[k].name}`, cls: k === 'chaos' ? 'gold' : '', fn: () => chooseEnding(k) }))
    });
  }
  function chooseEnding(k) {
    const e = ENDINGS[k];
    S.ending = k; S.mq = 4; S.title = e.title; AST.saveExp();
    giveEquip(e.item);
    chain([{ who: `ฉากจบ: ${e.name}`, icon: '📜', text: `${e.text}<br><br><b>ได้รับ:</b> ${ITEMS_DB[e.item].icon} ${esc(ITEMS_DB[e.item].name)} · ตำแหน่ง <b>"${e.title}"</b>` }]);
    addChatLog(`📜 <b>[ฉากจบ]</b> ${e.name} — ตำแหน่ง "${e.title}"`, '#fde68a');
    showBanner(`🏆 ${e.name}`);
    saveGameProgress(); updateAllUI(); updateTracker();
  }

  // ---------------------------------------------------------------- UPDATE LOOP HOOK
  const _origUpdate = window.updateGame;
  window.updateGame = function (dt) {
    const r = _origUpdate.apply(this, arguments);
    try { tick(dt); } catch (e) { console.error(e); }
    return r;
  };
  function tick(dt) {
    const now = performance.now();
    const map = MAPS[currentMapId];
    if (!map) return;
    // มีอา: คลื่นเพลงกล่อม
    monsters.forEach((m) => {
      if (m.typeId !== 'miaCryingBell' || m.frozenTimer > 0) return;
      m._pulse = (m._pulse || 0) + dt;
      if (m._pulse > 4) {
        m._pulse = 0; m._ring = 0.01; AST.tone(587, 0.5, 'sine', 0.05); AST.tone(440, 0.6, 'sine', 0.04, 0.25);
      }
      if (m._ring) {
        const before = m._ring; m._ring += dt * 3;
        const d = Math.hypot(player.x - m.x, player.y - m.y);
        if (d >= before && d < m._ring && d < 4) hurt(0.06, '🎵 เพลงกล่อม', '#f9a8d4');
        if (m._ring > 4) m._ring = 0;
      }
    });
    if (!map.tower) return;

    // Purging Chimes (ชั้น 1–3)
    if (currentMapId !== 'bell_4') {
      const left = D.chimeAt - now;
      const el = $('astChime');
      if (el) el.innerHTML = left > 5000 ? `🔔 Purging Chime: <b>${Math.ceil(left / 1000)}s</b>` : `⚠️ ค้อนเริ่มง้าง! หลบหลังเสาหินซับเสียง <b>${Math.max(0, left / 1000).toFixed(1)}s</b>`;
      if (el) el.classList.toggle('warn', left <= 5000);
      if (left <= 5000 && !D.warnShown) { D.warnShown = true; showBanner('⚠️ เสียงเฟืองหมุนเร็วขึ้น! วิ่งไปหลัง "เสาหินซับเสียง"!'); }
      if (left <= 5000 && left > 0 && Math.floor(left / 500) !== D._tk) { D._tk = Math.floor(left / 500); AST.tone(200 + (5000 - left) / 8, 0.08, 'square', 0.03); }
      if (left <= 0) {
        D.chimeAt = now + 90000; D.warnShown = false;
        D.shock = { t: 0 };
        AST.tone(116.5, 2.2, 'sawtooth', 0.09); AST.tone(233, 2.0, 'triangle', 0.06);
        if (typeof triggerScreenShake === 'function') triggerScreenShake(14, 0.5);
        if (inSoundShadow()) {
          spawnFloatingText('🛡️ Sound Shadow!', player.x, player.y - 0.5, '#86efac', 15, true);
          addChatLog('🛡️ อยู่ในเงาเสียง ปลอดภัย! มองเห็นจุดอ่อนของศัตรู', '#86efac');
        } else {
          hurt(0.8, '🔔 THE PURGING CHORD', '#a5b4fc');
          D.deafUntil = now + 5000;
          addChatLog('🔇 ติดสถานะ <b>Soul-Deafness</b> 5 วินาที (ใช้สกิลไม่ได้)', '#a5b4fc');
        }
        monsters.forEach((m) => { m.frozenTimer = Math.max(m.frozenTimer || 0, 3); }); // ศัตรูหยุดนิ่งเพื่อรับการ "ล้างจิต"
      }
    }
    if (D.shock) { D.shock.t += dt; if (D.shock.t > 1.2) D.shock = null; }

    // ชั้น 2: Steam Vents เป็นจังหวะเมโทรนอม
    if (currentMapId === 'bell_2') {
      const beat = (now / 1000) % 2;
      D.vents.forEach((v) => {
        const p = ((now / 1000 + v.ph) % 2);
        v.active = p > 1.4;
        if (v.active && Math.hypot(player.x - v.x, player.y - v.y) < 0.8 && now - D.ventHit > 700) {
          D.ventHit = now; hurt(0.07, '♨️ Steam Vent', '#fdba74'); D.deafUntil = Math.max(D.deafUntil, now + 2000);
        }
      });
      if (beat < dt) AST.tone(1200, 0.03, 'square', 0.015);
    }

    // ชั้น 4: Boss
    if (currentMapId === 'bell_4' && boss.phase > 0) bossTick(dt, now);
  }

  function bossTick(dt, now) {
    const a = monsters.find((m) => m.typeId === 'aurelius');
    if (!a) return;
    if (a.frozenTimer > 0 && a.frozenTimer < 900) return; // ช่วงคัตซีน
    boss.t += dt;
    const ratio = a.hp / a.maxHp;
    const newPhase = Math.max(boss.phase, ratio > 0.66 ? 1 : ratio > 0.33 ? 2 : 3); // เฟสไม่ย้อนกลับ
    if (newPhase !== boss.phase) {
      boss.phase = newPhase;
      if (newPhase === 2 && !boss.summoned) {
        boss.summoned = true;
        showBanner('⚔️ เฟส 2: Crescendo — เลเซอร์ความถี่ + พื้นถล่ม ยืนบนแผ่นหินสีฟ้า!');
        addChatLog('🎭 <b>Aurelius:</b> "ประสานเสียง! คณะนักร้องแห่งพระองค์ จงขับขาน!"', '#fde68a');
        for (let i = 0; i < 3; i++) { const s = spawnMonster('automaton'); s.x = 12.5 + Math.cos(i * 2.1) * 5; s.y = 12 + Math.sin(i * 2.1) * 5; s.tx = s.x; s.ty = s.y; s.target = player; monsters.push(s); }
        boss.nextCollapse = boss.t + 4;
      }
      if (newPhase === 3) {
        if (!boss.summoned) boss.summoned = true;
        showBanner('⚔️ เฟส 3: Dissonant Requiem — ใช้ "ส้อมเสียงยักษ์" กลางลาน สร้างม่านกันคลื่น!');
        addChatLog('🎭 <b>Aurelius:</b> "ถ้าเจ้าไม่ยอมร้อง... ข้าจะเป็นเสียงนั้นเอง!" <i>(ร่างเริ่มแตกเป็นสะเก็ดผลึก)</i>', '#fde68a');
        boss.fork = { x: 12.5, y: 15.5 }; boss.collapse = null;
        boss.shockAt = boss.t + 3;
      }
    }
    const P = { x: player.x, y: player.y };
    // Sonic Slash (ทุกเฟส): เส้นเตือน 0.9 วิ
    if (boss.t >= boss.nextSlash) {
      boss.nextSlash = boss.t + (boss.phase === 1 ? 3.2 : 4.2);
      const ang = Math.atan2(P.y - a.y, P.x - a.x);
      boss.slash = { x: a.x, y: a.y, ang, t: 0 };
    }
    if (boss.slash) {
      boss.slash.t += dt;
      if (boss.slash.t >= 0.9 && !boss.slash.done) {
        boss.slash.done = true; AST.tone(1600, 0.25, 'sawtooth', 0.05, 0, 400);
        const s = boss.slash; const dx = P.x - s.x, dy = P.y - s.y;
        const along = dx * Math.cos(s.ang) + dy * Math.sin(s.ang); const perp = Math.abs(-dx * Math.sin(s.ang) + dy * Math.cos(s.ang));
        if (along > 0 && along < 10 && perp < 0.7) hurt(0.18, '⚔️ Sonic Slash');
      }
      if (boss.slash.t > 1.2) boss.slash = null;
    }
    if (boss.phase === 1 && boss.t >= boss.nextRing) {
      boss.nextRing = boss.t + 6; boss.rings.push({ x: a.x, y: a.y, r: 0, hit: false }); AST.tone(98, 0.8, 'triangle', 0.08);
    }
    boss.rings.forEach((g) => {
      const before = g.r; g.r += dt * 6;
      const d = Math.hypot(P.x - g.x, P.y - g.y);
      if (!g.hit && d >= before - 0.3 && d < g.r + 0.3) { g.hit = true; hurt(0.1, '🔔 Hammer Ring'); }
    });
    boss.rings = boss.rings.filter((g) => g.r < 11);

    if (boss.phase === 2) {
      boss.beamAng += dt * 0.9;
      boss.beamTick -= dt;
      const dx = P.x - a.x, dy = P.y - a.y;
      const along = dx * Math.cos(boss.beamAng) + dy * Math.sin(boss.beamAng); const perp = Math.abs(-dx * Math.sin(boss.beamAng) + dy * Math.cos(boss.beamAng));
      if (along > 0 && along < 11 && perp < 0.55 && boss.beamTick <= 0) { boss.beamTick = 0.5; hurt(0.06, '✨ Frequency Laser', '#fde047'); }
      if (boss.t >= boss.nextCollapse && !boss.collapse) {
        const safe = [];
        for (let i = 0; i < 6; i++) safe.push({ x: 12.5 + Math.cos(i * 1.047 + boss.t) * 4.5, y: 12.5 + Math.sin(i * 1.047 + boss.t) * 4.5 });
        boss.collapse = { t: 0, safe };
        showBanner('⚠️ พื้นกำลังถล่ม! ยืนบนแผ่นหินสีฟ้า');
      }
      if (boss.collapse) {
        boss.collapse.t += dt;
        if (boss.collapse.t >= 2.5 && !boss.collapse.done) {
          boss.collapse.done = true;
          const ok = boss.collapse.safe.some((s) => Math.hypot(P.x - s.x, P.y - s.y) < 0.9);
          if (!ok) hurt(0.35, '🕳️ พื้นถล่ม'); else spawnFloatingText('✅ ปลอดภัย', P.x, P.y - 0.4, '#86efac', 13);
        }
        if (boss.collapse.t > 3) { boss.collapse = null; boss.nextCollapse = boss.t + 9; }
      }
    }
    if (boss.phase === 3) {
      if (boss.t >= boss.shockAt - 1.5 && !boss.shockWarn) { boss.shockWarn = true; showBanner('⚠️ คลื่นสั่นสะเทือนกำลังมา! ไปยืนใกล้ส้อมเสียงยักษ์'); AST.tone(80, 1.5, 'sawtooth', 0.06, 0, 200); }
      if (boss.t >= boss.shockAt) {
        boss.shockAt = boss.t + 6; boss.shockWarn = false;
        D.shock = { t: 0 };
        const shielded = boss.fork && Math.hypot(P.x - boss.fork.x, P.y - boss.fork.y) < 1.8;
        hurt(shielded ? 0.09 : 0.45, shielded ? '🛡️ ม่านเสียงป้องกัน' : '💥 Dissonant Shockwave', shielded ? '#86efac' : '#f87171');
        boss.exposedUntil = performance.now() + 3000;
        spawnFloatingText('💎 หัวใจผลึกเปิดออก! ดาเมจ x2', a.x, a.y - 1, '#fde68a', 15, true);
      }
    }
  }

  // ---------------------------------------------------------------- DRAW HOOKS
  const _origDrawFx = window.drawSkillEffects;
  window.drawSkillEffects = function (time) {
    _origDrawFx.apply(this, arguments);
    try { drawWorld(time); } catch (e) {}
  };
  const W = (x, y) => worldToScreen(x, y);
  const ell = (x, y, rx, fill, stroke, lw = 2) => {
    const s = W(x, y); ctx.beginPath(); ctx.ellipse(s.x, s.y, rx * TILE_W * 0.5, rx * TILE_H * 0.5, 0, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  };
  function drawWorld(time) {
    const map = MAPS[currentMapId]; if (!map) return;
    ctx.save();
    monsters.forEach((m) => { if (m.typeId === 'miaCryingBell' && m._ring) ell(m.x, m.y, m._ring, null, `rgba(249,168,212,${1 - m._ring / 4})`, 3); });
    if (map.tower) {
      // เงาเสียง (แสดงเด่นเมื่อใกล้ถึงเวลา)
      if (currentMapId !== 'bell_4') {
        const left = D.chimeAt - performance.now();
        const alpha = left < 5000 ? 0.35 + 0.2 * Math.sin(time * 0.02) : 0.1;
        const c = map.size / 2;
        (map.props || []).filter((p) => p.type === 'baffle').forEach((p) => {
          const dx = p.x - c, dy = p.y - c, dl = Math.hypot(dx, dy) || 1;
          ell(p.x + dx / dl * 1.1, p.y + dy / dl * 1.1, 1.1, `rgba(74,222,128,${alpha})`, null);
        });
      }
      if (D.shock) ell(map.size / 2, map.size / 2, D.shock.t * 16, null, `rgba(165,180,252,${1 - D.shock.t / 1.2})`, 6);
      if (currentMapId === 'bell_2') D.vents.forEach((v) => {
        const p = ((performance.now() / 1000 + v.ph) % 2);
        ell(v.x, v.y, 0.55, v.active ? 'rgba(254,215,170,.75)' : `rgba(234,88,12,${0.15 + p * 0.2})`, '#7c2d12', 1.5);
        if (v.active) { const s = W(v.x, v.y); ctx.fillStyle = 'rgba(241,245,249,.55)'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(s.x + Math.sin(time * 0.01 + i) * 6, s.y - 12 - i * 12 - (time * 0.05 % 12), 7 + i * 2, 0, 7); ctx.fill(); } }
      });
      if (currentMapId === 'bell_4' && boss.phase > 0) {
        const a = monsters.find((m) => m.typeId === 'aurelius');
        if (boss.slash) {
          const s = boss.slash; const p0 = W(s.x, s.y), p1 = W(s.x + Math.cos(s.ang) * 10, s.y + Math.sin(s.ang) * 10);
          ctx.strokeStyle = s.t < 0.9 ? `rgba(248,113,113,${0.25 + s.t * 0.5})` : 'rgba(255,255,255,.95)'; ctx.lineWidth = s.t < 0.9 ? 18 : 10; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(p0.x, p0.y); ctx.lineTo(p1.x, p1.y); ctx.stroke();
        }
        boss.rings.forEach((g) => ell(g.x, g.y, g.r, null, 'rgba(253,224,71,.8)', 5));
        if (boss.phase === 2 && a) {
          const p0 = W(a.x, a.y), p1 = W(a.x + Math.cos(boss.beamAng) * 11, a.y + Math.sin(boss.beamAng) * 11);
          ctx.strokeStyle = 'rgba(253,224,71,.85)'; ctx.lineWidth = 9; ctx.shadowColor = '#fde047'; ctx.shadowBlur = 16;
          ctx.beginPath(); ctx.moveTo(p0.x, p0.y - 40); ctx.lineTo(p1.x, p1.y); ctx.stroke(); ctx.shadowBlur = 0;
        }
        if (boss.collapse) {
          ell(12.5, 12.5, 11, `rgba(0,0,0,${Math.min(0.5, boss.collapse.t / 5)})`, null);
          boss.collapse.safe.forEach((s) => ell(s.x, s.y, 0.9, 'rgba(56,189,248,.55)', '#7dd3fc', 2));
        }
        if (boss.fork) { ell(boss.fork.x, boss.fork.y, 1.8, 'rgba(134,239,172,.12)', 'rgba(134,239,172,.6)', 2); }
        if (a && boss.exposedUntil > performance.now()) ell(a.x, a.y, 1.6, 'rgba(250,204,21,.2)', '#fde047', 3);
      }
    }
    ctx.restore();
  }

  const _origDrawProp = window.drawProp;
  window.drawProp = function (p, time) {
    if (p.type === 'baffle' || p.type === 'bellSmall' || p.type === 'grandBell') return drawTowerProp(p, time);
    return _origDrawProp.apply(this, arguments);
  };
  function drawTowerProp(p, time) {
    const s = W(p.x, p.y);
    ctx.save();
    if (p.type === 'baffle') {
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(s.x, s.y, 20, 10, 0, 0, 7); ctx.fill();
      const g = ctx.createLinearGradient(s.x - 14, 0, s.x + 14, 0); g.addColorStop(0, '#78716c'); g.addColorStop(0.5, '#d6d3d1'); g.addColorStop(1, '#57534e');
      ctx.fillStyle = g; ctx.strokeStyle = '#292524'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(s.x - 14, s.y - 70, 28, 70, 6); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(41,37,36,.45)';
      for (let i = 1; i < 6; i++) { ctx.beginPath(); ctx.moveTo(s.x - 14, s.y - i * 12); ctx.lineTo(s.x + 14, s.y - i * 12 + 3); ctx.stroke(); }
      ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#86efac'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2.5;
      ctx.strokeText('เสาซับเสียง', s.x, s.y + 12); ctx.fillText('เสาซับเสียง', s.x, s.y + 12);
    } else if (p.type === 'bellSmall' || p.type === 'grandBell') {
      const k = p.type === 'grandBell' ? 2.4 : 1;
      const sw = Math.sin(time * 0.002) * 0.05;
      ctx.translate(s.x, s.y - 60 * k); ctx.rotate(sw);
      const g = ctx.createLinearGradient(-30 * k, 0, 30 * k, 0); g.addColorStop(0, '#78350f'); g.addColorStop(0.5, '#fbbf24'); g.addColorStop(1, '#92400e');
      ctx.fillStyle = g; ctx.strokeStyle = '#451a03'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-10 * k, -26 * k); ctx.quadraticCurveTo(-14 * k, 4 * k, -30 * k, 22 * k); ctx.lineTo(30 * k, 22 * k); ctx.quadraticCurveTo(14 * k, 4 * k, 10 * k, -26 * k); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#451a03'; ctx.beginPath(); ctx.arc(0, 22 * k, 6 * k, 0, 7); ctx.fill();
      if (p.type === 'grandBell') { ctx.fillStyle = 'rgba(253,224,71,.15)'; ctx.beginPath(); ctx.arc(0, 0, 70, 0, 7); ctx.fill(); }
    }
    ctx.restore();
  }

  // โมเดลมอนสเตอร์ใหม่
  const _origDrawMob = window.drawMonsterModel;
  const MY_MODELS = { thrall: 1, automaton: 1, aurelius: 1, cryingBell: 1 };
  window.drawMonsterModel = function (m, time) {
    if (!MY_MODELS[m.modelType]) return _origDrawMob.apply(this, arguments);
    const s0 = W(m.x, m.y); const x = s0.x + (m.recoilOffsetX || 0); const y0 = s0.y + (m.recoilOffsetY || 0);
    const by = y0 - (m.frozenTimer > 0 ? 0 : Math.abs(Math.sin(m.bouncePhase || 0)) * 3);
    const t = time * 0.004;
    ctx.save();
    if (m.flashFrames > 0) { m.flashFrames--; ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(x, by - m.size * 0.8, m.size * 1.1, 0, 7); ctx.fill(); }
    if (player.targetMonster === m) { ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 2.6; ctx.beginPath(); ctx.ellipse(x, y0, m.size + 12, (m.size + 12) / 2, 0, 0, 7); ctx.stroke(); }
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.beginPath(); ctx.ellipse(x, y0, m.size, m.size / 2, 0, 0, 7); ctx.fill();
    const ol = '#1e1b2e'; ctx.strokeStyle = ol; ctx.lineWidth = 1.6;
    if (m.modelType === 'thrall') {
      ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.moveTo(x - 14, by); ctx.lineTo(x - 9, by - 40); ctx.lineTo(x + 9, by - 40); ctx.lineTo(x + 14, by); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x - 9, by - 34); ctx.lineTo(x - 22, by - 26 + Math.sin(t * 6) * 4); ctx.moveTo(x + 9, by - 34); ctx.lineTo(x + 22, by - 28 - Math.sin(t * 6) * 4); ctx.stroke();
      ctx.strokeStyle = ol; ctx.lineWidth = 1.6; ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.arc(x, by - 48, 9, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#b45309'; ctx.beginPath(); ctx.moveTo(x - 6, by - 46); ctx.lineTo(x, by - 36); ctx.lineTo(x + 6, by - 46); ctx.closePath(); ctx.fill(); // ลำโพงทองเหลืองแทนปาก
      ctx.fillStyle = '#a5b4fc'; ctx.beginPath(); ctx.arc(x - 3, by - 51, 1.8, 0, 7); ctx.arc(x + 3, by - 51, 1.8, 0, 7); ctx.fill();
    } else if (m.modelType === 'automaton') {
      ctx.fillStyle = '#92400e'; ctx.beginPath(); ctx.roundRect(x - 13, by - 44, 26, 40, 6); ctx.fill(); ctx.stroke();
      for (let i = 0; i < 4; i++) { ctx.fillStyle = '#fbbf24'; ctx.fillRect(x - 11 + i * 6, by - 64 - (i % 2) * 6, 4, 22 + (i % 2) * 6); } // ท่อออร์แกน
      ctx.fillStyle = 'rgba(186,230,253,.55)'; ctx.beginPath(); ctx.roundRect(x - 8, by - 38, 16, 18, 8); ctx.fill(); ctx.stroke(); // โลงแก้ว
      ctx.fillStyle = '#f1f5f9'; ctx.beginPath(); ctx.arc(x, by - 31, 3.5, 0, 7); ctx.fill();
      ctx.fillStyle = `rgba(253,224,71,${0.4 + 0.3 * Math.sin(t * 5)})`; ctx.beginPath(); ctx.arc(x, by - 12, 4, 0, 7); ctx.fill();
    } else if (m.modelType === 'aurelius') {
      const sw = Math.sin(t * 1.5) * 6;
      ctx.strokeStyle = '#a16207'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, by - 130); ctx.lineTo(x + sw * 0.3, by - 95); ctx.stroke(); // โซ่ยึด
      ctx.save(); ctx.translate(x + sw * 0.3, by - 64); ctx.rotate(sw * 0.01);
      const g = ctx.createLinearGradient(-28, 0, 28, 0); g.addColorStop(0, '#78350f'); g.addColorStop(0.5, '#fde047'); g.addColorStop(1, '#92400e');
      ctx.fillStyle = '#e5e7eb'; ctx.strokeStyle = ol; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-22, -30); ctx.lineTo(22, -30); ctx.lineTo(30, 44); ctx.lineTo(-30, 44); ctx.closePath(); ctx.fill(); ctx.stroke(); // อาภรณ์
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, -40, 15, 0, 7); ctx.fill(); ctx.stroke(); // หน้ากากทอง
      ctx.fillStyle = '#451a03'; ctx.beginPath(); ctx.arc(-5, -43, 2, 0, 7); ctx.arc(5, -43, 2, 0, 7); ctx.fill();
      ctx.strokeStyle = '#451a03'; ctx.beginPath(); ctx.arc(0, -38, 6, 0.2, Math.PI - 0.2); ctx.stroke(); // ยิ้มน้ำตาไหล
      ctx.fillStyle = '#38bdf8'; ctx.fillRect(-6, -40, 1.5, 6); ctx.fillRect(4.5, -40, 1.5, 6);
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(-22, -20); ctx.lineTo(-50, 10 + sw); ctx.moveTo(22, -20); ctx.lineTo(50, 10 - sw); ctx.stroke(); // บาตองเหล็ก
      ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(-50, 10 + sw, 4, 0, 7); ctx.arc(50, 10 - sw, 4, 0, 7); ctx.fill();
      ctx.fillStyle = g; ctx.strokeStyle = ol; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(0, 54, 12, 0, 7); ctx.fill(); ctx.stroke(); // ลูกตุ้มระฆัง
      ctx.restore();
    } else if (m.modelType === 'cryingBell') {
      ctx.strokeStyle = '#e7e5e4'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x - 6, by); ctx.lineTo(x - 4, by - 18); ctx.moveTo(x + 6, by); ctx.lineTo(x + 4, by - 18); ctx.stroke();
      for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x - 12, by - 22 - i * 6); ctx.quadraticCurveTo(x, by - 26 - i * 6, x + 12, by - 22 - i * 6); ctx.stroke(); }
      const g = ctx.createLinearGradient(x - 10, 0, x + 10, 0); g.addColorStop(0, '#78350f'); g.addColorStop(0.5, '#fbbf24'); g.addColorStop(1, '#92400e');
      ctx.fillStyle = g; ctx.strokeStyle = ol; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x - 4, by - 42); ctx.quadraticCurveTo(x - 6, by - 30, x - 10, by - 24); ctx.lineTo(x + 10, by - 24); ctx.quadraticCurveTo(x + 6, by - 30, x + 4, by - 42); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = 'rgba(103,232,249,.7)'; ctx.beginPath(); ctx.moveTo(x - 8, by - 50); ctx.lineTo(x - 2, by - 62); ctx.lineTo(x + 4, by - 50); ctx.lineTo(x + 9, by - 58); ctx.lineTo(x + 8, by - 46); ctx.closePath(); ctx.fill(); // ผลึก
      ctx.fillStyle = '#f5f5f4'; ctx.beginPath(); ctx.arc(x, by - 48, 8, 0, 7); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0ea5e9'; ctx.beginPath(); ctx.arc(x - 3, by - 49, 1.6, 0, 7); ctx.arc(x + 3, by - 49, 1.6, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(14,165,233,.8)'; ctx.fillRect(x - 3.5, by - 47, 1, 5); ctx.fillRect(x + 2.5, by - 47, 1, 5);
    }
    const barW = m.mvp ? 70 : 46; const hp = Math.max(0, m.hp / m.maxHp);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(x - barW / 2, y0 + 6, barW, 6);
    ctx.fillStyle = m.mvp ? '#f59e0b' : '#22c55e'; ctx.fillRect(x - barW / 2 + 1, y0 + 7, (barW - 2) * hp, 4);
    ctx.font = m.mvp ? 'bold 12px sans-serif' : '10.5px sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = m.mvp ? '#fde047' : '#f8fafc'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2.8;
    ctx.strokeText(m.name, x, y0 + 22); ctx.fillText(m.name, x, y0 + 22);
    ctx.restore();
  };

  // ---------------------------------------------------------------- QUEST TRACKER / LOG / LORE
  const tracker = document.createElement('div'); tracker.id = 'astTracker'; document.body.appendChild(tracker);
  const chime = document.createElement('div'); chime.id = 'astChime'; chime.hidden = true; document.body.appendChild(chime);
  function objective() {
    const out = [];
    if (S.mq === 0) out.push('📜 คุยกับ <b>Sister Lyra</b> ที่เมือง Promilia');
    else if (S.mq === 1) out.push(`🔔 ชิ้นส่วนบทเพลง ${[S.frag.root, S.frag.third, S.frag.fifth].filter(Boolean).length}/3${fragsDone() ? ' → กลับไปหา Lyra' : ''}`);
    else if (S.mq === 2) {
      const f = currentMapId;
      out.push(f === 'bell_1' ? (AST.invCount('tuningKeyC') ? '🔔 ขึ้นลิฟต์ (ขวา) ไปชั้น 2' : '🗝️ หา Tuning Key: C จากร่างกิลเลียด') : f === 'bell_2' ? '♨️ หลบไอน้ำ แล้วไปชั้น 3 (ขวา)' : f === 'bell_3' ? (S.triTone ? '🎼 ขึ้นยอดหอ (ขวา)' : '🎼 เคาะส้อมเสียงเรียง ต่ำ→กลาง→สูง') : f === 'bell_4' ? '⚔️ ปราบ High Patriarch Aurelius' : '🔔 เข้าหอระฆัง (ประตูกลางเมือง)');
    } else if (S.mq === 3) out.push('⚖️ ตัดสินชะตากรรมของ Grand Bell');
    else if (S.ending) out.push(`🏆 จบ: ${ENDINGS[S.ending].name}`);
    if (S.sq === 0 && S.mq >= 1) out.push('⛏️ (รอง) Thomas ที่หุบเขาทองต้องการความช่วยเหลือ');
    else if (S.sq === 1) out.push(`⛏️ ลงเหมือง: ${S.sqKills}/5 (หุบเขาทอง)`);
    else if (S.sq === 3) out.push('🔔 สงบเสียงร้องของ Mia');
    return out;
  }
  function updateTracker() {
    const o = objective();
    tracker.innerHTML = `<div class="ast-tr-h">🗒️ เควส${S.title ? ` · <span style="color:#fde68a">${esc(S.title)}</span>` : ''}</div>` + o.map((x) => `<div>${x}</div>`).join('');
    tracker.hidden = !o.length;
  }
  AST.updateTracker = updateTracker;
  tracker.onclick = () => AST.openQuestLog();

  AST.openQuestLog = function () {
    const st = (b) => (b ? '✅' : '⬜');
    openModal('🗒️ บันทึกเควส', `<div class="ast-panel">
      <div class="ast-row" style="flex-direction:column;align-items:stretch"><b style="color:#fde68a">เควสหลัก: The Lost Resonant Hymn</b>
        <div class="ast-sub">${st(S.mq >= 1)} รับเควสจาก Sister Lyra<br>${st(S.frag.root)} Root — ป่าดาวตก · ${st(S.frag.third)} Third — โบราณสถาน · ${st(S.frag.fifth)} Fifth — ทะเลดวงดาว<br>
        ${st(S.mq >= 2)} เปิดหอระฆัง · ${st(AST.invCount('tuningKeyC') > 0 || S.mq >= 3)} Tuning Key: C · ${st(S.triTone)} Tri-Tone Seal · ${st(S.mq >= 3)} ปราบ Aurelius · ${st(!!S.ending)} ฉากจบ${S.ending ? `: <b>${ENDINGS[S.ending].name}</b>` : ''}</div></div>
      <div class="ast-row" style="flex-direction:column;align-items:stretch"><b style="color:#c084fc">เควสรอง: The Bellmaker's Lament</b>
        <div class="ast-sub">${st(S.sq >= 1)} รับเควสจาก Thomas (หุบเขาทอง) · ${st(S.sq >= 2)} ลงเหมือง (${Math.min(5, S.sqKills)}/5) · ${st(S.sq >= 3)} พบบันทึกเปื้อนเลือด · ${st(S.sq >= 4)} ตัดสินใจ${S.sqEnd ? `: <b>${{ sever: 'Sever the Chord', cleanse: 'Harmonic Cleansing', expose: 'Expose the Guilt', lost: 'ระฆังระเบิด' }[S.sqEnd]}</b>` : ''}</div></div>
      <div style="display:flex;gap:6px;flex-wrap:wrap"><button class="ro-btn" onclick="TALK_board()">📋 ภารกิจรายวัน</button><button class="ro-btn" onclick="AST.openLore()">📜 World Bible</button>${S.mq >= 2 ? '<button class="ro-btn gold" onclick="closeModal();AST.enterTower()">🔔 วาร์ปหอระฆัง</button>' : ''}</div></div>`);
  };
  window.TALK_board = () => TALK.board();

  AST.openLore = function (section) {
    const sec = (id, title, body) => `<details ${section === id || (!section && id === 'cosmo') ? 'open' : ''} class="ast-lore"><summary>${title}</summary><div>${body}</div></details>`;
    openModal('📜 World Bible: Aethelgard — The Shattered Resonance', `<div class="ast-panel">${(window.AST_ASSETS || {}).keyart ? `<img src="${window.AST_ASSETS.keyart}" alt="" style="width:100%;border-radius:10px;margin-bottom:8px;display:block">` : ''}
      ${sec('cosmo', '🌌 ปฐมกำเนิด (Cosmology)', 'โลก <b>เอเธลการ์ด</b> เกิดจากซากบรรพกาลของสิ่งมีชีวิตระดับจักรวาล <b>"เอเวียม" (Aevum)</b> เมื่อเอเวียมดับสูญ ร่างกายกลายเป็นเปลือกโลก กระดูกกลายเป็นเทือกเขาแร่ผลึกขาว และเลือดกลั่นตัวเป็นพลังงานที่เรียกว่า <b>ไอเคอร์ (Ichor)</b><br>สัจธรรมสูงสุด: <b>"สสารและวิญญาณคือคลื่นเสียง"</b> — สิ่งที่ประสานกับความถี่ของโลกจะคงรูป สิ่งที่เพี้ยนจะบิดเบี้ยวและพังทลาย')}
      ${sec('arcana', '🎼 เวทมนตร์และเทคโนโลยี', '<b>Resonant Harmonics:</b> ผู้ใช้เวท (Harmonizer) ใช้ส้อมเสียง ขลุ่ยผลึก หรือสายฮาร์ปโลหะสร้างคลื่นความถี่ — ความถี่สั้นเร่งความร้อน (ไฟ) ความถี่ซ่อมแซมโครงสร้างเซลล์ (รักษา)<br><b>Chime-Punk:</b> เครื่องจักรขับด้วยห้องสะท้อนเสียง (Harmonic Chambers) และผลึกเสียง (Reson-Cores)')}
      ${sec('history', '⏳ ประวัติศาสตร์', '<b>The Great Octave</b> — ทุกชีวิตสื่อสารผ่านเจตจำนงโดยไม่ต้องมีภาษา<br><b>ปีที่ 0: The Shattered Chord</b> — จักรวรรดิพยายามสร้าง "บทเพลงสั่งฟ้า" แกนผลึกโลกแตก เกิดคลื่นรบกวนถาวร (The Cacophony)<br><b>ปีที่ 1–250: The Era of Tuning</b> — ผู้รอดชีวิตค้นพบศาสตร์การตีโลหะปรับเสียง สามขั้วอำนาจก่อตั้ง<br><b>ปีที่ 312: The Present Drone</b> — คลื่นรบกวนทรงพลังขึ้น เกิดโรค "หูบอดวิญญาณ" (Soul-Deafness)')}
      ${sec('factions', '⚖️ สามขั้วอำนาจ', '<b>นิกายสัตยประฆัง (Brass Bell Orthodoxy)</b> — เชื่อว่ามนุษย์ต้องถูก "ปรับเทียบใหม่" ควบคุมเมืองลอยฟ้า กำลังสร้างหอระฆังจักรพรรดิ<br><b>เผ่านิรันดรใต้พิภพ (Chitin-Bound)</b> — ปฏิเสธกลไก ฝังผลึกไว้ตามผิวหนังเพื่อฟังเสียงจากแกนโลก<br><b>สมาพันธ์คนไร้คลื่น (Dissonant Drifters)</b> — เกิดมาภูมิคุ้มกันต่อเวทมนตร์ ใช้อาวุธความเงียบเพื่ออยู่รอด')}
      ${sec('tuning', '🔨 ทำไมต้องตีบวก? (Ludonarrative)', '<b>Dull Iron (+0):</b> โครงสร้างอะตอมยังสะเปะสะปะ แรงสะท้อนย้อนกลับเมื่อฟัน<br><b>+1 ถึง +10 — Acoustic Realignment:</b> ช่างใช้ค้อนเคาะเป็นจังหวะให้ผลึกโมเลกุลสั่นด้วยความถี่เดียว ใบดาบจะส่งเสียงฮึ่ม (Harmonic Hum) ตลอดเวลา<br><b>ทำไมถึงแตก? (Dissonant Fracture):</b> ยิ่งบริสุทธิ์ ความตึงยิ่งสูง เคาะพลาดเสี้ยววินาที ความถี่ขัดแย้งจะสะท้อนกลับทำให้โลหะแตก<br><b>วัสดุ:</b> 🔹 Resonite Shard (ตะกอนไอเคอร์) → 🔷 Pure Reson-Crystal (ฟอสซิลกระดูกเทพ) → 🎵 Singing Core (หัวใจที่ยังเต้น)')}
      ${sec('monsters', '👹 มอนสเตอร์และความตาย', '<b>Echo-Hollows:</b> เมื่อสิ่งมีชีวิตตายด้วยความกลัว คลื่นสติจะวนลูปซ้ำ ดึงดูดซากกระดูก เศษเหล็ก และผลึก ก่อเป็นสัตว์ประหลาด — เมื่อกำจัด คลื่นจะแตก ปลดปล่อยเศษโลหะ (เงิน) และผลึกบริสุทธิ์ (ของดรอป)<br><b>Harmonic Anchors:</b> วิญญาณผู้เล่นถูกดึงกลับไปยังเสาจูนวิญญาณที่ใกล้ที่สุด<br><b>Expanding the Octave:</b> EXP คือ "เศษเสี้ยวเสียงสะท้อน" — STR=Resonance, AGI=Pitch, VIT=Timbre, INT=Harmony')}
    </div>`);
  };

  // ---------------------------------------------------------------- CSS + boot
  const css = document.createElement('style');
  css.textContent = `
  #astDialog{position:fixed;left:50%;bottom:86px;transform:translateX(-50%);width:min(640px,calc(100vw - 24px));z-index:60;display:flex;gap:12px;padding:12px 14px;background:rgba(13,17,27,.94);backdrop-filter:blur(12px);border:1px solid rgba(250,204,21,.35);border-radius:14px;box-shadow:0 14px 40px rgba(0,0,0,.65);color:#e5e7eb;font:13px/1.55 'Sarabun','Segoe UI',sans-serif;animation:astDlgIn .25s ease-out}
  #astDialog[hidden]{display:none}
  @keyframes astDlgIn{from{opacity:0;transform:translate(-50%,10px)}to{opacity:1;transform:translate(-50%,0)}}
  .ast-dlg-por.img{width:96px;height:96px;padding:0;overflow:hidden;border:1px solid rgba(250,204,21,.45);box-shadow:0 0 18px rgba(250,204,21,.18)}
  .ast-dlg-por img{width:100%;height:100%;object-fit:cover;display:block}
  .ast-dlg-por{font-size:42px;width:60px;height:60px;display:flex;align-items:center;justify-content:center;background:rgba(255,255,255,.05);border-radius:12px;flex:none}
  .ast-dlg-main{flex:1;min-width:0}
  .ast-dlg-who{font:700 13px 'Cinzel','Sarabun',serif;color:#fde68a;margin-bottom:3px}
  .ast-dlg-text{color:#e5e7eb}
  .ast-dlg-text i{color:#cbd5e1}
  .ast-dlg-ch{display:flex;flex-wrap:wrap;gap:6px;margin-top:9px;align-items:center}
  .ast-dlg-x{position:absolute;top:6px;right:8px;background:none;border:0;color:#94a3b8;cursor:pointer;font-size:14px}
  .ast-dlg-timer{font:800 12px sans-serif;color:#f87171;margin-left:auto}
  #astTracker{position:fixed;right:12px;top:222px;z-index:25;max-width:250px;padding:7px 10px;background:rgba(13,17,27,.78);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.12);border-left:3px solid #fde047;border-radius:10px;color:#e5e7eb;font:11px/1.5 'Sarabun',sans-serif;cursor:pointer}
  #astTracker[hidden]{display:none}
  body:has(#invWin:not(.hidden)) #astTracker{display:none}
  .ast-tr-h{font-weight:800;color:#94a3b8;font-size:10px;letter-spacing:.05em;margin-bottom:2px}
  #astChime{position:fixed;left:50%;top:112px;transform:translateX(-50%);z-index:26;padding:4px 14px;border-radius:20px;background:rgba(30,27,46,.88);border:1px solid rgba(165,180,252,.5);color:#c7d2fe;font:700 12px 'Sarabun',sans-serif;pointer-events:none}
  #astChime.warn{background:rgba(127,29,29,.9);border-color:#f87171;color:#fecaca;animation:astBlink .5s infinite alternate}
  #astChime[hidden]{display:none}
  @keyframes astBlink{to{filter:brightness(1.4)}}
  .ast-lore{background:rgba(15,23,42,.85);border:1px solid rgba(255,255,255,.1);border-radius:8px;margin-bottom:6px;padding:6px 10px;color:#e5e7eb}
  .ast-lore summary{cursor:pointer;font-weight:800;color:#fde68a}
  .ast-lore div{font-size:11.5px;line-height:1.6;margin-top:6px}
  @media (max-width:700px){#astTracker{top:auto;bottom:120px;right:8px;max-width:200px}}
  `;
  document.head.appendChild(css);

  // เพิ่มปุ่มวาร์ปหอระฆังในรายชื่อวาร์ปมินิแมป
  const boot = () => {
    const list = document.querySelector('#minimapWin .map-grid-btns');
    if (list && !$('astTowerWarp')) {
      const b = document.createElement('button'); b.id = 'astTowerWarp'; b.className = 'ro-btn gold'; b.textContent = '🔔 หอระฆัง (Lv.70+)';
      b.onclick = () => AST.enterTower(); list.appendChild(b);
    }
    updateTracker();
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else setTimeout(boot, 0);
})();
