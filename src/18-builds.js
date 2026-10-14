// ASTERFALL — Class builds (สายบิลด์) & class active skills
// Each class: 1 core active (all builds) + 3 builds, each with a mastery passive and 3 actives.
// Skills are data-driven: `fx` is a list of primitives run by A.builds.cast.
(() => {
const A = window.A;
const B = (A.builds = {});
const sk = (th, icon, lv, arc, cd, el, d, fx) => ({ th, icon, lv, arc, cd, el, d, fx });
// primitives
const aoe = (r, coef, o) => Object.assign({ k: 'aoe', r, coef }, o);
const front = (r, coef, o) => Object.assign({ k: 'aoe', r, coef, at: 'front' }, o);
const tgt = (r, coef, o) => Object.assign({ k: 'aoe', r, coef, at: 'target' }, o);
const cone = (r, arc, coef, o) => Object.assign({ k: 'cone', r, arc, coef }, o);
const dash = (d, coef, o) => Object.assign({ k: 'dash', d, coef }, o);
const leap = (d, r, coef, o) => Object.assign({ k: 'leap', d, r, coef }, o);
const proj = (n, spread, coef, o) => Object.assign({ k: 'proj', n, spread, coef }, o);
const field = (r, t, coef, o) => Object.assign({ k: 'field', r, t, coef }, o);
const multi = (n, gap, fx) => ({ k: 'multi', n, gap, fx });
const buff = (t, sub) => ({ k: 'buff', t, sub });
const heal = (pct) => ({ k: 'heal', pct });
const shield = (pct) => ({ k: 'shield', pct });
const pull = (r, o) => Object.assign({ k: 'pull', r }, o);

A.CLASS_KIT = {
  bellwarden: {
    core: { id: 'bw_toll', ...sk('ระฆังเตือนภัย', '🔔', 1, 15, 8, 'infra', 'ทุบระฆังรอบตัว สตั๊นศัตรูรัศมี 2.5 ม. 0.6 วิ และได้โล่ 10% HP', [aoe(2.5, 1.4, { st: { stun: 0.6 } }), shield(10)]) },
    builds: {
      bastion: { th: 'ป้อมปราการ', en: 'Bastion', icon: '🛡️', role: 'แทงก์ยืนหน้า ดึงศัตรู ป้องกันทีม', passive: { PERCENT_DEF: 15, PERCENT_HP: 10 }, ptxt: 'DEF +15%, HP +10%',
        skills: [
          { id: 'bw_aegis', ...sk('โล่ทองเหลือง', '🛡️', 4, 20, 14, 'infra', 'โล่ 25% HP และ DEF +30% นาน 6 วิ', [shield(25), buff(6, { PERCENT_DEF: 30 })]) },
          { id: 'bw_challenge', ...sk('เสียงท้าประลอง', '📯', 10, 20, 12, 'infra', 'ดึงศัตรูรัศมี 5 ม. เข้าหาตัว แล้วทำให้ช้า 3 วิ', [pull(5, { st: { slow: 3 } }), aoe(2, 1.2)]) },
          { id: 'bw_wall', ...sk('กำแพงมหาวิหาร', '⛪', 18, 35, 22, 'infra', 'สร้างเขตระฆังรอบตัว 6 วิ ตรึงศัตรูที่อยู่ข้างใน และ DEF +20%', [field(3, 6, 0.4, { at: 'self', st: { root: 0.4 } }), buff(6, { PERCENT_DEF: 20 })]) }
        ] },
      quake: { th: 'แผ่นดินไหว', en: 'Quake', icon: '🌋', role: 'ดาเมจหมู่ ยกลอยศัตรู', passive: { PERCENT_ATK: 10 }, ptxt: 'ATK +10%',
        skills: [
          { id: 'bw_fault', ...sk('รอยเลื่อน', '⚡', 4, 20, 9, 'infra', 'ทุบพื้นเป็นรูปพัด 4 ม. ดาเมจ 240% ยกลอยศัตรูตัวเล็ก', [cone(4, 70, 2.4, { st: { launch: 1 } })]) },
          { id: 'bw_after', ...sk('อาฟเตอร์ช็อก', '〰️', 10, 25, 12, 'infra', 'คลื่นสั่นต่อเนื่อง 3 ระลอก ระลอกละ 120% รัศมี 2.5 ม.', [multi(3, 350, [aoe(2.5, 1.2)])]) },
          { id: 'bw_cataclysm', ...sk('ระฆังมหาวิบัติ', '💥', 18, 40, 20, 'infra', 'กระโดดไปข้างหน้า 4 ม. ทุบลง ดาเมจ 400% รัศมี 3.5 ม. สตั๊น 1.2 วิ', [leap(4, 3.5, 4, { st: { stun: 1.2 } })]) }
        ] },
      executioner: { th: 'ผู้ลงทัณฑ์', en: 'Executioner', icon: '⚖️', role: 'ทุบเป้าเดี่ยวแรงสุด ล่าบอส', passive: { CRIT_DMG: 25, CRIT_RATE: 4 }, ptxt: 'แรงคริติคอล +25%, คริติคอล +4%',
        skills: [
          { id: 'bw_verdict', ...sk('คำพิพากษา', '🔨', 4, 20, 8, 'infra', 'ทุบเป้าหน้า 450% และทำให้เกราะร้าว (Shatter) 5 วิ', [front(1.3, 4.5, { st: { shatter: 5 } })]) },
          { id: 'bw_confess', ...sk('คำสารภาพเหล็ก', '⛓️', 10, 20, 10, 'infra', 'พุ่งไปข้างหน้า 4 ม. ชนทุกตัวที่ขวาง 200%', [dash(4, 2)]) },
          { id: 'bw_lasttoll', ...sk('ระฆังสุดท้าย', '⚱️', 18, 45, 24, 'infra', 'ทุบครั้งเดียว 700% สตั๊น 1 วิ — ดาเมจ ×1.5 ถ้าเป้า HP ต่ำกว่า 30%', [front(1.5, 7, { st: { stun: 1 }, exec: 1.5 })]) }
        ] }
    }
  },
  resonant: {
    core: { id: 'rb_echo', ...sk('ฟันสะท้อนเสียง', '🗡️', 1, 15, 6, 'infra', 'ฟันกวาดครึ่งวงหน้า 2.2 ม. ดาเมจ 180%', [cone(2.2, 120, 1.8)]) },
    builds: {
      shieldbearer: { th: 'อัศวินโล่', en: 'Shieldbearer', icon: '🛡️', role: 'ยืนหน้า สตั๊น ฟื้นตัวเอง', passive: { PERCENT_DEF: 12, PERCENT_HP: 8 }, ptxt: 'DEF +12%, HP +8%',
        skills: [
          { id: 'rb_bash', ...sk('กระแทกโล่', '🔰', 4, 15, 8, 'infra', 'ฟาดโล่ใส่เป้าหน้า 150% สตั๊น 1.2 วิ', [front(1.4, 1.5, { st: { stun: 1.2 } })]) },
          { id: 'rb_rally', ...sk('คอร์ดรวมพล', '🎺', 10, 25, 18, 'over', 'ฟื้น HP 15% และได้โล่ 15%', [heal(15), shield(15)]) },
          { id: 'rb_charge', ...sk('บุกทะลวงโล่', '🐂', 18, 30, 14, 'infra', 'พุ่งด้วยโล่ 5 ม. 160% ผลักศัตรูกระเด็น', [dash(5, 1.6, { kb: 2 })]) }
        ] },
      tempest: { th: 'ใบมีดพายุ', en: 'Tempest', icon: '🌪️', role: 'หมุนฟันหมู่ เร่งความเร็ว', passive: { PERCENT_ATK: 8, SPEED: 5 }, ptxt: 'ATK +8%, ความเร็ว +5%',
        skills: [
          { id: 'rb_whirl', ...sk('หมุนวนพายุ', '🌀', 4, 20, 9, 'infra', 'หมุนดาบ 3 รอบ รอบละ 110% รัศมี 2 ม.', [multi(3, 250, [aoe(2, 1.1)])]) },
          { id: 'rb_gale', ...sk('ฟันลมกรด', '🍃', 10, 25, 10, 'infra', 'ฟันกวาดกว้าง 160° ระยะ 3.5 ม. 250%', [cone(3.5, 160, 2.5)]) },
          { id: 'rb_storm', ...sk('คมพายุคลั่ง', '⛈️', 18, 35, 24, 'infra', 'ความเร็ว +20% และ ATK +15% นาน 8 วิ', [buff(8, { SPEED: 20, PERCENT_ATK: 15 })]) }
        ] },
      echoblade: { th: 'ดาบคลื่นไกล', en: 'Echo Blade', icon: '🌊', role: 'ฟันคลื่นระยะกลาง ติดเลือดไหล', passive: { EFFECT_HIT: 10, CRIT_RATE: 5 }, ptxt: 'ติดสถานะ +10%, คริติคอล +5%',
        skills: [
          { id: 'rb_wave', ...sk('คลื่นเสียงฟัน', '🌊', 4, 15, 6, 'infra', 'ปล่อยคลื่นดาบทะลุศัตรู 220%', [proj(1, 0, 2.2, { pierce: 1, spd: 11 })]) },
          { id: 'rb_twin', ...sk('ก้องคู่แฝด', '♊', 10, 20, 9, 'infra', 'ปล่อยคลื่น 3 สายเป็นพัด สายละ 140%', [proj(3, 30, 1.4, { spd: 11 })]) },
          { id: 'rb_rend', ...sk('กรีดสะท้อน', '🩸', 18, 30, 14, 'infra', 'สร้างเขตคลื่นด้านหน้า 4 วิ ดาเมจต่อเนื่องและเลือดไหล', [field(2, 4, 0.8, { at: 'front', st: { bleed: 3 } })]) }
        ] }
    }
  },
  duelist: {
    core: { id: 'du_lunge', ...sk('แทงพุ่ง', '🤺', 1, 10, 5, 'ultra', 'พุ่งแทงไปข้างหน้า 3 ม. 180%', [dash(3, 1.8)]) },
    builds: {
      needledance: { th: 'ระบำเข็ม', en: 'Needle Dance', icon: '💃', role: 'แทงรัวหลายครั้ง', passive: { SPEED: 8, PERCENT_ATK: 4 }, ptxt: 'ความเร็ว +8%, ATK +4%',
        skills: [
          { id: 'du_flurry', ...sk('แทงรัว', '✳️', 4, 15, 7, 'ultra', 'แทงรัว 5 ครั้ง ครั้งละ 60%', [multi(5, 110, [front(1.3, 0.6)])]) },
          { id: 'du_riposte', ...sk('ท่าโต้กลับ', '🔁', 10, 20, 14, 'ultra', 'คริติคอล +25% นาน 4 วิ และโล่ 10%', [buff(4, { CRIT_RATE: 25 }), shield(10)]) },
          { id: 'du_thousand', ...sk('พันเข็มประสาน', '🌠', 18, 40, 20, 'ultra', 'แทง 8 ครั้ง ครั้งละ 50% ติดเลือดไหล', [multi(8, 90, [front(1.6, 0.5, { st: { bleed: 2 } })])]) }
        ] },
      pinpoint: { th: 'นักล่าจุดตาย', en: 'Pinpoint', icon: '🎯', role: 'คริติคอลเป้าเดี่ยว', passive: { CRIT_RATE: 8, CRIT_DMG: 10 }, ptxt: 'คริติคอล +8%, แรงคริติคอล +10%',
        skills: [
          { id: 'du_vital', ...sk('แทงจุดชีพ', '❤️‍🔥', 4, 20, 8, 'ultra', 'แทงเป้าหน้า 350% และทำให้เกราะร้าว 4 วิ', [front(1.2, 3.5, { st: { shatter: 4 } })]) },
          { id: 'du_focus', ...sk('สมาธิเฉียบ', '👁️', 10, 20, 18, 'ultra', 'แรงคริติคอล +40% นาน 6 วิ', [buff(6, { CRIT_DMG: 40 })]) },
          { id: 'du_coup', ...sk('ปิดฉาก', '☠️', 18, 40, 20, 'ultra', 'พุ่ง 5 ม. 450% — ดาเมจ ×1.5 ถ้าเป้า HP ต่ำกว่า 30%', [dash(5, 4.5, { exec: 1.5 })]) }
        ] },
      ultrafencer: { th: 'นักดาบคลื่นอัลตรา', en: 'Ultra Fencer', icon: '📡', role: 'ยิงเข็มคลื่นระยะไกล', passive: { EFFECT_HIT: 12, PERCENT_ATK: 4 }, ptxt: 'ติดสถานะ +12%, ATK +4%',
        skills: [
          { id: 'du_needle', ...sk('เข็มอัลตราโซนิก', '📍', 4, 15, 5, 'ultra', 'ยิงเข็มคลื่นเร็วทะลุศัตรู 200%', [proj(1, 0, 2, { pierce: 1, spd: 16 })]) },
          { id: 'du_fan', ...sk('พัดส้อมเสียง', '🪭', 10, 25, 9, 'ultra', 'ยิงเข็ม 5 เล่มเป็นพัด เล่มละ 90%', [proj(5, 50, 0.9, { spd: 14 })]) },
          { id: 'du_shatterfield', ...sk('สนามแตกร้าว', '💠', 18, 35, 16, 'ultra', 'สร้างเขตคลื่นด้านหน้า 5 วิ ดาเมจต่อเนื่องและทำให้ช้า', [field(2.5, 5, 0.6, { at: 'front', st: { slow: 1 } })]) }
        ] }
    }
  },
  reaper: {
    core: { id: 'rp_reap', ...sk('เกี่ยววิญญาณ', '⚰️', 1, 15, 6, 'sil', 'เหวี่ยงเคียวกว้าง 200° 160% ติดเลือดไหล', [cone(2.4, 200, 1.6, { st: { bleed: 3 } })]) },
    builds: {
      shade: { th: 'เงามรณะ', en: 'Shade', icon: '🌑', role: 'ลอบสังหาร พุ่งเข้าออกเร็ว', passive: { CRIT_DMG: 25 }, ptxt: 'แรงคริติคอล +25%',
        skills: [
          { id: 'rp_step', ...sk('ก้าวเงา', '👣', 4, 20, 9, 'sil', 'พุ่งทะลุ 5 ม. 250% แล้วคริติคอล +30% นาน 3 วิ', [dash(5, 2.5), buff(3, { CRIT_RATE: 30 })]) },
          { id: 'rp_mark', ...sk('ตราเงียบงัน', '🔇', 10, 20, 10, 'sil', 'ฟันเป้าหน้า 200% ดับเสียง (Nullify) และเกราะร้าว 5 วิ', [front(1.3, 2, { st: { nullify: 5, shatter: 5 } })]) },
          { id: 'rp_exec', ...sk('ประหาร', '🪦', 18, 45, 22, 'sil', 'ฟันครั้งเดียว 600% — ดาเมจ ×1.6 ถ้าเป้า HP ต่ำกว่า 30%', [front(1.5, 6, { exec: 1.6 })]) }
        ] },
      harvest: { th: 'พายุเคียว', en: 'Harvest', icon: '🌾', role: 'หมุนเคียวหมู่ ดูดเลือดคืน', passive: { PERCENT_ATK: 8, PERCENT_HP: 8 }, ptxt: 'ATK +8%, HP +8%',
        skills: [
          { id: 'rp_cyclone', ...sk('พายุเคียว', '🌪️', 4, 20, 10, 'sil', 'หมุน 4 รอบ รอบละ 90% รัศมี 2.3 ม. ติดเลือดไหล', [multi(4, 260, [aoe(2.3, 0.9, { st: { bleed: 2 } })])]) },
          { id: 'rp_crescent', ...sk('ขว้างจันทร์เสี้ยว', '🌙', 10, 20, 8, 'sil', 'ขว้างเคียวทะลุศัตรู 200% ติดเลือดไหล', [proj(1, 0, 2, { pierce: 1, spd: 10, st: { bleed: 3 } })]) },
          { id: 'rp_grim', ...sk('เก็บเกี่ยวมรณะ', '💀', 18, 40, 20, 'sil', 'เหวี่ยงรอบตัว 3.5 ม. 250% และฟื้น HP 10%', [aoe(3.5, 2.5), heal(10)]) }
        ] },
      voidbinder: { th: 'ผู้ผนึกสุญญากาศ', en: 'Void Binder', icon: '🕳️', role: 'คุมฝูง ดึง ตรึง ดับเสียง', passive: { EFFECT_HIT: 15 }, ptxt: 'ติดสถานะ +15%',
        skills: [
          { id: 'rp_grasp', ...sk('มือสุญญากาศ', '🫳', 4, 20, 12, 'sil', 'ดึงศัตรูรัศมี 5 ม. เข้ามาและตรึง 1.5 วิ', [pull(5, { st: { root: 1.5 } })]) },
          { id: 'rp_hush', ...sk('เขตเงียบ', '🤫', 10, 25, 16, 'sil', 'เขตรอบตัว 3 ม. 6 วิ ดับเสียงและทำให้ช้า', [field(3, 6, 0.5, { at: 'self', st: { nullify: 0.5, slow: 0.5 } })]) },
          { id: 'rp_horizon', ...sk('ขอบฟ้าเหตุการณ์', '⚫', 18, 45, 24, 'sil', 'ระเบิดสุญญากาศรอบตัว 4 ม. 300% สตั๊น 1.5 วิ', [aoe(4, 3, { st: { stun: 1.5 } })]) }
        ] }
    }
  },
  chime_mage: {
    core: { id: 'cm_bolt', ...sk('ลูกระฆังเวท', '🔮', 1, 10, 3, 'over', 'ยิงลูกคลื่นโอเวอร์โทน 180%', [proj(1, 0, 1.8, { spd: 12 })]) },
    builds: {
      crescendo: { th: 'เพลิงเสียง', en: 'Crescendo', icon: '🎆', role: 'เวทดาเมจหมู่ระยะไกล', passive: { PERCENT_ATK: 12 }, ptxt: 'ATK +12%',
        skills: [
          { id: 'cm_barrage', ...sk('ระดมโน้ต', '🎶', 4, 20, 8, 'over', 'ยิงลูกคลื่น 3 ลูกต่อเนื่อง ลูกละ 120%', [multi(3, 180, [proj(1, 0, 1.2, { spd: 13 })])]) },
          { id: 'cm_nova', ...sk('โนวากังวาน', '✴️', 10, 25, 10, 'over', 'ระเบิดคลื่นที่เป้าใกล้สุด (8 ม.) รัศมี 2.5 ม. 280%', [tgt(2.5, 2.8)]) },
          { id: 'cm_grand', ...sk('มหาเครสเชนโด', '🎇', 18, 45, 22, 'over', 'เขตระเบิดเสียงที่เป้า 4 วิ ดาเมจต่อเนื่องและเกราะร้าว', [field(3.5, 4, 1.4, { at: 'target', st: { shatter: 1 } })]) }
        ] },
      harmonist: { th: 'ผู้ประสานใจ', en: 'Harmonist', icon: '💞', role: 'ฮีล โล่ บัฟ (ซัพพอร์ต)', passive: { PERCENT_HP: 10, PERCENT_DEF: 8 }, ptxt: 'HP +10%, DEF +8%',
        skills: [
          { id: 'cm_heal', ...sk('คอร์ดเยียวยา', '💚', 4, 20, 10, 'over', 'ฟื้น HP 25% (เพื่อนร่วมทางใกล้ ๆ ได้ด้วย)', [heal(25)]) },
          { id: 'cm_ward', ...sk('ผนึกคู่ห้า', '🔯', 10, 25, 18, 'over', 'โล่ 30% HP และ DEF +20% นาน 8 วิ', [shield(30), buff(8, { PERCENT_DEF: 20 })]) },
          { id: 'cm_tempo', ...sk('เพลงเร่งจังหวะ', '⏩', 18, 35, 26, 'over', 'ความเร็ว +20%, ATK +10% นาน 10 วิ และฟื้น HP 10%', [buff(10, { SPEED: 20, PERCENT_ATK: 10 }), heal(10)]) }
        ] },
      binder: { th: 'ผู้ร้อยพันธนาการ', en: 'Binder', icon: '⛓️', role: 'ตรึง สตั๊น คุมศัตรู', passive: { EFFECT_HIT: 15 }, ptxt: 'ติดสถานะ +15%',
        skills: [
          { id: 'cm_chain', ...sk('โซ่ไม่ประสาน', '🔗', 4, 15, 8, 'over', 'ยิงโซ่คลื่น 140% ตรึงเป้า 2 วิ', [proj(1, 0, 1.4, { spd: 12, st: { root: 2 } })]) },
          { id: 'cm_gravity', ...sk('ระฆังแรงโน้มถ่วง', '🌀', 10, 25, 14, 'over', 'เขตที่เป้า 5 วิ ทำให้ช้าและดาเมจต่อเนื่อง', [field(3, 5, 0.4, { at: 'target', st: { slow: 0.5 } })]) },
          { id: 'cm_stasis', ...sk('ระฆังหยุดกาล', '⏸️', 18, 40, 22, 'over', 'ระเบิดที่เป้า รัศมี 3 ม. 150% สตั๊น 2 วิ', [tgt(3, 1.5, { st: { stun: 2 } })]) }
        ] }
    }
  },
  pulse_monk: {
    core: { id: 'pm_palm', ...sk('ฝ่ามือชีพจร', '🖐️', 1, 10, 5, 'infra', 'กระแทกฝ่ามือหน้า 200% ผลักกระเด็น', [front(1.5, 2, { kb: 1.5 })]) },
    builds: {
      stormfist: { th: 'หมัดพายุ', en: 'Storm Fist', icon: '👊', role: 'ต่อยรัวคอมโบ', passive: { SPEED: 10 }, ptxt: 'ความเร็ว +10%',
        skills: [
          { id: 'pm_hundred', ...sk('ร้อยชีพจร', '💢', 4, 20, 8, 'infra', 'ต่อยรัว 6 ครั้ง ครั้งละ 55%', [multi(6, 90, [front(1.3, 0.55)])]) },
          { id: 'pm_rising', ...sk('หมัดเสยจังหวะ', '⤴️', 10, 20, 9, 'infra', 'เสยหมัด 220% ยกลอยศัตรู', [front(1.6, 2.2, { st: { launch: 1 } })]) },
          { id: 'pm_heartquake', ...sk('คอมโบหัวใจสะเทือน', '💓', 18, 40, 20, 'infra', 'ระเบิดหมัด 4 ระลอก ระลอกละ 120% รัศมี 2 ม. ระลอกสุดท้ายสตั๊น', [multi(3, 200, [aoe(2, 1.2)]), aoe(2.2, 1.2, { st: { stun: 1.2 }, delay: 650 })]) }
        ] },
      ironbody: { th: 'กายเหล็ก', en: 'Iron Body', icon: '🗿', role: 'บรูเซอร์ อึด ฟื้นตัวเอง', passive: { PERCENT_HP: 12, PERCENT_DEF: 6 }, ptxt: 'HP +12%, DEF +6%',
        skills: [
          { id: 'pm_ironskin', ...sk('ผิวเหล็ก', '🪨', 4, 20, 16, 'infra', 'DEF +40% นาน 6 วิ และโล่ 15%', [buff(6, { PERCENT_DEF: 40 }), shield(15)]) },
          { id: 'pm_meditate', ...sk('สมาธิชีพจร', '🧘', 10, 20, 20, 'infra', 'ฟื้น HP 20%', [heal(20)]) },
          { id: 'pm_mountain', ...sk('หมัดทลายภูผา', '⛰️', 18, 40, 18, 'infra', 'กระโดด 3 ม. ทุบลง 300% รัศมี 2.5 ม. สตั๊น 1 วิ', [leap(3, 2.5, 3, { st: { stun: 1 } })]) }
        ] },
      chakra: { th: 'จักระสะท้อน', en: 'Echo Chakra', icon: '🔆', role: 'ปล่อยพลังลมปราณระยะกลาง', passive: { EFFECT_HIT: 8, PERCENT_ATK: 5 }, ptxt: 'ติดสถานะ +8%, ATK +5%',
        skills: [
          { id: 'pm_wave', ...sk('คลื่นจักระ', '🔆', 4, 15, 6, 'infra', 'ปล่อยคลื่นลมปราณทะลุ 200%', [proj(1, 0, 2, { pierce: 1, spd: 12 })]) },
          { id: 'pm_barrage', ...sk('ระดมหมัดวิญญาณ', '👐', 10, 25, 10, 'infra', 'ยิงหมัดพลัง 4 ลูกเป็นพัด ลูกละ 100%', [proj(4, 40, 1, { spd: 12 })]) },
          { id: 'pm_mantra', ...sk('มนตราสะท้อน', '🕉️', 18, 35, 22, 'infra', 'เขตรอบตัว 3 ม. 6 วิ ดาเมจต่อเนื่อง และ ATK +10%', [field(3, 6, 0.7, { at: 'self' }), buff(6, { PERCENT_ATK: 10 })]) }
        ] }
    }
  }
};
// flat index: A.CSKILLS[id] = skill (+ cls, build)
A.CSKILLS = {};
for (const c in A.CLASS_KIT) { const K = A.CLASS_KIT[c]; A.CSKILLS[K.core.id] = Object.assign(K.core, { cls: c, build: null }); for (const b in K.builds) K.builds[b].skills.forEach((s) => (A.CSKILLS[s.id] = Object.assign(s, { cls: c, build: b }))); }
B.RESPEC_GOLD = 5000;

// ------------------------------------------------------------------ state helpers
const S = () => A.S;
B.kit = () => A.CLASS_KIT[S().cls] || null;
B.build = () => { const K = B.kit(); return K && S().build ? K.builds[S().build] : null; };
B.known = (id) => { const s = A.CSKILLS[id], st = S(); return !!s && s.cls === st.cls && (s.build === null || s.build === st.build) && st.level >= s.lv; };
B.list = () => { const K = B.kit(); if (!K) return []; const b = B.build(); return [K.core].concat(b ? b.skills : []); };
B.choose = (bid) => {
  const s = S(), K = B.kit(); if (!K || !K.builds[bid] || s.build === bid) return;
  if (s.build) { if (s.gold < B.RESPEC_GOLD) { A.ui.toast(`ต้องใช้ ${A.fmt(B.RESPEC_GOLD)} ทองเพื่อเปลี่ยนสายบิลด์`, 'bad'); return; } s.gold -= B.RESPEC_GOLD; }
  const old = s.build; s.build = bid;
  // swap hotbar entries of the old build for the new build's skills
  const oldIds = old ? K.builds[old].skills.map((x) => x.id) : [];
  s.hotbar = s.hotbar.map((h) => (oldIds.includes(h) ? null : h));
  B.autoSlot();
  A.invalidate(); A.save(); A.ui.renderHotbar && A.ui.renderHotbar();
  A.ui.toast(`${K.builds[bid].icon} สายบิลด์: ${K.builds[bid].th} — ${K.builds[bid].ptxt}`, 'good');
};
B.autoSlot = () => {
  const s = S(); B.list().forEach((sk) => { if (!B.known(sk.id) || s.hotbar.includes(sk.id)) return; const free = [1, 2, 3, 4, 5].find((i) => !s.hotbar[i] || s.hotbar[i] === 'dodge' && false); if (free != null) s.hotbar[free] = sk.id; });
};
A.on && A.on('levelup', () => { const before = S().hotbar.join(); B.autoSlot(); if (S().hotbar.join() !== before) { A.ui.renderHotbar && A.ui.renderHotbar(); const n = B.list().filter((x) => x.lv === S().level); n.forEach((x) => A.ui.toast(`✨ สกิลใหม่: ${x.icon} ${x.th}`, 'gold')); } });

// ------------------------------------------------------------------ casting engine
const cds = () => A.combat.cds;
B.canCast = (id) => {
  const s = A.CSKILLS[id], p = A.G.P;
  if (!B.known(id)) return S().level < (s ? s.lv : 0) ? `ต้องเลเวล ${s.lv}` : 'ไม่ใช่สกิลของสายนี้';
  if ((cds()[id] || 0) > A.now()) return 'คูลดาวน์';
  if (p.statusMoth) return 'มอดดูดเสียงเกาะอยู่';
  if ((p.status.silence || 0) > 0) return 'Soul-Deafness';
  if (A.world && A.world.inSilentZone(A.G.map, p.x, p.y)) return 'เขตสุญญากาศ 0 dB';
  if (p.arc < (s.arc || 0)) return 'Resonance Arc ไม่พอ';
  return null;
};
const dir = () => { const p = A.G.P; const t = A.G.target && !A.G.target.dead ? A.G.target : null; if (t && Math.hypot(t.x - p.x, t.y - p.y) < 9) { const a = Math.atan2(t.y - p.y, t.x - p.x); return [Math.cos(a), Math.sin(a)]; } const l = Math.hypot(p.dirX || 0, p.dirY || 0) || 0; return l ? [p.dirX / l, p.dirY / l] : [p.face >= 0 ? 1 : -1, 0]; };
const nearestTarget = (r) => { const p = A.G.P; const t = A.G.target && !A.G.target.dead && Math.hypot(A.G.target.x - p.x, A.G.target.y - p.y) <= r ? A.G.target : null; if (t) return t; return A.combat.monsNear(p.x, p.y, r).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0] || null; };
const applySt = (e, st) => { if (!st || e.dead) return; for (const k in st) { if ((k === 'stun' || k === 'launch' || k === 'root') && e.def.boss) { e.status[k] = Math.max(e.status[k] || 0, st[k] * 0.3); continue; } e.status[k] = Math.max(e.status[k] || 0, st[k]); } };
const hit = (e, f, el) => { let coef = f.coef; if (f.exec && e.hp < e.maxHp * 0.3) coef *= f.exec; A.combat.hitMon(e, { coef, el, noDoppler: 1 }); applySt(e, f.st); if (f.kb && !e.def.boss) { const p = A.G.P, dx = e.x - p.x, dy = e.y - p.y, l = Math.hypot(dx, dy) || 1; A.moveEnt(e, (dx / l) * f.kb, (dy / l) * f.kb); } };
const run = (f, sk) => {
  const G = A.G, p = G.P, el = f.el || sk.el, col = A.ELC[el] || '#fff', CB = A.combat;
  if (f.delay) { const g = Object.assign({}, f, { delay: 0 }); setTimeout(() => !p.dead && run(g, sk), f.delay); return; }
  const [dx, dy] = dir();
  switch (f.k) {
    case 'aoe': {
      let cx = p.x, cy = p.y;
      if (f.at === 'front') { cx += dx * (f.r * 0.8); cy += dy * (f.r * 0.8); }
      if (f.at === 'target') { const t = nearestTarget(8); if (t) { cx = t.x; cy = t.y; } else { cx += dx * 4; cy += dy * 4; } }
      A.fx.ring(cx, cy, f.r, col, 0.45, { w: 6 }); A.fx.burst(cx, cy, col, 14, 2);
      CB.monsNear(cx, cy, f.r).forEach((e) => hit(e, f, el)); if (f.st && f.st.stun) A.fx.shake(6); break;
    }
    case 'cone': {
      const half = (f.arc / 2) * Math.PI / 180, a0 = Math.atan2(dy, dx);
      for (let k = -2; k <= 2; k++) { const a = a0 + (half * k) / 2; A.fx.beam(p.x, p.y, p.x + Math.cos(a) * f.r, p.y + Math.sin(a) * f.r, col, 0.22, 3); }
      CB.monsNear(p.x, p.y, f.r).forEach((e) => { let d = Math.atan2(e.y - p.y, e.x - p.x) - a0; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) <= half + 0.15) hit(e, f, el); }); break;
    }
    case 'dash': case 'leap': {
      const sx = p.x, sy = p.y; const hitSet = new Set();
      for (let k = 0; k < f.d; k += 0.25) { A.moveEnt(p, dx * 0.25, dy * 0.25); if (f.k === 'dash') CB.monsNear(p.x, p.y, 0.9).forEach((e) => { if (!hitSet.has(e)) { hitSet.add(e); hit(e, f, el); } }); }
      p.iframe = Math.max(p.iframe || 0, 0.3);
      A.fx.beam(sx, sy, p.x, p.y, col, 0.3, 6);
      if (f.k === 'leap') { A.fx.ring(p.x, p.y, f.r, col, 0.6, { w: 10 }); A.fx.shake(10); CB.monsNear(p.x, p.y, f.r).forEach((e) => hit(e, f, el)); }
      break;
    }
    case 'proj': {
      const a0 = Math.atan2(dy, dx), n = f.n || 1;
      for (let i = 0; i < n; i++) {
        const a = a0 + (n > 1 ? ((i / (n - 1)) - 0.5) * (f.spread * Math.PI / 180) : 0), spd = f.spd || 12; const seen = new Set();
        CB.proj({ x: p.x, y: p.y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, el, kind: 'needle', life: 0.75, pierce: !!f.pierce, onHit: (e) => { if (seen.has(e)) return; seen.add(e); hit(e, f, el); } });
      }
      break;
    }
    case 'field': {
      let cx = p.x, cy = p.y; if (f.at === 'front') { cx += dx * 2; cy += dy * 2; } if (f.at === 'target') { const t = nearestTarget(8); if (t) { cx = t.x; cy = t.y; } else { cx += dx * 4; cy += dy * 4; } }
      G.cfields = G.cfields || []; G.cfields.push({ x: cx, y: cy, r: f.r, t: f.t, coef: f.coef, el, st: f.st, acc: 0, follow: f.at === 'self' }); break;
    }
    case 'pull': {
      A.fx.ring(p.x, p.y, f.r, col, 0.5, { w: 4 });
      CB.monsNear(p.x, p.y, f.r).forEach((e) => { if (!e.def.boss) { const ex = e.x - p.x, ey = e.y - p.y, l = Math.hypot(ex, ey) || 1; A.moveEnt(e, -(ex / l) * Math.max(0, l - 1.2), -(ey / l) * Math.max(0, l - 1.2)); } applySt(e, f.st); e.alert = true; }); break;
    }
    case 'multi': { for (let i = 0; i < f.n; i++) setTimeout(() => { if (!p.dead) f.fx.forEach((g) => run(g, sk)); }, i * f.gap); break; }
    case 'buff': {
      const s = S(); s.buffs = (s.buffs || []).filter((b) => b.id !== 'cs_' + sk.id && b.until > Date.now()); s.buffs.push({ id: 'cs_' + sk.id, until: Date.now() + f.t * 1000, sub: f.sub, icon: sk.icon });
      A.invalidate(); setTimeout(() => A.invalidate(), f.t * 1000 + 50); A.fx.ring(p.x, p.y, 1.4, col, 0.6); break;
    }
    case 'heal': { A.player.heal(p.maxHp * f.pct / 100); G.ents.forEach((c) => { if (c.type === 'companion' && Math.hypot(c.x - p.x, c.y - p.y) < 6) c.hp = Math.min(c.maxHp, c.hp + c.maxHp * f.pct / 100); }); A.fx.ring(p.x, p.y, 2, '#4ade80', 0.6); break; }
    case 'shield': { p.shield = Math.max(p.shield || 0, p.maxHp * f.pct / 100); A.fx.ring(p.x, p.y, 1.6, '#facc15', 0.6, { w: 5 }); break; }
  }
};
B.cast = (id) => {
  const sk = A.CSKILLS[id], p = A.G.P;
  if (p.dead || A.G.cutscene) return;
  const why = B.canCast(id); if (why) { A.fx.num(p.x, p.y, why, '#fbbf24', { small: 1, force: 1 }); return; }
  p.arc -= sk.arc || 0; cds()[id] = A.now() + sk.cd * 1000; A.G.combatT = Math.max(A.G.combatT, 4);
  const w = S().equip.weapon; if (w) w.stab = Math.max(0, (w.stab ?? 100) - 3);
  p.atkT = 0.35; p.atkDur = 0.35; A.player.noise = Math.max(A.player.noise, 60);
  A.audio.tone(sk.el === 'ultra' ? 880 : sk.el === 'over' ? 523 : sk.el === 'sil' ? 180 : 110, 0.35, 'triangle', 0.05);
  sk.fx.forEach((f) => run(f, sk));
  A.fx.num(p.x, p.y, sk.th, A.ELC[sk.el] || '#fff', { small: 1, force: 1, z: 80 });
  A.emit('cast', id);
};
B.update = (dt) => {
  const G = A.G; if (!G.cfields || !G.cfields.length) return;
  G.cfields = G.cfields.filter((f) => {
    f.t -= dt; f.acc += dt; if (f.follow) { f.x = G.P.x; f.y = G.P.y; }
    if (f.acc >= 0.5) { f.acc = 0; A.combat.monsNear(f.x, f.y, f.r).forEach((e) => { if (f.coef) A.combat.hitMon(e, { coef: f.coef * 0.5, el: f.el, small: 0, noDoppler: 1 }); applySt(e, f.st); }); }
    if (Math.random() < dt * 6) A.fx.ring(f.x, f.y, f.r, A.ELC[f.el] || '#fff', 0.4, { w: 2, a: 0.5 });
    return f.t > 0;
  });
};

// ------------------------------------------------------------------ window: อาชีพ & บิลด์
const U = A.ui, h = (...a) => U.h(...a);
U.WINS.builds = { title: 'อาชีพ & สายบิลด์', icon: '⚔️', w: 820, render(b) {
  const s = S(), K = B.kit(); const C = A.CLASSES[s.cls];
  if (!K) { b.append(h('div.card', null, 'ยังไม่ได้เลือกอาชีพ')); return; }
  const skillRow = (x) => { const ok = B.known(x.id), slotted = s.hotbar.includes(x.id);
    return h('div.card.row', { style: `gap:10px;align-items:flex-start;opacity:${ok ? 1 : 0.55}` },
      h('div', { style: 'font-size:26px;width:34px;text-align:center' }, x.icon),
      h('div', { style: 'flex:1' }, h('b', null, x.th + ' '), h('span.sub', null, `Lv ${x.lv} · Arc ${x.arc} · CD ${x.cd} วิ · `), h('span', { style: `color:${A.ELC[x.el]}` }, A.EL[x.el] ? A.EL[x.el].n : x.el), h('div.sub', null, x.d)),
      ok ? h('button.btn.sm' + (slotted ? '' : '.gold'), { onclick: () => { const i = s.hotbar.indexOf(x.id); if (i >= 0) s.hotbar[i] = null; else { const free = [1, 2, 3, 4, 5].find((k) => !s.hotbar[k]); s.hotbar[free != null ? free : 5] = x.id; } U.renderHotbar(); U.refresh('builds'); } }, slotted ? 'เอาออกจากแถบ' : 'ใส่แถบลัด') : h('span.sub', null, '🔒 Lv ' + x.lv)); };
  b.append(h('div.card', { style: 'display:flex;gap:10px;align-items:center' }, h('span', { style: 'font-size:30px' }, C.icon), h('div', null, h('b', null, `${C.th} (${C.en})`), h('div.sub', null, `${C.role} · พรสวรรค์: ${C.perkTxt} · ATK +10% เมื่อใช้${A.WCLASS[C.wcls].th}`))));
  b.append(h('div.sub', { style: 'margin:8px 0 4px' }, 'สกิลประจำอาชีพ (ทุกสายใช้ได้)'), skillRow(K.core));
  b.append(h('div.sub', { style: 'margin:10px 0 4px' }, s.build ? `เปลี่ยนสายบิลด์ได้ทุกเมื่อ ค่าใช้จ่าย ${A.fmt(B.RESPEC_GOLD)} ทอง` : 'เลือกสายบิลด์แรกได้ฟรี — แต่ละสายมีพรสวรรค์และสกิล Active ของตัวเอง'));
  const grid = h('div', { style: 'display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px' });
  for (const bid in K.builds) { const Bd = K.builds[bid], on = s.build === bid;
    grid.append(h('div.card', { style: `border-color:${on ? '#facc15' : ''};${on ? 'box-shadow:0 0 12px rgba(250,204,21,.25)' : ''}` },
      h('div', { style: 'font-size:15px' }, h('b', null, `${Bd.icon} ${Bd.th} `), h('span.sub', null, Bd.en)), h('div.sub', null, Bd.role), h('div', { style: 'margin:4px 0;color:#fde68a' }, 'พรสวรรค์สาย: ' + Bd.ptxt),
      h('div.sub', null, Bd.skills.map((x) => `${x.icon} ${x.th} (Lv ${x.lv})`).join(' · ')),
      on ? h('div', { style: 'margin-top:6px;color:#4ade80' }, '✓ สายที่ใช้อยู่') : h('button.btn.sm.gold', { style: 'margin-top:6px', onclick: () => { B.choose(bid); U.refresh('builds'); } }, s.build ? `เปลี่ยนมาสายนี้ (${A.fmt(B.RESPEC_GOLD)} ทอง)` : 'เลือกสายนี้')));
  }
  b.append(grid);
  const Bd = B.build(); if (Bd) { b.append(h('div.sub', { style: 'margin:10px 0 4px' }, `สกิล Active สาย ${Bd.th}`)); Bd.skills.forEach((x) => b.append(skillRow(x))); }
} };
})();
