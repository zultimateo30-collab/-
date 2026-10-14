// ============================================================================
// ASTERFALL EXPANSION — PART 1: SYSTEMS (ตามคู่มือระบบและเศรษฐศาสตร์เกม) + UI
// โหลดหลังสคริปต์หลัก ใช้ตัวแปร/ฟังก์ชัน global ของเกมเดิม
// ============================================================================
(function () {
  'use strict';
  const AST = (window.AST = window.AST || {});

  // ---------------------------------------------------------------- utils
  const $ = (id) => document.getElementById(id);
  const esc = (t) => String(t == null ? '' : t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n) => Math.floor(n).toLocaleString();
  const rand = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const todayKey = () => new Date().toISOString().slice(0, 10);
  AST.esc = esc; AST.fmt = fmt; AST.rand = rand; AST.todayKey = todayKey;

  // ---- สถานะเสริม (เควส ธง รายวัน) เก็บแยกคีย์ ----
  const EXP_KEY = 'ASTERFALL_EXP_V1';
  let S = {};
  try { S = JSON.parse(localStorage.getItem(EXP_KEY) || '{}') || {}; } catch (e) { S = {}; }
  AST.S = S;
  AST.saveExp = function () { try { localStorage.setItem(EXP_KEY, JSON.stringify(S)); } catch (e) {} };
  const _origSave = window.saveGameProgress;
  if (typeof _origSave === 'function') {
    window.saveGameProgress = function () { const r = _origSave.apply(this, arguments); AST.saveExp(); return r; };
  }
  setInterval(AST.saveExp, 15000);

  // ---- เสียงสังเคราะห์เล็ก ๆ (ใช้หลังผู้เล่นคลิกแล้วเท่านั้น) ----
  let actx = null;
  function audio() { try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume(); } catch (e) { actx = null; } return actx; }
  AST.tone = function (freq, dur = 0.25, type = 'sine', vol = 0.08, delay = 0, slideTo = null) {
    const a = audio(); if (!a) return;
    try {
      const t0 = a.currentTime + delay;
      const o = a.createOscillator(), g = a.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t0);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + dur + 0.05);
    } catch (e) {}
  };
  AST.chord = (freqs, dur = 0.9, type = 'triangle', vol = 0.06) => freqs.forEach((f, i) => AST.tone(f, dur, type, vol, i * 0.02));
  AST.clang = () => { AST.tone(880, 0.18, 'square', 0.05); AST.tone(1320, 0.25, 'triangle', 0.05, 0.005); AST.tone(220, 0.12, 'sawtooth', 0.04); };
  AST.crack = () => { AST.tone(1800, 0.08, 'sawtooth', 0.06, 0, 300); AST.tone(140, 0.4, 'square', 0.05, 0.05, 60); };

  // ---------------------------------------------------------------- items
  const NEW_ITEMS = {
    matResonite: { name: 'Resonite Shard (เรโซไนต์)', icon: '🔹', type: 'etc', price: 200, desc: 'ตะกอนไอเคอร์ความถี่ต่ำ วัสดุตีบวก +1 ถึง +3 (ระดับ Iron)' },
    matResonCrystal: { name: 'Pure Reson-Crystal', icon: '🔷', type: 'etc', price: 900, desc: 'ผลึกฟอสซิลมหาเทพเอเวียม วัสดุตีบวก +4 ถึง +6 (ระดับ Mithril)' },
    matSingingCore: { name: 'Singing Core of the Primordial', icon: '🎵', type: 'etc', price: 4000, desc: 'แกนหัวใจที่ยังส่งเสียงโน้ตสมบูรณ์ วัสดุตีบวก +7 ถึง +10 (ระดับ Adamant)' },
    protectScroll: { name: 'Protection Scroll', icon: '📜', type: 'etc', price: 15000, desc: 'กันอุปกรณ์แตกเมื่อตีบวก +9/+10 ล้มเหลว (แต่ระดับจะกลับเป็น +0)' },
    astralDust: { name: 'Astral Dust', icon: '✨', type: 'etc', price: 600, desc: 'ผงดาราจากการย่อยอุปกรณ์ Epic/Legendary ใช้รีโรลออปชันย่อย' },
    dustCreation: { name: 'Dust of Creation', icon: '🌫️', type: 'etc', price: 2000, desc: 'เศษที่เหลือเมื่ออุปกรณ์แตกจากการตีบวก' }
  };
  Object.keys(NEW_ITEMS).forEach((k) => { ITEMS_DB[k] = Object.assign({ id: k }, NEW_ITEMS[k]); });

  // ---------------------------------------------------------------- refine table (Seed Data)
  // ข้อขัดแย้งในเอกสาร: ตาราง +10 = 1,000,000 แต่ Seed Data = 100,000 → ใช้ค่าตาราง (เรียงขึ้นต่อเนื่อง)
  const REFINE_TIERS = [
    null,
    { rate: 1.00, fail: 'NONE', gold: 1000, mat: 'matResonite', qty: 1 },
    { rate: 1.00, fail: 'NONE', gold: 2500, mat: 'matResonite', qty: 2 },
    { rate: 1.00, fail: 'NONE', gold: 5000, mat: 'matResonite', qty: 4 },
    { rate: 0.80, fail: 'NONE', gold: 12000, mat: 'matResonCrystal', qty: 2 },
    { rate: 0.65, fail: 'NONE', gold: 25000, mat: 'matResonCrystal', qty: 4 },
    { rate: 0.50, fail: 'DOWNGRADE_1', gold: 50000, mat: 'matResonCrystal', qty: 8 },
    { rate: 0.35, fail: 'DOWNGRADE_1', gold: 100000, mat: 'matSingingCore', qty: 2 },
    { rate: 0.20, fail: 'DOWNGRADE_1', gold: 220000, mat: 'matSingingCore', qty: 4 },
    { rate: 0.10, fail: 'DESTROY', gold: 450000, mat: 'matSingingCore', qty: 8 },
    { rate: 0.04, fail: 'DESTROY', gold: 1000000, mat: 'matSingingCore', qty: 16 }
  ];
  AST.REFINE_TIERS = REFINE_TIERS;
  const FAIL_TEXT = { NONE: 'ล้มเหลว: คงระดับเดิม', DOWNGRADE_1: 'ล้มเหลว: ลด 1 ขั้น', DESTROY: 'ล้มเหลว: อุปกรณ์แตก!' };
  const MAT_SHOP = { matResonite: 800, matResonCrystal: 3500, matSingingCore: 15000, protectScroll: 60000 };

  const invCount = (id) => { const e = player.inventory.find((i) => i.id === id); return e ? e.count : 0; };
  const invTake = (id, n) => { const e = player.inventory.find((i) => i.id === id); if (!e || e.count < n) return false; e.count -= n; return true; };
  AST.invCount = invCount; AST.invTake = invTake;

  // ---------------------------------------------------------------- rarity & sub-stats
  const STAT_POOL = [
    { id: 'FLAT_HP', w: 120, pct: false, cat: 'FILLER', label: 'HP' },
    { id: 'FLAT_DEF', w: 120, pct: false, cat: 'FILLER', label: 'DEF' },
    { id: 'FLAT_ATK', w: 120, pct: false, cat: 'FILLER', label: 'ATK' },
    { id: 'PERCENT_HP', w: 95, pct: true, cat: 'MID', label: 'HP%' },
    { id: 'PERCENT_DEF', w: 95, pct: true, cat: 'MID', label: 'DEF%' },
    { id: 'PERCENT_ATK', w: 95, pct: true, cat: 'MID', label: 'ATK%' },
    { id: 'EFFECT_HIT', w: 80, pct: true, cat: 'MID', label: 'Effect Hit%' },
    { id: 'EFFECT_RES', w: 80, pct: true, cat: 'MID', label: 'Effect RES%' },
    { id: 'CRIT_RATE', w: 60, pct: true, cat: 'CHASE', label: 'Crit Rate%' },
    { id: 'CRIT_DMG', w: 60, pct: true, cat: 'CHASE', label: 'Crit DMG%' },
    { id: 'SPEED', w: 45, pct: false, cat: 'HYPER_CHASE', label: 'Speed' }
  ];
  const ROLL_TIERS = {
    FLAT_HP: [140, 160, 180, 200], FLAT_DEF: [14, 16, 18, 20], FLAT_ATK: [18, 20, 23, 25],
    PERCENT_HP: [3.5, 4.0, 4.5, 5.0], PERCENT_DEF: [4.2, 4.8, 5.4, 6.0], PERCENT_ATK: [3.5, 4.0, 4.5, 5.0],
    EFFECT_HIT: [2.8, 3.2, 3.6, 4.0], EFFECT_RES: [2.8, 3.2, 3.6, 4.0],
    CRIT_RATE: [2.1, 2.4, 2.7, 3.0], CRIT_DMG: [4.2, 4.8, 5.4, 6.0], SPEED: [2, 3, 4, 5]
  };
  const STAT_BY_ID = Object.fromEntries(STAT_POOL.map((s) => [s.id, s]));
  const RARITY = {
    MAGIC: { label: 'Magic', color: '#38bdf8', start: 2, max: 3 },
    EPIC: { label: 'Epic', color: '#c084fc', start: 3, max: 4 },
    LEGENDARY: { label: 'Legendary', color: '#fb923c', start: 4, max: 4 }
  };
  AST.RARITY = RARITY; AST.STAT_BY_ID = STAT_BY_ID;
  const MAIN_STAT_OF = (base) => (!base ? null : base.slot === 'weapon' ? 'FLAT_ATK' : (base.slot === 'armor' || base.slot === 'head') ? 'FLAT_DEF' : null);

  function deriveRarity(base) {
    if (!base) return 'MAGIC';
    const power = (base.atk || 0) + (base.matk || 0) + (base.def || 0) * 6 + (base.price || 0) / 400;
    if (base.legendary || power >= 200 || (base.slots || 0) >= 2 && power >= 150) return 'LEGENDARY';
    if (power >= 90 || (base.slots || 0) >= 2) return 'EPIC';
    return 'MAGIC';
  }
  function weightedPick(exclude) {
    const pool = STAT_POOL.filter((s) => !exclude.includes(s.id));
    const total = pool.reduce((a, s) => a + s.w, 0);
    let r = Math.random() * total;
    for (const s of pool) { r -= s.w; if (r <= 0) return s.id; }
    return pool[pool.length - 1].id;
  }
  const rollTier = () => Math.floor(Math.random() * 4);
  function newSub(exclude) { const id = weightedPick(exclude); const t = rollTier(); return { id, v: ROLL_TIERS[id][t], t }; }

  function ensureEq(eq) {
    if (!eq || typeof eq !== 'object') return eq;
    const base = ITEMS_DB[eq.id];
    if (!eq.rarity) eq.rarity = base && base.rarity ? base.rarity : deriveRarity(base);
    if (!Array.isArray(eq.subs)) {
      eq.subs = [];
      const main = MAIN_STAT_OF(base);
      const n = RARITY[eq.rarity].start;
      for (let i = 0; i < n; i++) eq.subs.push(newSub([main, ...eq.subs.map((s) => s.id)].filter(Boolean)));
      eq.procMax = 0;
      applyProcs(eq, true);
    }
    if (eq.rerolls == null) eq.rerolls = 0;
    return eq;
  }
  AST.ensureEq = ensureEq;

  // Enhancement procs ที่ +3 / +6 / +9 (เอกสารระบุ +12 ด้วยแต่ระบบนี้ตันที่ +10)
  function applyProcs(eq, silent) {
    const base = ITEMS_DB[eq.id];
    const main = MAIN_STAT_OF(base);
    const msgs = [];
    for (const cp of [3, 6, 9]) {
      if ((eq.refine || 0) >= cp && (eq.procMax || 0) < cp) {
        eq.procMax = cp;
        if (eq.subs.length < 4) {
          const s = newSub([main, ...eq.subs.map((x) => x.id)].filter(Boolean));
          eq.subs.push(s);
          msgs.push(`เพิ่มออปชันใหม่ ${STAT_BY_ID[s.id].label} +${s.v}`);
        } else {
          const s = eq.subs[Math.floor(Math.random() * eq.subs.length)];
          const add = ROLL_TIERS[s.id][rollTier()];
          s.v = Math.round((s.v + add) * 10) / 10;
          s.procs = (s.procs || 0) + 1;
          msgs.push(`เสริม ${STAT_BY_ID[s.id].label} +${add} (รวม ${s.v})`);
        }
      }
    }
    if (!silent && msgs.length) {
      addChatLog(`✨ <b>[Enhancement Proc]</b> ${esc(getEquipDisplayName(eq))}: ${msgs.map(esc).join(', ')}`, '#c084fc');
      spawnFloatingText('✨ Sub-stat Proc!', player.x, player.y - 0.6, '#c084fc', 15, true);
    }
  }
  AST.applyProcs = applyProcs;

  AST.subsHtml = function (eq, compact) {
    ensureEq(eq);
    const r = RARITY[eq.rarity];
    const list = eq.subs.map((s) => {
      const st = STAT_BY_ID[s.id];
      const val = st.pct ? `${s.v}%` : `${s.v}`;
      return `<span style="color:${st.cat === 'CHASE' || st.cat === 'HYPER_CHASE' ? '#fbbf24' : '#cbd5e1'}">${esc(st.label.replace('%', ''))} +${val}${s.procs ? ' ⬆'.repeat(Math.min(3, s.procs)) : ''}</span>`;
    }).join(compact ? ' · ' : '<br>');
    return `<div style="font-size:9.5px;line-height:1.45;margin-top:2px"><b style="color:${r.color}">[${r.label}]</b> ${list}</div>`;
  };

  // ---- คำนวณค่าพลังรวมออปชันย่อย + คริติคอล (ห่อ getComputedStats) ----
  const _origStats = window.getComputedStats;
  window.getComputedStats = function () {
    const st = _origStats.apply(this, arguments);
    const sum = {};
    for (const k of ['weapon', 'armor', 'head', 'acc']) {
      const eq = player.equipment[k];
      if (!eq) continue;
      ensureEq(eq);
      eq.subs.forEach((s) => { sum[s.id] = (sum[s.id] || 0) + s.v; });
    }
    const flatHp = sum.FLAT_HP || 0, pHp = (sum.PERCENT_HP || 0) / 100;
    const newMax = Math.floor((player.maxHp + flatHp) * (1 + pHp));
    player.maxHp = newMax;
    if (player.hp > newMax) player.hp = newMax;
    st.atk = Math.floor((st.atk + (sum.FLAT_ATK || 0)) * (1 + (sum.PERCENT_ATK || 0) / 100));
    st.def = Math.floor((st.def + (sum.FLAT_DEF || 0)) * (1 + (sum.PERCENT_DEF || 0) / 100));
    st.hit = Math.floor(st.hit * (1 + (sum.EFFECT_HIT || 0) / 100));
    st.flee = Math.floor(st.flee * (1 + (sum.EFFECT_RES || 0) / 200));
    st.effectRes = sum.EFFECT_RES || 0;
    // คริ: Hard cap 100%, Crit DMG ฐาน 150% (soft cap 300%)
    st.crit = Math.min(100, st.crit + (sum.CRIT_RATE || 0));
    let cd = 150 + (sum.CRIT_DMG || 0);
    if (cd > 300) cd = 300 + (cd - 300) * 0.5;
    st.critDmg = cd;
    st.aspd = Math.min(195, st.aspd + Math.floor((sum.SPEED || 0) / 2));
    st.speed = sum.SPEED || 0;
    st.subSum = sum;
    if (AST.statHooks) AST.statHooks.forEach((fn) => { try { fn(st); } catch (e) {} });
    return st;
  };

  // ---------------------------------------------------------------- starter materials (ครั้งแรก)
  if (!S.starterGranted) {
    S.starterGranted = true;
    setTimeout(() => {
      addItemToInventory('matResonite', 30); addItemToInventory('matResonCrystal', 16);
      addItemToInventory('matSingingCore', 6); addItemToInventory('protectScroll', 1); addItemToInventory('astralDust', 6);
      addChatLog('🎁 <b>[ASTERFALL]</b> ได้รับชุดเริ่มต้น: 🔹 Resonite x30, 🔷 Reson-Crystal x16, 🎵 Singing Core x6, 📜 Protection Scroll x1, ✨ Astral Dust x6', '#fde68a');
      AST.saveExp();
    }, 1500);
  }

  // ดรอปวัสดุจากมอนสเตอร์ตามเลเวล
  const _origDefeated = window.onMonsterDefeated;
  window.onMonsterDefeated = function (m) {
    try {
      const lv = m.level || 1;
      if (lv < 30 ? Math.random() < 0.35 : Math.random() < 0.2) dropMat('matResonite', m);
      if (lv >= 25 && Math.random() < (lv >= 60 ? 0.3 : 0.18)) dropMat('matResonCrystal', m);
      if (lv >= 55 && Math.random() < (m.mvp ? 1 : 0.12)) dropMat('matSingingCore', m);
      if (m.mvp && Math.random() < 0.5) dropMat('astralDust', m);
      if (AST.killHooks) AST.killHooks.forEach((fn) => { try { fn(m); } catch (e) {} });
    } catch (e) {}
    return _origDefeated.apply(this, arguments);
  };
  function dropMat(id, m) {
    addItemToInventory(id, 1);
    spawnFloatingText(`${ITEMS_DB[id].icon} ${ITEMS_DB[id].name}`, m.x, m.y - 0.5, '#93c5fd', 11);
  }

  // ---------------------------------------------------------------- REFINE (แทนที่ของเดิม)
  let forging = false;
  window.openRefineModal = function () {
    const disc = S.mineGuardian ? 0.7 : 1;
    const slots = ['weapon', 'armor', 'head', 'acc'];
    const rows = slots.map((slot) => {
      const eq = player.equipment[slot];
      if (!eq) return '';
      ensureEq(eq);
      const base = ITEMS_DB[eq.id];
      const cur = eq.refine || 0;
      if (cur >= 10) {
        return `<div class="ast-row"><div class="ast-left"><span class="ast-ic">${base.icon}</span><div><b>${esc(getEquipDisplayName(eq))}</b><div class="ast-sub">ระดับสูงสุด +10 แล้ว</div>${AST.subsHtml(eq, true)}</div></div></div>`;
      }
      const t = REFINE_TIERS[cur + 1];
      const mat = ITEMS_DB[t.mat];
      const have = invCount(t.mat);
      const okMat = have >= t.qty, okGold = player.zeny >= t.gold;
      const canProtect = t.fail === 'DESTROY';
      const mult = AST.refineMultOf(cur + 1) / AST.refineMultOf(cur);
      return `
        <div class="ast-row">
          <div class="ast-left"><span class="ast-ic">${base.icon}</span>
            <div>
              <b>${esc(getEquipDisplayName(eq))}</b> <span class="ast-sub">→ +${cur + 1} (ค่าพลังพื้นฐาน ×${AST.refineMultOf(cur + 1).toFixed(2)}, เพิ่ม ${(mult * 100 - 100).toFixed(0)}%)</span>
              <div class="ast-sub">โอกาสสำเร็จ <b style="color:${t.rate >= 0.8 ? '#4ade80' : t.rate >= 0.35 ? '#facc15' : '#f87171'}">${Math.round(t.rate * 100)}%</b> · <span style="color:${t.fail === 'DESTROY' ? '#f87171' : '#94a3b8'}">${FAIL_TEXT[t.fail]}</span></div>
              <div class="ast-sub">ใช้ <b style="color:${okGold ? '#fde68a' : '#f87171'}">${fmt(t.gold)} Z</b> + ${mat.icon} ${esc(mat.name)} <b style="color:${okMat ? '#93c5fd' : '#f87171'}">x${t.qty}</b> (มี ${have})</div>
              ${canProtect ? `<label class="ast-sub" style="display:flex;gap:4px;align-items:center;margin-top:2px"><input type="checkbox" id="astProt_${slot}" ${invCount('protectScroll') ? '' : 'disabled'}> ใช้ 📜 Protection Scroll (มี ${invCount('protectScroll')}) — กันแตก แต่ล้มเหลวจะกลับเป็น +0</label>` : ''}
              ${AST.subsHtml(eq, true)}
            </div>
          </div>
          <button class="ro-btn primary" ${okMat && okGold ? '' : 'disabled'} onclick="AST.refine('${slot}')">🔨 ตีบวก +${cur + 1}</button>
        </div>`;
    }).join('');
    const shop = Object.keys(MAT_SHOP).map((id) => {
      const price = Math.floor(MAT_SHOP[id] * disc);
      return `<button class="ro-btn" onclick="AST.buyMat('${id}')" title="${esc(ITEMS_DB[id].desc)}">${ITEMS_DB[id].icon} ${esc(ITEMS_DB[id].name.split(' (')[0])} ${fmt(price)} Z</button>`;
    }).join('');
    openModal('🔨 เตาหลอมเทียบความถี่ (Acoustic Realignment +1 ถึง +10)', `
      <div class="ast-panel">
        <div class="ast-sub" style="margin-bottom:6px">เงิน: <b style="color:#fde68a">${fmt(player.zeny)} Z</b> · 🔹 ${invCount('matResonite')} · 🔷 ${invCount('matResonCrystal')} · 🎵 ${invCount('matSingingCore')} · 📜 ${invCount('protectScroll')}
        ${S.mineGuardian ? ' · <b style="color:#4ade80">ส่วนลดผู้พิทักษ์แห่งเหมือง -30%</b>' : ''}</div>
        <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px">${shop}</div>
        <div id="astForgeStage" style="position:relative">${rows}</div>
        <div class="ast-sub" style="margin-top:6px">💡 ตีบวกถึง +3 / +6 / +9 จะสุ่มเพิ่มหรือเสริมออปชันย่อย (Enhancement Proc)</div>
      </div>`);
  };
  AST.refineMultOf = (lv) => (typeof refineMult === 'function' ? refineMult(lv) : 1 + lv * 0.1);

  AST.buyMat = function (id) {
    const price = Math.floor(MAT_SHOP[id] * (S.mineGuardian ? 0.7 : 1));
    if (player.zeny < price) { showBanner('⚠️ Zeny ไม่พอ'); return; }
    player.zeny -= price;
    addItemToInventory(id, 1);
    AST.economy.sink('refine-shop', price);
    playSfx('drop');
    window.openRefineModal();
  };

  window.refineEquipment = function (slot) { AST.refine(slot); };

  AST.refine = function (slot) {
    if (forging) return;
    const eq = player.equipment[slot];
    if (!eq || (eq.refine || 0) >= 10) return;
    ensureEq(eq);
    const cur = eq.refine || 0;
    const t = REFINE_TIERS[cur + 1];
    if (player.zeny < t.gold || invCount(t.mat) < t.qty) { showBanner('⚠️ วัสดุหรือ Zeny ไม่พอ'); return; }
    const protEl = $('astProt_' + slot);
    const useProt = !!(protEl && protEl.checked && invCount('protectScroll') > 0);
    player.zeny -= t.gold;
    invTake(t.mat, t.qty);
    AST.economy.sink('refine', t.gold);
    if (useProt) invTake('protectScroll', 1);
    const success = Math.random() < t.rate;
    let outcome;
    if (success) {
      eq.refine = cur + 1;
      outcome = { ok: true, text: `+${eq.refine}` };
      applyProcs(eq, false);
    } else if (t.fail === 'NONE') {
      outcome = { ok: false, text: 'คงระดับเดิม' };
    } else if (t.fail === 'DOWNGRADE_1') {
      eq.refine = Math.max(0, cur - 1);
      outcome = { ok: false, text: `ลดเหลือ +${eq.refine}` };
    } else if (useProt) {
      eq.refine = 0;
      outcome = { ok: false, text: 'Protection Scroll ทำงาน! กลับเป็น +0' };
    } else {
      // แตก: คืน Dust of Creation + วัสดุ 15%
      const back = Math.max(1, Math.floor(t.qty * 0.15));
      player.equipment[slot] = null;
      addItemToInventory('dustCreation', 1);
      addItemToInventory(t.mat, back);
      outcome = { ok: false, broke: true, text: `อุปกรณ์แตก! คืน 🌫️ x1 + ${ITEMS_DB[t.mat].icon} x${back}` };
    }
    playForge(outcome, () => {
      addChatLog(`🔨 <b>[Refine]</b> ${outcome.ok ? 'สำเร็จ' : 'ล้มเหลว'} — ${esc(outcome.text)}`, outcome.ok ? '#4ade80' : '#f87171');
      saveGameProgress();
      updateAllUI();
      window.openRefineModal();
    });
  };

  // ---- Forge juice: ชาร์จ → ค้อน 3 จังหวะ → Hit-stop → ผล ----
  function playForge(outcome, done) {
    forging = true;
    const stage = $('modalContent');
    const ov = document.createElement('div');
    ov.className = 'ast-forge';
    ov.innerHTML = `<div class="ast-forge-core"></div><div class="ast-forge-ham">🔨</div><div class="ast-forge-txt"></div>`;
    (stage || document.body).appendChild(ov);
    const core = ov.querySelector('.ast-forge-core'), ham = ov.querySelector('.ast-forge-ham'), txt = ov.querySelector('.ast-forge-txt');
    AST.tone(180, 0.9, 'sawtooth', 0.035, 0, 720);
    ov.classList.add('charging');
    const hit = (i) => setTimeout(() => {
      ham.classList.remove('swing'); void ham.offsetWidth; ham.classList.add('swing');
      AST.clang(); core.style.transform = `scale(${1 + i * 0.18})`;
      if (typeof triggerScreenShake === 'function') triggerScreenShake(3 + i * 2, 0.08);
    }, 650 + i * 260);
    [0, 1, 2].forEach(hit);
    setTimeout(() => { ov.classList.add('hitstop'); }, 1450); // หน่วง 0.2 วิ แสงขาว
    setTimeout(() => {
      ov.classList.remove('charging', 'hitstop');
      if (outcome.ok) {
        ov.classList.add('success');
        txt.textContent = outcome.text;
        AST.chord([523.25, 659.25, 783.99, 1046.5], 1.1);
        playSfx('levelup');
      } else {
        ov.classList.add('fail');
        txt.textContent = outcome.text;
        AST.crack();
        if (typeof triggerScreenShake === 'function') triggerScreenShake(outcome.broke ? 14 : 8, 0.25);
      }
    }, 1680);
    setTimeout(() => { ov.remove(); forging = false; done(); }, 3000);
  }

  // ---------------------------------------------------------------- RE-ROLL (Targeted Modification + Slot Lock)
  const LOCK_MULT = [1.0, 2.5, 6.0, 15.0];
  const rerollCost = (n, L) => ({
    gold: Math.floor(30000 * (1 + 0.40 * Math.pow(n, 1.35)) * LOCK_MULT[L]),
    dust: Math.ceil(2 * (1 + 0.25 * n) * LOCK_MULT[L])
  });
  AST.rerollCost = rerollCost;
  AST.openReroll = function () {
    const rows = ['weapon', 'armor', 'head', 'acc'].map((slot) => {
      const eq = player.equipment[slot];
      if (!eq) return '';
      ensureEq(eq);
      const base = ITEMS_DB[eq.id];
      const checks = eq.subs.map((s, i) => {
        const st = STAT_BY_ID[s.id];
        return `<label class="ast-chip"><input type="checkbox" data-slot="${slot}" data-i="${i}" onchange="AST.updRerollCost('${slot}')"> 🔒 ${esc(st.label.replace('%', ''))} +${st.pct ? s.v + '%' : s.v}</label>`;
      }).join('');
      return `<div class="ast-row" style="flex-direction:column;align-items:stretch">
        <div><span class="ast-ic">${base.icon}</span> <b>${esc(getEquipDisplayName(eq))}</b> <span class="ast-sub">รีโรลไปแล้ว ${eq.rerolls} ครั้ง</span></div>
        <div style="display:flex;flex-wrap:wrap;gap:4px;margin:4px 0">${checks}</div>
        <div style="display:flex;justify-content:space-between;align-items:center"><span class="ast-sub" id="astRrCost_${slot}"></span>
        <button class="ro-btn gold" onclick="AST.reroll('${slot}')">🎲 รีโรลออปชันที่ไม่ล็อก</button></div></div>`;
    }).join('');
    openModal('🎲 ปรับจูนออปชันย่อย (Re-roll + Slot Lock)', `<div class="ast-panel">
      <div class="ast-sub" style="margin-bottom:6px">มี ✨ Astral Dust: <b>${invCount('astralDust')}</b> · Zeny: <b>${fmt(player.zeny)}</b>${S.freeCleanse ? ' · <b style="color:#4ade80">โทมัสล้างคำสาปให้ฟรี (ไม่เสีย Zeny)</b>' : ''}<br>
      ล็อกได้สูงสุด 3 ช่อง · ตัวคูณล็อก 0/1/2/3 ช่อง = ×1 / ×2.5 / ×6 / ×15 · ค่าใช้จ่ายเพิ่มตามจำนวนครั้งที่รีโรล</div>${rows}</div>`);
    ['weapon', 'armor', 'head', 'acc'].forEach((s) => player.equipment[s] && AST.updRerollCost(s));
  };
  const lockedOf = (slot) => Array.from(document.querySelectorAll(`input[data-slot="${slot}"]`)).filter((c) => c.checked).map((c) => +c.dataset.i);
  AST.updRerollCost = function (slot) {
    const eq = player.equipment[slot]; if (!eq) return;
    let locks = lockedOf(slot);
    if (locks.length > 3) {
      const boxes = document.querySelectorAll(`input[data-slot="${slot}"]`);
      boxes[locks[locks.length - 1]].checked = false; locks = lockedOf(slot);
      showBanner('ล็อกได้สูงสุด 3 ช่อง');
    }
    const c = rerollCost(eq.rerolls, locks.length);
    const el = $('astRrCost_' + slot);
    if (el) el.innerHTML = `ค่าใช้จ่าย: <b style="color:#fde68a">${S.freeCleanse ? 'ฟรี' : fmt(c.gold) + ' Z'}</b> + ✨ <b>${c.dust}</b>`;
  };
  AST.reroll = function (slot) {
    const eq = player.equipment[slot]; if (!eq) return;
    const locks = lockedOf(slot).slice(0, 3);
    const c = rerollCost(eq.rerolls, locks.length);
    const gold = S.freeCleanse ? 0 : c.gold;
    if (player.zeny < gold || invCount('astralDust') < c.dust) { showBanner('⚠️ Zeny หรือ Astral Dust ไม่พอ'); return; }
    player.zeny -= gold; invTake('astralDust', c.dust);
    AST.economy.sink('reroll', gold);
    const main = MAIN_STAT_OF(ITEMS_DB[eq.id]);
    const kept = eq.subs.filter((_, i) => locks.includes(i));
    const out = [];
    eq.subs.forEach((s, i) => {
      if (locks.includes(i)) { out.push(s); return; }
      const ex = [main, ...kept.map((k) => k.id), ...out.map((o) => o.id)].filter(Boolean);
      out.push(newSub(ex));
    });
    eq.subs = out;
    eq.rerolls++;
    AST.chord([392, 493.88, 587.33], 0.6);
    addChatLog(`🎲 <b>[Re-roll]</b> ${esc(getEquipDisplayName(eq))} (ล็อก ${locks.length} ช่อง)`, '#c084fc');
    saveGameProgress(); updateAllUI(); AST.openReroll();
  };

  // ---------------------------------------------------------------- SALVAGE (Base Matrix + Refined Recovery)
  const SALVAGE_BASE = {
    MAGIC: { gold: 2500, mat: 'matResonite', dust: [0, 0] },
    EPIC: { gold: 10000, mat: 'matResonCrystal', dust: [2, 3] },
    LEGENDARY: { gold: 30000, mat: 'matSingingCore', dust: [7, 10] }
  };
  function salvageYield(eq) {
    ensureEq(eq);
    const b = SALVAGE_BASE[eq.rarity];
    const L = eq.refine || 0;
    let goldSum = 0; const stones = {};
    for (let k = 1; k <= L; k++) { const t = REFINE_TIERS[k]; goldSum += t.gold; stones[t.mat] = (stones[t.mat] || 0) + t.qty; }
    const y = { gold: b.gold + Math.floor(0.25 * goldSum), mats: {}, dust: rand(b.dust[0], b.dust[1]), crit: false };
    y.mats[b.mat] = rand(1, 2);
    for (const m in stones) y.mats[m] = (y.mats[m] || 0) + Math.floor(0.40 * stones[m]);
    if (L >= 4) y.dust += Math.floor(0.45 * Math.pow(L - 3, 1.8));
    if (Math.random() < 0.05) { // Critical Salvage ×1.5
      y.crit = true; y.dust = Math.floor(y.dust * 1.5);
      for (const m in y.mats) y.mats[m] = Math.floor(y.mats[m] * 1.5);
    }
    y.essence = 4 + L * 2 + (eq.awakeLv || 0) * 6; // ระบบ Awake เดิมยังใช้ Essence
    return y;
  }
  AST.salvageYield = salvageYield;
  function grantSalvage(y) {
    player.zeny += y.gold;
    AST.economy.faucet('salvage', y.gold);
    for (const m in y.mats) if (y.mats[m] > 0) addItemToInventory(m, y.mats[m]);
    if (y.dust > 0) addItemToInventory('astralDust', y.dust);
    if (y.essence > 0) addItemToInventory('awakeningEssence', y.essence);
  }
  const yieldText = (y) => `${fmt(y.gold)} Z${Object.keys(y.mats).filter((m) => y.mats[m] > 0).map((m) => `, ${ITEMS_DB[m].icon}x${y.mats[m]}`).join('')}${y.dust ? `, ✨x${y.dust}` : ''}, 🔮x${y.essence}${y.crit ? ' (💥 Critical Salvage!)' : ''}`;
  window.salvageSingleEquip = function (idx, reopen) {
    const eq = player.equipBag[idx];
    if (!eq) return;
    const y = salvageYield(eq);
    player.equipBag.splice(idx, 1);
    grantSalvage(y);
    if (AST.onSalvage) AST.onSalvage(1);
    playSfx('levelup');
    addChatLog(`♻️ <b>[Salvage]</b> ย่อย ${esc(getEquipDisplayName(eq))} [${eq.rarity}] ได้ ${esc(yieldText(y))}`, '#fde047');
    saveGameProgress(); updateAllUI();
    if (reopen) openSalvageModal();
  };
  window.salvageAllSpareEquip = function () {
    if (!player.equipBag.length) { showBanner('⚠️ ไม่มีอุปกรณ์สำรองในกระเป๋าให้ย่อย'); return; }
    const total = { gold: 0, mats: {}, dust: 0, essence: 0, crit: false };
    const n = player.equipBag.length;
    player.equipBag.forEach((eq) => {
      const y = salvageYield(eq);
      total.gold += y.gold; total.dust += y.dust; total.essence += y.essence; total.crit = total.crit || y.crit;
      for (const m in y.mats) total.mats[m] = (total.mats[m] || 0) + y.mats[m];
    });
    player.equipBag = [];
    grantSalvage(total);
    if (AST.onSalvage) AST.onSalvage(n);
    playSfx('levelup');
    showBanner(`♻️ ย่อยอุปกรณ์ ${n} ชิ้น`);
    addChatLog(`♻️ <b>[Salvage All]</b> ${n} ชิ้น ได้ ${esc(yieldText(total))}`, '#fde047');
    saveGameProgress(); updateAllUI(); openSalvageModal();
  };
  const _origSalvageModal = window.openSalvageModal;
  window.openSalvageModal = function () {
    _origSalvageModal.apply(this, arguments);
    const box = $('modalContent'); if (!box) return;
    const rows = box.querySelectorAll('.inv-row');
    rows.forEach((row, i) => {
      const eq = player.equipBag[i]; if (!eq) return;
      const b = SALVAGE_BASE[ensureEq(eq).rarity];
      const L = eq.refine || 0;
      const line = row.querySelector('div[style*="059669"]');
      if (line) line.innerHTML = `ย่อยได้: ~${fmt(b.gold)} Z + ${ITEMS_DB[b.mat].icon} 1–2${b.dust[1] ? ` + ✨ ${b.dust[0]}–${b.dust[1]}` : ''}${L >= 4 ? ` + โบนัส ✨${Math.floor(0.45 * Math.pow(L - 3, 1.8))}` : ''}${L ? ' + คืนต้นทุนตีบวก (Gold 25% / หิน 40%)' : ''}`;
      const nm = row.querySelector('.inv-left > div');
      if (nm) nm.insertAdjacentHTML('beforeend', AST.subsHtml(eq, true));
    });
    box.insertAdjacentHTML('afterbegin', `<div class="ast-sub" style="margin-bottom:6px">📐 สูตรย่อย: Magic 2,500 Z / Epic 10,000 Z + ✨2–3 / Legendary 30,000 Z + ✨7–10 · Critical Salvage 5% (×1.5) · ไม่มีทางทำกำไรวนลูปได้ (ขาดทุน 60–75% ทุกรอบ)</div>`);
  };

  // ---------------------------------------------------------------- ECONOMY (Faucets / Sinks + Dynamic Market Tax)
  AST.economy = {
    day() { if (!S.econ || S.econ.date !== todayKey()) S.econ = { date: todayKey(), faucet: 0, sink: 0 }; return S.econ; },
    faucet(src, n) { this.day().faucet += n; },
    sink(src, n) { this.day().sink += n; },
    taxRate() { return player.zeny > 5000000 ? 0.18 : player.zeny > 1000000 ? 0.15 : 0.12; }
  };
  const _origBuyMarket = window.buyFromMarket;
  window.buyFromMarket = function (idx) {
    const m = (typeof MARKET_LISTINGS !== 'undefined') ? MARKET_LISTINGS[idx] : null;
    if (!m) return;
    const tax = Math.floor(m.price * AST.economy.taxRate());
    if (player.zeny < m.price + tax) { showBanner(`⚠️ Zeny ไม่พอ (ราคา ${fmt(m.price)} + ภาษี ${fmt(tax)})`); return; }
    player.zeny -= tax;
    AST.economy.sink('market-tax', tax);
    addChatLog(`🏛️ ภาษีตลาดกลาง ${Math.round(AST.economy.taxRate() * 100)}%: -${fmt(tax)} Z`, '#94a3b8');
    return _origBuyMarket.apply(this, arguments);
  };
  const _origMarketModal = window.openMarketModal;
  window.openMarketModal = function () {
    _origMarketModal.apply(this, arguments);
    const box = $('modalContent');
    if (box) box.insertAdjacentHTML('afterbegin', `<div class="ast-sub" style="margin-bottom:6px">🏛️ ภาษีตลาดกลางตอนนี้ <b style="color:#fde68a">${Math.round(AST.economy.taxRate() * 100)}%</b> (ปรับขึ้นเป็น 15–18% เมื่อมีเงินในตัวมาก เพื่อกันเงินเฟ้อ)</div>`);
  };
  // เงินจากมอนสเตอร์นับเป็น Faucet
  let lastZeny = null;
  setInterval(() => { if (lastZeny != null && player.zeny > lastZeny) AST.economy.faucet('loot', player.zeny - lastZeny); lastZeny = player.zeny; }, 2000);

  // ---------------------------------------------------------------- crit damage ใช้ critDmg
  // (แก้ในสคริปต์หลักแล้ว: dmg *= st.critDmg/100)

  // ================================================================ UI
  // ---- 1) Hotbar: ช่องโลหะ + Cooldown กวาดเงา ----
  const SKILL_CD = {};
  const cdUntil = {};
  AST.skillCd = (id) => { const sk = SKILLS[id]; if (!sk) return 0; if (SKILL_CD[id]) return SKILL_CD[id]; return Math.min(8, Math.max(1, 0.8 + (sk.sp || 0) / 22)); };
  const _origTrig = window.triggerHotbarSkill;
  window.triggerHotbarSkill = function (id) {
    const now = performance.now();
    if (AST.isDeaf && AST.isDeaf()) { spawnFloatingText('🔇 Soul-Deafness!', player.x, player.y - 0.4, '#a5b4fc', 13); return; }
    if (cdUntil[id] && now < cdUntil[id]) { spawnFloatingText(`⏳ ${((cdUntil[id] - now) / 1000).toFixed(1)}s`, player.x, player.y - 0.4, '#94a3b8', 12); return; }
    const spBefore = player.sp;
    const r = _origTrig.apply(this, arguments);
    if (player.sp < spBefore) {
      cdUntil[id] = now + AST.skillCd(id) * 1000;
      const acc = player.equipment.acc;
      if (acc && acc.id === 'lullabyTalisman') player.sp = Math.min(player.maxSp, player.sp + Math.floor((spBefore - player.sp) * 0.15)); // Lullaby: SP -15%
    }
    return r;
  };
  function tickCooldowns() {
    const now = performance.now();
    document.querySelectorAll('#hotbarWin .hotbar-slot').forEach((el) => {
      const oc = el.getAttribute('onclick') || '';
      const m = oc.match(/triggerHotbarSkill\('([^']+)'\)/);
      let ov = el.querySelector('.ast-cd');
      if (!m) { if (ov) ov.remove(); return; }
      const id = m[1];
      const left = cdUntil[id] ? cdUntil[id] - now : 0;
      if (left <= 0) { if (ov) ov.remove(); return; }
      if (!ov) { ov = document.createElement('div'); ov.className = 'ast-cd'; el.appendChild(ov); }
      const total = AST.skillCd(id) * 1000;
      const pct = Math.max(0, Math.min(1, left / total));
      ov.style.background = `conic-gradient(rgba(0,0,0,.72) ${pct * 360}deg, rgba(0,0,0,0) 0)`;
      ov.textContent = (left / 1000).toFixed(left < 1000 ? 1 : 0);
    });
    requestAnimationFrame(tickCooldowns);
  }
  requestAnimationFrame(tickCooldowns);

  // ---- 2) แชท: แท็บกรองช่อง + วงล้ออีโมต + กระซิบ ----
  let chatFilter = 'all';
  const classify = (html) => {
    if (/\[กระซิบ\]|\[Whisper\]/.test(html)) return 'whisper';
    if (/\[Party\]|ปาร์ตี้/.test(html)) return 'party';
    if (/ :<\/b>/.test(html)) return 'chat';
    return 'system';
  };
  const _origChat = window.addChatLog;
  window.addChatLog = function (html, color) {
    _origChat.apply(this, arguments);
    const box = $('chatMessages');
    const line = box && box.lastElementChild;
    if (line) { line.dataset.cat = classify(String(html)); applyFilterTo(line); }
  };
  function applyFilterTo(line) {
    const cat = line.dataset.cat || 'system';
    line.hidden = !(chatFilter === 'all' || cat === chatFilter || (chatFilter === 'system' && cat === 'system'));
  }
  AST.setChatTab = function (tab) {
    chatFilter = tab;
    document.querySelectorAll('.ast-chat-tab').forEach((b) => b.classList.toggle('on', b.dataset.tab === tab));
    document.querySelectorAll('#chatMessages > div').forEach(applyFilterTo);
    const box = $('chatMessages'); if (box) box.scrollTop = box.scrollHeight;
  };
  const _origSend = window.sendChatMessage;
  window.sendChatMessage = function () {
    const inp = $('chatInput');
    const v = inp ? inp.value.trim() : '';
    const w = v.match(/^\/(w|whisper|กระซิบ)\s+(\S+)\s+(.+)$/i);
    if (w) {
      addChatLog(`💌 <b>[กระซิบ] ถึง ${esc(w[2])}:</b> ${esc(w[3])}`, '#f9a8d4');
      inp.value = '';
      return;
    }
    const p = v.match(/^\/p\s+(.+)$/i);
    if (p) {
      addChatLog(`🎉 <b>[Party] ${esc(player.name)}:</b> ${esc(p[1])}`, '#86efac');
      inp.value = '';
      return;
    }
    return _origSend.apply(this, arguments);
  };

  function setupChatUi() {
    const chatBody = document.querySelector('#chatWin .ro-body');
    const bar = document.querySelector('#chatWin .emote-bar');
    if (!chatBody || !bar || $('astChatTabs')) return;
    // แท็บ
    const tabs = document.createElement('div');
    tabs.id = 'astChatTabs';
    tabs.innerHTML = [['all', 'ทั้งหมด'], ['system', 'ระบบ/ต่อสู้'], ['party', 'ปาร์ตี้'], ['whisper', 'กระซิบ']]
      .map(([k, t]) => `<button class="ast-chat-tab ${k === 'all' ? 'on' : ''}" data-tab="${k}" onclick="AST.setChatTab('${k}')">${t}</button>`).join('');
    // วงล้ออีโมต: ย้ายปุ่มอีโมตเดิมเข้าไปในวงล้อ
    const emoteBtns = Array.from(bar.querySelectorAll('button')).filter((b) => /triggerPlayerEmote|toggleSit/.test(b.getAttribute('onclick') || ''));
    const wheel = document.createElement('div');
    wheel.id = 'astEmoteWheel'; wheel.className = 'closed';
    emoteBtns.forEach((b, i) => {
      const ang = (i / emoteBtns.length) * Math.PI * 2 - Math.PI / 2;
      b.style.left = `calc(50% + ${Math.cos(ang) * 62}px)`; b.style.top = `calc(50% + ${Math.sin(ang) * 62}px)`;
      b.classList.add('ast-wheel-btn');
      b.addEventListener('click', () => wheel.classList.add('closed'));
      wheel.appendChild(b);
    });
    const emo = document.createElement('button');
    emo.className = 'ro-btn'; emo.textContent = '😊 อีโมต'; emo.title = 'เปิดวงล้ออีโมต';
    emo.onclick = (e) => { e.stopPropagation(); wheel.classList.toggle('closed'); };
    bar.insertBefore(emo, bar.firstChild);
    bar.parentNode.insertBefore(tabs, bar.nextSibling);
    document.body.appendChild(wheel);
    document.addEventListener('click', (e) => { if (!wheel.contains(e.target) && e.target !== emo) wheel.classList.add('closed'); });
    const inp = $('chatInput'); if (inp) inp.placeholder = 'แชท · /w ชื่อ ข้อความ = กระซิบ · /p ข้อความ = ปาร์ตี้';
    document.querySelectorAll('#chatMessages > div').forEach((l) => { l.dataset.cat = classify(l.innerHTML); });
  }

  // ---- 3) Tooltip เทียบค่าพลัง + ออปชันย่อยในกระเป๋า/ช่องสวมใส่ ----
  const effStat = (eq) => {
    if (!eq) return { atk: 0, def: 0, matk: 0 };
    const b = ITEMS_DB[eq.id] || {}; const k = AST.refineMultOf(eq.refine || 0);
    return { atk: Math.floor((b.atk || 0) * k), def: Math.floor((b.def || 0) * k), matk: Math.floor((b.matk || 0) * k) };
  };
  const diffHtml = (eq) => {
    const b = ITEMS_DB[eq.id]; if (!b || !b.slot) return '';
    const cur = effStat(player.equipment[b.slot]); const nw = effStat(eq);
    const parts = ['atk', 'matk', 'def'].map((k) => {
      const d = nw[k] - cur[k]; if (!d) return '';
      return `<span style="color:${d > 0 ? '#4ade80' : '#f87171'};font-weight:800">${d > 0 ? '▲ +' : '▼ '}${d} ${k.toUpperCase()}</span>`;
    }).filter(Boolean);
    return parts.length ? `<div style="font-size:9.5px">เทียบกับที่ใส่อยู่: ${parts.join(' · ')}</div>` : '<div style="font-size:9.5px;color:#94a3b8">ค่าพลังหลักเท่ากับที่ใส่อยู่</div>';
  };
  const _origInv = window.renderInventoryUI;
  window.renderInventoryUI = function () {
    _origInv.apply(this, arguments);
    try {
      const eqBox = $('equipSlotsBox');
      if (eqBox) {
        ['weapon', 'armor', 'head', 'acc'].forEach((slot, i) => {
          const eq = player.equipment[slot]; const box = eqBox.children[i];
          if (eq && box && !box.querySelector('.ast-subs')) { const d = document.createElement('div'); d.className = 'ast-subs'; d.innerHTML = AST.subsHtml(eq, true); box.appendChild(d); }
        });
      }
      if (typeof currentInvTab !== 'undefined' && currentInvTab === 'equip') {
        const list = $('invListContainer');
        if (list) Array.from(list.children).forEach((row, i) => {
          const eq = player.equipBag[i]; if (!eq) return;
          const info = row.querySelector('.inv-left > div');
          if (info && !info.querySelector('.ast-subs')) { const d = document.createElement('div'); d.className = 'ast-subs'; d.innerHTML = diffHtml(eq) + AST.subsHtml(eq, true); info.appendChild(d); }
        });
      }
    } catch (e) {}
  };

  // ---- 4) เพิ่มปุ่มเมนูระบบใหม่ในเมนูพับเก็บ ----
  function addMenuButtons() {
    const grid = document.querySelector('#menuDock .menu-grid') || document.querySelector('.menu-grid');
    if (!grid || $('astMenuReroll')) return;
    const mk = (id, label, fn, cls) => { const b = document.createElement('button'); b.id = id; b.className = 'ro-btn ' + (cls || ''); b.innerHTML = label; b.onclick = fn; grid.appendChild(b); };
    mk('astMenuReroll', '🎲 รีโรลออปชัน', () => AST.openReroll());
    mk('astMenuQuest', '🗒️ เควส', () => AST.openQuestLog && AST.openQuestLog(), 'gold');
    mk('astMenuLore', '📜 World Bible', () => AST.openLore && AST.openLore());
    mk('astMenuEcon', '📊 เศรษฐกิจวันนี้', () => AST.openEconomy());
  }
  AST.openEconomy = function () {
    const e = AST.economy.day();
    const net = e.faucet - e.sink;
    openModal('📊 เศรษฐกิจรายวัน (Faucets vs Sinks)', `<div class="ast-panel">
      <div class="ast-row"><span>💰 รายได้วันนี้ (Faucets)</span><b style="color:#4ade80">+${fmt(e.faucet)} Z</b></div>
      <div class="ast-row"><span>🔥 รายจ่ายวันนี้ (Sinks: ตีบวก, ภาษี, รีโรล)</span><b style="color:#f87171">-${fmt(e.sink)} Z</b></div>
      <div class="ast-row"><span>สุทธิ</span><b style="color:${net > 0 ? '#facc15' : '#93c5fd'}">${net >= 0 ? '+' : ''}${fmt(net)} Z</b></div>
      <div class="ast-sub" style="margin-top:6px">เป้าหมายของคู่มือ: Sinks ≥ Faucets (สุทธิติดลบ ~5%) เพื่อไม่ให้เกิดเงินเฟ้อ · ภาษีตลาดตอนนี้ ${Math.round(AST.economy.taxRate() * 100)}%<br>
      ภารกิจรายวันให้รวมสูงสุด 40,000 Z/วัน (ตามตาราง Faucet)</div></div>`);
  };

  // ---------------------------------------------------------------- CSS
  const css = document.createElement('style');
  css.textContent = `
  .ast-panel{color:#e5e7eb;font-size:11.5px}
  #modalContent .ast-panel b{color:inherit}
  .ast-row{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:7px 9px;margin-bottom:6px;border-radius:8px;background:rgba(15,23,42,.85);border:1px solid rgba(255,255,255,.1);color:#e5e7eb}
  .ast-left{display:flex;gap:8px;align-items:flex-start;min-width:0}
  .ast-ic{font-size:20px}
  .ast-sub{font-size:10px;color:#94a3b8}
  .ast-chip{font-size:10px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);border-radius:12px;padding:2px 8px;display:inline-flex;gap:4px;align-items:center;color:#e5e7eb}
  .ast-forge{position:absolute;inset:0;z-index:5;display:flex;align-items:center;justify-content:center;flex-direction:column;background:rgba(2,6,23,.82);border-radius:8px;overflow:hidden}
  .ast-forge-core{width:90px;height:90px;border-radius:50%;background:radial-gradient(circle,#fff7d6 0%,#facc15 35%,rgba(234,88,12,.5) 60%,transparent 72%);transition:transform .2s;filter:drop-shadow(0 0 24px #f59e0b)}
  .ast-forge.charging .ast-forge-core{animation:astPulse .45s ease-in-out infinite alternate}
  .ast-forge.charging{animation:astShake .12s linear infinite}
  .ast-forge-ham{position:absolute;font-size:44px;top:22%;left:56%;transform-origin:80% 80%}
  .ast-forge-ham.swing{animation:astSwing .24s ease-in}
  .ast-forge.hitstop{animation:none;background:#fff}
  .ast-forge.hitstop *{animation-play-state:paused}
  .ast-forge-txt{position:absolute;font:900 34px 'Cinzel',Georgia,serif;color:#fde68a;text-shadow:0 0 18px #f59e0b,0 2px 0 #000;opacity:0}
  .ast-forge.success .ast-forge-core{animation:astBurst .8s ease-out forwards;background:radial-gradient(circle,#fff 0%,#fde68a 30%,rgba(250,204,21,.4) 55%,transparent 70%)}
  .ast-forge.success .ast-forge-txt{animation:astRise 1.2s ease-out forwards}
  .ast-forge.success::after{content:'';position:absolute;inset:0;background:radial-gradient(circle,rgba(255,255,255,.0) 20%,transparent 60%),repeating-conic-gradient(from 0deg,rgba(253,230,138,.5) 0 4deg,transparent 4deg 18deg);animation:astSpin 1.2s linear;mix-blend-mode:screen}
  .ast-forge.fail{background:rgba(0,0,0,.92)}
  .ast-forge.fail .ast-forge-core{animation:astCrack .6s ease-out forwards;background:radial-gradient(circle,#64748b 0%,#334155 40%,transparent 70%)}
  .ast-forge.fail .ast-forge-txt{color:#fca5a5;text-shadow:0 0 12px #ef4444;font-size:18px;animation:astRise 1.2s ease-out forwards}
  @keyframes astPulse{to{filter:drop-shadow(0 0 40px #fde047) brightness(1.4)}}
  @keyframes astShake{0%{transform:translate(1px,0)}50%{transform:translate(-1px,1px)}100%{transform:translate(0,-1px)}}
  @keyframes astSwing{0%{transform:rotate(-70deg)}100%{transform:rotate(20deg)}}
  @keyframes astBurst{0%{transform:scale(1.4)}40%{transform:scale(3.2);opacity:1}100%{transform:scale(4);opacity:0}}
  @keyframes astRise{0%{opacity:0;transform:translateY(20px) scale(.6)}25%{opacity:1;transform:translateY(0) scale(1.25)}100%{opacity:1;transform:translateY(-26px) scale(1)}}
  @keyframes astSpin{from{transform:rotate(0)}to{transform:rotate(40deg);opacity:0}}
  @keyframes astCrack{0%{transform:scale(1.4)}30%{transform:scale(1.1) rotate(8deg)}100%{transform:scale(.4) rotate(-20deg);opacity:0}}
  /* Hotbar โลหะ */
  #hotbarWin{background:rgba(10,14,23,.85)!important;border:1px solid rgba(255,255,255,.15)!important;border-radius:14px!important;box-shadow:0 10px 30px rgba(0,0,0,.6)!important}
  #hotbarWin .hotbar-slot{position:relative;width:46px!important;min-width:46px!important;height:46px!important;background:linear-gradient(180deg,#273046,#1a2030)!important;border:1px solid #3a445d!important;border-radius:8px!important;transition:transform .1s,border-color .2s;overflow:hidden}
  #hotbarWin .hotbar-slot:hover{transform:translateY(-2px);border-color:#ffcc00!important}
  #hotbarWin .hotbar-slot:active{transform:translateY(1px)}
  #hotbarWin .hotbar-name{display:none!important}
  #hotbarWin .hotbar-key{color:#cbd5e1!important;font-weight:800!important}
  #hotbarWin .hotbar-count{color:#fde68a!important;background:rgba(0,0,0,.65)!important;border:0!important;border-radius:4px!important;padding:0 3px!important}
  #hotbarWin .hotbar-drag-handle{background:#1e293b!important;color:#94a3b8!important}
  #hotbarWin span[style*="1e3a8a"]{color:#fde68a!important}
  .ast-cd{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font:900 13px sans-serif;color:#fff;text-shadow:0 1px 2px #000;border-radius:8px;pointer-events:none}
  /* แชท */
  #astChatTabs{display:flex;gap:3px;margin:4px 0}
  .ast-chat-tab{flex:1;font:700 10px 'Sarabun',sans-serif;padding:3px 4px;border-radius:6px;border:1px solid rgba(255,255,255,.12);background:rgba(255,255,255,.05);color:#94a3b8;cursor:pointer}
  .ast-chat-tab.on{background:rgba(250,204,21,.18);color:#fde68a;border-color:rgba(250,204,21,.5)}
  #astEmoteWheel{position:fixed;left:180px;bottom:200px;width:190px;height:190px;margin:-95px;border-radius:50%;background:radial-gradient(circle,rgba(15,23,42,.92) 30%,rgba(15,23,42,.75) 70%);border:1px solid rgba(255,255,255,.15);z-index:40;transition:transform .15s,opacity .15s}
  #astEmoteWheel.closed{opacity:0;transform:scale(.6);pointer-events:none}
  .ast-wheel-btn{position:absolute!important;transform:translate(-50%,-50%);white-space:nowrap;font-size:10px!important}
  .ast-subs{margin-top:2px}
  `;
  document.head.appendChild(css);

  const boot = () => {
    setupChatUi(); addMenuButtons(); try { updateAllUI(); } catch (e) {}
    const sp = document.getElementById('titleSplash'); const A = window.AST_ASSETS || {};
    if (sp && A.keyart) sp.style.background = `linear-gradient(180deg, rgba(2,6,23,.25), rgba(2,6,23,.55) 55%, rgba(2,6,23,.9)), url(${A.keyart}) center/cover`;
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else setTimeout(boot, 0);
})();
