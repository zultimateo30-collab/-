// =====================================================================
// UI LAYER (DOM, layer 2) — HUD, windows, tooltips, toasts, chat, dialogue,
// wheels, spotlight FTUE, HUD edit mode, mobile & keymap
// =====================================================================
(() => {
const A = window.A, $ = A.$;
const U = (A.ui = {});
const S = () => A.S;
// ------------------------------------------------------------------ toasts / banner
U.toast = (html, kind = '') => {
  const box = $('toasts'); if (!box) return; const el = document.createElement('div'); el.className = 'toast ' + kind; el.innerHTML = html; box.appendChild(el);
  while (box.children.length > 5) box.firstChild.remove();
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 500); }, kind === 'gold' || kind === 'bad' ? 3600 : 2600);
  if (kind !== 'gold' && kind !== 'bad' && kind !== 'good') return;
  U.chatLine('ระบบ', html.replace(/<[^>]+>/g, ''), 'sys');
};
U.banner = (name, sub) => { const b = $('zoneBanner'); b.innerHTML = `${A.esc(name)}<small>${A.esc(sub || '')}</small>`; b.classList.add('on'); clearTimeout(b._t); b._t = setTimeout(() => b.classList.remove('on'), 3200); };
// ------------------------------------------------------------------ windows
const wins = {}; let zTop = 60;
U.WINS = {};
U.isOpen = (id) => !!wins[id];
const WDEF = {};
U.openWin = (id, o = {}) => {
  const def = Object.assign({}, U.WINS[id] || {}, o); WDEF[id] = def; if (wins[id]) { U.refresh(id); U.focusWin(id); return wins[id]; }
  const el = document.createElement('div'); el.className = 'win' + (def.modal ? ' modal-dim' : ''); el.dataset.id = id;
  const w = Math.min(def.w || 560, innerWidth - 20); el.style.width = w + 'px';
  const pos = S().hud['win_' + id];
  el.style.left = (pos ? A.clamp(pos[0], 0, innerWidth - 120) : Math.max(10, (innerWidth - w) / 2 + (Object.keys(wins).length * 24))) + 'px';
  el.style.top = (pos ? A.clamp(pos[1], 0, innerHeight - 60) : Math.max(10, 60 + Object.keys(wins).length * 20)) + 'px';
  el.innerHTML = `<div class="win-head"><span>${def.icon || ''} ${A.esc(def.title || id)}</span><button class="x" title="ปิด (Esc)">✕</button></div><div class="win-body"></div>`;
  $('winLayer').appendChild(el); wins[id] = el; el.style.zIndex = ++zTop;
  el.querySelector('.x').onclick = () => U.closeWin(id); el.addEventListener('mousedown', () => U.focusWin(id));
  drag(el.querySelector('.win-head'), el, (x, y) => (S().hud['win_' + id] = [x, y]));
  U.refresh(id); A.audio.tap(); if (def.onOpen) def.onOpen(); return el;
};
U.focusWin = (id) => { if (wins[id]) wins[id].style.zIndex = ++zTop; };
U.closeWin = (id) => { const el = wins[id]; if (!el) return; const def = WDEF[id] || U.WINS[id] || {}; delete WDEF[id]; if (def.onClose) def.onClose(); el.remove(); delete wins[id]; U.hideTip(); };
U.toggleWin = (id) => (wins[id] ? U.closeWin(id) : U.openWin(id));
U.closeTop = () => { let top = null, z = -1; for (const k in wins) { const zz = +wins[k].style.zIndex; if (zz > z) { z = zz; top = k; } } if (top) { U.closeWin(top); return true; } return false; };
U.refresh = (id) => { const el = wins[id]; if (!el) return; const def = WDEF[id] || U.WINS[id]; if (!def || !def.render) return; const body = el.querySelector('.win-body'); const sc = body.scrollTop; body.innerHTML = ''; try { def.render(body, def); } catch (e) { console.error(e); body.innerHTML = '<div class="red">เกิดข้อผิดพลาดในการแสดงผล</div>'; } body.scrollTop = sc; };
U.refreshAll = () => { for (const k in wins) U.refresh(k); };
U.blocking = () => !$('dialog').classList.contains('hidden') || !$('minigame').classList.contains('hidden') || A.G.cutscene;
function drag(handle, el, onEnd) {
  let sx, sy, ox, oy, on = false;
  const down = (e) => { if (e.target.closest('button')) return; on = true; const p = e.touches ? e.touches[0] : e; sx = p.clientX; sy = p.clientY; ox = el.offsetLeft; oy = el.offsetTop; e.preventDefault(); };
  const move = (e) => { if (!on) return; const p = e.touches ? e.touches[0] : e; el.style.left = A.clamp(ox + p.clientX - sx, -el.offsetWidth + 80, innerWidth - 60) + 'px'; el.style.top = A.clamp(oy + p.clientY - sy, 0, innerHeight - 40) + 'px'; };
  const up = () => { if (on && onEnd) onEnd(el.offsetLeft, el.offsetTop); on = false; };
  handle.addEventListener('mousedown', down); handle.addEventListener('touchstart', down, { passive: false }); addEventListener('mousemove', move); addEventListener('touchmove', move, { passive: false }); addEventListener('mouseup', up); addEventListener('touchend', up);
}
U.drag = drag;
// small DOM helper: h('div.card', {onclick}, children)
U.h = (sel, attrs, ...kids) => { const [tag, ...cls] = sel.split('.'); const el = document.createElement(tag || 'div'); if (cls.length) el.className = cls.join(' '); if (attrs) for (const k in attrs) { if (k.startsWith('on')) el[k] = attrs[k]; else if (k === 'html') el.innerHTML = attrs[k]; else if (k === 'style') el.style.cssText = attrs[k]; else if (attrs[k] != null && attrs[k] !== false) el.setAttribute(k, attrs[k]); } kids.flat().forEach((c) => c != null && el.append(c.nodeType ? c : document.createTextNode(c))); return el; };
// ------------------------------------------------------------------ tooltip
const tipEl = () => $('tooltip');
U.tip = (el, fn) => { el.addEventListener('mouseenter', (e) => U.showTip(typeof fn === 'function' ? fn() : fn, e)); el.addEventListener('mousemove', (e) => U.posTip(e)); el.addEventListener('mouseleave', U.hideTip); };
U.showTip = (html, e) => { const t = tipEl(); t.innerHTML = html; t.classList.remove('hidden'); U.posTip(e); };
U.posTip = (e) => { const t = tipEl(); const w = t.offsetWidth, h = t.offsetHeight; let x = e.clientX + 16, y = e.clientY + 12; if (x + w > innerWidth - 6) x = e.clientX - w - 12; if (y + h > innerHeight - 6) y = innerHeight - h - 6; t.style.left = x + 'px'; t.style.top = y + 'px'; };
U.hideTip = () => tipEl() && tipEl().classList.add('hidden');
const subLabel = (id) => (A.CFG.substat.pool.find((p) => p.id === id) || {}).label || id;
U.itemTip = (inst, compare = true) => {
  const d = A.ITEMS[inst.id]; if (!d) return ''; const rc = A.RARITY[d.rarity];
  let h = `<div class="tt bd-${d.rarity}"><div class="tt-n" style="color:${rc.c}">${d.icon} ${A.esc(A.items.name(inst))}</div><div class="sub">${A.esc(d.name)} · ${rc.n}${d.bound || inst.bound ? ' · 🔒 ผูกมัด' : ''}</div><hr>`;
  if (d.type === 'weapon') { const W = A.WCLASS[d.cls]; const rm = A.refineMult(inst.ref || 0); h += `<div>${W.icon} ${W.th} (${W.n})</div><div>พลังโจมตี: <b>${Math.round(d.phys * rm)}</b> กายภาพ + <b class="el-${d.el || W.el}">${Math.round((d.elv || 0) * rm)} ${A.EL[d.el || W.el].n}</b>${d.el2 ? ` + <b class="el-${d.el2}">${Math.round((d.elv2 || d.elv * 0.5) * rm)} ${A.EL[d.el2].n}</b>` : ''}</div><div>ความเร็ว: ${d.spd} ตี/วิ · ระยะ ${W.range}</div><div>สเกล: ${['RES', 'PIT', 'HAR', 'SIL'].map((k) => `${k} [${d.sc[k]}]`).join(' ')}</div><div class="mut">${A.esc(W.trait)}</div>${inst.stab != null ? `<div>ความเสถียรเสียง: <b class="${inst.stab < 50 ? 'red' : ''}">${Math.round(inst.stab)}%</b></div>` : ''}`; const fk = inst.forks || {}; h += `<div class="sub">ร่องส้อมเสียง: ${['fund', 'harm', 'reso'].map((k) => (fk[k] ? A.ITEMS[fk[k].id].icon : A.items.forkUnlocked(inst, k) ? '◯' : '🔒')).join(' ')}</div>`; if (d.wskill) h += `<div class="gold">ท่าไม้ตาย: ${d.wskill === 'caldera' ? 'Caldera Eruption (Arc 40)' : 'Supersonic Piston Thrust (Arc 30)'}</div>`; }
  else if (d.type === 'armor') { const rm = A.refineMult(inst.ref || 0); h += `<div>${A.WEIGHT[d.weight].n} · ${d.kg} kg</div><div>DEF <b>${Math.round(d.def * rm)}</b> · Decibel Abs. <b>${Math.round(d.db * rm)} dB</b>${d.perm ? ` · ซึมผ่าน ${d.perm > 0 ? '+' : ''}${d.perm}%` : ''}</div>${d.set ? `<div class="sub">เซต: ${A.SETS[d.set].th}</div><div class="sub">(2) ${A.SETS[d.set].b2}</div><div class="sub">(4) ${A.SETS[d.set].b4}</div>` : ''}${d.trait ? `<div class="gold">${A.esc(d.trait)}</div>` : ''}`; }
  else if (d.type === 'relic') h += `<div>โน้ต: <b>${d.note}</b> · <span class="el-${d.el}">${A.EL[d.el].n}</span></div>`;
  else if (d.type === 'fork') h += `<div>ร่อง: ${{ fund: 'Fundamental (ช่อง 1)', harm: 'Harmonic (ช่อง 2)', reso: 'Resonator (ช่อง 3)' }[d.fslot]}${d.el ? ` · <span class="el-${d.el}">${A.EL[d.el].n}</span>` : ''}</div>`;
  else if (d.type === 'tack') h += `<div>ชิ้นส่วนอุปกรณ์สัตว์พาหนะ: ${d.tslot}</div>`;
  if (inst.subs && inst.subs.length) { h += '<hr>'; inst.subs.forEach((s) => (h += `<div>• ${subLabel(s.id)} <b>+${s.val}${A.CFG.substat.pool.find((p) => p.id === s.id).pct ? '%' : ''}</b> <span class="dim">T${s.tier}${s.procs ? ' ↑' + s.procs : ''}</span></div>`)); }
  h += `<hr><div>${A.esc(d.desc || '')}</div>${d.flav ? `<div class="flav">"${A.esc(d.flav)}"</div>` : ''}<div class="sub" style="margin-top:4px">ราคาขาย ${A.fmt(Math.round(A.items.price(inst) * 0.3))} 🪙</div></div>`;
  if (compare && A.isEquip(d) && d.slot && S().equip[d.slot] && S().equip[d.slot] !== inst) h += U.itemTip(S().equip[d.slot], false).replace('<div class="tt', '<div class="tt" style="opacity:.85"><div class="sub">— สวมใส่อยู่ —</div><div class="tt');
  return h;
};
// ------------------------------------------------------------------ chat
const chatTabs = ['ทั้งหมด', 'ระบบ/ต่อสู้', 'ปาร์ตี้/กิลด์', 'กระซิบ']; let chatTab = 0; const chatBuf = [];
U.chatLine = (who, txt, kind = 'all') => {
  chatBuf.push({ who, txt, kind, t: Date.now() }); if (chatBuf.length > 200) chatBuf.shift();
  const log = $('chatLog'); if (!log) return; if (!chatVisible(kind)) return;
  log.appendChild(chatEl({ who, txt, kind })); while (log.children.length > 80) log.firstChild.remove(); log.scrollTop = log.scrollHeight;
};
const chatVisible = (k) => chatTab === 0 || (chatTab === 1 && (k === 'sys' || k === 'bark')) || (chatTab === 2 && (k === 'party' || k === 'guild')) || (chatTab === 3 && k === 'whisper');
const chatEl = ({ who, txt, kind }) => { const col = { sys: '#fde68a', bark: '#c4b5fd', party: '#86efac', guild: '#93c5fd', whisper: '#f9a8d4', all: '#e8ecf4', me: '#7dd3fc' }[kind] || '#e8ecf4'; const d = document.createElement('div'); d.innerHTML = `<b style="color:${col}">${A.esc(who)}:</b> ${A.esc(txt)}`; return d; };
U.renderChatTabs = () => { const t = $('chatTabs'); t.innerHTML = ''; chatTabs.forEach((n, i) => { const b = U.h('button.chat-tab' + (i === chatTab ? '.on' : ''), { onclick: () => { chatTab = i; U.renderChatTabs(); const log = $('chatLog'); log.innerHTML = ''; chatBuf.filter((c) => chatVisible(c.kind)).slice(-80).forEach((c) => log.appendChild(chatEl(c))); log.scrollTop = 1e9; } }, n); t.appendChild(b); }); };
U.sendChat = () => {
  const inp = $('chatInput'); const v = inp.value.trim(); inp.value = ''; inp.blur(); if (!v) return;
  const m = v.match(/^\/(\w+)\s*(.*)$/);
  if (m) { const [, cmd, rest] = m; const arg = rest.split(' '); switch (cmd) {
    case 'w': case 'whisper': A.net.chat(arg.slice(1).join(' '), 'whisper', arg[0]); return U.chatLine('ถึง ' + arg[0], arg.slice(1).join(' '), 'whisper');
    case 'p': return A.net.chat(rest, 'party'); case 'g': return A.net.chat(rest, 'guild');
    case 'duel': return A.net.request('duel', arg[0]); case 'trade': return A.net.request('trade', arg[0]); case 'party': case 'invite': return A.net.request('party', arg[0]);
    case 'dev': return A.dev && A.dev.toggle(rest);
    case 'gg': A.net.chat('GG! 👏'); return; case 'help': return U.toggleWin('keys');
    case 'name': if (rest) { S().name = rest.slice(0, 16); A.net.sendState(true); U.toast('เปลี่ยนชื่อเป็น ' + A.esc(S().name), 'good'); } return;
  } }
  A.net.chat(v);
};
// ------------------------------------------------------------------ emote & whistle wheel
U.wheel = (items, onPick, cx, cy) => {
  const w = $('emoteWheel'); w.innerHTML = ''; w.classList.remove('hidden'); w.style.left = cx + 'px'; w.style.top = cy + 'px';
  items.forEach((it, i) => { const a = (i / items.length) * Math.PI * 2 - Math.PI / 2; const b = U.h('button', { onclick: () => { onPick(it); w.classList.add('hidden'); }, style: `left:${100 + Math.cos(a) * 72}px;top:${100 + Math.sin(a) * 72}px` }, it.label || it); w.appendChild(b); });
  const off = (e) => { if (!w.contains(e.target)) { w.classList.add('hidden'); removeEventListener('mousedown', off); } }; setTimeout(() => addEventListener('mousedown', off), 10);
};
U.emoteWheel = () => { const r = $('emoteBtn').getBoundingClientRect(); U.wheel(['GG! 👏', 'ขอบคุณ 🙏', 'ช่วยด้วย! 🆘', 'ปาร์ตี้ไหม?', '😂', '😭', '👍', 'เทรดไหม? 🤝'], (t) => { A.net.chat(t); A.fx.bubble(A.G.P, t); }, r.left + 100, r.top - 110); };
U.whistleWheel = (on) => {
  if (!on) return; if (!A.life.activeFam()) { U.toast('ยังไม่มีสัตว์สถิตคลื่นคู่ใจ — หาลูกสัตว์ในป่าแล้วฝึกด้วยนกหวีด', 'bad'); return; }
  U.wheel([{ label: '🎵 TRILL: สแกนหาแร่/พืช', k: 'trill' }, { label: '〰️ LEGATO: บินเก็บของ', k: 'legato' }, { label: '❗ STACCATO: สั่งเจาะ/ทุบ', k: 'staccato' }, { label: '🤫 FERMATA: ฮัมกล่อม/ลบเสียง', k: 'fermata' }], (it) => A.life.command(it.k), innerWidth / 2, innerHeight / 2);
};
// ------------------------------------------------------------------ dialogue
let dlgQueue = null, dlgTimer = null, typing = null;
U.talk = (lines, done) => { dlgQueue = { lines: lines.slice(), done }; nextLine(); };
function nextLine() {
  const q = dlgQueue; if (!q) return; const ln = q.lines.shift();
  if (!ln) { U.closeDialog(); const d = q.done; dlgQueue = null; if (d) d(); return; }
  if (typeof ln === 'function') { ln(); return nextLine(); }
  showLine(ln);
}
function showLine(ln) {
  const box = $('dialog'); box.classList.remove('hidden'); A.G.cutscene = true;
  const N = ln.npc ? A.NPCS[ln.npc] : null; const por = A.portraitOf(ln.por || (N && N.por));
  $('dlgPor').innerHTML = por ? `<img src="${por}" alt="">` : (ln.emoji || (N && N.emoji) || '💬');
  $('dlgWho').innerHTML = A.esc(ln.who || (N ? `${N.th} — ${N.title}` : '')) + (ln.timer ? ` <span class="dlg-timer" id="dlgTimer"></span>` : '');
  const tx = $('dlgText'); const full = ln.text || ''; tx.innerHTML = ''; let i = 0; clearInterval(typing);
  const fin = () => { clearInterval(typing); typing = null; tx.innerHTML = full.replace(/\(([^)]+)\)/g, '<i>($1)</i>'); };
  typing = setInterval(() => { i += 2; tx.textContent = full.slice(0, i); if (i >= full.length) fin(); }, 16);
  tx.onclick = fin;
  const ch = $('dlgCh'); ch.innerHTML = '';
  const choices = (ln.choices || []).filter((c) => !c.cond || c.cond());
  if (choices.length) choices.forEach((c) => ch.appendChild(U.h('button.btn' + (c.cls ? '.' + c.cls : ''), { onclick: () => { clearInterval(dlgTimer); A.audio.tap(); if (c.fn) c.fn(); if (c.end) { U.closeDialog(); dlgQueue = null; return; } if (c.next) dlgQueue.lines.unshift(...c.next); nextLine(); } }, c.t)));
  else ch.appendChild(U.h('button.btn.sm', { onclick: () => { if (typing) return fin(); nextLine(); } }, 'ต่อ ▶ (Space)'));
  clearInterval(dlgTimer);
  if (ln.timer) { let left = ln.timer; const tEl = $('dlgTimer'); const tick = () => { if (tEl) tEl.textContent = `⏳ ${left} วิ`; if (left-- <= 0) { clearInterval(dlgTimer); if (ln.onTimeout) ln.onTimeout(); U.closeDialog(); dlgQueue = null; } }; tick(); dlgTimer = setInterval(tick, 1000); }
}
U.closeDialog = () => { $('dialog').classList.add('hidden'); clearInterval(dlgTimer); A.G.cutscene = false; };
U.dialogKey = (e) => { if ($('dialog').classList.contains('hidden')) return false; if (e.code === 'Space' || e.code === 'Enter') { const b = $('dlgCh').querySelectorAll('.btn'); if (b.length === 1) b[0].click(); return true; } const n = parseInt(e.key); if (n >= 1 && n <= 9) { const b = $('dlgCh').querySelectorAll('.btn')[n - 1]; if (b) b.click(); return true; } return true; };
// ------------------------------------------------------------------ minigame overlay
U.minigame = (title, help, setup) => {
  const box = $('minigame'); box.classList.remove('hidden'); box.innerHTML = '';
  const panel = U.h('div.glass.mg-box', null, U.h('div.mg-title', null, title)); const cv = document.createElement('canvas'); cv.width = 600; cv.height = 280; panel.appendChild(cv); const info = U.h('div.mg-help', { html: help }); panel.appendChild(info); const btns = U.h('div.row', { style: 'margin-top:8px;gap:6px;flex-wrap:wrap' }); panel.appendChild(btns); box.appendChild(panel);
  let alive = true, last = performance.now(), keyFn = null;
  const api = { cv, ctx: cv.getContext('2d'), info, btns, close: () => { alive = false; box.classList.add('hidden'); box.innerHTML = ''; U.minigameKey = null; }, onKey: (f) => (keyFn = f), btn: (t, f, cls = '') => { const b = U.h('button.btn' + (cls ? '.' + cls : ''), { onclick: f }, t); btns.appendChild(b); return b; } };
  U.minigameKey = (e, down) => { if (keyFn) { keyFn(e, down); return true; } return false; };
  const frame = setup(api);
  const loop = (t) => { if (!alive) return; const dt = Math.min(0.05, (t - last) / 1000); last = t; if (frame) frame(dt); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  // touch/click = Space
  cv.addEventListener('pointerdown', () => keyFn && keyFn({ code: 'Space' }, true)); cv.addEventListener('pointerup', () => keyFn && keyFn({ code: 'Space' }, false));
  return api;
};
// ------------------------------------------------------------------ hotkeys
U.hotkey = (e) => {
  if (U.dialogKey(e)) return;
  const c = e.code, G = A.G;
  if (c === 'Escape') { if (document.body.classList.contains('editing')) return U.hudEdit(false); if (!U.closeTop()) U.toggleWin('settings'); return; }
  if (c === 'Enter') { $('chatInput').focus(); e.preventDefault(); return; }
  if (c === 'Backquote') return U.hudEdit(!document.body.classList.contains('editing'));
  if (c === 'F1') { e.preventDefault(); return U.toggleWin('keys'); }
  if (c === 'F10') { e.preventDefault(); return A.dev && A.dev.toggle(); }
  if (G.P.dead) return;
  const n = /^Digit(\d)$/.exec(c) || /^F(\d)$/.exec(c); if (n && +n[1] >= 1 && +n[1] <= 9) { e.preventDefault(); return A.combat.useSlot(+n[1]); }
  switch (c) {
    case 'Space': return A.combat.attack(G.target && !G.target.dead ? G.target : null);
    case 'ShiftLeft': case 'ShiftRight': return A.combat.dodge();
    case 'KeyF': return A.combat.blockStart();
    case 'KeyE': return A.game.interactNearest();
    case 'KeyQ': return U.whistleWheel(true);
    case 'KeyR': return A.life.toggleMount();
    case 'KeyT': return A.combat.ping();
    case 'KeyV': return A.world.toggleMonocle();
    case 'KeyG': return A.world.grapple();
    case 'KeyH': return A.life.harpoon();
    case 'KeyX': return A.combat.weaponSkill();
    case 'KeyZ': if (G.mounted) return A.life.trample(); A.player.sneak = !A.player.sneak; return U.toast(A.player.sneak ? '🤫 ย่องเบา (เสียงฝีเท้าต่ำ)' : 'เดินปกติ');
    case 'Tab': { const ms = A.combat.monsNear(G.P.x, G.P.y, 10).sort((a, b) => Math.hypot(a.x - G.P.x, a.y - G.P.y) - Math.hypot(b.x - G.P.x, b.y - G.P.y)); if (ms.length) { const i = ms.indexOf(G.target); G.target = ms[(i + 1) % ms.length]; } return; }
    case 'KeyI': return U.toggleWin('inv'); case 'KeyC': return U.toggleWin('char'); case 'KeyK': return U.toggleWin('skills'); case 'KeyJ': return U.toggleWin('quests');
    case 'KeyM': return U.toggleWin('map'); case 'KeyB': return U.toggleWin('codex'); case 'KeyO': return U.toggleWin('social'); case 'KeyN': return U.toggleWin('market');
    case 'KeyY': return U.toggleWin('bp'); case 'KeyU': return U.toggleWin('gacha'); case 'KeyL': return U.toggleWin('loadout'); case 'KeyP': return U.toggleWin('life');
  }
};
// ------------------------------------------------------------------ HUD
const DOCK = [['char', '👤', 'ตัวละคร (C)'], ['builds', '⚔️', 'อาชีพ & สายบิลด์'], ['inv', '🎒', 'กระเป๋า (I)'], ['skills', '✨', 'ผังขับขาน (K)'], ['quests', '📜', 'บันทึกเควสต์ (J)'], ['map', '🗺️', 'แผนที่โลก (M)'], ['life', '🌿', 'ชีวิตแคมป์ (P)'], ['codex', '📖', 'สมุดภาพ Bestiary (B)'], ['market', '⚖️', 'ตลาดกลาง (N)'], ['gacha', '🌀', 'อัญเชิญ (U)'], ['bp', '🎖️', 'Resonance Pass (Y)'], ['social', '👥', 'สังคม/ปาร์ตี้/กิลด์ (O)'], ['settings', '⚙️', 'ตั้งค่า (Esc)']];
U.buildHud = () => {
  const dock = $('dock'); dock.innerHTML = '';
  DOCK.forEach(([id, ic, tt]) => { const b = U.h('button.dock-btn', { onclick: () => U.toggleWin(id), title: tt, 'data-w': id }, ic); dock.appendChild(b); });
  U.renderHotbar(); U.renderChatTabs();
  $('chatSend').onclick = U.sendChat; $('emoteBtn').onclick = U.emoteWheel;
  $('miniWarp').onclick = () => U.toggleWin('map');
  const menu = $('hotMenu'); menu.innerHTML = ''; [['ping', '📡', 'คลื่นเคาะสแกน (T)'], ['monocle', '🧐', 'แว่นปรับคลื่น (V)'], ['mount', '🐎', 'พาหนะ (R)'], ['whistle', '🪈', 'นกหวีด (Q)']].forEach(([a, ic, t]) => { const b = U.h('div.slot', { onclick: () => A.combat.use(a), title: t }, ic); menu.appendChild(b); });
  if ('ontouchstart' in window || navigator.maxTouchPoints > 0) { document.body.classList.add('touch'); U.buildMobile(); }
  U.applyHud();
};
U.slotInfo = (id) => {
  if (!id) return { icon: '', name: 'ว่าง' };
  if (id.startsWith('item:')) { const d = A.ITEMS[id.slice(5)]; return { icon: d ? d.icon : '❔', name: d ? d.th : id, cnt: A.items.count(id.slice(5)) }; }
  if (A.ACTIONS[id]) return { icon: A.ACTIONS[id].icon, name: A.ACTIONS[id].th };
  if (A.CSKILLS && A.CSKILLS[id]) { const c = A.CSKILLS[id]; return { icon: c.icon, name: c.th, sk: c }; }
  const s = A.SKILLS[id]; if (s) return { icon: s.icon || '✦', name: s.th, sk: s };
  return { icon: '❔', name: id };
};
U.renderHotbar = () => {
  const hs = $('hotSlots'); hs.innerHTML = '';
  S().hotbar.forEach((id, i) => {
    const inf = U.slotInfo(id); const el = U.h('div.slot', { 'data-i': i }); el.innerHTML = `<span class="key">${i + 1}</span>${inf.icon}${inf.cnt != null ? `<span class="cnt">${inf.cnt}</span>` : ''}<span class="cd"></span>`;
    el.onclick = () => A.combat.useSlot(i + 1);
    el.oncontextmenu = (e) => { e.preventDefault(); U.slotPicker(i); };
    U.tip(el, () => `<div class="tt"><div class="tt-n">${inf.icon} ${A.esc(inf.name)}</div>${inf.sk ? `<div>${A.esc(inf.sk.d)}</div>${inf.sk.arc ? `<div class="sub">Arc ${inf.sk.arc} · CD ${inf.sk.cd} วิ</div>` : ''}` : ''}<div class="sub">คลิกขวาเพื่อเปลี่ยนช่อง</div></div>`);
    hs.appendChild(el);
  });
};
U.slotPicker = (i) => {
  const opts = [...Object.keys(A.ACTIONS), ...Object.keys(S().skills).filter((k) => A.SKILLS[k] && !A.SKILLS[k].pass && k !== 'origin'), ...(A.builds ? A.builds.list().filter((x) => A.builds.known(x.id)).map((x) => x.id) : []), ...[...new Set(S().inv.filter((x) => A.ITEMS[x.id].type === 'consumable').map((x) => 'item:' + x.id))], null];
  U.openWin('slotpick', { title: `ตั้งค่าช่อง ${i + 1}`, w: 420, render: (b) => { opts.forEach((o) => { const inf = U.slotInfo(o); b.appendChild(U.h('button.btn', { style: 'margin:3px', onclick: () => { S().hotbar[i] = o; U.renderHotbar(); U.closeWin('slotpick'); } }, `${inf.icon} ${inf.name}`)); }); } });
};
let hudAcc = 0, statusAcc = 0;
U.updateHud = (dt) => {
  const s = S(), P = A.G.P, st = A.stats();
  const pct = (a, b) => A.clamp((a / b) * 100, 0, 100) + '%';
  $('hpFill').style.width = pct(P.hp, P.maxHp); $('hpText').textContent = `${A.fmt(Math.max(0, P.hp))} / ${A.fmt(P.maxHp)}`;
  $('stFill').style.width = pct(P.st, st.maxSt); $('arcFill').style.width = pct(P.arc, 100);
  $('arcFill').parentElement.classList.toggle('full', P.arc >= 100);
  $('lowhp').classList.toggle('on', P.hp < P.maxHp * 0.25 && !P.dead);
  hudAcc += dt; if (hudAcc < 0.15) return; hudAcc = 0;
  const need = A.reqExp(s.level); $('xpFill').style.width = pct(s.exp, need); $('avatarRing').style.setProperty('--xp', pct(s.exp, need));
  $('lvBadge').textContent = s.level; $('pName').textContent = s.name; $('pTitle').textContent = s.activeTitle && A.TITLES[s.activeTitle] ? A.TITLES[s.activeTitle].th : '';
  $('goldTxt').textContent = A.fmt(s.gold); $('gemTxt').textContent = A.fmt(s.gems); $('dustTxt').textContent = A.fmt(s.dust); $('nrgTxt').textContent = `${Math.floor(s.energy)}/${A.CFG.energy.max}`;
  $('avatarCore').textContent = (s.name || 'A').slice(0, 1).toUpperCase();
  // weapon frequency pod
  const w = s.equip.weapon; if (w) { const d = A.ITEMS[w.id]; const stab = Math.round(w.stab ?? 100); $('podStab').textContent = stab + '%'; $('podStab').style.color = stab < 50 ? 'var(--red)' : ''; $('podArc').style.strokeDashoffset = 126 * (1 - stab / 100); $('podArc').style.stroke = A.ELC[st.el] || '#ffb347'; $('podNeedle').style.transform = `rotate(${(stab / 100) * 180 - 90}deg)`; $('podWeapon').textContent = A.items.name(w); $('podFreq').innerHTML = `<span class="el-${st.el}">${A.EL[st.el] ? A.EL[st.el].i + ' ' + A.EL[st.el].n.toUpperCase() : ''}</span> · ${A.items.freqHz(w)} Hz`; $('podChord').textContent = A.items.chordStatus(w).name; $('podChord').style.color = A.items.chordStatus(w).ok ? '' : 'var(--red)'; } else { $('podWeapon').textContent = 'มือเปล่า'; $('podFreq').textContent = '—'; $('podChord').textContent = ''; }
  // hotbar cooldowns
  $('hotSlots').querySelectorAll('.slot').forEach((el, i) => { const id = s.hotbar[i]; const cdEl = el.querySelector('.cd'); let left = 0; if (id && (A.SKILLS[id] || (A.CSKILLS && A.CSKILLS[id]))) left = ((A.combat.cds[id] || 0) - A.now()) / 1000; if (id === 'wskill') left = ((A.combat.cds.wskill || 0) - A.now()) / 1000; cdEl.textContent = left > 0 ? Math.ceil(left) : ''; el.style.background = left > 0 ? `conic-gradient(rgba(0,0,0,.65) ${(left / ((A.SKILLS[id] && A.SKILLS[id].cd) || 6)) * 360}deg, transparent 0), linear-gradient(180deg,#273046,#1a2030)` : ''; const why = id && A.SKILLS[id] ? A.combat.canCast(id) : null; el.classList.toggle('disabled', !!why && why !== 'คูลดาวน์'); if (id && id.startsWith('item:')) { const c = el.querySelector('.cnt'); if (c) c.textContent = A.items.count(id.slice(5)); } });
  // server pill
  const n = A.net; $('netDot').className = 'dot ' + (n && n.connected ? (n.ping < 120 ? 'on' : n.ping < 250 ? 'mid' : 'bad') : 'off'); $('netCh').textContent = n && n.connected ? 'ออนไลน์ · ' + (n.channel || 'CH1') : n && n.mode === 'local' ? 'ออฟไลน์ (โหมดเดี่ยว)' : 'กำลังเชื่อมต่อ…'; $('netCount').textContent = (n ? n.count() : 1) + ' คน'; $('fpsTxt').textContent = Math.round(A.G.fps) + ' FPS'; $('pingTxt').textContent = n && n.connected ? Math.round(n.ping) + ' ms' : '— ms';
  if (A.world) { $('clockTxt').textContent = A.world.clockLabel(); $('weatherTxt').textContent = A.world.weatherLabel(); }
  statusAcc++; if (statusAcc % 2 === 0) U.renderStatus();
  if (statusAcc % 6 === 0) U.renderTracker();
};
U.renderStatus = () => {
  const box = $('statusIcons'), s = S(), P = A.G.P, now = Date.now(); const out = [];
  const add = (ic, t, good, tt) => out.push(`<div class="st-ico ${good ? 'good' : 'bad'}" title="${A.esc(tt)}">${ic}${t != null ? `<b>${t}</b>` : ''}</div>`);
  s.buffs.filter((b) => b.until > now).forEach((b) => add({ cadence: '🎵', oil_shatter: '🍯', food_trout: '🍣', food_stew: '🍲', food_void: '🍱', food_guppy: '🍤', bp_boost: '🎖️' }[b.id] || b.icon || '✨', Math.ceil((b.until - now) / 60000) + 'm', true, b.id));
  if (s.flags.deafUntil > now) add('🔇', Math.ceil((s.flags.deafUntil - now) / 1000), true, 'หูหนวก: ต้านคลื่นเสียง 100%');
  if (s.toxicity > 0) add('☣️', Math.round(s.toxicity), s.toxicity < 75, 'พิษเสียง (Toxicity)');
  if (P.statusMoth) add('🦋', null, false, 'มอดกระจกเกาะ: ร่ายสกิลไม่ได้');
  if (P.status.stun > 0) add('💫', null, false, 'สตั๊น'); if (P.status.blind > 0) add('🙈', null, false, 'ตาบอด');
  if (A.player.sneak) add('🤫', null, true, 'ย่องเบา');
  if (A.S.flags.tinnitus > now) add('🔔', null, false, 'หูอื้อ');
  if (A.G.mounted) { add('🔥', Math.round(A.player.heat) + '%', A.player.heat < 70, 'ความร้อนกีบเท้า (Pad Heat)'); add('🪢', Math.round(A.player.saddle) + '%', A.player.saddle > 40, 'ความเสถียรอาน (Saddle Integrity)'); add('🏇', ['เดิน', 'ควบ', '★★★'][A.life.cadenceTier()], true, 'Kinetic Cadence'); }
  if (A.player.overdrive > 0 && A.skills.has('p_t3')) add('💥', Math.round(A.player.overdrive), A.player.overdrive >= 100, 'เกจ Resonance Overdrive');
  if (A.player.steam > 0) add('♨️', Math.round(A.player.steam), true, 'Steam Overpressure');
  if (P.shield > 0) add('🛡️', Math.round(P.shield), true, 'โล่คอร์ด');
  box.innerHTML = out.join('');
};
U.renderTracker = () => { if (A.story) $('tracker').innerHTML = A.story.trackerHtml(); };
U.bossBar = (e) => {
  const bb = $('bossBar'); if (!e || e.dead) { bb.classList.add('hidden'); return; }
  bb.classList.remove('hidden'); $('bossName').textContent = `${e.def.th} — ${e.def.name}${e.phase > 1 ? ' · เฟส ' + e.phase : ''}`;
  const layers = e.def.boss ? 4 : 1, per = e.maxHp / layers; const k = Math.max(0, e.hp) / per; const cur = Math.ceil(k) || 1, frac = k - Math.floor(k) || (e.hp > 0 ? 1 : 0);
  $('bossHpFill').style.width = frac * 100 + '%'; $('bossHpLayer2').style.width = cur > 1 ? '100%' : '0'; $('bossMult').textContent = 'x' + cur; $('bossPct').textContent = Math.max(0, Math.round((e.hp / e.maxHp) * 100)) + '%';
  $('bossBreak').style.width = ((e.buildup && Math.max(0, ...Object.values(e.buildup))) || 0) + '%';
  $('bossTimer').textContent = e.timerText || '';
  A.G.bossEnt = e;
};
// ------------------------------------------------------------------ death screen
U.deathScreen = (lost) => {
  U.talk([{ who: '— คลื่นจิตแตกสลาย —', emoji: '💔', text: `ร่างกายของคุณแตกสลาย แต่คลื่นจิตยังผูกอยู่กับเสาจูนวิญญาณ\nเสีย Echo Dust ${A.fmt(lost)} · ความเสถียรอาวุธ −10%`, choices: [{ t: '⟲ คืนชีพที่เสาจูนวิญญาณ', fn: () => A.player.respawn() }] }]);
};
// ------------------------------------------------------------------ spotlight FTUE
U.spotlight = (selOrRect, text, onNext, btn = 'เข้าใจแล้ว') => {
  const sp = $('spotlight'), hole = $('spotHole'), card = $('spotCard'); sp.classList.remove('hidden');
  let r = typeof selOrRect === 'string' ? (document.querySelector(selOrRect) || document.body).getBoundingClientRect() : selOrRect;
  const pad = 8; Object.assign(hole.style, { left: r.left - pad + 'px', top: r.top - pad + 'px', width: r.width + pad * 2 + 'px', height: r.height + pad * 2 + 'px' });
  card.innerHTML = `<div style="margin-bottom:8px">${text}</div>`; const b = U.h('button.btn.gold.sm', { onclick: () => { sp.classList.add('hidden'); if (onNext) onNext(); } }, btn); card.appendChild(b);
  const cx = r.left + r.width / 2; card.style.left = A.clamp(cx - 160, 10, innerWidth - 330) + 'px'; card.style.top = (r.bottom + 20 + 160 > innerHeight ? Math.max(10, r.top - 150) : r.bottom + 20) + 'px';
};
// ------------------------------------------------------------------ HUD edit mode & presets
const HUD_ELS = ['vitals', 'statusIcons', 'serverPill', 'mini', 'dock', 'tracker', 'partyFrames', 'hotbar', 'pod', 'chat'];
U.applyHud = () => { const s = S(); document.documentElement.style.setProperty('--ui-scale', s.settings.uiScale); $('ui').style.transform = `scale(${s.settings.uiScale})`; $('ui').style.width = 100 / s.settings.uiScale + '%'; $('ui').style.height = 100 / s.settings.uiScale + '%'; HUD_ELS.forEach((id) => { const p = s.hud[id]; const el = $(id); if (!el) return; if (p) { el.style.left = p[0] + 'px'; el.style.top = p[1] + 'px'; el.style.right = 'auto'; el.style.bottom = 'auto'; el.style.transform = 'none'; } else { el.style.left = el.style.top = el.style.right = el.style.bottom = el.style.transform = ''; } }); document.body.className = document.body.className.replace(/colorblind-\w+/g, '').trim(); if (s.settings.colorblind !== 'off') document.body.classList.add('colorblind-' + s.settings.colorblind); };
U.hudEdit = (on) => {
  document.body.classList.toggle('editing', on); $('hudEdit').classList.toggle('hidden', !on);
  if (on) { U.toast('🛠️ โหมดแก้ไข HUD: ลากองค์ประกอบเพื่อย้าย · Esc เพื่อบันทึก', 'good'); HUD_ELS.forEach((id) => { const el = $(id); if (!el || el._ed) return; el._ed = 1; let sx, sy, ox, oy, on2 = false; el.addEventListener('mousedown', (e) => { if (!document.body.classList.contains('editing')) return; on2 = true; sx = e.clientX; sy = e.clientY; const r = el.getBoundingClientRect(); ox = r.left / S().settings.uiScale; oy = r.top / S().settings.uiScale; e.preventDefault(); e.stopPropagation(); }, true); addEventListener('mousemove', (e) => { if (!on2) return; const sc = S().settings.uiScale; const x = Math.round((ox + (e.clientX - sx) / sc) / 8) * 8, y = Math.round((oy + (e.clientY - sy) / sc) / 8) * 8; S().hud[id] = [x, y]; U.applyHud(); }); addEventListener('mouseup', () => (on2 = false)); }); }
  else { A.save(); U.toast('บันทึกตำแหน่ง HUD แล้ว', 'good'); }
};
U.hudPreset = (name) => { const s = S(); HUD_ELS.forEach((id) => delete s.hud[id]); if (name === 'compact') { s.settings.uiScale = 0.85; } else if (name === 'stream') { s.settings.uiScale = 0.9; s.hud.chat = [14, 120]; s.hud.tracker = [14, 330]; } else s.settings.uiScale = 1; U.applyHud(); A.save(); };
// ------------------------------------------------------------------ mobile (Dual Thumb Placement, ≥44px targets)
U.buildMobile = () => {
  const jz = $('joyZone'), base = $('joyBase'), knob = $('joyKnob'); let id = null, cx = 0, cy = 0;
  jz.addEventListener('touchstart', (e) => { const t = e.changedTouches[0]; id = t.identifier; cx = t.clientX; cy = t.clientY; base.style.display = 'block'; base.style.left = cx + 'px'; base.style.top = cy + 'px'; A.audio.ensure(); e.preventDefault(); }, { passive: false });
  jz.addEventListener('touchmove', (e) => { for (const t of e.changedTouches) if (t.identifier === id) { let dx = t.clientX - cx, dy = t.clientY - cy; const l = Math.hypot(dx, dy), m = 46; if (l > m) { dx = (dx / l) * m; dy = (dy / l) * m; } knob.style.transform = `translate(${dx}px,${dy}px)`; A.input.joy = [dx / m, dy / m]; } e.preventDefault(); }, { passive: false });
  const end = (e) => { for (const t of e.changedTouches) if (t.identifier === id) { id = null; A.input.joy = [0, 0]; knob.style.transform = ''; base.style.display = 'none'; } };
  jz.addEventListener('touchend', end); jz.addEventListener('touchcancel', end);
  const ab = $('arcBtns'); ab.innerHTML = '';
  const btn = (txt, x, y, s, f) => { const b = U.h('button', { style: `left:${x}px;top:${y}px;width:${s}px;height:${s}px` }, txt); b.addEventListener('touchstart', (e) => { e.preventDefault(); f(); }, { passive: false }); ab.appendChild(b); };
  btn('⚔️', 110, 110, 74, () => A.combat.attack()); btn('💨', 40, 140, 52, () => A.combat.dodge()); btn('✋', 130, 44, 52, () => A.game.interactNearest()); btn('3', 60, 70, 46, () => A.combat.useSlot(3)); btn('4', 10, 90, 46, () => A.combat.useSlot(4)); btn('📡', 190, 20, 46, () => A.combat.ping()); btn('🛡', 0, 30, 46, () => { A.combat.blockStart(); setTimeout(A.combat.blockEnd, 500); });
};
// ------------------------------------------------------------------ DPS meter (Colosseum & Combat DPS)
const dpsLog = []; U.dps = (n) => { dpsLog.push([A.now(), n]); };
U.dpsNow = () => { const t = A.now(); while (dpsLog.length && t - dpsLog[0][0] > 8000) dpsLog.shift(); return Math.round(dpsLog.reduce((s, x) => s + x[1], 0) / 8); };
})();
