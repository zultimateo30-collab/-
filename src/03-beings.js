// =====================================================================
// BEINGS — Bestiary of the Cacophony (Echo-Hollows), NPCs, familiars, mounts
// =====================================================================
(() => {
const A = window.A;
// attack kinds: melee | slam | cone | line | proj | dive | shriek | attach | spore | charge | summon | beam | ring
const atk = (kind, o) => Object.assign({ kind, dmg: 1, r: 1.6, tele: 0.55, cd: 2.2, el: 'phys' }, o);
A.MONS = {
  hollow_clapper: { name: 'Hollowed Clapper', th: 'ซากสถิตระฆัง', lv: 3, hp: 380, atk: 26, def: 8, db: 10, spd: 2.7, el: 'infra', size: 0.9, draw: 'clapper', ai: 'dormant', hear: 1, res: { infra: 0.8, ultra: 1.25 },
    attacks: [atk('melee', { dmg: 1, r: 1.5, tele: 0.45, cd: 1.6 }), atk('slam', { dmg: 1.6, r: 1.9, tele: 0.9, cd: 5, el: 'infra' })],
    drops: [['brass_scrap', 'COMMON', 1, 2], ['mat_shard', 'RARE'], ['echo_core', 'COMMON']], gold: [8, 18], exp: 22, lore: 'มนุษย์ที่เนื้อหนังแห้งติดกระดูก ศีรษะถูกแทนที่ด้วยระฆังทองเหลืองแตกครึ่ง ไม่มีตา นั่งนิ่งหากเดินย่อง แต่พุ่งเข้าหาเสียงทันที' },
  marrow_wisp: { name: 'Marrow Wisp', th: 'ภูตปล้องไผ่', lv: 5, hp: 300, atk: 24, def: 4, db: 20, spd: 2.4, el: 'ultra', size: 0.7, draw: 'wisp', ai: 'patrol', fly: 1, res: { ultra: 0.7, infra: 1.3 },
    attacks: [atk('proj', { dmg: 1, r: 6, tele: 0.6, cd: 2.4, el: 'ultra', speed: 7 })], drops: [['bamboo_shoot', 'COMMON'], ['echo_core', 'COMMON']], gold: [6, 14], exp: 24, lore: 'เสียงกระซิบที่ติดค้างในปล้องไผ่กลวง รวมตัวเป็นแสงสีเขียวมรกตแล้วยิงหนามความถี่สูง' },
  needle_beak: { name: 'Needle-Beak Murmur', th: 'วิหคเข็มเสียดหู', lv: 9, hp: 520, atk: 38, def: 10, db: 25, spd: 3.6, el: 'ultra', size: 1.1, draw: 'bird', ai: 'flyer', fly: 1, res: { ultra: 0.6, over: 1.3 },
    attacks: [atk('dive', { dmg: 1.4, r: 1.4, tele: 0.8, cd: 4, el: 'ultra' }), atk('shriek', { dmg: 0.4, r: 4, tele: 0.9, cd: 9, el: 'ultra', halveSt: 1 })],
    drops: [['vibrating_feather', 'COMMON', 1, 2], ['echo_core', 'COMMON']], gold: [14, 26], exp: 40, lore: 'นกนักล่าปีกผลึกแก้ว ขนปีกเสียดสีเป็น Ultrasound ตลอดเวลา เมื่อกรีดร้องจะลดสตามินาของผู้เล่นครึ่งหนึ่ง' },
  glass_moth: { name: 'Glass-Winged Moth', th: 'มอดกระจกดูดเสียง', lv: 6, hp: 170, atk: 10, def: 2, db: 60, spd: 3.2, el: 'sil', size: 0.5, draw: 'moth', ai: 'attacher', fly: 1, res: { sil: 0.3, infra: 1.4 },
    attacks: [atk('attach', { dmg: 0.3, r: 0.9, tele: 0.3, cd: 3, el: 'sil' })], drops: [['silence_dust', 'COMMON']], gold: [3, 9], exp: 14, lore: 'บินมาเกาะตามตัว ทำให้ร่ายสกิลเสียงไม่ได้ และอาวุธสูญเสียดาเมจคลื่นจนกว่าจะกลิ้งสลัดหลุด' },
  slag_crawler: { name: 'Slag Crawler', th: 'หนอนตะกรันแร่', lv: 12, hp: 760, atk: 40, def: 30, db: 15, spd: 1.8, el: 'infra', size: 1.0, draw: 'crawler', ai: 'patrol', res: { infra: 0.7, ultra: 1.2, over: 1.1 },
    attacks: [atk('melee', { dmg: 1, r: 1.4 }), atk('slam', { dmg: 1.5, r: 2.2, tele: 1.0, cd: 6, el: 'infra' })], drops: [['mat_shard', 'COMMON'], ['sulfur_echo', 'RARE'], ['echo_core', 'COMMON']], gold: [16, 30], exp: 48, lore: 'หนอนที่กลืนตะกรันแร่จนเปลือกกลายเป็นหิน ร้องคำรามความถี่ต่ำใต้รางเหมือง' },
  hollow_miner: { name: 'Hollowed Miner', th: 'คนงานเหมืองสถิตเสียง', lv: 13, hp: 700, atk: 46, def: 18, db: 12, spd: 2.9, el: 'infra', size: 1.0, draw: 'clapper', variant: 'miner', ai: 'dormant', hear: 1, res: { infra: 0.8, ultra: 1.25 },
    attacks: [atk('melee', { dmg: 1.1, r: 1.6, tele: 0.5 }), atk('charge', { dmg: 1.3, r: 5, tele: 0.8, cd: 6 })], drops: [['ivory_resonite', 'RARE'], ['brass_scrap', 'COMMON'], ['echo_core', 'COMMON']], gold: [18, 32], exp: 50, lore: 'คนงานที่ตายระหว่างแผ่นดินไหวเมื่อปีก่อน เสียงจอบกระทบหินยังวนลูปอยู่ในระฆังที่แทนศีรษะ' },
  chalk_wraith: { name: 'Chalk Wraith', th: 'วิญญาณปูนขาวเพี้ยน', lv: 18, hp: 900, atk: 52, def: 14, db: 40, spd: 2.6, el: 'over', size: 1.0, draw: 'wraith', ai: 'patrol', fly: 1, res: { over: 0.6, sil: 1.5 },
    attacks: [atk('proj', { dmg: 1, r: 7, tele: 0.7, cd: 2.6, el: 'over', speed: 6, count: 3 }), atk('ring', { dmg: 1.2, r: 3, tele: 1.1, cd: 7, el: 'over' })], drops: [['chime_paste', 'COMMON'], ['echo_core', 'COMMON'], ['mat_crystal', 'RARE']], gold: [22, 40], exp: 70, lore: 'ฝุ่นปูนขาวที่ถูกคลื่นคอร์ดเพี้ยนปั้นเป็นร่างมนุษย์ ส่งเสียงฮาร์มอนิกซ้อนทับจนผู้ฟังหลงทิศ' },
  screamer_polyp: { name: 'Screamer Polyp', th: 'โพลิปกรีดร้อง', lv: 17, hp: 640, atk: 30, def: 20, db: 10, spd: 0, el: 'ultra', size: 1.0, draw: 'polyp', ai: 'stationary', hear: 1, res: { ultra: 0.5, infra: 1.4 },
    attacks: [atk('spore', { dmg: 0.8, r: 3.2, tele: 0.8, cd: 6, el: 'ultra', blind: 1 }), atk('summon', { cd: 14, tele: 1, summon: 'glass_moth', n: 2 })], drops: [['spore_sac', 'COMMON', 1, 2], ['seed_polypore', 'RARE']], gold: [12, 24], exp: 55, lore: 'เห็ดหิ้งรูปแตรที่กลายพันธุ์เป็นสัตว์ หากเข้าใกล้โดยไม่ย่อง จะพ่นสปอร์พร้อมเสียงเรียกพวก' },
  organ_strider: { name: 'Rusting Organ-Strider', th: 'ยักษ์ออร์แกนสนิม', lv: 22, hp: 26000, atk: 70, def: 60, db: 80, spd: 1.3, el: 'infra', size: 3.4, draw: 'strider', ai: 'boss', boss: 1, field: 1, res: { infra: 0.6, ultra: 1.1 }, pipes: 4,
    attacks: [atk('slam', { dmg: 1.4, r: 3.6, tele: 1.2, cd: 4, el: 'infra' }), atk('ring', { dmg: 1.6, r: 9, tele: 1.6, cd: 9, el: 'infra' }), atk('line', { dmg: 1.8, r: 12, w: 2.2, tele: 1.4, cd: 7, el: 'infra' })],
    drops: [['titan_core', 'EPIC'], ['mat_core', 'COMMON', 1, 2], ['heavy_brass_plate', 'COMMON', 2, 4], ['brass_pipe', 'COMMON', 2, 3], ['titan_plug', 'COMMON', 2, 3]], gold: [800, 1400], exp: 2400, lore: 'ซากเครื่องจักรโบราณ 4 ขา สูงเท่าตึก 3 ชั้น หลังแบกท่อออร์แกนนับร้อย ต้องปีนขาอุดท่อเสียงทีละท่อ' },
  void_eel: { name: 'Void Eel', th: 'ปลาไหลสุญญากาศ', lv: 22, hp: 980, atk: 60, def: 16, db: 70, spd: 3.0, el: 'sil', size: 1.1, draw: 'eel', ai: 'patrol', res: { sil: 0.3, over: 1.4 },
    attacks: [atk('line', { dmg: 1.2, r: 5, w: 1, tele: 0.7, cd: 3.5, el: 'sil' }), atk('melee', { dmg: 1, r: 1.5 })], drops: [['null_slate', 'RARE'], ['void_fish_oil', 'EPIC'], ['echo_core', 'COMMON']], gold: [26, 44], exp: 90, lore: 'ว่ายในอากาศที่ไร้เสียงราวกับเป็นน้ำ ลำตัวดูดซับคลื่นทุกชนิด' },
  hush_stalker: { name: 'Hush Stalker', th: 'ผู้ล่าเงียบงัน', lv: 25, hp: 1300, atk: 82, def: 22, db: 90, spd: 3.4, el: 'sil', size: 1.2, draw: 'stalker', ai: 'stalker', invis: 1, res: { sil: 0.2, ultra: 1.3 },
    attacks: [atk('melee', { dmg: 1.3, r: 1.7, tele: 0.4 }), atk('charge', { dmg: 1.5, r: 6, tele: 0.6, cd: 5, el: 'sil' })], drops: [['black_resin', 'COMMON'], ['null_eye', 'EPIC'], ['echo_core', 'COMMON']], gold: [30, 52], exp: 120, lore: 'สายซึมซับเสียง (Sound-Eater) มองไม่เห็นด้วยตาเปล่า ต้องใช้คลื่นเคาะสแกนหรือแว่นปรับคลื่นจึงเผยร่าง' },
  brass_scarab: { name: 'Brass Scarab', th: 'ด้วงทองเหลือง', lv: 28, hp: 1500, atk: 78, def: 70, db: 30, spd: 2.4, el: 'infra', size: 1.1, draw: 'scarab', ai: 'patrol', res: { infra: 0.7, ultra: 1.3 },
    attacks: [atk('charge', { dmg: 1.4, r: 6, tele: 0.9, cd: 4.5, el: 'infra' }), atk('melee', { dmg: 1, r: 1.5 })], drops: [['brass_pipe', 'RARE'], ['clock_gear', 'COMMON'], ['echo_core', 'COMMON']], gold: [34, 60], exp: 140, lore: 'ด้วงที่เปลือกเชื่อมติดกับซากท่อทองเหลือง วิ่งชนด้วยแรงสั่นพ้องของปีก' },
  geyser_toad: { name: 'Geyser Toad', th: 'คางคกน้ำพุเดือด', lv: 30, hp: 1700, atk: 70, def: 40, db: 40, spd: 2.0, el: 'infra', size: 1.2, draw: 'toad', ai: 'patrol', res: { infra: 0.8, sil: 1.3 },
    attacks: [atk('proj', { dmg: 1.2, r: 7, tele: 0.8, cd: 3, el: 'infra', speed: 5, lob: 1, aoe: 1.6 }), atk('slam', { dmg: 1.5, r: 2.4, tele: 1, cd: 6, el: 'infra' })], drops: [['boiling_geode', 'RARE'], ['bulb_core', 'COMMON'], ['echo_core', 'COMMON']], gold: [36, 64], exp: 150, lore: 'ท้องพองด้วยไอเคอร์เดือด พ่นก้อนโคลนร้อนเป็นวิถีโค้ง' },
  silt_lurker: { name: 'Silt Lurker', th: 'ผู้ซุ่มโคลนตะกอน', lv: 33, hp: 2100, atk: 96, def: 50, db: 45, spd: 2.6, el: 'infra', size: 1.4, draw: 'lurker', ai: 'dormant', hear: 1, burrow: 1, res: { infra: 0.6, over: 1.3 },
    attacks: [atk('slam', { dmg: 1.6, r: 2.6, tele: 0.9, cd: 4, el: 'infra' }), atk('melee', { dmg: 1.1, r: 1.8 })], drops: [['heavy_brass_plate', 'RARE'], ['iron_bone', 'RARE'], ['echo_core', 'COMMON']], gold: [40, 70], exp: 170, lore: 'ฝังตัวใต้โคลน ฟังแรงสั่นฝีเท้าแล้วผุดขึ้นงับ' },
  drifter_cutthroat: { name: 'Drifter Cutthroat', th: 'โจรคนไร้คลื่น', lv: 32, hp: 1800, atk: 92, def: 36, db: 0, spd: 3.3, el: 'sil', size: 1.0, draw: 'human', look: { outfit: '#2b2b2b', trim: '#7a7a7a', hair: '#1f1f1f', weapon: 'scythe' }, ai: 'patrol', human: 1, magicImmune: 0.5, res: { sil: 0.5 },
    attacks: [atk('melee', { dmg: 1, r: 1.7, tele: 0.35, cd: 1.1 }), atk('charge', { dmg: 1.3, r: 5, tele: 0.6, cd: 5 })], drops: [['mat_crystal', 'RARE'], ['null_slate', 'RARE']], gold: [80, 150], exp: 160, lore: 'ทหารรับจ้างจากสมาพันธ์คนไร้คลื่น เกิดมาโดยไม่มีความถี่วิญญาณ เวทเสียงแทบไม่ระคายผิว' },
  orth_knight: { name: 'Orthodoxy Knight', th: 'อัศวินนิกายสัตยประฆัง', lv: 38, hp: 3000, atk: 110, def: 120, db: 60, spd: 2.4, el: 'infra', size: 1.15, draw: 'human', look: { outfit: '#d9c27a', trim: '#8a6a25', hair: '#c9a14a', helm: 1, weapon: 'hammer', shield: 1 }, ai: 'patrol', human: 1, shield: 0.5, orth: 1, res: { infra: 0.8, ultra: 1.2 },
    attacks: [atk('melee', { dmg: 1.1, r: 1.8, tele: 0.55 }), atk('slam', { dmg: 1.6, r: 2.6, tele: 1, cd: 6, el: 'infra' })], drops: [['heavy_brass_plate', 'RARE'], ['f_holy_chord', 'LEGENDARY'], ['mat_core', 'RARE']], gold: [90, 160], exp: 230, lore: 'เกราะทองเหลืองมันวาวสะอาดเอี่ยม แต่ข้างในกลวงโบ๋ — ไลรา' },
  purge_cantor: { name: 'Purge Cantor', th: 'นักขับขานผู้ชำระล้าง', lv: 40, hp: 2400, atk: 120, def: 50, db: 80, spd: 2.2, el: 'ultra', size: 1.0, draw: 'human', look: { outfit: '#f1f1f1', trim: '#ffcc00', hair: '#e5e7eb', mask: 1, weapon: 'staff' }, ai: 'caster', human: 1, orth: 1, res: { ultra: 0.6, sil: 1.4 },
    attacks: [atk('beam', { dmg: 1.4, r: 9, w: 0.9, tele: 1.1, cd: 4, el: 'ultra', deaf: 1 }), atk('proj', { dmg: 0.9, r: 7, tele: 0.6, cd: 2.2, el: 'ultra', speed: 8 })], drops: [['quartz', 'RARE'], ['bell_petal', 'COMMON']], gold: [80, 140], exp: 220, lore: 'ใช้คลื่นเสียงความถี่สูงทรมานและล้างความทรงจำของนักโทษ — งานเดิมของไลรา' },
  dissonant_thrall: { name: 'Dissonant Thrall', th: 'นักโทษไร้เสียงคลุ้มคลั่ง', lv: 42, hp: 2600, atk: 130, def: 30, db: 100, spd: 3.8, el: 'sil', size: 1.0, draw: 'thrall', ai: 'frenzy', silentMove: 1, res: { sil: 0.3, over: 1.4 },
    attacks: [atk('melee', { dmg: 1, r: 1.5, tele: 0.3, cd: 0.9 })], drops: [['anti_fiber', 'COMMON'], ['echo_core', 'COMMON']], gold: [70, 130], exp: 240, lore: 'นักโทษที่ถูกดูดเสียงวิญญาณจนคลุ้มคลั่ง วิ่งกรีดร้องไร้เสียงเข้าโจมตี' },
  automaton: { name: 'Automaton Choir', th: 'หุ่นยนต์นักร้องประสานเสียง', lv: 46, hp: 3600, atk: 120, def: 110, db: 70, spd: 1.8, el: 'over', size: 1.2, draw: 'automaton', ai: 'caster', orth: 1, res: { over: 0.5, infra: 1.3 },
    attacks: [atk('proj', { dmg: 1, r: 8, tele: 0.8, cd: 2.4, el: 'over', speed: 6, count: 3 }), atk('ring', { dmg: 1.4, r: 4, tele: 1.3, cd: 8, el: 'over' })], drops: [['clock_gear', 'COMMON', 1, 2], ['brass_pipe', 'COMMON'], ['mat_core', 'RARE']], gold: [90, 160], exp: 280, lore: 'หุ่นทองเหลืองที่ร้องเพลงสรรเสริญเดิมซ้ำไม่หยุด ลำคอเชื่อมท่อจากโลงแก้วของนักบวชหญิง' },
  bell_warden: { name: 'Bell Warden', th: 'ผู้คุมระฆัง', lv: 44, hp: 4200, atk: 140, def: 140, db: 90, spd: 2.0, el: 'infra', size: 1.4, draw: 'human', look: { outfit: '#b08d45', trim: '#5b4421', hair: '#333', helm: 1, weapon: 'hammer' }, ai: 'patrol', human: 1, orth: 1, res: { infra: 0.6 },
    attacks: [atk('slam', { dmg: 1.7, r: 3, tele: 1.1, cd: 4, el: 'infra' }), atk('ring', { dmg: 1.3, r: 5.5, tele: 1.5, cd: 9, el: 'infra' })], drops: [['mat_core', 'RARE'], ['heavy_brass_plate', 'COMMON']], gold: [110, 200], exp: 320, lore: 'ผู้เฝ้าระฆังย่อยประจำชั้น หูถูกอุดด้วยตะกั่วหลอมจนไม่ได้ยินอะไรอีกเลย' },
  storm_harpy: { name: 'Storm Harpy', th: 'นางนกพายุคลื่น', lv: 48, hp: 3800, atk: 150, def: 60, db: 70, spd: 3.8, el: 'over', size: 1.2, draw: 'bird', variant: 'harpy', ai: 'flyer', fly: 1, res: { over: 0.6, infra: 1.3 },
    attacks: [atk('dive', { dmg: 1.4, r: 1.6, tele: 0.7, cd: 3.5, el: 'over' }), atk('shriek', { dmg: 0.6, r: 4.5, tele: 0.9, cd: 8, el: 'over' })], drops: [['prism_scales', 'RARE'], ['vibrating_feather', 'COMMON']], gold: [100, 180], exp: 340, lore: 'ขนนกที่ชาร์จสายฟ้าไอเคอร์ ร้องเป็นฮาร์มอนิกซ้อนทับที่ทำให้หูอื้อ' },
  shattered_golem: { name: 'Shattered Golem', th: 'โกเลมผลึกแตกร้าว', lv: 52, hp: 6200, atk: 170, def: 200, db: 100, spd: 1.5, el: 'infra', size: 1.8, draw: 'golem', ai: 'patrol', res: { infra: 0.5, ultra: 1.4 },
    attacks: [atk('slam', { dmg: 1.8, r: 3.2, tele: 1.2, cd: 4.5, el: 'infra' }), atk('line', { dmg: 1.5, r: 8, w: 1.8, tele: 1.2, cd: 7, el: 'infra' })], drops: [['mat_core', 'COMMON'], ['legend_resonite', 'LEGENDARY']], gold: [140, 240], exp: 480, lore: 'ก้อนกระดูกเอเวียมที่ถูกพายุคลื่นปลุกให้เดิน' },
  tempest_mote: { name: 'Tempest Mote', th: 'ลูกไฟพายุคลื่น', lv: 50, hp: 1900, atk: 200, def: 40, db: 40, spd: 4.2, el: 'ultra', size: 0.7, draw: 'wisp', variant: 'storm', ai: 'kamikaze', fly: 1, res: { ultra: 0.5 },
    attacks: [atk('slam', { dmg: 2.2, r: 2.4, tele: 1.0, cd: 99, el: 'ultra', selfDestruct: 1 })], drops: [['golden_spore', 'LEGENDARY'], ['spore_sac', 'COMMON']], gold: [60, 100], exp: 260, lore: 'อนุภาคพายุที่บีบอัดตัวจนเกือบเป็นของแข็ง พุ่งเข้าหาแล้วระเบิดตัวเอง' },
  // ---- story bosses
  mia: { name: 'Mia, The Crying Bell', th: 'มีอา ระฆังร่ำไห้', lv: 18, hp: 16000, atk: 60, def: 30, db: 50, spd: 2.2, el: 'ultra', size: 1.6, draw: 'mia', ai: 'boss', boss: 1, story: 1, res: { ultra: 0.7 },
    attacks: [atk('ring', { dmg: 1, r: 8, tele: 1.4, cd: 4.5, el: 'ultra', stun: 1.2, lullaby: 1 }), atk('slam', { dmg: 1.3, r: 2.6, tele: 0.9, cd: 3.5, el: 'infra' }), atk('proj', { dmg: 0.8, r: 8, tele: 0.7, cd: 3, el: 'ultra', speed: 6, count: 5 })],
    drops: [], gold: [400, 400], exp: 1800, lore: 'โครงกระดูกผลึกที่มีระฆังทองเหลืองฝังอยู่ในช่องอก ร้องเพลงกล่อมเด็กที่บิดเบี้ยว' },
  aurelius: { name: 'High Patriarch Aurelius', th: 'สังฆราชออเรเลียส', lv: 50, hp: 90000, atk: 190, def: 160, db: 140, spd: 2.0, el: 'over', size: 2.2, draw: 'aurelius', ai: 'boss', boss: 1, story: 1, res: { over: 0.6, sil: 1.25 },
    attacks: [atk('cone', { dmg: 1.3, r: 5, ang: 1.2, tele: 0.9, cd: 2.8, el: 'ultra', name: 'Sonic Slash' }), atk('beam', { dmg: 1.6, r: 14, w: 1.2, tele: 1.2, cd: 6, el: 'ultra', name: 'Mask Laser', phase: 2 }), atk('summon', { cd: 16, tele: 1.2, summon: 'automaton', n: 2, phase: 2 }), atk('ring', { dmg: 1.4, r: 12, tele: 1.0, cd: 3.2, el: 'over', phase: 3, name: 'Dissonant Requiem' })],
    drops: [['w_clapper_aurelius', 'COMMON'], ['mat_core', 'COMMON', 3, 5]], gold: [6000, 6000], exp: 30000, lore: 'วาทยกรผู้ชำระวิญญาณ ท่อนล่างหลอมรวมกับลูกตุ้มตีระฆัง สวมหน้ากากทองคำรูปใบหน้ายิ้มที่กำลังหลั่งน้ำตา' },
  gorgoroth: { name: 'Gorgoroth, The Submerged Cauldron', th: 'โกกอร์กอน จอมเขมือบคลื่นเดือด', lv: 38, hp: 60000, atk: 150, def: 220, db: 120, spd: 4.2, el: 'infra', size: 3.6, draw: 'gorgoroth', ai: 'boss', boss: 1, story: 1, res: { infra: 0.5, ultra: 1.3 }, swim: 1,
    attacks: [atk('ring', { dmg: 1.5, r: 22, tele: 2.2, cd: 12, el: 'infra', name: 'Bog Tsunami', wave: 1, phase: 2 }), atk('slam', { dmg: 1.5, r: 4, tele: 1.1, cd: 4, el: 'infra' }), atk('cone', { dmg: 1.4, r: 6, ang: 3.1, tele: 1.0, cd: 5, el: 'infra', name: 'Tail Sweep', phase: 3, saddle: 1 })],
    drops: [], gold: [0, 0], exp: 18000, lore: 'สัตว์เลื้อยคลานยักษ์ยุคเดียวกับเทพเอเวียม กระดองหลอมรวมกับเศษระฆังทองเหลือง ช่องท้องกลายเป็นหม้อต้มความดันยักษ์' },
  spire_boss: { name: 'Echo of the Fallen Octave', th: 'เสียงสะท้อนแห่งอ็อกเทฟล่มสลาย', lv: 30, hp: 30000, atk: 140, def: 120, db: 100, spd: 2.4, el: 'over', size: 1.9, draw: 'golem', variant: 'echo', ai: 'boss', boss: 1, res: {},
    attacks: [atk('slam', { dmg: 1.5, r: 3.2, tele: 1, cd: 3.5, el: 'infra' }), atk('proj', { dmg: 1, r: 9, tele: 0.8, cd: 3, el: 'ultra', speed: 7, count: 6 }), atk('ring', { dmg: 1.3, r: 7, tele: 1.4, cd: 8, el: 'over' })], drops: [], gold: [0, 0], exp: 0, lore: 'ร่างสะท้อนของผู้ที่พ่ายแพ้ในหอคอย' },
  phantom: { name: 'Resonant Phantom', th: 'ภาพลวงคู่ประลอง', lv: 30, hp: 4000, atk: 120, def: 80, db: 60, spd: 3.6, el: 'over', size: 1.0, draw: 'human', ai: 'duelist', human: 1, res: {},
    attacks: [atk('melee', { dmg: 1, r: 1.8, tele: 0.35, cd: 0.9 }), atk('charge', { dmg: 1.3, r: 6, tele: 0.5, cd: 5 }), atk('slam', { dmg: 1.5, r: 2.4, tele: 0.8, cd: 7, el: 'over' })], drops: [], gold: [0, 0], exp: 0, lore: '' }
};
// Infinite Echo Spire pool by depth
A.SPIRE_POOL = ['hollow_clapper', 'chalk_wraith', 'void_eel', 'hush_stalker', 'brass_scarab', 'orth_knight', 'purge_cantor', 'automaton', 'storm_harpy', 'shattered_golem', 'dissonant_thrall'];
A.monLv = (d, lv) => ({ hp: Math.round(d.hp * (1 + 0.3 * (lv - d.lv)) * (d.boss ? 1 : 1)), atk: Math.round(d.atk * (1 + 0.1 * (lv - d.lv))), def: Math.round(d.def * (1 + 0.08 * (lv - d.lv))) });

// ------------------------------------------------------------------ NPCs
A.NPCS = {
  vaelen: { name: 'Vaelen', th: 'เวเลน', title: 'ช่างตีเหล็กผู้เงียบงัน', por: 'vaelen', emoji: '🔨', look: { outfit: '#4a3628', trim: '#b45309', hair: '#3b2f2a', skin: '#b07a55', apron: 1, weapon: 'hammer', big: 1.15 } },
  lyra: { name: 'Sister Lyra', th: 'ซิสเตอร์ไลรา', title: 'ผู้แปรพักตร์', por: 'lyra', emoji: '🎭', look: { outfit: '#e9e6df', trim: '#7f1d1d', hair: '#cbd5e1', mask: 1, weapon: 'staff' } },
  lyra_field: { name: 'Sister Lyra', th: 'ซิสเตอร์ไลรา', title: 'ผู้แปรพักตร์', por: 'lyra', emoji: '🎭', look: { outfit: '#e9e6df', trim: '#7f1d1d', hair: '#cbd5e1', mask: 1, weapon: 'staff' }, hide: 'lyra_core_done' },
  vern: { name: 'Maestro Vern', th: 'เมสโตร แวร์น', title: 'นักพฤกษศาสตร์นอกรีต', por: 'vern', emoji: '🎼', look: { outfit: '#1e3a5f', trim: '#3ad1ff', hair: '#e5e7eb', beard: 1 } },
  thomas: { name: 'Thomas', th: 'โทมัส', title: 'ช่างหล่อระฆังชรา', por: 'thomas', emoji: '🔔', look: { outfit: '#57534e', trim: '#a16207', hair: '#d6d3d1', beard: 1, old: 1 }, hide: 'thomas_gone' },
  thomas_monk: { name: 'Brother Thomas', th: 'ภราดาโทมัส', title: 'นักบวชสันโดษ · ล้างคำสาปอุปกรณ์', por: 'thomas', emoji: '🙏', look: { outfit: '#78716c', trim: '#e7e5e4', hair: '#d6d3d1', beard: 1, old: 1 } },
  mine_warden: { name: 'Mine Warden Hollis', th: 'ผู้คุมเหมืองฮอลลิส', title: 'ร้านแร่ตีบวก', por: null, emoji: '⛏️', look: { outfit: '#3f3f46', trim: '#f59e0b', hair: '#27272a', helm: 1 } },
  kelgan: { name: 'Old Hunter Kelgan', th: 'พรานเฒ่าเคลแกน', title: 'เผ่านิรันดร์ใต้พิภพ', por: 'kelgan', emoji: '🏹', look: { outfit: '#5b4636', trim: '#c9a14a', hair: '#9ca3af', chitin: 1, beard: 1, old: 1, weapon: 'lance' } },
  kelgan_camp: { name: 'Old Hunter Kelgan', th: 'พรานเฒ่าเคลแกน', title: 'ผู้ฝึกสัตว์ (คอกแคมป์)', por: 'kelgan', emoji: '🏹', look: { outfit: '#5b4636', trim: '#c9a14a', hair: '#9ca3af', chitin: 1, beard: 1, old: 1 } },
  valthor: { name: 'Commander Valthor', th: 'ผู้การวัลธอร์', title: 'นิกายสัตยประฆัง', por: 'valthor', emoji: '⚜️', look: { outfit: '#d9c27a', trim: '#7c2d12', hair: '#e5e7eb', helm: 1, cape: '#7c2d12', weapon: 'broadsword' } },
  orth_quartermaster: { name: 'Deacon Merrow', th: 'มัคนายกเมอร์โรว์', title: 'ร้านค้านิกาย', por: null, emoji: '⛪', look: { outfit: '#f1f1f1', trim: '#ffcc00', hair: '#a8a29e' } },
  quartermaster: { name: 'Quartermaster Bram', th: 'พ่อค้าบราม', title: 'ร้านเสบียงแคมป์', por: null, emoji: '🧺', look: { outfit: '#6b4f2a', trim: '#facc15', hair: '#78350f', beard: 1 } },
  drifter_scout: { name: 'Scout Nyx', th: 'หน่วยสอดแนมนิกซ์', title: 'สมาพันธ์คนไร้คลื่น', por: null, emoji: '🗡️', look: { outfit: '#262626', trim: '#525252', hair: '#0a0a0a', hood: 1, weapon: 'estoc' } },
  chitin_elder: { name: 'Elder Tok-Tok', th: 'ผู้เฒ่าต๊อก-ต๊อก', title: 'เผ่านิรันดร์ใต้พิภพ', por: null, emoji: '🪲', look: { outfit: '#3f2e1e', trim: '#b45309', hair: '#57534e', chitin: 1, old: 1 } },
  skimmer_trader: { name: 'Sable the Skimmer', th: 'เซเบิล นักร่อนทราย', title: 'พ่อค้าพาหนะคนไร้คลื่น', por: null, emoji: '🐟', look: { outfit: '#334155', trim: '#38bdf8', hair: '#0f172a', hood: 1 } },
  stormwatcher: { name: 'Stormwatcher Ilse', th: 'ผู้เฝ้าพายุอิลเซ', title: 'นักพยากรณ์คลื่น', por: null, emoji: '🌩️', look: { outfit: '#1e293b', trim: '#a5b4fc', hair: '#e0e7ff' } }
};
A.portraitOf = (key) => (key && A.ASSETS && A.ASSETS[key]) || null;

// ------------------------------------------------------------------ familiars (Bio-Acoustic Familiars)
A.FAMS = {
  fox: { name: 'Chime-Fox', th: 'จิ้งจอกหางกระดิ่ง', el: 'ultra', note: 'E', icon: '🦊', color: '#e5e7eb', role: 'ค้นหาพืชหายาก/เก็บดอกไม้ ฮัมขับกล่อมดอกไม้ให้บาน', biome: 'groves', food: 'crispy_trout' },
  badger: { name: 'Marrow-Badger', th: 'แบดเจอร์เจาะกระดูก', el: 'infra', note: 'C', icon: '🦡', color: '#3f3f46', role: 'ขุดเจาะสายแร่และหินโพรง ปล่อย Infrasound สลายหินรอบแร่', biome: 'mining', food: 'deep_stew' },
  owl: { name: 'Echo-Owl', th: 'นกฮูกปีกซับเสียง', el: 'sil', note: 'Silent', icon: '🦉', color: '#6b7280', role: 'บินไร้เสียง 100% สแกนเส้นทางลับ เด็ดพืชหน้าผา', biome: 'trenches', food: 'void_sashimi' },
  hound: { name: 'Scale-Hound', th: 'หมาป่าเกล็ดกระดอง', el: 'over', note: 'G', icon: '🐺', color: '#b45309', role: 'แบกสัมภาระ (+ช่องกระเป๋า) ดำน้ำต้อนปลาผลึก', biome: 'steppes', food: 'guppy_sashimi' }
};
A.FAM_PERKS = [
  { at: 25, n: 'Gentle Paws', th: 'อุ้งเท้าไร้เดซิเบล', d: 'สัตว์เลี้ยงไม่สร้างเดซิเบล ไม่ดึงดูดมอนสเตอร์' },
  { at: 50, n: 'Floral Mimicry', th: 'เสียงเลียนพฤกษา', d: 'พืชดุร้ายจะไม่พ่นพิษ/ระเบิดสปอร์ใส่ผู้เล่นเมื่ออยู่ใกล้สัตว์' },
  { at: 75, n: 'Resonance Siphon', th: 'ดูดซับคลื่นดิน', d: 'ขุดแร่/เก็บพืชได้เกรด Flawless เสมอ' },
  { at: 100, n: 'Sympathetic Howl', th: 'เสียงกู่ก้องสอดประสาน', d: 'เมื่อผู้เล่นล้ม/สตั๊น สัตว์ผลักศัตรู 5 ม. และฟื้น HP 20% (CD 10 นาที)' }
];
// ------------------------------------------------------------------ mounts (Resonant Megafauna)
A.MOUNTS = {
  strider: { name: 'Chitin-Strider', th: 'ยักษ์ก้านขายาวไคติน', el: 'ultra', icon: '🕷️', speed: 7.4, hp: 2850, heatSec: 25, poise: 60, faction: 'chitin', perk: 'เหยียบบึงไอเคอร์ได้ลึกที่สุด ก้าวข้ามสิ่งกีดขวาง', price: { rep: ['chitin', 300], gold: 60000 } },
  behemoth: { name: 'Bellow-Behemoth', th: 'เบฮีมอธปอดเหล็กกล้า', el: 'infra', icon: '🦏', speed: 5.6, hp: 4600, heatSec: 45, poise: 140, faction: 'orth', harpoonMount: 1, perk: 'ทนแรงระเบิดน้ำพุร้อน วิ่งชนทลายหิน/กำแพงลับ', price: { rep: ['orth', 300], gold: 90000 } },
  skimmer: { name: 'Dune-Skimmer Ray', th: 'กระเบนทรายคลื่นสะท้อน', el: 'over', icon: '🐟', speed: 8.6, hp: 2200, heatSec: 18, poise: 50, faction: 'drift', perk: 'ร่อนข้ามผิวน้ำ/โคลนเร็วที่สุด เลี้ยวแคบแม่นยำ', price: { rep: ['drift', 300], gold: 75000 } },
  tortoise: { name: 'Baby Cauldron-Tortoise', th: 'ลูกเต่าหม้อต้ม', el: 'infra', icon: '🐢', speed: 4.8, hp: 3200, heatSec: 999, poise: 120, faction: null, perk: 'ไม่ร้อนในบึงไอเคอร์ (ลูกของโกกอร์กอน)', price: null }
};
})();

// pixel sprite keys for NPCs (public/assets/spr/<key>.webp); missing sprites fall back to the drawn model
{ const SPR_NPC = { lyra_field: 'lyra', thomas_monk: 'thomas', kelgan_camp: 'kelgan' };
  for (const k in A.NPCS) if (A.NPCS[k].look) A.NPCS[k].look.spr = SPR_NPC[k] || k; }
