// =====================================================================
// ITEMS — all item definitions (Narrative + Systems docs)
// rarity: common/uncommon/rare/epic/legend  (equipment substat class: rare=MAGIC, epic=EPIC, legend=LEGENDARY)
// =====================================================================
(() => {
const A = window.A;
const I = (A.ITEMS = {});
const add = (id, o) => { I[id] = Object.assign({ id, rarity: 'common', price: 10, stack: true }, o); };
A.RARITY = { common: { n: 'Common', c: '#cfd5df' }, uncommon: { n: 'Uncommon', c: '#36d399' }, rare: { n: 'Rare', c: '#3b82f6' }, epic: { n: 'Epic', c: '#a855f7' }, legend: { n: 'Legendary', c: '#f5b301' } };
A.EL = { phys: { n: 'กายภาพ', c: '#e5e7eb', i: '⚔️' }, infra: { n: 'Infrasound', c: '#ff7a3d', i: '🔶' }, ultra: { n: 'Ultrasound', c: '#3aa8ff', i: '🔷' }, over: { n: 'Overtone', c: '#b56cff', i: '🟣' }, sil: { n: 'Silence', c: '#8f98a8', i: '⚫' } };
A.GRADE = { S: 1.55, A: 1.2, B: 0.87, C: 0.62, D: 0.37, E: 0.12, '-': 0 };
A.gradeUp = (g) => ({ E: 'D', D: 'C', C: 'B', B: 'A', A: 'S', S: 'S', '-': '-' }[g]);

// ---------------------------------------------------------------- materials (refine ores = Iron/Mithril/Adamant)
add('mat_shard', { name: 'Resonite Shard', th: 'เรโซไนต์ชิ้นต้น', icon: '🔹', type: 'mat', rarity: 'uncommon', price: 300, desc: 'ตะกอนไอเคอร์แห้งกรังตามรอยแยกแผ่นดิน ความถี่คงตัวต่ำ ใช้ตีบวก +1 ถึง +3 (เทียบ Iron Stone)' });
add('mat_crystal', { name: 'Pure Reson-Crystal', th: 'ผลึกเรโซไนต์บริสุทธิ์', icon: '🔷', type: 'mat', rarity: 'rare', price: 1400, desc: 'สกัดจากฟอสซิลกระดูกมหาเทพเอเวียม กักเก็บคอร์ดคู่ ใช้ตีบวก +4 ถึง +6 (เทียบ Mithril Stone)' });
add('mat_core', { name: 'Singing Core of the Primordial', th: 'แกนขับขานบรรพกาล', icon: '🎵', type: 'mat', rarity: 'epic', price: 6000, desc: 'ชิ้นหัวใจบรรพกาลที่ยังเต้นและส่งโน้ตสมบูรณ์ ใช้ตีบวก +7 ถึง +10 (เทียบ Adamant Stone)' });
add('astral_dust', { name: 'Astral Dust', th: 'ผงดารา', icon: '✨', type: 'mat', rarity: 'epic', price: 900, desc: 'ได้จากการย่อยอุปกรณ์ Epic/Legendary ใช้รีโรลออปชันย่อย' });
add('dust_creation', { name: 'Dust of Creation', th: 'ผงแห่งการสร้าง', icon: '🌫️', type: 'mat', rarity: 'rare', price: 2500, desc: 'เศษผลึกที่เหลือเมื่ออุปกรณ์แตกสลายจาก Dissonant Fracture' });
add('protect_scroll', { name: 'Protection Scroll', th: 'คัมภีร์คุ้มครอง', icon: '📜', type: 'mat', rarity: 'epic', price: 60000, desc: 'ใช้ตอนตีบวก +9/+10 กันแตก แต่ถ้าล้มเหลวจะกลับเป็น +0' });
add('echo_core', { name: 'Echo-Core', th: 'แกนเสียงวิบัติ', icon: '⚫', type: 'mat', rarity: 'uncommon', price: 120, desc: 'แกนผลึกดำขุ่นของ Echo-Hollow ใช้สกัดไอเคอร์ดิบที่หม้อกลั่น' });
add('brass_scrap', { name: 'Brass Scrap', th: 'เศษทองเหลือง', icon: '🟫', type: 'mat', price: 40, desc: 'เศษโลหะที่ Echo-Hollow กลืนกินไว้ ใช้อัปเกรดแคมป์' });
add('brass_pipe', { name: 'Brass Pipe', th: 'ท่อทองเหลือง', icon: '🪈', type: 'mat', rarity: 'uncommon', price: 300, desc: 'ท่อจากซากเครื่องจักรศาสนจักร' });
add('clock_gear', { name: 'Clockwork Gear', th: 'เฟืองนาฬิกา', icon: '⚙️', type: 'mat', rarity: 'uncommon', price: 220, desc: 'ฟันเฟืองทองเหลืองที่ยังหมุนด้วยแรงสั่นพ้อง' });
add('null_slate', { name: 'Null-Slate', th: 'หินชนวนดูดเสียง', icon: '⬛', type: 'mat', rarity: 'rare', price: 700, desc: 'แร่ดำด้านไม่สะท้อนแสงหรือเสียง ใช้สร้างส้อมเสียง Silence' });
add('quartz', { name: 'Pure Quartz', th: 'ผลึกควอตซ์บริสุทธิ์', icon: '💎', type: 'mat', rarity: 'rare', price: 900, desc: 'ใช้สร้างขวดหม้อกลั่นและโดมสุญญากาศ' });
add('titan_core', { name: "Titan's Bellow-Core", th: 'แกนปอดไททัน', icon: '🫀', type: 'mat', rarity: 'legend', price: 40000, desc: 'แกนสร้างชุดเกราะระดับตำนานจาก Rusting Organ-Strider' });
add('legend_resonite', { name: 'Legendary Resonite', th: 'เรโซไนต์ตำนาน', icon: '🌟', type: 'mat', rarity: 'legend', price: 25000, desc: 'ก้อนแร่ที่พบบนเกาะลอยฟ้าระหว่างพายุคลื่นควบแน่น' });
add('vibrating_feather', { name: 'Vibrating Feather', th: 'ขนปีกสั่น', icon: '🪶', type: 'mat', rarity: 'uncommon', price: 260, desc: 'ขนของ Needle-Beak Murmur ใช้คราฟต์ส้อมเสียงความเร็วสูง' });
add('silence_dust', { name: 'Silence Dust', th: 'ผงสุญญากาศ', icon: '🌑', type: 'mat', rarity: 'uncommon', price: 280, desc: 'จากปีก Glass-Winged Moth ใช้สร้างระเบิดสุญญากาศ' });
add('ivory_resonite', { name: 'Ivory Resonite', th: 'เรโซไนต์งาช้าง', icon: '🦴', type: 'mat', rarity: 'uncommon', price: 350, desc: 'สายแร่สีขาวนวลในป่าไผ่ ใช้ขัดเงาอาวุธ' });
add('sulfur_echo', { name: 'Sulfur-Echo Cluster', th: 'ผลึกกำมะถันคลื่นเพี้ยน', icon: '🟡', type: 'mat', rarity: 'uncommon', price: 300, desc: 'ระเบิดง่าย ใช้ทำดินปืนระเบิดคลื่นเสียง' });
add('boiling_geode', { name: 'Boiling Ichor Geode', th: 'หินโพรงไอเคอร์เดือด', icon: '🔴', type: 'mat', rarity: 'rare', price: 650, desc: 'ภายในบรรจุไอเคอร์สีเลือด สกัดได้ Deep Crimson Ichor' });
add('fossil_root', { name: 'Fossilized Marrow Root', th: 'รากไผ่ดึกดำบรรพ์', icon: '🪵', type: 'mat', rarity: 'rare', price: 1200, desc: 'เผยออกมาเมื่อน้ำไอเคอร์ลง แหล่งเรโซไนต์บริสุทธิ์ที่ดีที่สุด' });
add('cryo_geode', { name: 'Cryo-Geode Feed', th: 'ก้อนผลึกเย็น', icon: '🧊', type: 'consumable', rarity: 'uncommon', price: 400, desc: 'ป้อนสัตว์พาหนะ ลดความร้อนกีบเท้า 60% ทันที', use: 'mountCool' });
add('heavy_brass_plate', { name: 'Heavy Brass Plate', th: 'แผ่นทองเหลืองหนา', icon: '🛡️', type: 'mat', rarity: 'uncommon', price: 500, desc: 'วัสดุเสริมสำหรับเกราะหนัก' });
add('marrow_stave', { name: 'Marrow Bamboo Stave', th: 'ด้ามไผ่ไขกระดูก', icon: '🎋', type: 'mat', rarity: 'uncommon', price: 400, desc: 'ด้ามอาวุธจากไผ่ไขกระดูกที่ตัดถูกปล้อง' });
add('essence_evo', { name: 'Essence of Evolution', th: 'แก่นวิวัฒนาการ', icon: '🧬', type: 'mat', rarity: 'epic', price: 3000, desc: 'ได้จากการย่อยสัตว์สถิตคลื่น ใช้อัปเลเวลสกิลสัตว์เลี้ยง' });
add('void_boil', { name: 'Void-Boil Extract', th: 'สารสกัดเดือดสุญญากาศ', icon: '🧪', type: 'mat', rarity: 'epic', price: 4000, desc: 'เลือดดำของ Gorgoroth สำหรับระเบิดคลื่นความร้อนทำลายเกราะ' });
add('golden_spore', { name: 'Golden Voice Spores', th: 'สปอร์เสียงทอง', icon: '🌼', type: 'mat', rarity: 'legend', price: 20000, desc: 'เก็บได้เฉพาะช่วงพายุ ใช้ปรุงยาขยายขีดจำกัดพลังวิญญาณ' });
add('pioneer_coin', { name: 'Pioneer Coin', th: 'เหรียญผู้บุกเบิก', icon: '🪙', type: 'mat', rarity: 'uncommon', price: 0, bound: true, desc: 'เหรียญผูกมัดสำหรับผู้เล่นใหม่ ใช้ที่ร้านผู้บุกเบิก' });
add('honor_emblem', { name: 'Emblem of Guidance', th: 'ตราเกียรติยศชี้นำ', icon: '🎖️', type: 'mat', rarity: 'rare', price: 0, bound: true, desc: 'ได้จากการช่วยผู้เล่นใหม่ ใช้ที่ร้านเกียรติยศ' });
add('summon_ticket', { name: 'Resonance Summon Ticket', th: 'ตั๋วอัญเชิญเสียงสะท้อน', icon: '🎫', type: 'mat', rarity: 'epic', price: 0, desc: 'ใช้ที่ประตูอัญเชิญ 1 ใบ = 1 ครั้ง' });
add('keystone', { name: 'Echo Keystone', th: 'กุญแจศิลาสะท้อน', icon: '🗝️', type: 'mat', rarity: 'epic', price: 0, bound: true, desc: 'เปิดหอคอยเสียงสะท้อนไร้สิ้นสุดตามระดับกุญแจ' });
add('energy_tonic', { name: 'Stamina Ichor Vial', th: 'ขวดพลังงาน', icon: '⚡', type: 'consumable', rarity: 'rare', price: 0, desc: 'ฟื้นฟูพลังงานภารกิจ +60', use: 'energy' });
// boss trophies (Gorgoroth)
add('basalt_frag', { name: 'Basalt Carapace Fragment', th: 'เศษกระดองบะซอลต์', icon: '🪨', type: 'mat', rarity: 'epic', price: 8000, desc: 'ชิ้นกระดองของ Gorgoroth' });
add('vent_valve', { name: 'Boiling Vent Valve', th: 'วาล์วช่องระบายเดือด', icon: '🔧', type: 'mat', rarity: 'epic', price: 8000, desc: 'วาล์วทองเหลืองจากหลัง Gorgoroth' });
add('core_piston', { name: 'Cauldron Core-Piston', th: 'ลูกสูบแกนหม้อต้ม', icon: '🔩', type: 'mat', rarity: 'legend', price: 15000, desc: 'สำหรับสร้าง Steam-Clapper' });
add('silt_tooth', { name: 'Silt-Crusher Tooth', th: 'ฟันบดโคลน', icon: '🦷', type: 'mat', rarity: 'epic', price: 6000, desc: 'ฟันของ Gorgoroth' });
add('tail_spike', { name: 'Resonant Tail-Spike', th: 'หนามหางสั่นพ้อง', icon: '📍', type: 'mat', rarity: 'legend', price: 15000, desc: 'สำหรับสร้าง Cauldron-Breach Lance' });
add('steam_pipe', { name: 'Steam Vent Pipe', th: 'ท่อไอน้ำ', icon: '♨️', type: 'mat', rarity: 'epic', price: 6000, desc: 'ท่อระบายจากกระดอง' });
add('sinkhole_core', { name: 'Core of the Boiling Sinkhole', th: 'แกนบ่อเดือดกัมปนาท', icon: '🌋', type: 'mat', rarity: 'legend', price: 20000, desc: 'วัตถุดิบส้อมเสียงเฉพาะของ Gorgoroth' });
add('titan_plug', { name: 'Organ Pipe Plug', th: 'จุกอุดท่อออร์แกน', icon: '🔘', type: 'mat', price: 0, desc: 'ใช้อุดท่อเสียงของ Organ-Strider' });

// ---------------------------------------------------------------- quest items
const q = (id, o) => add(id, Object.assign({ type: 'quest', rarity: 'epic', price: 0, bound: true }, o));
q('frag_root', { name: 'Primordial Horn: Root', th: 'ชิ้นส่วนแตรบรรพกาล (Root)', icon: '📯', desc: 'โน้ตรากฐานของบทเพลงปฐมกาล' });
q('frag_third', { name: 'Primordial Horn: Third', th: 'ชิ้นส่วนแตรบรรพกาล (Third)', icon: '📯', desc: 'โน้ตคู่สามของบทเพลงปฐมกาล' });
q('frag_fifth', { name: 'Primordial Horn: Fifth', th: 'ชิ้นส่วนแตรบรรพกาล (Fifth)', icon: '📯', desc: 'โน้ตคู่ห้าของบทเพลงปฐมกาล' });
q('tuning_key_c', { name: 'Tuning Key: C', th: 'คีย์ปรับเทียบระดับ C', icon: '🗝️', desc: 'จากมือกิลเลียต ปลดล็อกลิฟต์ไฮดรอลิกชั้น 1' });
q('mia_diary', { name: "Mia's Blood-Stained Diary", th: 'บันทึกเปื้อนเลือดของมีอา', icon: '📕', desc: 'ความจริงเรื่องระฆังทองเหลืองในหัวใจ' });
q('heart_core', { name: "Mia's Heart-Core", th: 'ผลึกดวงใจ', icon: '💗', desc: 'สิ่งที่โทมัสขอให้นำกลับมา' });
q('mia_heartstone', { name: "Mia's Heartstone", th: 'ผลึกเลือดของมีอา', icon: '❤️‍🔥', desc: 'วัตถุดิบสร้างดาบคาตานะ Heartstone Requiem' });
q('harp_harpoon', { name: 'Giant Harp-Harpoon', th: 'ฉมวกสายฮาร์ปยักษ์', icon: '🔱', desc: 'ของเคลแกน ใช้ล่า Gorgoroth (กด H บนหลังพาหนะ)' });
q('cylinder_orth', { name: 'Punch-Card Cylinder: Brass Bell', th: 'แผ่นจานเสียงนิกาย', icon: '🥁', desc: 'ใส่ในเครื่องส่งสัญญาณหอคอย' });
q('debt_ledger', { name: "Creditor's Ledger", th: 'สมุดบัญชีเจ้าหนี้', icon: '📒', desc: 'หลักฐานเครือข่ายค้ามนุษย์' });

// ---------------------------------------------------------------- consumables (Acoustic Pharmacopeia + basic)
add('vocal_tonic', { name: 'Vocal Tonic', th: 'ยาเบสบำรุงเสียง', icon: '🧴', type: 'consumable', rarity: 'common', price: 80, desc: 'ฟื้นฟู HP 20%', use: 'heal', val: 0.2, tox: 6 });
add('cadence_tonic', { name: 'Cadence Tonic', th: 'น้ำยาจังหวะสอดประสาน', icon: '🧪', type: 'consumable', rarity: 'uncommon', price: 260, desc: 'ฟื้นฟู HP 40% ทันที และขยายแถบ Rhythm Cadence 30% นาน 60 วิ', flav: 'รสขมปร่าคล้ายสนิมทองแดง แต่เหมือนปอดได้ตั้งสายใหม่', use: 'cadence', tox: 12 });
add('deaf_draught', { name: "Vagrant's Deaf-Draught", th: 'ยาดับโสตพเนจร', icon: '🫙', type: 'consumable', rarity: 'rare', price: 600, desc: 'หูหนวก 45 วิ (ไร้เสียง) แต่ต้านดาเมจคลื่นเสียงและสตั๊น 100%', flav: 'ความเงียบที่แท้จริงคือการปิดประตูขังวิญญาณ', use: 'deaf', tox: 20 });
add('shatter_resin', { name: 'Shatter-Tone Resin', th: 'ยางไม้สะท้อนกระดูก', icon: '🍯', type: 'consumable', rarity: 'rare', price: 450, desc: 'เคลือบอาวุธ 90 วิ: สะสม Shatter-Crack เร็วขึ้น 40%', use: 'oil', tox: 0 });
add('flash_flask', { name: 'Flash-Chime Flask', th: 'ระเบิดขวดระฆังวาบ', icon: '💥', type: 'consumable', rarity: 'rare', price: 400, desc: 'ปา: คลื่น Ultrasound รัศมี 6 ม. ศัตรูตาบอดและเลือดไหล', use: 'flash', tox: 0 });
add('standing_vial', { name: 'Standing-Wave Vial', th: 'ระเบิดตรึงคลื่นนิ่ง', icon: '🔮', type: 'consumable', rarity: 'epic', price: 1200, desc: 'สร้างโดมคลื่นสะท้อน 4 ม. 8 วิ หยุดศัตรูและกระสุนทั้งหมด', use: 'standing', tox: 0 });
add('dampening_salt', { name: 'Dampening Salt', th: 'เกลือซับเสียง', icon: '🧂', type: 'consumable', rarity: 'uncommon', price: 300, desc: 'ล้างเกจพิษเสียง (Toxicity) ออกทันที', use: 'salt', tox: 0 });
add('dampening_drops', { name: 'Dampening Drops', th: 'หยดใบ้', icon: '💧', type: 'consumable', rarity: 'uncommon', price: 150, desc: 'ยาระงับประสาทของไลรา ฟื้นฟูสตามินา 100%', use: 'stam', tox: 8 });
add('revive_lotus', { name: 'Abyssal Lotus Elixir', th: 'ยาชุบชีวิตบัวนิลกาฬ', icon: '🪷', type: 'consumable', rarity: 'legend', price: 30000, desc: 'เมื่อตาย คืนชีพทันทีโดยไม่เสีย EXP และความเสถียรอาวุธ (ใช้อัตโนมัติ)', use: 'passiveRevive', tox: 0 });
add('limit_brew', { name: 'Golden Voice Draught', th: 'ยาขยายขีดจำกัดวิญญาณ', icon: '🏆', type: 'consumable', rarity: 'legend', price: 50000, desc: 'เพิ่มแต้มค่าสถานะ +2 ถาวร (ใช้ได้ 5 ครั้ง)', use: 'limit', tox: 30 });
add('pet_biscuit', { name: 'Marrow Bamboo Biscuit', th: 'ขนมไผ่ไขกระดูก', icon: '🍪', type: 'consumable', rarity: 'uncommon', price: 200, desc: 'อาหารสัตว์สถิตคลื่น ความบริสุทธิ์ +5, ป้องกันสตั๊นของสัตว์ 50%', use: 'petfood', val: 5 });
// food (Resonant Gastronomy)
add('crispy_trout', { name: 'Crispy Chime-Trout w/ Ichor Reduction', th: 'สเต๊กเทราต์ผลึกราดซอสไอเคอร์', icon: '🍣', type: 'consumable', rarity: 'epic', price: 2500, desc: 'บัฟ 45 นาที: Resonance Arc +25%, คริติคอลปล่อยคลื่นฟื้นเลือด, ร่างเรืองแสงในที่มืด', use: 'food', buff: 'food_trout', dur: 2700, petVal: 10 });
add('deep_stew', { name: 'Deep-Stew Bullhead', th: 'ต้มยำปลาดุกคางทึบ', icon: '🍲', type: 'consumable', rarity: 'rare', price: 1200, desc: 'บัฟ 30 นาที: Super Armor ไม่ล้ม/ไม่ชะงัก, ATK สายทุบ +10%', use: 'food', buff: 'food_stew', dur: 1800 });
add('void_sashimi', { name: 'Void Sashimi', th: 'ปลาดิบสุญญากาศ', icon: '🍱', type: 'consumable', rarity: 'epic', price: 3000, desc: 'บัฟ 60 นาที: ลดเดซิเบลของตัวละคร 80%', use: 'food', buff: 'food_void', dur: 3600 });
add('guppy_sashimi', { name: 'Glass-Fin Sashimi', th: 'ซาชิมิหางนกยูงครีบกระจก', icon: '🍤', type: 'consumable', rarity: 'uncommon', price: 400, desc: 'บัฟ 30 นาที: ความเร็วเคลื่อนที่ +10%', use: 'food', buff: 'food_guppy', dur: 1800, petVal: 4 });
// ---------------------------------------------------------------- fish & processing (Resonant Ichthyology)
add('fish_guppy', { name: 'Glass-Fin Guppy', th: 'หางนกยูงครีบกระจก', icon: '🐟', type: 'fish', rarity: 'common', price: 120, el: 'ultra', hz: 880, desc: 'ลำธารตื้นป่าไผ่ไขกระดูก ย่าน Ultrasound' });
add('fish_bullhead', { name: 'Deep-Brum Bullhead', th: 'ปลาดุกคางทึบ', icon: '🐡', type: 'fish', rarity: 'uncommon', price: 300, el: 'infra', hz: 110, desc: 'แอ่งโคลนที่ราบสูงทองเหลือง ย่าน Infrasound' });
add('fish_trout', { name: 'Prismatic Chime-Trout', th: 'เทราต์เกล็ดกระดิ่งสายรุ้ง', icon: '🐠', type: 'fish', rarity: 'rare', price: 900, el: 'over', hz: 440, desc: 'ลำธารน้ำตกไอเคอร์บริสุทธิ์ ย่าน Overtone' });
add('fish_coela', { name: 'Abyssal Coelacanth', th: 'ซีลาแคนธ์สุญญากาศ', icon: '🦈', type: 'fish', rarity: 'epic', price: 2600, el: 'sil', hz: 40, desc: 'รอยแยกเหวลึก 0 dB ย่าน Silence' });
add('fillet', { name: 'Fillet Meat', th: 'เนื้อปลาโปร่งแสง', icon: '🥩', type: 'mat', price: 100, desc: 'นุ่มละลายในปาก รสซ่าปลายลิ้น อาหารสัตว์และวัตถุดิบครัว', petVal: 3 });
add('fish_oil', { name: 'Resonant Fish Oil', th: 'น้ำมันปลาความถี่สูง', icon: '🛢️', type: 'mat', rarity: 'uncommon', price: 200, desc: 'ผสมน้ำมันเคลือบอาวุธไม่ให้เสียงเพี้ยน' });
add('crystal_spine', { name: 'Crystalline Spine', th: 'ก้างปลาผลึก', icon: '🦴', type: 'mat', rarity: 'uncommon', price: 180, desc: 'ใช้แทนตะปูยึดแผ่นเกราะ' });
add('mirror_fin', { name: 'Mirror Fin', th: 'ครีบกระจก', icon: '🪞', type: 'mat', rarity: 'uncommon', price: 160, desc: 'จาก Glass-Fin Guppy' });
add('cerulean_roe', { name: 'Cerulean Fish Roe', th: 'ไข่ปลาฟ้าคราม', icon: '🫧', type: 'mat', rarity: 'uncommon', price: 220, desc: 'กลั่นเป็นยาฟื้นฟู' });
add('barbel', { name: 'Acoustic Barbel', th: 'หนวดปลาอะคูสติก', icon: '〰️', type: 'mat', rarity: 'uncommon', price: 260, desc: 'จาก Bullhead' });
add('iron_bone', { name: 'Heavy Iron-Bone', th: 'กระดูกเหล็กหนัก', icon: '🦴', type: 'mat', rarity: 'rare', price: 600, desc: 'ใช้ตีบวกอาวุธหนัก (แทน Resonite Shard ได้ 2 ชิ้น)' });
add('singing_bladder', { name: 'Singing Swim Bladder', th: 'ถุงลมขับขาน', icon: '🫁', type: 'mat', rarity: 'epic', price: 2400, desc: 'คราฟต์เครื่องราง (Relic)' });
add('prism_scales', { name: 'Prismatic Scales', th: 'เกล็ดสายรุ้ง', icon: '🌈', type: 'mat', rarity: 'rare', price: 900, desc: 'ทำอาหารบัฟ Harmony' });
add('void_fish_oil', { name: 'Void Fish-Oil', th: 'น้ำมันปลาสุญญากาศ', icon: '🖤', type: 'mat', rarity: 'epic', price: 3000, desc: 'สารเคลือบลบเสียงเดิน 100%' });
add('null_eye', { name: 'Null-Eye Crystal', th: 'ผลึกดวงตาไร้คลื่น', icon: '👁️', type: 'mat', rarity: 'epic', price: 3500, desc: 'คราฟต์ส้อมเสียงดูดเวท' });

// ---------------------------------------------------------------- flora (Phytocymatics) products & seeds
const PLANTS = (A.PLANTS = {
  bamboo: { name: 'Marrow Bamboo', th: 'ไผ่ไขกระดูก', biome: 'groves', note: 'C', el: 'over', hz: 261.6, prod: 'bamboo_shoot', db: 45, hazard: 'ลำต้นดีดกลับรุนแรงหากตัดผิดปล้อง', grow: 240, icon: '🎋' },
  lily: { name: 'Bell-Lily', th: 'บัวระฆังขาว', biome: 'groves', note: 'G', el: 'ultra', hz: 392, prod: 'bell_petal', db: 22, hazard: 'หุบจมน้ำหากเสียงดังเกินกำหนด', grow: 300, icon: '🪷' },
  reed: { name: 'Tuning Reed', th: 'กกส้อมเสียง', biome: 'groves', note: 'E', el: 'infra', hz: 164.8, prod: 'reed_fork', db: 40, hazard: 'ใบกรีดนิ้ว (Bleed)', grow: 180, icon: '🌾' },
  polypore: { name: 'Screaming Polypore', th: 'เห็ดหิ้งหวีดร้อง', biome: 'chalk', note: 'B', el: 'ultra', hz: 987.8, prod: 'spore_sac', db: 25, hazard: 'ระเบิดสปอร์ใส่หน้า ตาบอดและหูอื้อ เรียกมอนสเตอร์', grow: 300, icon: '🍄' },
  thistle: { name: 'Chalk-Thistle', th: 'หนามปูนสั่นสะเทือน', biome: 'chalk', note: 'F', el: 'infra', hz: 174.6, prod: 'hf_needle', db: 38, hazard: 'หนามเจาะทะลุถุงมือ (Bleed)', grow: 240, icon: '🌵' },
  moss: { name: 'Rot-Chime Moss', th: 'มอสระฆังเน่า', biome: 'chalk', note: 'C#', el: 'sil', hz: 277.2, prod: 'chime_paste', db: 50, hazard: 'ไอระเหยกัดกร่อนเกราะ', grow: 200, icon: '🦠' },
  sponge: { name: 'Void Sponge', th: 'ฟองน้ำสุญญากาศ', biome: 'trenches', note: 'Silent', el: 'sil', hz: 0, prod: 'anti_fiber', db: 30, hazard: 'Resonance Arc ลดฮวบ', grow: 360, icon: '🧽' },
  orchid: { name: 'Pale Ghost-Orchid', th: 'กล้วยไม้พรายไร้เสียง', biome: 'trenches', note: 'Silent', el: 'sil', hz: 0, prod: 'orchid_nectar', db: 20, hazard: 'ละลายทันทีหากก้าวเท้าแรง', grow: 480, icon: '🌸' },
  lichen: { name: 'Black Lichen', th: 'ไลเคนกลืนมวล', biome: 'trenches', note: 'Silent', el: 'sil', hz: 0, prod: 'black_resin', db: 35, hazard: 'ผิวหนังชาแข็ง (ช้าลง)', grow: 260, icon: '🖤' },
  fern: { name: 'Cinder-Stem Fern', th: 'เฟิร์นก้านเถ้าทองเหลือง', biome: 'steppes', note: 'D', el: 'infra', hz: 293.7, prod: 'fern_frond', db: 45, hazard: 'ลวกผิวหนัง', grow: 220, icon: '🌿' },
  bulb: { name: 'Geyser Bulb', th: 'หัวหอมไอน้ำพุ', biome: 'steppes', note: 'Bb', el: 'infra', hz: 233.1, prod: 'bulb_core', db: 40, hazard: 'ระเบิดปลิวกระเด็น', grow: 260, icon: '🧅' },
  tendril: { name: 'Rust-Tendril Vine', th: 'เถาวัลย์สนิมเกาะกิน', biome: 'steppes', note: 'A', el: 'over', hz: 440, prod: 'tendril_acid', db: 45, hazard: 'น้ำยางกัดกร่อนเกราะ', grow: 240, icon: '🍂' },
  // hybrids
  chimereed: { name: 'Chime-Reed Lily', th: 'บัวขลุ่ยผลึก', hybrid: true, note: 'C+G', el: 'over', prod: 'chimereed_essence', grow: 420, icon: '💠' },
  terror: { name: 'Terror-Spore Thistle', th: 'หนามสปอร์กัมปนาท', hybrid: true, note: 'F+B', el: 'ultra', prod: 'terror_spore', grow: 420, icon: '☣️' },
  molten: { name: 'Molten Brass Tendril', th: 'เถาทองเหลืองหลอมละลาย', hybrid: true, note: 'D+A', el: 'infra', prod: 'molten_sap', grow: 420, icon: '🔥' },
  lotus: { name: 'Abyssal Lotus', th: 'บัวนิลกาฬไร้ขอบเขต', hybrid: true, note: 'Unison', el: 'sil', prod: 'lotus_bloom', grow: 600, icon: '🪷' }
});
const PROD = {
  bamboo_shoot: ['Vibrating Bamboo Shoot', 'หน่อไผ่สั่นสะเทือน', '🎍', 'ทำแกนด้ามอาวุธ กลั่นยาอายุวัฒนะ'], bell_petal: ['Resonant Petal Flakes', 'เกล็ดกลีบสั่นพ้อง', '🌺', 'ยาเร่งความเร็วร่ายเวท'],
  reed_fork: ['Bifurcated Reed Fork', 'กกง่ามสองแฉก', '🍃', 'ทำลูกศรคลื่นกระแทก'], spore_sac: ['Acoustic Spore Sac', 'ถุงสปอร์เสียง', '🟤', 'ทำ Flash-Chime Flask'],
  hf_needle: ['High-Frequency Needle', 'หนามความถี่สูง', '📌', 'ทำกริชซัดเจาะเกราะ'], chime_paste: ['Decayed Chime Paste', 'ครีมระฆังเน่า', '🟢', 'น้ำมันเคลือบดาบสลายเกราะ'],
  anti_fiber: ['Anti-Resonance Fiber', 'เส้นใยต้านสั่นพ้อง', '🧶', 'ทำเกราะซับเสียง ยาลบคำสาป'], orchid_nectar: ['Ghost-Orchid Nectar', 'น้ำหวานกล้วยไม้พราย', '🍶', 'ส่วนผสมยาชุบชีวิต'],
  black_resin: ['Pitch-Black Resin', 'เรซินดำสนิท', '⚫', 'สารเคลือบลบเสียงฝีเท้า'], fern_frond: ['Metallic Fern Frond', 'ใบเฟิร์นโลหะ', '🌱', 'น้ำมันทาอาวุธธาตุสั่นสะเทือน'],
  bulb_core: ['Pressurized Bulb Core', 'แกนหัวหอมแรงดัน', '🧅', 'ดินระเบิดเจาะผนังถ้ำ'], tendril_acid: ['Corrosive Tendril Acid', 'กรดเถาวัลย์', '🧪', 'ตัวเร่งปฏิกิริยาหลอมแร่ตีบวก'],
  chimereed_essence: ['Chime-Reed Essence', 'สารสกัดบัวขลุ่ย', '💠', 'ยาที่ทำให้เกจ Rhythm Cadence ไม่ลดเมื่อโดนตี'], terror_spore: ['Terror-Spore Thorn', 'หนามสปอร์กัมปนาท', '☣️', 'ลูกศรระเบิดสปอร์สตั๊นทั้งฝูง'],
  molten_sap: ['Molten Brass Sap', 'น้ำยางทองเหลืองหลอม', '🔥', 'ใช้แทนถ่านหินในการตีบวก: Perfect Forge +15%'], lotus_bloom: ['Abyssal Lotus Bloom', 'ดอกบัวนิลกาฬ', '🪷', 'สกัดเป็นยาคืนชีพไม่เสีย EXP'],
  cacophonic: ['Cacophonic Strain', 'พืชพิษกลายพันธุ์', '☠️', 'วัตถุดิบระเบิดคลื่นเสียงระดับสูงสุด']
};
Object.entries(PROD).forEach(([id, [n, th, icon, d]]) => add(id, { name: n, th, icon, type: 'plant', rarity: ['chimereed_essence', 'terror_spore', 'molten_sap'].includes(id) ? 'epic' : id === 'lotus_bloom' ? 'legend' : id === 'cacophonic' ? 'epic' : 'uncommon', price: 150, desc: d }));
Object.entries(PLANTS).forEach(([k, p]) => add('seed_' + k, { name: p.name + ' Seed', th: 'เมล็ด' + p.th, icon: '🌰', type: 'seed', rarity: p.hybrid ? 'epic' : 'uncommon', price: 200, plant: k, desc: `ปลูกในเรือนเพาะชำ · โน้ต ${p.note} · ${A.EL[p.el].n}` }));

// ---------------------------------------------------------------- WEAPONS (Weapon Classes & Scaling Table)
A.WCLASS = {
  hammer: { n: 'Belltower Great-Hammer', th: 'ค้อนระฆังยักษ์', spd: 0.75, range: 1.5, el: 'infra', trait: 'Kinetic Weight: ทุบพื้นสร้างแผ่นดินไหวเล็ก สตั๊นศัตรูรัศมี 2 ม.', icon: '🔨' },
  broadsword: { n: 'Resonant Broadsword', th: 'ดาบใหญ่ผลึกเสียง', spd: 1.05, range: 1.6, el: 'infra', trait: 'Harmonic Cleave: ฟันโดนเกิน 2 ตัว คลื่นสะท้อนดาเมจซ้ำ 20%', icon: '🗡️' },
  estoc: { n: 'Tuning Estoc', th: 'เรเปียร์ส้อมเสียง', spd: 1.65, range: 1.7, el: 'ultra', trait: 'Cellular Pierce: ทะลุเกราะธรรมชาติ 25% เสมอ', icon: '🤺' },
  scythe: { n: 'Acoustic Scythe', th: 'เคียวคลื่นสุญญากาศ', spd: 1.2, range: 1.8, el: 'sil', trait: 'Quiet Death: ศัตรูที่ถูกสังหารไม่ส่งเสียงเตือนพวก', icon: '⚰️' },
  staff: { n: 'Rotary Chime-Staff', th: 'คทาเฟืองส้อมเสียงหมุน', spd: 0.9, range: 5.5, el: 'over', ranged: true, trait: 'Aura Resonance: ระยะบัฟ/ดีบัฟของสกิลกว้างขึ้น 50%', icon: '🪄' },
  knuckles: { n: 'Aetheric Chime-Knuckles', th: 'สนับมือกลไกสั่นสะท้อน', spd: 2.1, range: 1.2, el: 'infra', trait: 'Frequency Stacking: ตีครบ 5 ครั้งปล่อยระเบิดหมัดสั่นกระดูก', icon: '🥊' },
  lance: { n: 'Tuning Lance', th: 'หอกส้อมเสียงขี่ม้า', spd: 1.25, range: 2.2, el: 'ultra', trait: 'ชาร์จบนหลังพาหนะ: ดาเมจ ×3 + ช็อกเวฟ', icon: '🔱' },
  katana: { n: 'Resonant Katana', th: 'คาตานะเสียงสะท้อน', spd: 1.4, range: 1.6, el: 'ultra', trait: 'Requiem Edge: ความแรงคริติคอล +60% (สูงสุดในเกม)', icon: '⚔️' }
};
const W = (id, cls, o) => add(id, Object.assign({ type: 'weapon', stack: false, cls, slot: 'weapon', icon: A.WCLASS[cls].icon, spd: A.WCLASS[cls].spd }, o));
// starter (Dull Iron +0)
W('w_rust_clapper', 'hammer', { name: 'Rusted Clapper', th: 'ค้อนระฆังสนิมเขรอะ', rarity: 'uncommon', phys: 74, elv: 16, sc: { RES: 'A', PIT: '-', HAR: 'D', SIL: '-' }, price: 800, desc: 'ลูกตุ้มระฆังเก่าที่ยังจำเสียงของตัวเองได้' });
W('w_tin_sword', 'broadsword', { name: 'Tin Echo-Blade', th: 'ดาบดีบุกสะท้อนเสียง', rarity: 'uncommon', phys: 58, elv: 8, el2: 'over', sc: { RES: 'B', PIT: 'C', HAR: 'C', SIL: '-' }, price: 800, desc: 'ดาบฝึกของช่างตีเหล็กพเนจร' });
W('w_reed_estoc', 'estoc', { name: 'Reed Estoc', th: 'เรเปียร์กกส้อม', rarity: 'uncommon', phys: 39, elv: 14, sc: { RES: 'E', PIT: 'A', HAR: 'D', SIL: 'B' }, price: 800, desc: 'แกนกกส้อมเสียงหุ้มเหล็กบาง' });
W('w_bent_sickle', 'scythe', { name: 'Bent Hush-Sickle', th: 'เคียวงอเงียบงัน', rarity: 'uncommon', phys: 46, elv: 20, sc: { RES: 'D', PIT: 'B', HAR: '-', SIL: 'S' }, price: 800, desc: 'เคียวของคนไร้คลื่นที่ถูกตีด้วยหินชนวน' });
W('w_copper_rod', 'staff', { name: 'Copper Chime-Rod', th: 'คทาส้อมทองแดง', rarity: 'uncommon', phys: 22, elv: 42, sc: { RES: '-', PIT: 'D', HAR: 'S', SIL: '-' }, price: 800, desc: 'ส้อมเสียงหมุนได้สามแฉก' });
W('w_brass_knuckle', 'knuckles', { name: 'Brass Knuckle-Bells', th: 'สนับมือกระดิ่งทองเหลือง', rarity: 'uncommon', phys: 31, elv: 10, sc: { RES: 'B', PIT: 'A', HAR: '-', SIL: 'C' }, price: 800, desc: 'สนับมือที่มีกระดิ่งเล็กสั่นตามจังหวะหมัด' });
// signature weapons (doc table)
W('w_sanctum_clapper', 'hammer', { name: 'Sanctum Clapper', th: 'ลูกตุ้มสถานศักดิ์สิทธิ์', rarity: 'epic', phys: 148, elv: 32, sc: { RES: 'A', PIT: '-', HAR: 'D', SIL: '-' }, price: 30000, desc: 'ค้อนระฆังยักษ์ของอัศวินนิกาย' });
W('w_echo_render', 'broadsword', { name: 'Echo-Render', th: 'ดาบฉีกเสียงสะท้อน', rarity: 'epic', phys: 115, elv: 15, el2: 'over', sc: { RES: 'B', PIT: 'C', HAR: 'C', SIL: '-' }, price: 26000, desc: 'ดาบใหญ่ผลึกเสียง ย่าน Infrasound/Overtone' });
W('w_needle_cadence', 'estoc', { name: 'Needle of Saint Cadence', th: 'เข็มนักบุญคาเดนซ์', rarity: 'epic', phys: 78, elv: 28, sc: { RES: 'E', PIT: 'A', HAR: 'D', SIL: 'B' }, price: 28000, desc: 'เรเปียร์ส้อมเสียงที่ถูกขโมยมาจากอาราม' });
W('w_widow_crescent', 'scythe', { name: "Widow's Whispering Crescent", th: 'จันทร์เสี้ยวกระซิบแม่หม้าย', rarity: 'epic', phys: 92, elv: 40, sc: { RES: 'D', PIT: 'B', HAR: '-', SIL: 'S' }, price: 30000, desc: 'เคียวคลื่นสุญญากาศของสมาพันธ์คนไร้คลื่น' });
W('w_orchestrator', 'staff', { name: "Orchestrator's Rod", th: 'คทาวาทยกร', rarity: 'epic', phys: 45, elv: 85, sc: { RES: '-', PIT: 'D', HAR: 'S', SIL: '-' }, price: 30000, desc: 'คทาเฟืองส้อมเสียงหมุนของวาทยกรหลวง' });
W('w_tremor_gaunt', 'knuckles', { name: 'Tremor Gauntlets', th: 'ถุงมือแผ่นดินไหว', rarity: 'epic', phys: 62, elv: 20, sc: { RES: 'B', PIT: 'A', HAR: '-', SIL: 'C' }, price: 26000, desc: 'สนับมือกลไกสั่นสะท้อนเร็วที่สุด' });
// boss / story weapons
W('w_steam_clapper', 'hammer', { name: "Gorgoroth's Steam-Clapper", th: 'ค้อนศึกหม้อต้มความดัน', rarity: 'legend', phys: 165, elv: 85, heat: 30, spd: 0.7, sc: { RES: 'S', PIT: '-', HAR: 'C', SIL: '-' }, slots3: true, price: 0, wskill: 'caldera', desc: 'Geyser Slam: ชาร์จหนักพ่นเสาไอเคอร์เดือดแนวยาว 8 ม. · สกิล Caldera Eruption (Arc 40)' });
W('w_cauldron_lance', 'lance', { name: 'Cauldron-Breach Lance', th: 'ทวนส้อมเสียงเจาะทะลวง', rarity: 'legend', phys: 120, elv: 40, el2: 'infra', elv2: 25, sc: { RES: 'B', PIT: 'A', HAR: 'D', SIL: 'C' }, slots3: true, price: 0, wskill: 'piston', desc: 'Boiling Wake: ขี่ควบสูงสุดเพิ่มความเร็วพาหนะ 15% · สกิล Supersonic Piston Thrust (Arc 30)' });
W('w_heartstone', 'katana', { name: 'Heartstone Requiem', th: 'เรเควียมหัวใจผลึก', rarity: 'legend', phys: 105, elv: 35, sc: { RES: 'D', PIT: 'A', HAR: '-', SIL: 'A' }, critDmg: 60, price: 0, desc: 'ดาบคาตานะเสียงสะท้อนจากผลึกเลือดของมีอา สเกลคริติคอลสูงสุดในเกม' });
W('w_clapper_aurelius', 'hammer', { name: 'Clapper of Aurelius', th: 'ลูกตุ้มสังฆราช', rarity: 'legend', phys: 190, elv: 60, el: 'over', sc: { RES: 'S', PIT: '-', HAR: 'B', SIL: '-' }, slots3: true, price: 0, desc: 'ลูกตุ้มของมหาระฆังที่หลอมรวมกับร่างออเรเลียส' });
W('w_drifter_dirk', 'estoc', { name: 'Drifter Null-Dirk', th: 'กริชไร้คลื่น', rarity: 'rare', phys: 70, elv: 34, el: 'sil', sc: { RES: 'E', PIT: 'A', HAR: '-', SIL: 'A' }, price: 16000, desc: 'อาวุธลอบสังหารจากตลาดมืดสมาพันธ์' });
W('w_holy_chord', 'broadsword', { name: 'Holy Chord Blade', th: 'ดาบคอร์ดศักดิ์สิทธิ์', rarity: 'rare', phys: 98, elv: 26, el: 'over', sc: { RES: 'B', PIT: 'C', HAR: 'B', SIL: '-' }, price: 18000, desc: 'ดาบอัศวินนิกายสัตยประฆัง' });
W('w_pioneer_blade', 'broadsword', { name: 'Pioneer Echo-Blade', th: 'ดาบผู้บุกเบิก', rarity: 'epic', phys: 100, elv: 20, el2: 'over', sc: { RES: 'B', PIT: 'B', HAR: 'C', SIL: '-' }, bound: true, pioneer: true, price: 0, desc: 'อุปกรณ์ผู้บุกเบิก ผูกมัด (BOUND_ISOLATED) ย่อยไม่ได้ทรัพยากร' });
// offhand shields
add('s_aegis', { name: 'Heavy Aegis Shield', th: 'โล่อีจิสหนัก', icon: '🛡️', type: 'shield', slot: 'offhand', stack: false, rarity: 'rare', def: 40, db: 30, weight: 9, price: 9000, desc: 'กด F เพื่อบล็อก กดตรงจังหวะก่อนโดนตี = Parry' });
add('s_buckler', { name: 'Brass Buckler', th: 'โล่กลมทองเหลือง', icon: '🔰', type: 'shield', slot: 'offhand', stack: false, rarity: 'uncommon', def: 18, db: 12, weight: 4, price: 1500, desc: 'โล่เล็กสำหรับฝึก Parry' });

// ---------------------------------------------------------------- ARMOR (3 weights + sets)
A.WEIGHT = {
  heavy: { n: 'เกราะหนัก (Bell-Plate)', roll: 0.7, noise: 1.5, stamRegen: 0.85, infraTaken: 0.85 },
  medium: { n: 'เกราะกลาง (Reson-Mail)', roll: 1.0, noise: 1.0, stamRegen: 1.0, infraTaken: 1.0, convert: 0.15 },
  light: { n: 'เกราะเบา (Acoustic Shroud)', roll: 1.3, noise: 0.25, stamRegen: 1.2, infraTaken: 1.25, ultraTaken: 0.75 }
};
A.SETS = {
  ironclad: { n: 'Orthodox Ironclad Set', th: 'เซตอัศวินระฆังทองเหลือง', b2: 'dB Absorption +15%', b4: 'ลดแรงกระแทกจากการโจมตีรอบตัว 20%' },
  cantor: { n: 'Vagrant Cantor Set', th: 'เซตนักขับขานพเนจร', b2: 'แปลงดาเมจที่โดนเป็น Arc เพิ่มอีก 10%', b4: 'ดาเมจสกิล +12%' },
  drifter: { n: 'Silent Drifter Garb', th: 'เซตคนไร้คลื่นแดนเถื่อน', b2: 'เสียงเดิน 0 dB', b4: 'ระยะกลิ้ง +30%, ต้านทาน Ultrasound +30%' },
  cauldron: { n: 'The Cauldron-Plate of Gorgoroth', th: 'ชุดเกราะหม้อต้มกึกก้อง', b2: 'Acoustic Leidenfrost Skin: ภูมิคุ้มกันบึงไอเคอร์เดือด 100%, ลดดาเมจความร้อน 40%', b4: 'Boiling Vent Shockwave: Steam Overpressure เต็ม 100% ปล่อยคลื่นไอน้ำ 6 ม. ละลายเกราะศัตรู 35% นาน 10 วิ' },
  pioneer: { n: 'Pioneer Kit', th: 'ชุดผู้บุกเบิก', b2: 'EXP +10%', b4: 'ลดการใช้สตามินา 10%' },
  patch: { n: 'Patchwork Camp Set', th: 'ชุดแคมป์ปะชุน', b2: 'HP +5%', b4: '-' }
};
const AR = (id, o) => add(id, Object.assign({ type: 'armor', stack: false }, o));
const armorSet = (set, w, tone, rar, price, parts) => parts.forEach(([slot, id, n, th, icon, def, db, perm, kg, extra]) => AR(id, Object.assign({ slot, set, weight: w, tone, rarity: rar, name: n, th, icon, def, db, perm, kg, price, desc: A.SETS[set].th }, extra || {})));
armorSet('patch', 'light', 'over', 'uncommon', 600, [
  ['head', 'a_patch_hood', 'Patchwork Hood', 'ฮู้ดปะชุน', '🧢', 6, 4, 5, 1], ['body', 'a_patch_vest', 'Patchwork Vest', 'เสื้อกั๊กปะชุน', '🦺', 14, 8, 5, 3],
  ['arms', 'a_patch_gloves', 'Patchwork Gloves', 'ถุงมือปะชุน', '🧤', 5, 3, 5, 1], ['legs', 'a_patch_boots', 'Patchwork Boots', 'รองเท้าปะชุน', '🥾', 8, 4, 5, 2]
]);
armorSet('ironclad', 'heavy', 'infra', 'epic', 22000, [
  ['head', 'a_orth_helm', 'Orthodox Helm', 'หมวกอัศวินนิกาย', '⛑️', 60, 30, -6, 6], ['body', 'a_orth_plate', 'Orthodox Breastplate', 'เกราะอกนิกาย', '🥋', 150, 70, -8, 18],
  ['arms', 'a_reson_gaunt', 'Reson-Gauntlets', 'ถุงมือเรโซ', '🧤', 55, 40, -4, 5], ['legs', 'a_orth_greaves', 'Orthodox Greaves', 'สนับแข้งนิกาย', '🦿', 77, 45, -6, 12]
]);
armorSet('cantor', 'medium', 'over', 'epic', 18000, [
  ['head', 'a_cantor_cowl', 'Cantor Cowl', 'ผ้าคลุมหัวนักขับขาน', '🎭', 38, 18, 0, 3], ['body', 'a_cantor_mail', 'Reson-Mail Coat', 'เสื้อโซ่เรโซ', '🧥', 98, 40, 0, 10],
  ['arms', 'a_cantor_bracer', 'Cantor Bracers', 'ปลอกแขนนักขับขาน', '🦾', 35, 16, 0, 3], ['legs', 'a_cantor_legs', 'Cantor Leggings', 'กางเกงนักขับขาน', '👖', 52, 22, 0, 6]
]);
armorSet('drifter', 'light', 'sil', 'epic', 18000, [
  ['head', 'a_drift_mask', 'Drifter Hush-Mask', 'หน้ากากกลืนเสียง', '😶', 22, 10, 10, 1], ['body', 'a_drift_garb', 'Silent Drifter Garb', 'ผ้าคลุมไร้คลื่น', '🥷', 60, 18, 12, 4],
  ['arms', 'a_drift_wraps', 'Drifter Wraps', 'ผ้าพันมือไร้คลื่น', '🧤', 20, 8, 8, 1], ['legs', 'a_drift_treads', 'Velvet Treads', 'รองเท้ากำมะหยี่', '🩰', 30, 12, 10, 2]
]);
armorSet('cauldron', 'heavy', 'infra', 'legend', 0, [
  ['head', 'a_gorg_visor', "Gorgoroth's Horned Visor", 'หน้ากากเขาหินบะซอลต์', '👹', 95, 45, -4, 8, { trait: 'Thermal Sight: มองเห็นศัตรูผ่านม่านหมอก/พายุ' }],
  ['body', 'a_gorg_cuirass', 'Boiling Cauldron Cuirass', 'เกราะอกหม้อต้มแรงดัน', '🫕', 210, 85, -8, 24, { trait: 'Vessel Core: แปลงดาเมจ 20% ที่บล็อกเป็น Steam Gauge' }],
  ['arms', 'a_gorg_vamb', 'Piston-Driven Vambraces', 'สนับแขนลูกสูบกระแทก', '🦾', 80, 35, -2, 8, { trait: 'Kinetic Grip: ชาร์จหอกบนพาหนะ +25%' }],
  ['legs', 'a_gorg_greaves', 'Silt-Strider Greaves', 'เกราะขาเหยียบโคลนเดือด', '🦿', 135, 50, -4, 12, { trait: 'Cavitation Stride: สตามินาบนพื้นหนืด -50%' }]
]);
armorSet('pioneer', 'medium', 'over', 'epic', 0, [
  ['head', 'a_pio_cap', 'Pioneer Cap', 'หมวกผู้บุกเบิก', '🎩', 45, 22, 2, 2, { bound: true, pioneer: true }], ['body', 'a_pio_coat', 'Pioneer Coat', 'เสื้อผู้บุกเบิก', '🧥', 110, 44, 2, 8, { bound: true, pioneer: true }],
  ['arms', 'a_pio_gloves', 'Pioneer Gloves', 'ถุงมือผู้บุกเบิก', '🧤', 40, 18, 2, 2, { bound: true, pioneer: true }], ['legs', 'a_pio_boots', 'Pioneer Boots', 'รองเท้าผู้บุกเบิก', '👢', 60, 26, 2, 4, { bound: true, pioneer: true }]
]);
AR('a_harmony_crown', { slot: 'head', weight: 'medium', tone: 'over', rarity: 'legend', name: 'Crown of Enforced Harmony', th: 'มงกุฎเอกเสียงบังคับ', icon: '👑', def: 70, db: 50, perm: 0, kg: 3, price: 0, desc: '[ฉากจบ Enforced Harmony] Harmony +12, ดาเมจ Overtone +15%', bonus: { HAR: 12, overDmg: 15 } });
AR('a_silence_shroud', { slot: 'body', weight: 'light', tone: 'sil', rarity: 'legend', name: 'Shroud of Absolute Silence', th: 'ผ้าคลุมความเงียบสัมบูรณ์', icon: '🧥', def: 120, db: 40, perm: 15, kg: 3, price: 0, desc: '[ฉากจบ Absolute Silence] เดินไร้เสียง, ภูมิคุ้มกันเวทเสียงศัตรู 25%', bonus: { waveRes: 25 } });

// ---------------------------------------------------------------- RELICS (Diapasons)
const RL = (id, o) => add(id, Object.assign({ type: 'relic', stack: false, slot: 'relic' }, o));
RL('r_music_box', { name: "Mia's Music Box", th: 'กล่องดนตรีของมีอา', icon: '🎶', note: 'Eb', el: 'ultra', rarity: 'legend', desc: 'Perfect Dodge ปล่อยคลื่นเพลงกล่อม ศัตรูในระยะ 4 ม. ชะงัก 1.5 วิ · ความเร็วแทงเรเปียร์ +10%' });
RL('r_martyr_ear', { name: 'Ear of the Martyr', th: 'ใบหูของผู้พลีชีพ', icon: '👂', note: 'G', el: 'over', rarity: 'epic', desc: 'ไม่ได้ยินเสียงฝีเท้าตัวเอง แต่มองเห็นรัศมีคลื่นเสียงศัตรูเป็นเส้นขอบสีทอง (Acoustic Wallhack)' });
RL('r_blind_cantor', { name: 'Tuning Fork of the Blind Cantor', th: 'ส้อมเสียงนักบวชตาบอด', icon: '🍴', note: 'C', el: 'over', rarity: 'epic', desc: 'Parry ตรงจังหวะคลื่นสะท้อนดาเมจ 150% และทำให้ศัตรูติด Soul-Deafness' });
RL('r_great_octave', { name: 'Shard of the Great Octave', th: 'เศษเสี้ยวอ็อกเทฟปฐมกาล', icon: '🔺', note: 'Wild', el: 'over', rarity: 'legend', desc: 'ปรับเป็นโน้ตใดก็ได้ · ลดการใช้ Resonance Arc ของอัลติเมต 25%' });
RL('r_tremor_core', { name: 'Core of Tremor', th: 'แกนแผ่นดินไหว', icon: '🟠', note: 'C', el: 'infra', rarity: 'rare', desc: 'ดาเมจ Infrasound +12% · ลดสตามินาการแกว่ง 10%' });
RL('r_lead_clapper', { name: 'Lead Clapper', th: 'ลูกตุ้มตะกั่ว', icon: '🔘', note: 'C', el: 'infra', rarity: 'rare', desc: 'Poise +30% (ไม่ชะงักง่าย)' });
RL('r_gorg_tear', { name: 'Tear of Gorgoroth', th: 'น้ำตาโกกอร์กอน', icon: '💧', note: 'D', el: 'infra', rarity: 'legend', desc: 'ป้องกันความเสียหายจากความร้อนและไอเคอร์ 100%' });
RL('r_lullaby', { name: 'Lullaby of the Depths', th: 'เพลงกล่อมแห่งห้วงลึก', icon: '🪬', note: 'A', el: 'ultra', rarity: 'epic', desc: 'ลดการใช้ Stamina 15% · ต้านทานสตั๊น 50%' });
RL('r_bladder_dia', { name: 'Singing Bladder Diapason', th: 'ผลึกกำทอนถุงลมขับขาน', icon: '🫧', note: 'E', el: 'over', rarity: 'epic', desc: 'Harmony +6 · ฟื้นฟู Arc +10%' });
RL('r_bell_pendant', { name: 'Bell-Lily Pendant', th: 'จี้บัวระฆัง', icon: '🔔', note: 'E', el: 'ultra', rarity: 'rare', desc: 'HP +6%' });
RL('r_brass_whistle', { name: 'Brass Reed Whistle', th: 'นกหวีดกกทองเหลือง', icon: '🎺', note: 'G', el: 'infra', rarity: 'uncommon', desc: 'ATK +4%' });
RL('r_csharp_shard', { name: 'Cracked C♯ Shard', th: 'เศษผลึก C♯ ร้าว', icon: '💔', note: 'C#', el: 'sil', rarity: 'rare', desc: 'คู่กับโน้ต C หรือ D เกิดคอร์ดขัดแย้ง (Dissonant Strain)' });

// ---------------------------------------------------------------- TUNING FORKS (sockets: fund / harm / reso)
const FK = (id, o) => add(id, Object.assign({ type: 'fork', stack: false }, o));
FK('f_bone_chill', { name: 'Bone-Chill Fork', th: 'ส้อมเสียงเย็นกระดูก', icon: '❄️', fslot: 'fund', el: 'ultra', rarity: 'rare', convert: 0.4, scaleUp: 'PIT', bleed: 1, desc: 'เปลี่ยนดาเมจ 40% เป็น Ultrasound · สเกล PIT +1 ขั้น · ทุกการฟันสะสมเกจ Bleed' });
FK('f_deep_drone', { name: 'Deep-Earth Drone Fork', th: 'ส้อมเสียงแกนโลก', icon: '🌋', fslot: 'fund', el: 'infra', rarity: 'rare', flat: 35, poise: 40, aspd: -5, desc: 'ดาเมจ Infrasound +35, Poise Damage +40%, ความเร็วโจมตี -5%', flav: 'หลอมจากตะกรันใต้ก้นบึ้งเหมืองที่จดจำแรงบดขยี้ของเปลือกโลก' });
FK('f_void_vessel', { name: 'Void-Vessel Fork', th: 'ส้อมเสียงสุญญากาศ', icon: '🕳️', fslot: 'fund', el: 'sil', rarity: 'epic', pure: true, crit: 18, critDmg: 50, desc: 'แปลงดาเมจทั้งหมดเป็นกายภาพบริสุทธิ์ ลบธาตุ · คริ +18% · ความแรงคริ +50%', flav: 'เมื่อเคาะจะไม่มีเสียงใดเล็ดลอด มีเพียงความเย็นเยียบ' });
FK('f_holy_chord', { name: 'Holy Chord Fork', th: 'ส้อมเสียงคอร์ดศักดิ์สิทธิ์', icon: '✝️', fslot: 'fund', el: 'over', rarity: 'rare', flat: 30, desc: 'ดาเมจ Overtone +30 (สินค้านิกาย)' });
FK('f_echo_delay', { name: 'Echo-Delay Fork', th: 'ส้อมเสียงคลื่นสะท้อนชักช้า', icon: '🔁', fslot: 'harm', rarity: 'rare', echo: 0.35, desc: 'โจมตีโดนแล้วเกิดคลื่นฟันซ้ำที่จุดเดิมหลัง 0.6 วิ (35% ของครั้งแรก)' });
FK('f_doppler', { name: 'Doppler Shift Fork', th: 'ส้อมเสียงดอปเปลอร์', icon: '💨', fslot: 'harm', rarity: 'rare', doppler: true, desc: 'หลังกลิ้งหลบ การโจมตีถัดไประยะกว้าง 2 เท่าและเป็น Ultrasound' });
FK('f_sine_stab', { name: 'Sine-Wave Stabilizer', th: 'ผลึกคลื่นไซน์คงที่', icon: '〰️', fslot: 'harm', rarity: 'rare', stable: true, desc: 'ดาเมจนิ่ง (ไม่สุ่ม Min-Max) · ประสิทธิภาพบล็อก +25%' });
FK('f_overdrive', { name: 'Overdrive Pitch Fork', th: 'ส้อมเสียงโอเวอร์ไดรฟ์', icon: '⏩', fslot: 'reso', rarity: 'rare', aspd: 12, desc: 'ความเร็วโจมตี +12% · Arc ได้เร็วขึ้น 10%' });
FK('f_modulator', { name: 'Modulator Core', th: 'แกนแปลงคอร์ด', icon: '🎛️', fslot: 'reso', rarity: 'epic', modulator: true, desc: 'ลบบทลงโทษ Dissonance (Ultrasound+Infrasound) และเพิ่มดาเมจธาตุผสม 8%' });
FK('f_sinkhole', { name: 'Core of the Boiling Sinkhole', th: 'ส้อมเสียงแกนบ่อเดือด', icon: '🌋', fslot: 'reso', el: 'infra', rarity: 'legend', gradeUp: 'RES', pull: true, desc: 'สเกล RES +1 ขั้น · ทุก Perfect Beat ดูดศัตรูขนาดเล็กเข้าหาตัว 2 ม.' });

// ---------------------------------------------------------------- tack (mount gear)
const TK = (id, o) => add(id, Object.assign({ type: 'tack', stack: false }, o));
TK('t_tuning_bridle', { name: 'Tuning Bridle', th: 'บังเหียนเทียบเสียง', icon: '🪢', tslot: 'bridle', rarity: 'uncommon', turn: 15, desc: 'เลี้ยวโค้งไวขึ้น 15%' });
TK('t_orth_engine', { name: 'Orthodoxy Heavy Engine-Saddle', th: 'อานเครื่องยนต์หนักนิกาย', icon: '🪑', tslot: 'saddle', rarity: 'legend', ram: 40, desc: 'ความเร็ววิ่งชนศัตรู +40% (รางวัล Gorgoroth A)' });
TK('t_web_saddle', { name: 'Chitinous Web-Saddle', th: 'อานใยผลึกใต้ดิน', icon: '🕸️', tslot: 'saddle', rarity: 'epic', quiet: 60, desc: 'ลดเสียงฝีเท้าพาหนะ 60%' });
TK('t_cryo_stirrups', { name: 'Cryo-Tuned Stirrups', th: 'โกลนผลึกหล่อเย็น', icon: '🧊', tslot: 'stirrups', rarity: 'epic', cool: 30, desc: 'ชะลอความร้อนกีบเท้า 30%' });
TK('t_spring_stirrups', { name: 'Acoustic Stirrups', th: 'โกลนสายสปริง', icon: '🌀', tslot: 'stirrups', rarity: 'uncommon', kin: 15, desc: 'ถ่ายโอนโมเมนตัมสู่อาวุธ +15%' });
TK('t_brass_barding', { name: 'Orthodox Brass Barding', th: 'เกราะทองเหลืองนิกายหลวง', icon: '🛡️', tslot: 'barding', rarity: 'epic', mdef: 45, swim: -15, desc: 'ป้องกันสัตว์ +45%, วิ่งชนแรงขึ้น, ว่ายไอเคอร์ช้าลง 15%' });

// ---------------------------------------------------------------- cosmetics (Wardrobe / Gold-to-Cosmetic Vault)
A.COSMETICS = {
  default: { n: 'ชุดเริ่มต้น', price: 0, outfit: '#4b5563', trim: '#c9a14a' },
  cantor_white: { n: 'ชุดคลุมนักขับขานขาว', price: 120000, outfit: '#e5e7eb', trim: '#ffcc00' },
  drifter_ash: { n: 'ผ้าคลุมเถ้าคนไร้คลื่น', price: 150000, outfit: '#1f2937', trim: '#64748b' },
  brass_regalia: { n: 'ชุดพิธีทองเหลือง', price: 400000, outfit: '#92400e', trim: '#fde047' },
  ichor_aura: { n: 'ออร่าไอเคอร์ไหลวน (หลัง)', price: 600000, back: 'ichor' },
  star_wings: { n: 'ปีกดาวตกเรืองแสง (หลัง)', price: 1500000, back: 'wings' },
  griffin: { n: 'สกินพาหนะ Griffin of Guidance', price: 0, honor: 6000, mountSkin: 'griffin' },
  void_skin: { n: 'สกินอาวุธเงาสุญญากาศ', price: 900000, weaponSkin: 'void' },
  aurora_skin: { n: 'สกินอาวุธออโรร่า (กาชา)', price: 0, weaponSkin: 'aurora' }
};
A.HAIRS = [['#e5e7eb', 'เงินผลึก'], ['#1f2937', 'ดำถ่าน'], ['#b45309', 'ทองแดง'], ['#7c3aed', 'ม่วงไอเคอร์'], ['#0ea5e9', 'ฟ้าคราม'], ['#dc2626', 'แดงชาด']];

// helpers
A.itemName = (id) => { const d = I[id]; return d ? d.name : id; };
A.isEquip = (d) => d && ['weapon', 'armor', 'shield', 'relic', 'fork', 'tack'].includes(d.type);
})();

// ------------------------------------------------------------------ playable classes (อาชีพ)
// stats: bars 1-5 for the creation screen; attrs: one-time attribute bonus; perk: permanent bonus (attr or sub-stat %)
A.CLASSES = {
  bellwarden: { th: 'ผู้พิทักษ์ระฆัง', en: 'Bellwarden', icon: '🔔', wcls: 'hammer', weapon: 'w_rust_clapper', shield: false, path: 'p', role: 'แทงก์ / ทุบหมู่',
    desc: 'อดีตผู้เฝ้าหอระฆังแห่งออร์โธด็อกซี ทุบค้อนระฆังลงพื้นจนเกิดคลื่นอินฟราซาวด์สตั๊นศัตรูทั้งวง ทนทานที่สุด แต่ช้า',
    attrs: { RES: 3, HAR: 1 }, perk: { PERCENT_HP: 12, PERCENT_DEF: 8 }, perkTxt: 'HP +12%, DEF +8%', bars: { atk: 4, def: 5, spd: 1, rng: 1, diff: 1 }, outfit: '#57534e', trim: '#c9a14a', hs: 0, bodyArmor: 'heavy' },
  resonant: { th: 'นักดาบผลึกเสียง', en: 'Resonant Blade', icon: '🗡️', wcls: 'broadsword', weapon: 'w_tin_sword', shield: true, path: 'p', role: 'สมดุล / ฟันกวาด',
    desc: 'นักดาบรับจ้างจากชายแดน ฟันกวาดเป็นวงกว้างและคลื่นสะท้อนซ้ำ มีโล่ทองเหลืองกันตัว เหมาะกับผู้เล่นใหม่',
    attrs: { RES: 2, TIM: 2 }, perk: { PERCENT_ATK: 6, PERCENT_DEF: 6 }, perkTxt: 'ATK +6%, DEF +6%', bars: { atk: 3, def: 4, spd: 3, rng: 2, diff: 1 }, outfit: '#334155', trim: '#93c5fd', hs: 3 },
  duelist: { th: 'นักดวลส้อมเสียง', en: 'Tuning Duelist', icon: '🤺', wcls: 'estoc', weapon: 'w_reed_estoc', path: 'h', role: 'ดาเมจเดี่ยว / คล่องแคล่ว',
    desc: 'นักดวลจากหอดนตรีชั้นสูง แทงเร็วด้วยคลื่นอัลตราซาวด์ทะลุเกราะ หลบหลีกไว เน้นจังหวะบีตให้แม่น',
    attrs: { TIM: 3, PIT: 1 }, perk: { CRIT_RATE: 6, SPEED: 5 }, perkTxt: 'คริติคอล +6%, ความเร็ว +5%', bars: { atk: 4, def: 2, spd: 5, rng: 2, diff: 3 }, outfit: '#1e3a8a', trim: '#e5e7eb', hs: 2 },
  reaper: { th: 'ผู้เก็บเกี่ยวความเงียบ', en: 'Hush Reaper', icon: '⚰️', wcls: 'scythe', weapon: 'w_bent_sickle', path: 't', role: 'ลอบสังหาร / คริติคอล',
    desc: 'ผู้ถือเคียวคลื่นสุญญากาศจากเผ่าคนไร้คลื่น สังหารเงียบไม่ให้ศัตรูส่งเสียงเรียกพวก คริติคอลรุนแรง',
    attrs: { SIL: 3, PIT: 1 }, perk: { CRIT_DMG: 20, CRIT_RATE: 3 }, perkTxt: 'แรงคริติคอล +20%, คริติคอล +3%', bars: { atk: 5, def: 1, spd: 4, rng: 2, diff: 4 }, outfit: '#1f2937', trim: '#64748b', hs: 7, hood: true },
  chime_mage: { th: 'นักเวทกังวาน', en: 'Chime-Mage', icon: '🪄', wcls: 'staff', weapon: 'w_copper_rod', path: 'h', role: 'เวทระยะไกล / ซัพพอร์ต',
    desc: 'นักวิชาการสายนอกรีตแห่งโรงเรียนโอเวอร์โทน ใช้คทาเฟืองหมุนยิงคลื่นฮาร์มอนิกระยะไกล บัฟและดีบัฟวงกว้าง',
    attrs: { HAR: 3, PIT: 1 }, perk: { PERCENT_ATK: 8, EFFECT_HIT: 10 }, perkTxt: 'ATK +8%, โอกาสติดสถานะ +10%', bars: { atk: 4, def: 1, spd: 2, rng: 5, diff: 2 }, outfit: '#4c1d95', trim: '#facc15', hs: 1 },
  pulse_monk: { th: 'นักพรตชีพจร', en: 'Pulse Monk', icon: '🥊', wcls: 'knuckles', weapon: 'w_brass_knuckle', path: 'p', role: 'ต่อยรัว / คอมโบ',
    desc: 'นักพรตแห่งอารามชีพจรที่ฝึกหมัดตามจังหวะหัวใจ ต่อยรัวสะสมความถี่ ครบ 5 หมัดระเบิดสั่นกระดูก',
    attrs: { RES: 1, TIM: 2, SIL: 1 }, perk: { SPEED: 8, PERCENT_HP: 5 }, perkTxt: 'ความเร็ว +8%, HP +5%', bars: { atk: 3, def: 3, spd: 5, rng: 1, diff: 3 }, outfit: '#7c2d12', trim: '#fbbf24', hs: 5 }
};
A.EYES = [['#111111', 'ดำ'], ['#3aa8ff', 'ฟ้าคราม'], ['#b56cff', 'ม่วงโอเวอร์โทน'], ['#facc15', 'ทองอำพัน'], ['#ef4444', 'แดงไอเคอร์'], ['#22c55e', 'เขียวมรกต']];
