// ASTERFALL — Character creation: model customisation (body, skin, hair style/colour, eyes) + class (อาชีพ) selection
(() => {
const A = window.A;
const CR = (A.creator = {});
const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const BAR = { atk: 'โจมตี', def: 'ป้องกัน', spd: 'ความเร็ว', rng: 'ระยะ', diff: 'ความยาก' };
const ATTR = { RES: 'RES', PIT: 'PIT', TIM: 'TIM', HAR: 'HAR', SIL: 'SIL' };

CR.open = (opt, done) => {
  opt = opt || {};
  const s = A.S, L = s.cosmetics.look;
  const edit = !!opt.edit;
  const st = { name: s.name || '', cls: s.cls || 'resonant', body: L.body || 'm', skin: L.skin || 0, hs: L.hs != null ? L.hs : 0, hair: L.hair || 0, eye: L.eye || 0, face: 1, t: 0, atk: 0 };
  if (!edit && !s.cls) st.hs = A.CLASSES[st.cls].hs;
  const root = document.createElement('div'); root.id = 'creator';
  root.innerHTML = `
  <div class="cr-panel">
    <div class="cr-head"><h2>${edit ? 'ปรับรูปลักษณ์ตัวละคร' : 'สร้างผู้ฟังเสียง'}</h2><span class="mut">${edit ? 'อาชีพเปลี่ยนไม่ได้หลังสร้างตัวละคร' : 'เลือกรูปลักษณ์และอาชีพของคุณ'}</span></div>
    <div class="cr-body">
      <div class="cr-left">
        <div class="cr-stage"><canvas id="crCv" width="260" height="300"></canvas>
          <div class="cr-turn"><button class="btn" data-a="turn">⟲ หมุน</button><button class="btn" data-a="atk">⚔ ท่าโจมตี</button><button class="btn" data-a="rand">🎲 สุ่ม</button></div></div>
        <label class="cr-lbl">ชื่อตัวละคร</label>
        <input id="crName" maxlength="16" placeholder="ตั้งชื่อ (1–16 ตัวอักษร)" value="${esc(st.name)}">
        <div class="cr-opt" data-k="body"></div>
        <div class="cr-opt" data-k="skin"></div>
        <div class="cr-opt" data-k="hs"></div>
        <div class="cr-opt" data-k="hair"></div>
        <div class="cr-opt" data-k="eye"></div>
      </div>
      <div class="cr-right">
        <div class="cr-classes"></div>
        <div class="cr-info"></div>
      </div>
    </div>
    <div class="cr-foot">${edit ? '<button class="btn" data-a="cancel">ยกเลิก</button>' : ''}<button class="btn gold big" data-a="ok">${edit ? '✔ บันทึก' : '▶ เริ่มการเดินทาง'}</button></div>
  </div>`;
  document.body.appendChild(root);
  const $ = (q) => root.querySelector(q);
  const cv = $('#crCv'), g = cv.getContext('2d');

  const swatches = (k, label, list, val) => {
    const box = root.querySelector(`.cr-opt[data-k="${k}"]`);
    box.innerHTML = `<label class="cr-lbl">${label}</label><div class="cr-sw">` + list.map((it, i) => {
      const [v, col, txt] = it; const on = v === val ? ' on' : '';
      return col ? `<button class="sw${on}" data-k="${k}" data-v="${i}" title="${esc(txt)}" style="background:${col}"></button>` : `<button class="chip${on}" data-k="${k}" data-v="${i}">${esc(txt)}</button>`;
    }).join('') + '</div>';
  };
  const renderOpts = () => {
    swatches('body', 'รูปร่าง', [['m', null, 'ชาย'], ['f', null, 'หญิง']], st.body);
    const pix = !!(A.ASSETS && A.ASSETS['spr_' + st.cls + '_' + st.body]);
    ['skin', 'hs', 'hair', 'eye'].forEach((k) => (root.querySelector(`.cr-opt[data-k="${k}"]`).style.display = pix ? 'none' : ''));
    if (pix) { root.querySelector('.cr-opt[data-k="skin"]').insertAdjacentHTML('beforebegin', ''); const n = root.querySelector('.cr-pixnote') || root.querySelector('.cr-opt[data-k="body"]').appendChild(Object.assign(document.createElement('div'), { className: 'cr-pixnote sub' })); n.textContent = 'โมเดลพิกเซลอนิเมะออกแบบตามอาชีพและรูปร่าง (Gemini)'; return; }
    swatches('skin', 'สีผิว', A.SKINS.map((c, i) => [i, c, 'ผิว ' + (i + 1)]), st.skin);
    swatches('hs', 'ทรงผม', A.HAIR_STYLES.map((n, i) => [i, null, n]), st.hs);
    swatches('hair', 'สีผม', A.HAIRS.map(([c, n], i) => [i, c, n]), st.hair);
    swatches('eye', 'สีตา', A.EYES.map(([c, n], i) => [i, c, n]), st.eye);
  };
  const renderClasses = () => {
    const keys = Object.keys(A.CLASSES);
    $('.cr-classes').innerHTML = keys.map((k) => { const c = A.CLASSES[k]; const lock = edit && k !== st.cls ? ' lock' : ''; return `<button class="cr-cls${k === st.cls ? ' on' : ''}${lock}" data-cls="${k}"><span class="ic">${c.icon}</span><b>${c.th}</b><small>${c.en}</small></button>`; }).join('');
    const c = A.CLASSES[st.cls], wc = A.WCLASS[c.wcls];
    const bars = Object.keys(BAR).map((b) => `<div class="cr-bar"><span>${BAR[b]}</span><i>${'<em class="f"></em>'.repeat(c.bars[b])}${'<em></em>'.repeat(5 - c.bars[b])}</i></div>`).join('');
    const attrs = Object.keys(c.attrs).map((a) => `${ATTR[a]} +${c.attrs[a]}`).join(' · ');
    const path = { p: 'Percussive (กระแทก)', h: 'Harmonic (ประสานเสียง)', t: 'Taciturn (เงียบงัน)' }[c.path];
    $('.cr-info').innerHTML = `<h3>${c.icon} ${c.th} <small class="mut">${c.en}</small></h3>
      <div class="cr-role">${c.role}</div><p>${c.desc}</p>${bars}
      <div class="cr-kv"><span>อาวุธ</span><b>${wc.icon} ${wc.th}</b></div>
      <div class="cr-kv"><span>ธาตุเสียง</span><b style="color:${A.ELC[wc.el]}">${A.EL[wc.el] ? A.EL[wc.el].i + ' ' + A.EL[wc.el].n : wc.el}</b></div>
      <div class="cr-kv"><span>สายสกิลแนะนำ</span><b>${path}</b></div>
      <div class="cr-kv"><span>ค่าสถานะเริ่มต้น</span><b>${attrs}</b></div>
      <div class="cr-kv"><span>พรสวรรค์อาชีพ</span><b>${c.perkTxt} · ATK +10% เมื่อใช้${wc.th}</b></div>
      <div class="cr-trait mut">${wc.trait}</div>`;
  };
  const look = () => { const c = A.CLASSES[st.cls]; return { spr: st.cls + '_' + st.body, hair: A.HAIRS[st.hair][0], skin: A.SKINS[st.skin], hs: st.hs, body: st.body, eye: A.EYES[st.eye][0], outfit: c.outfit, trim: c.trim, armorW: c.bodyArmor, hood: c.hood && st.hs === 7, shield: c.shield, weapon: c.wcls }; };
  let raf = 0, last = performance.now();
  const draw = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000); last = now; st.t += dt; if (st.atk > 0) st.atk -= dt;
    const W = cv.width, H = cv.height;
    g.clearRect(0, 0, W, H);
    const gr = g.createRadialGradient(W / 2, H * 0.78, 10, W / 2, H * 0.78, 130); gr.addColorStop(0, 'rgba(58,168,255,.28)'); gr.addColorStop(1, 'rgba(58,168,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(250,204,21,.35)'; g.lineWidth = 1.5; for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(W / 2, H * 0.82, 60 + k * 14 + Math.sin(st.t * 2 + k) * 3, 16 + k * 4, 0, 0, 7); g.stroke(); }
    const c = A.CLASSES[st.cls];
    g.save(); g.translate(W / 2, H * 0.82); g.scale(3.4, 3.4);
    const swing = st.atk > 0 ? 1 - st.atk / 0.45 : 0;
    A.drawHuman(g, look(), { face: st.face, walk: st.t, moving: Math.sin(st.t * 0.6) > 0.2, attacking: st.atk > 0, swing, weapon: c.wcls, el: A.WCLASS[c.wcls].el });
    g.restore();
    raf = requestAnimationFrame(draw);
  };
  raf = requestAnimationFrame(draw);

  const close = () => { cancelAnimationFrame(raf); root.classList.add('gone'); setTimeout(() => root.remove(), 400); };
  const apply = () => {
    const name = $('#crName').value.trim().slice(0, 16);
    if (!name) { $('#crName').focus(); $('#crName').classList.add('bad'); return; }
    s.name = name; s.flags.named = true;
    Object.assign(s.cosmetics.look, { hair: st.hair, hs: st.hs, skin: st.skin, body: st.body, eye: st.eye });
    if (!s.cls) {
      const c = A.CLASSES[st.cls]; s.cls = st.cls;
      for (const a in c.attrs) s.attrs[a] = (s.attrs[a] || 0) + c.attrs[a];
      const IT = A.items;
      if (!s.equip.weapon) {
        const w = IT.add(c.weapon, 1, { silent: true }); if (w) IT.equip(w);
        ['a_patch_hood', 'a_patch_vest', 'a_patch_gloves', 'a_patch_boots'].forEach((a) => { if (a === 'a_patch_hood' && !c.hood) return; const x = IT.add(a, 1, { silent: true }); if (x) IT.equip(x); });
        if (c.shield) { const sh = IT.add('s_buckler', 1, { silent: true }); if (sh) IT.equip(sh); }
        IT.add('cadence_tonic', 3, { silent: true });
      } else if (!s.inv.some((x) => x.id === c.weapon)) IT.add(c.weapon, 1, { silent: true });
      A.ui && A.ui.toast && A.ui.toast(`${c.icon} คุณคือ ${c.th} — ${c.perkTxt}`, 'good');
      if (A.builds) { A.builds.autoSlot(); setTimeout(() => A.ui.toast('⚔️ เปิดปุ่ม "อาชีพ & สายบิลด์" บนแถบเมนู เพื่อเลือกสายบิลด์แรก (ฟรี)', 'gold'), 2500); }
    }
    A.invalidate(); A.save();
    if (A.G && A.G.P) A.G.P.look = null;
    close(); done && done();
  };

  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    A.audio && A.audio.ensure && A.audio.ensure();
    if (b.dataset.cls) { if (edit) return; st.cls = b.dataset.cls; st.atk = 0.45; A.audio && A.audio.bell && A.audio.bell(220 + Object.keys(A.CLASSES).indexOf(st.cls) * 33, 0.07); renderClasses(); renderOpts(); return; }
    const k = b.dataset.k;
    if (k) { const v = +b.dataset.v; if (k === 'body') st.body = v === 0 ? 'm' : 'f'; else st[k] = v; renderOpts(); return; }
    switch (b.dataset.a) {
      case 'turn': st.face = -st.face; break;
      case 'atk': st.atk = 0.45; break;
      case 'rand': st.body = Math.random() < 0.5 ? 'm' : 'f'; st.skin = A.randi(0, A.SKINS.length - 1); st.hs = A.randi(0, A.HAIR_STYLES.length - 1); st.hair = A.randi(0, A.HAIRS.length - 1); st.eye = A.randi(0, A.EYES.length - 1); if (!edit) st.cls = A.pick(Object.keys(A.CLASSES)); renderOpts(); renderClasses(); break;
      case 'ok': apply(); break;
      case 'cancel': close(); break;
    }
  });
  $('#crName').addEventListener('input', (e) => e.target.classList.remove('bad'));
  $('#crName').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') apply(); });
  renderOpts(); renderClasses();
  if (!edit) setTimeout(() => $('#crName').focus(), 50);
};
})();
