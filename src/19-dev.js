// DEV — developer panel (F10 or /dev): godmode, resources, warp, spawn, class swap, anim viewer
(() => {
const U = A.ui, h = (...a) => U.h(...a), S = () => A.S, G = A.G;
const D = (A.dev = {});
const HASH = '34bba816';
const hs = (t) => { let x = 2166136261; for (const ch of String(t)) { x ^= ch.charCodeAt(0); x = Math.imul(x, 16777619) >>> 0; } return x.toString(16).padStart(8, '0'); };
const ok = () => { try { return localStorage.getItem('af_dev') === HASH || /^(localhost|127\.0\.0\.1)$/.test(location.hostname); } catch (e) { return false; } };
D.toggle = (code) => {
  if (code) { if (hs(code.trim()) === HASH) { try { localStorage.setItem('af_dev', HASH); } catch (e) {} U.toast('🛠️ ปลดล็อกแผงผู้พัฒนาบนเครื่องนี้แล้ว', 'good'); } else return U.toast('รหัสไม่ถูกต้อง', 'bad'); }
  if (!ok()) return U.toast('แผงผู้พัฒนาถูกล็อก — พิมพ์ /dev ตามด้วยรหัส', 'bad');
  U.toggleWin('dev');
};
D.lock = () => { try { localStorage.removeItem('af_dev'); } catch (e) {} U.closeWin('dev'); U.toast('ล็อกแผงผู้พัฒนาแล้ว'); };

D.setClass = (k, body) => {
  const s = S(), old = A.CLASSES[s.cls], c = A.CLASSES[k];
  if (old) for (const a in old.attrs) s.attrs[a] = Math.max(0, (s.attrs[a] || 0) - old.attrs[a]);
  for (const a in c.attrs) s.attrs[a] = (s.attrs[a] || 0) + c.attrs[a];
  s.cls = k; s.build = null; if (body) s.cosmetics.look.body = body;
  s.hotbar = s.hotbar.map((id) => (id && A.CSKILLS && A.CSKILLS[id] ? null : id));
  let w = s.inv.find((x) => x.id === c.weapon); if (!w && !(s.equip.weapon && s.equip.weapon.id === c.weapon)) w = A.items.add(c.weapon, 1, { silent: true });
  if (w) A.items.equip(w);
  if (A.builds) A.builds.autoSlot();
  A.invalidate(); A.newPlayerRuntime(); U.renderHotbar && U.renderHotbar(); A.net && A.net.sendState && A.net.sendState(true); A.save();
  U.toast(`${c.icon} เปลี่ยนเป็น ${c.th} (${s.cosmetics.look.body === 'f' ? 'หญิง' : 'ชาย'})`, 'good');
};

const spawn = (k) => {
  const P = G.P, m = A.MONS[k], lv = Math.max(m.lv || 1, S().level);
  const e = A.combat.spawnMon(k, lv, P.x + 4 * (P.face || 1), P.y + 1, { noElite: 1 });
  if (e) { e.alert = true; U.toast('เสก ' + m.th + ' Lv ' + lv, 'good'); }
};

// animation viewer: draws every class sprite looping walk → wind-up → strike
const viewer = () => {
  const cv = h('canvas', { width: 720, height: 210, style: 'width:100%;background:#151726;border-radius:8px' });
  const g = cv.getContext('2d'); let t = 0, last = performance.now();
  const keys = Object.keys(A.CLASSES);
  const loop = (now) => {
    if (!cv.isConnected) return; requestAnimationFrame(loop);
    t += (now - last) / 1000; last = now; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 720, 210);
    const ph = t % 3, atk = ph > 2, swing = atk ? (ph - 2) : 0;
    ['m', 'f'].forEach((b, row) => keys.forEach((k, i) => {
      const c = A.CLASSES[k];
      g.setTransform(1.2, 0, 0, 1.2, 60 + i * 120, 100 + row * 100);
      A.drawHuman(g, { spr: k + '_' + b, body: b, outfit: c.outfit, trim: c.trim, hs: c.hs }, { face: 1, walk: t * 6, moving: !atk, attacking: atk, swing, weapon: c.wcls, el: A.WCLASS[c.wcls].el });
    }));
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#94a3b8'; g.font = '11px sans-serif'; g.fillText(atk ? 'โจมตี' : 'เดิน', 8, 14);
  };
  requestAnimationFrame(loop); return cv;
};

U.WINS.dev = { title: 'แผงผู้พัฒนา', icon: '🛠️', w: 760, render(b) {
  const s = S(), sec = (t) => b.append(h('div.sub', { style: 'margin:10px 0 4px;font-weight:bold' }, t));
  const row = () => { const r = h('div', { style: 'display:flex;flex-wrap:wrap;gap:6px' }); b.append(r); return r; };
  const btn = (r, label, fn, cls = '') => r.append(h('button.btn.sm' + cls, { onclick: () => { fn(); U.refresh('dev'); } }, label));

  sec('ตัวละคร'); let r = row();
  btn(r, s.flags.godmode ? '🛡️ อมตะ: เปิด' : '🛡️ อมตะ: ปิด', () => { s.flags.godmode = !s.flags.godmode; }, s.flags.godmode ? '.gold' : '');
  btn(r, '❤️ เติมเลือด/พลัง', () => { const P = G.P; P.hp = P.maxHp; P.st = 100; P.arc = 100; P.dead = false; });
  btn(r, '⏱️ รีเซ็ตคูลดาวน์', () => { const cd = A.combat.cds; for (const k in cd) cd[k] = 0; });
  btn(r, '⬆️ +1 เลเวล', () => A.player.gainExp(A.reqExp(s.level) - s.exp + 1));
  btn(r, '⏫ +10 เลเวล', () => { for (let i = 0; i < 10; i++) A.player.gainExp(A.reqExp(s.level) - s.exp + 1); });
  r = row();
  btn(r, '🪙 +100,000 ทอง', () => A.addGold(100000, 'dev'));
  btn(r, '💎 +1,000 เพชร', () => { s.gems += 1000; A.emit('gold'); });
  btn(r, '⚡ เติมพลังงาน', () => { s.energy = 999; A.emit('gold'); });
  btn(r, '✨ วัสดุตีบวก ×50', () => ['mat_shard', 'mat_crystal', 'mat_core'].forEach((m) => A.items.add(m, 50, { silent: true })));

  sec('เปลี่ยนอาชีพ / เพศ (ทันที ไม่ต้องเริ่มใหม่)'); r = row();
  for (const k in A.CLASSES) ['m', 'f'].forEach((bd) => { const c = A.CLASSES[k], on = s.cls === k && s.cosmetics.look.body === bd; btn(r, `${c.icon} ${c.th} ${bd === 'm' ? '♂' : '♀'}`, () => D.setClass(k, bd), on ? '.gold' : ''); });

  sec('วาร์ป (ฟรี ข้ามข้อจำกัด)'); r = row();
  for (const id in A.MAPS) btn(r, A.MAPS[id].th, () => { U.closeWin('dev'); A.game.travel(id, null, true); });

  sec('เสกมอนสเตอร์ข้างตัว'); r = row();
  const ks = Object.keys(A.MONS);
  const sel = h('select', { style: 'flex:1;min-width:220px' }, ...ks.map((k) => h('option', { value: k }, `${A.MONS[k].boss ? '👑 ' : ''}${A.MONS[k].th} (Lv ${A.MONS[k].lv || '?'})`)));
  r.append(sel); btn(r, 'เสก 1', () => spawn(sel.value), '.gold'); btn(r, 'เสก 5', () => { for (let i = 0; i < 5; i++) spawn(sel.value); });
  btn(r, '💀 ฆ่าทุกตัวรอบๆ', () => G.ents.forEach((e) => { if (!e.dead && A.MONS[e.kind] && Math.hypot(e.x - G.P.x, e.y - G.P.y) < 15) A.combat.kill(e); }));

  sec('ภาพเคลื่อนไหว 12 ชุด (เดิน → โจมตี)'); b.append(viewer());

  sec('เซฟ'); r = row();
  btn(r, '💾 บันทึกตอนนี้', () => { A.save(); U.toast('บันทึกแล้ว', 'good'); });
  r.append(h('button.btn.sm', { onclick: () => { if (r.dataset.c) A.resetSave(); else { r.dataset.c = 1; U.toast('กดอีกครั้งเพื่อยืนยันลบเซฟ', 'bad'); } } }, '🗑️ ลบเซฟเริ่มใหม่'));
  btn(r, '🔒 ล็อกแผงบนเครื่องนี้', () => D.lock());
  b.append(h('div.sub', { style: 'margin-top:8px' }, 'เปิด/ปิด: กด F10 หรือพิมพ์ /dev · ครั้งแรกบนเครื่องใหม่พิมพ์ /dev ตามด้วยรหัส'));
} };
})();
