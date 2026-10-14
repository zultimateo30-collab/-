// =====================================================================
// WORLD — tiles, biomes, map definitions & procedural layout generators
// 7 provinces + Hearthchime Camp + dungeons (Bell Tower 1-4, Mine, Spire, Caldera, Colosseum)
// =====================================================================
(() => {
const A = window.A;
const T = (A.T = { G: 0, G2: 1, PATH: 2, WATER: 3, DEEP: 4, BOG: 5, BASALT: 6, WALL: 7, VOID: 8, FLOOR: 9, BRIDGE: 10, HOLLOW: 11, CARPET: 12, METAL: 13, PLATE: 14 });
A.TILES = [
  { n: 'ground' }, { n: 'ground2' }, { n: 'path' }, { n: 'water', water: 1, slow: 0.62 }, { n: 'deep', solid: 1, water: 1 }, { n: 'bog', bog: 1 }, { n: 'basalt', cool: 1 },
  { n: 'wall', solid: 1, tall: 1 }, { n: 'void', solid: 1, void: 1 }, { n: 'floor' }, { n: 'bridge' }, { n: 'hollow', solid: 1, tall: 1, hollow: 1 }, { n: 'carpet' }, { n: 'metal' }, { n: 'plate' }
];

A.BIOMES = {
  camp: { g: ['#3a4636', '#424f3b'], p: '#6f5c42', w: '#2b8fb0', deep: '#134b66', wall: ['#4b4f5d', '#2d303b'], floor: '#605f63', sky: ['#1c2135', '#3b2a32'], tint: 'rgba(255,170,90,0.05)', mood: 'camp', prop: ['tree', 'tree', 'rock', 'bush'] },
  groves: { g: ['#2d4a3b', '#355642'], p: '#77684b', w: '#37b7d6', deep: '#16536b', wall: ['#3e5a49', '#22362b'], floor: '#58705f', sky: ['#13261f', '#2c4a3a'], tint: 'rgba(80,255,200,0.04)', mood: 'groves', prop: ['bamboo', 'bamboo', 'bamboo', 'reed', 'rock'] },
  mining: { g: ['#2b2b31', '#33333b'], p: '#4b4239', w: '#2b6e8b', deep: '#123548', wall: ['#24242b', '#121216'], floor: '#3c3a3e', sky: ['#0f0f14', '#24202a'], tint: 'rgba(255,140,60,0.05)', mood: 'dark', prop: ['rock', 'crystal', 'cart', 'rock'] },
  chalk: { g: ['#aea998', '#a29d8c'], p: '#857e6e', w: '#4aa0b0', deep: '#2b5d69', wall: ['#d6d0c0', '#958f80'], floor: '#bdb7a6', sky: ['#4c4a44', '#8a8478'], tint: 'rgba(240,240,220,0.06)', mood: 'dark', prop: ['spire_rock', 'thorn', 'bone', 'rock'] },
  steppes: { g: ['#86683a', '#7a5d33'], p: '#5d4a2b', w: '#3a9db8', deep: '#1c4f60', bog: '#c2410c', basalt: '#26262c', wall: ['#6c5230', '#3c2b16'], floor: '#7d6a4a', sky: ['#3a2410', '#8a5a24'], tint: 'rgba(255,150,40,0.06)', mood: 'brass', prop: ['pipe', 'fern', 'rock', 'gear'] },
  trenches: { g: ['#16171f', '#1c1d28'], p: '#262734', w: '#2c2654', deep: '#120f26', wall: ['#0c0c12', '#050508'], floor: '#20212b', sky: ['#05050a', '#0d0c18'], tint: 'rgba(120,100,255,0.04)', mood: 'silent', prop: ['sponge', 'stalag', 'rock', 'crystal'] },
  precinct: { g: ['#cfcbc1', '#c5c0b4'], p: '#e3dfd4', w: '#3fa5c9', deep: '#195a70', wall: ['#e7e2d4', '#a8925c'], floor: '#e2ddd0', sky: ['#5a6a8a', '#d9c08a'], tint: 'rgba(255,230,160,0.05)', mood: 'orth', prop: ['statue', 'lamp', 'pillar', 'hedge'] },
  peaks: { g: ['#4a5466', '#535f74'], p: '#6a7488', w: '#5ab4d8', deep: '#244a66', wall: ['#2b3140', '#161a24'], floor: '#5a6274', sky: ['#1a2236', '#4b5d86'], tint: 'rgba(150,180,255,0.06)', mood: 'drift', prop: ['rock', 'crystal', 'spire_rock', 'rock'] },
  caldera: { g: ['#3c2a1c', '#46301f'], p: '#5a3d25', w: '#c2410c', deep: '#7c2d12', bog: '#d9480f', basalt: '#222226', wall: ['#4a3322', '#24180e'], floor: '#3c2a1c', sky: ['#2a0d05', '#7a2a0a'], tint: 'rgba(255,90,20,0.08)', mood: 'brass', prop: ['rock', 'pipe'] },
  tower: { g: ['#e6e1d5', '#dcd6c8'], p: '#f1ede4', w: '#2f9cbf', deep: '#0f2f3d', wall: ['#ece7da', '#b08d45'], floor: '#e9e4d8', sky: ['#c9b27a', '#f3e2b0'], tint: 'rgba(255,240,200,0.05)', mood: 'orth', prop: ['statue', 'pillar', 'lamp'] },
  foundry: { g: ['#3a3430', '#443c36'], p: '#5a4a3a', w: '#3ad1ff', deep: '#0f3b4a', wall: ['#5b4a38', '#2e241a'], floor: '#4a423b', sky: ['#1a120c', '#5a3a1c'], tint: 'rgba(80,220,255,0.06)', mood: 'dark', prop: ['pipe', 'gear', 'pipe'] },
  spire: { g: ['#1b1830', '#221e3a'], p: '#2c2750', w: '#7c3aed', deep: '#2e1065', wall: ['#2a2450', '#120f24'], floor: '#24204a', sky: ['#0a0818', '#2a1a5a'], tint: 'rgba(160,120,255,0.07)', mood: 'drift', prop: ['crystal', 'pillar'] },
  colosseum: { g: ['#9c845e', '#a88f68'], p: '#b59d76', w: '#3a9db8', deep: '#1c4f60', wall: ['#7a6448', '#46382a'], floor: '#a89070', sky: ['#3a2a1a', '#a5764a'], tint: 'rgba(255,200,120,0.05)', mood: 'brass', prop: ['pillar', 'banner'] }
};

// ------------------------------------------------------------------ map defs
// lv: recommended level range; prov: province (Broadcast Spire); energy: dungeon entry cost
A.MAPS = {
  camp: { name: 'Hearthchime Camp', th: 'แคมป์ระฆังอัคคี', biome: 'camp', w: 48, h: 48, lv: [1, 60], safe: true, gen: genCamp },
  groves: { name: 'Whispering Marrow Groves', th: 'ป่าไผ่ไขกระดูกกระซิบ', biome: 'groves', w: 64, h: 64, lv: [1, 12], prov: 1, gen: (m, R) => genProvince(m, R, { river: 1, plants: ['bamboo', 'lily', 'reed'], ores: ['mat_shard', 'ivory_resonite'], fish: 'fish_guppy', spawns: [['hollow_clapper', 10, 3], ['marrow_wisp', 8, 5], ['needle_beak', 4, 9], ['hollow_clapper', 6, 11]], fam: 'fox', portals: [['N', 'camp'], ['E', 'mining'], ['W', 'trenches']], npcs: [['lyra_field', 0, -5]], secret: 1 }) },
  mining: { name: 'Black Granite Mining Village', th: 'หมู่บ้านเหมืองหินแกรนิตดำ', biome: 'mining', w: 64, h: 64, lv: [8, 20], prov: 2, gen: (m, R) => genProvince(m, R, { river: 0, rocks: 0.7, plants: ['moss'], ores: ['mat_shard', 'mat_crystal', 'sulfur_echo', 'ivory_resonite'], fish: null, spawns: [['slag_crawler', 14, 6], ['hollow_miner', 16, 6], ['glass_moth', 14, 4], ['hollow_clapper', 12, 6]], fam: 'badger', portals: [['W', 'groves'], ['E', 'chalk'], ['S', 'mine', 'เหมืองร้างชั้นลึก']], npcs: [['thomas', -6, 4], ['mine_warden', 6, 5]], village: 1, secret: 1 }) },
  chalk: { name: 'Dissonant Chalk Valley', th: 'หุบเขาปูนขาวเสียงเพี้ยน', biome: 'chalk', w: 64, h: 64, lv: [15, 26], prov: 3, gen: (m, R) => genProvince(m, R, { river: 0, rocks: 0.6, plants: ['polypore', 'thistle', 'moss'], ores: ['mat_crystal', 'sulfur_echo', 'null_slate'], fish: null, spawns: [['chalk_wraith', 18, 6], ['screamer_polyp', 16, 4], ['hollow_clapper', 20, 6], ['needle_beak', 18, 4]], boss: ['organ_strider', 0, 14], fam: 'badger', portals: [['W', 'mining'], ['E', 'steppes'], ['N', 'precinct']], npcs: [['drifter_scout', 4, -4]], secret: 1 }) },
  trenches: { name: 'Silent Abyssal Trenches', th: 'ร่องเหวลึกไร้เสียง', biome: 'trenches', w: 64, h: 64, lv: [18, 30], prov: 4, gen: (m, R) => genProvince(m, R, { river: 1, chasm: 1, plants: ['sponge', 'orchid', 'lichen'], ores: ['null_slate', 'quartz', 'mat_crystal'], fish: 'fish_coela', spawns: [['void_eel', 22, 5], ['hush_stalker', 24, 5], ['glass_moth', 20, 6], ['void_eel', 26, 4]], fam: 'owl', portals: [['E', 'groves']], npcs: [['chitin_elder', -4, -4]], secret: 1, silent: 1 }) },
  steppes: { name: 'Brass Silt Steppes', th: 'ที่ราบสูงทองเหลือง', biome: 'steppes', w: 72, h: 72, lv: [25, 38], prov: 5, gen: (m, R) => genProvince(m, R, { river: 1, bog: 1, plants: ['fern', 'bulb', 'tendril'], ores: ['boiling_geode', 'mat_crystal', 'brass_pipe', 'mat_core'], fish: 'fish_bullhead', fish2: 'fish_trout', spawns: [['brass_scarab', 28, 6], ['geyser_toad', 30, 5], ['silt_lurker', 32, 4], ['drifter_cutthroat', 30, 4]], fam: 'hound', portals: [['W', 'chalk'], ['S', 'caldera', 'ใจกลางบึงเดือด'], ['E', 'peaks']], npcs: [['kelgan', 6, 8], ['skimmer_trader', -6, -6]], secret: 1 }) },
  precinct: { name: 'Saint Cadence Precinct', th: 'เขตอารามนักบุญคาเดนซ์', biome: 'precinct', w: 64, h: 64, lv: [35, 45], prov: 6, gen: (m, R) => genProvince(m, R, { river: 0, city: 1, plants: ['lily'], ores: ['mat_core', 'quartz'], fish: null, spawns: [['orth_knight', 36, 6], ['purge_cantor', 38, 4], ['dissonant_thrall', 36, 6], ['orth_knight', 40, 4]], fam: null, portals: [['S', 'chalk'], ['N', 'tower1', 'มหาหอระฆังคีตาพิสุทธิ์']], npcs: [['valthor', 6, 2], ['orth_quartermaster', -6, 2]], secret: 1 }) },
  peaks: { name: 'The Storm Peaks', th: 'ยอดเขาพายุคลื่น', biome: 'peaks', w: 64, h: 64, lv: [45, 60], prov: 7, gen: (m, R) => genProvince(m, R, { river: 0, chasm: 2, rocks: 0.5, plants: ['polypore', 'fern', 'orchid'], ores: ['mat_core', 'legend_resonite', 'quartz'], fish: 'fish_trout', spawns: [['storm_harpy', 46, 6], ['shattered_golem', 48, 4], ['tempest_mote', 50, 6], ['storm_harpy', 54, 4]], fam: null, portals: [['W', 'steppes']], npcs: [['stormwatcher', -5, 5]], secret: 1, isle: 1 }) },
  caldera: { name: 'The Boiling Caldera', th: 'บ่อหลอมไอเคอร์เดือด', biome: 'caldera', w: 56, h: 56, lv: [35, 40], dungeon: true, energy: 15, gen: genCaldera },
  mine: { name: 'Abandoned Mine Depths', th: 'เหมืองร้างชั้นลึก', biome: 'mining', w: 56, h: 56, lv: [12, 18], dungeon: true, energy: 10, gen: genMine },
  tower1: { name: 'Narthex of Submission', th: 'ชั้น 1: ลานสยบเสียง', biome: 'tower', w: 44, h: 44, lv: [40, 44], dungeon: true, energy: 15, drone: true, gen: genTower1 },
  tower2: { name: 'Resonant Foundry & Silence Cells', th: 'ชั้น 2: โรงงานกลั่นความถี่และคุกไร้คลื่น', biome: 'foundry', w: 48, h: 48, lv: [43, 47], dungeon: true, drone: true, gen: genTower2 },
  tower3: { name: 'Chancel of Perpetual Chords', th: 'ชั้น 3: มหาวิหารบทเพลงนิรันดร์', biome: 'tower', w: 48, h: 48, lv: [46, 49], dungeon: true, drone: true, gen: genTower3 },
  tower4: { name: 'The Apex Spire: The Grand Bell', th: 'ชั้น 4: หอระฆังปฐมกาล', biome: 'tower', w: 40, h: 40, lv: [50, 50], dungeon: true, drone: true, gen: genTower4 },
  spire: { name: 'Infinite Echo Spire', th: 'หอคอยเสียงสะท้อนไร้สิ้นสุด', biome: 'spire', w: 46, h: 46, lv: [30, 60], dungeon: true, energy: 20, gen: genSpire },
  colosseum: { name: 'Resonance Colosseum', th: 'ลานประลองกังวาน', biome: 'colosseum', w: 34, h: 34, lv: [10, 60], dungeon: true, safe: false, pvp: true, gen: genColosseum },
  ending: { name: 'Altar of the Primordial Hymn', th: 'แท่นบทเพลงปฐมกาล', biome: 'spire', w: 30, h: 30, lv: [50, 60], dungeon: true, safe: true, gen: genEnding }
};
A.PROVINCES = ['groves', 'mining', 'chalk', 'trenches', 'steppes', 'precinct', 'peaks'];

// ------------------------------------------------------------------ helpers
const mk = (m) => {
  const n = m.w * m.h;
  m.t = new Uint8Array(n); m.v = new Uint8Array(n); m.flag = new Uint8Array(n); // flag bits: 1 bridgeable(storm) 2 vent 4 platform 8 safe-glow 16 fossil 32 cryo
  m.props = []; m.objs = []; m.spawns = []; m.portals = [];
};
const I = (m, x, y) => y * m.w + x;
const inB = (m, x, y) => x >= 0 && y >= 0 && x < m.w && y < m.h;
const set = (m, x, y, t) => { if (inB(m, x, y)) m.t[I(m, x, y)] = t; };
const get = (m, x, y) => (inB(m, x, y) ? m.t[I(m, x, y)] : T.WALL);
const fill = (m, x0, y0, x1, y1, t) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) set(m, x, y, t); };
const circ = (m, cx, cy, r, t, onlyIf) => { for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r && (!onlyIf || onlyIf(get(m, x, y)))) set(m, x, y, t); };
const walk = (t) => !A.TILES[t].solid;
const carve = (m, ax, ay, bx, by, t = T.PATH, wd = 1, R = Math.random) => {
  let x = ax, y = ay, guard = 0;
  while ((Math.abs(x - bx) > 0.5 || Math.abs(y - by) > 0.5) && guard++ < 999) {
    if (R() < 0.5 ? Math.abs(x - bx) > 0.5 : Math.abs(y - by) <= 0.5) x += Math.sign(bx - x); else y += Math.sign(by - y);
    for (let oy = -wd; oy <= wd; oy++) for (let ox = -wd; ox <= wd; ox++) {
      const cur = get(m, x + ox, y + oy);
      if (cur === T.WATER || cur === T.DEEP || cur === T.BOG) set(m, x + ox, y + oy, T.BRIDGE);
      else if (cur === T.VOID) set(m, x + ox, y + oy, T.BRIDGE);
      else if (Math.abs(ox) + Math.abs(oy) <= wd && cur !== T.BRIDGE) set(m, x + ox, y + oy, t);
    }
  }
};
const prop = (m, type, x, y, o) => m.props.push(Object.assign({ type, x: x + 0.5, y: y + 0.5, s: 1, seed: Math.random() }, o || {}));
const obj = (m, kind, x, y, o) => { const ob = Object.assign({ kind, x: x + 0.5, y: y + 0.5, id: kind + '_' + m.objs.length }, o || {}); m.objs.push(ob); return ob; };
const free = (m, x, y) => inB(m, x, y) && walk(get(m, x, y)) && get(m, x, y) !== T.WATER && get(m, x, y) !== T.BOG && get(m, x, y) !== T.BRIDGE;
const findFree = (m, R, cx, cy, r, test) => { for (let k = 0; k < 400; k++) { const x = Math.round(cx + (R() * 2 - 1) * r), y = Math.round(cy + (R() * 2 - 1) * r); if (free(m, x, y) && (!test || test(x, y))) return [x, y]; } return null; };
A.mapTools = { I, inB, set, get, fill, circ, carve, prop, obj, free, findFree, walk };

function edgePos(m, side) { const cx = m.w >> 1, cy = m.h >> 1; return { N: [cx, 2], S: [cx, m.h - 3], W: [2, cy], E: [m.w - 3, cy] }[side]; }
function addPortal(m, side, to, label, R) {
  const [x, y] = edgePos(m, side);
  for (let oy = -2; oy <= 2; oy++) for (let ox = -2; ox <= 2; ox++) set(m, x + ox, y + oy, T.PATH);
  const back = { N: 'S', S: 'N', E: 'W', W: 'E' }[side];
  const def = A.MAPS[to];
  m.portals.push({ x: x + 0.5, y: y + 0.5, to, side, back, label: label || (def ? def.th : to) });
  return [x, y];
}

// ------------------------------------------------------------------ province generator
function genProvince(m, R, o) {
  mk(m); const { w, h } = m, seed = m.seed, cx = w >> 1, cy = h >> 1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const n = A.fbm(x * 0.09, y * 0.09, seed);
    m.t[I(m, x, y)] = n > 0.56 ? T.G2 : T.G; m.v[I(m, x, y)] = Math.floor(A.hash2(x, y, seed) * 4);
    const d = Math.min(x, y, w - 1 - x, h - 1 - y), thr = 2 + A.fbm(x * 0.2, y * 0.2, seed + 3) * 4;
    if (d < thr) m.t[I(m, x, y)] = T.WALL;
    else if (A.fbm(x * 0.13, y * 0.13, seed + 7) > (o.rocks ? 1 - o.rocks * 0.4 : 0.8) && Math.hypot(x - cx, y - cy) > 7) m.t[I(m, x, y)] = T.WALL;
  }
  if (o.city) { // marble plaza grid
    for (let y = 6; y < h - 6; y++) for (let x = 6; x < w - 6; x++) { if (get(m, x, y) === T.WALL && Math.hypot(x - cx, y - cy) < 22) set(m, x, y, T.G); if (x % 10 < 2 || y % 10 < 2) if (get(m, x, y) !== T.WALL) set(m, x, y, T.FLOOR); }
    for (let k = 0; k < 10; k++) { const bx = 8 + Math.floor(R() * (w - 20)), by = 8 + Math.floor(R() * (h - 20)); if (Math.hypot(bx - cx, by - cy) > 8) { fill(m, bx, by, bx + 3, by + 2, T.WALL); prop(m, 'house', bx + 1.5, by + 1, { s: 1.4, orth: 1 }); } }
  }
  if (o.river) { // meandering ichor stream
    const vertical = R() < 0.5, base = (vertical ? w : h) * (0.3 + R() * 0.4);
    for (let k = 0; k < (vertical ? h : w); k++) {
      const c = base + Math.sin(k * 0.12 + seed) * 6 + Math.sin(k * 0.05) * 4, wd = 1.6 + Math.sin(k * 0.3) * 0.7;
      for (let j = -3; j <= 3; j++) { const p = Math.round(c + j), x = vertical ? p : k, y = vertical ? k : p; if (get(m, x, y) === T.WALL && Math.abs(j) > 1) continue; if (Math.abs(j) <= wd) set(m, x, y, Math.abs(j) < wd - 1.2 && o.river > 0 ? T.DEEP : T.WATER); }
    }
  }
  if (o.bog) { // boiling ichor bog in steppes with basalt islets & cryo geodes
    const bx = Math.round(w * 0.68), by = Math.round(h * 0.66);
    circ(m, bx, by, 12, T.BOG); for (let k = 0; k < 7; k++) circ(m, bx + Math.round((R() * 2 - 1) * 9), by + Math.round((R() * 2 - 1) * 9), 1.2 + R(), T.BASALT, (t) => t === T.BOG);
    for (let k = 0; k < 6; k++) { const p = findBog(m, R, bx, by, 11); if (p) m.flag[I(m, p[0], p[1])] |= 32; }
    for (let k = 0; k < 8; k++) { const p = findBog(m, R, bx, by, 11); if (p) m.flag[I(m, p[0], p[1])] |= 2; } // geyser vents
    for (let a = 0; a < 6.28; a += 0.5) { const fx = Math.round(bx + Math.cos(a) * 12.5), fy = Math.round(by + Math.sin(a) * 12.5); if (inB(m, fx, fy) && walk(get(m, fx, fy))) m.flag[I(m, fx, fy)] |= 16; } // fossil roots (ebb tide)
    m.bogCenter = [bx + 0.5, by + 0.5];
  }
  if (o.chasm) { // void ravine with storm-bridgeable segments and pitch nodes for the grapple
    const vy = Math.round(h * (o.chasm === 2 ? 0.3 : 0.7));
    for (let x = 4; x < w - 4; x++) { const c = vy + Math.round(Math.sin(x * 0.2 + seed) * 2); for (let j = -2; j <= 2; j++) set(m, x, c + j, T.VOID); if (x % 9 === 4) for (let j = -2; j <= 2; j++) m.flag[I(m, x, c + j)] |= 1; }
    m.chasmY = vy;
  }
  // center plaza
  circ(m, cx, cy, 5, T.G, (t) => t === T.WALL || t === T.DEEP || t === T.VOID); circ(m, cx, cy, 2.5, T.PATH);
  // portals & roads
  const portalPts = (o.portals || []).map(([side, to, label]) => addPortal(m, side, to, label, R));
  portalPts.forEach(([px, py]) => carve(m, cx, cy, px, py, T.PATH, 1, R));
  if (o.chasm) { // keep a single crossing but mark it as the old (broken) bridge: path stays walkable via bridge tiles
  }
  obj(m, 'monolith', cx, cy, { label: 'เสาจูนวิญญาณ (Resonance Monolith)' });
  // Broadcast Spire
  const sp = findFree(m, R, cx + 9, cy - 9, 4) || [cx + 6, cy - 6];
  fill(m, sp[0] - 1, sp[1] - 1, sp[0] + 1, sp[1] + 1, T.FLOOR);
  obj(m, 'spire', sp[0], sp[1], { label: 'หอคอยกระจายเสียง (Broadcast Spire)', prov: m.id }); prop(m, 'bspire', sp[0], sp[1], { solid: 1 });
  // npcs
  (o.npcs || []).forEach(([id, dx, dy]) => { const p = findFree(m, R, cx + dx, cy + dy, 2) || [cx + dx, cy + dy]; obj(m, 'npc', p[0], p[1], { npc: id }); });
  if (o.village) { for (let k = 0; k < 6; k++) { const p = findFree(m, R, cx, cy, 12, (x, y) => Math.hypot(x - cx, y - cy) > 6); if (p) { fill(m, p[0], p[1], p[0] + 1, p[1] + 1, T.WALL); prop(m, 'house', p[0] + 1, p[1] + 1, { s: 1.1 }); } } prop(m, 'minehead', cx + 0, cy + 9); }
  // props
  const B = A.BIOMES[m.biome];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const t = get(m, x, y);
    if ((t === T.G || t === T.G2) && Math.hypot(x - cx, y - cy) > 6 && A.hash2(x, y, seed + 11) < 0.075 && A.fbm(x * 0.15, y * 0.15, seed + 5) > 0.42) prop(m, B.prop[Math.floor(A.hash2(x, y, seed + 13) * B.prop.length)], x, y);
    else if (t === T.WALL && A.hash2(x, y, seed + 17) < 0.03) prop(m, 'crystal_small', x, y, { onWall: 1 });
  }
  // harvest nodes
  (o.plants || []).forEach((pid) => { for (let k = 0; k < 7; k++) { const p = findFree(m, R, cx, cy, w / 2 - 5, (x, y) => Math.hypot(x - cx, y - cy) > 7 && !nearProp(m, x, y)); if (p) obj(m, 'plant', p[0], p[1], { plant: pid, label: A.PLANTS[pid].th }); } });
  (o.ores || []).forEach((oid, i) => { for (let k = 0; k < 5 - Math.min(3, i); k++) { const p = findFree(m, R, cx, cy, w / 2 - 5, (x, y) => adjWall(m, x, y) && Math.hypot(x - cx, y - cy) > 7); if (p) obj(m, 'ore', p[0], p[1], { ore: oid, label: 'สายแร่: ' + (A.ITEMS[oid] ? A.ITEMS[oid].th : oid) }); } });
  if (o.fish) { let c = 0; for (let k = 0; k < 900 && c < 6; k++) { const x = 3 + Math.floor(R() * (w - 6)), y = 3 + Math.floor(R() * (h - 6)); if (free(m, x, y) && adjTile(m, x, y, (t) => t === T.WATER || t === T.DEEP)) { obj(m, 'fish', x, y, { fish: c % 3 === 2 && o.fish2 ? o.fish2 : o.fish, label: 'จุดตกปลา' }); c++; } } }
  if (o.fam) { const p = findFree(m, R, cx, cy, w / 2 - 6, (x, y) => Math.hypot(x - cx, y - cy) > 12); if (p) obj(m, 'wildfam', p[0], p[1], { fam: o.fam, label: 'ลูกสัตว์สถิตคลื่น' }); }
  // grapple pitch nodes across chasms
  if (o.chasm) { const vy = m.chasmY; for (const fx of [Math.round(w * 0.25), Math.round(w * 0.7)]) { let a = vy - 4, b = vy + 4; while (!free(m, fx, a) && a > 3) a--; while (!free(m, fx, b) && b < h - 3) b++; obj(m, 'pitchnode', fx, a, { pair: [fx + 0.5, b + 0.5], label: 'หินคีย์โน้ต (Pitch Node)' }); obj(m, 'pitchnode', fx, b, { pair: [fx + 0.5, a + 0.5], label: 'หินคีย์โน้ต (Pitch Node)' }); } }
  // floating isle (peaks) reachable only by standing-wave bridges during storms
  if (o.isle) { const ix = cx, iy = 6; circ(m, ix, iy + 2, 3, T.FLOOR); for (let y = iy + 5; y < (m.chasmY || 18) - 2; y++) { set(m, ix, y, T.VOID); m.flag[I(m, ix, y)] |= 1; } obj(m, 'ore', ix, iy + 2, { ore: 'legend_resonite', label: 'ก้อนแร่บนเกาะลอยฟ้า', rare: 1 }); }
  // secret hollow room
  if (o.secret) addSecret(m, R);
  // monsters
  (o.spawns || []).forEach(([type, lv, n], i) => { const ang = (i / (o.spawns.length || 1)) * 6.28 + R(); const r = w * 0.28; const p = findFree(m, R, cx + Math.cos(ang) * r, cy + Math.sin(ang) * r, 6) || findFree(m, R, cx, cy, w / 2 - 6); if (p) m.spawns.push({ type, lv, n, x: p[0] + 0.5, y: p[1] + 0.5, r: 5 }); });
  if (o.boss) { const [type, dx, dy] = o.boss; const p = findFree(m, R, cx + dx, cy + dy, 3) || [cx, cy + 10]; circ(m, p[0], p[1], 5, T.G, (t) => t !== T.VOID); m.spawns.push({ type, lv: A.MONS[type] ? A.MONS[type].lv : 22, n: 1, x: p[0] + 0.5, y: p[1] + 0.5, r: 0, boss: 1, respawn: 600 }); }
  if (o.silent) m.silentZones = [[cx + 10, cy + 10, 6]];
}
function findBog(m, R, cx, cy, r) { for (let k = 0; k < 200; k++) { const x = Math.round(cx + (R() * 2 - 1) * r), y = Math.round(cy + (R() * 2 - 1) * r); if (get(m, x, y) === T.BOG) return [x, y]; } return null; }
const nearProp = (m, x, y) => m.props.some((p) => Math.abs(p.x - x - 0.5) < 1.2 && Math.abs(p.y - y - 0.5) < 1.2);
const adjTile = (m, x, y, f) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => f(get(m, x + a, y + b)));
const adjWall = (m, x, y) => adjTile(m, x, y, (t) => t === T.WALL);
function addSecret(m, R) {
  for (let k = 0; k < 300; k++) {
    const x = 6 + Math.floor(R() * (m.w - 12)), y = 6 + Math.floor(R() * (m.h - 12));
    let ok = true; for (let yy = y - 2; yy <= y + 2 && ok; yy++) for (let xx = x - 2; xx <= x + 2; xx++) if (get(m, xx, yy) !== T.WALL) { ok = false; break; }
    if (!ok) continue;
    const dirs = [[0, 3], [3, 0], [0, -3], [-3, 0]].find(([a, b]) => free(m, x + a, y + b));
    if (!dirs) continue;
    fill(m, x - 1, y - 1, x + 1, y + 1, T.FLOOR);
    set(m, x + Math.sign(dirs[0]) * 2, y + Math.sign(dirs[1]) * 2, T.HOLLOW);
    obj(m, 'chest', x, y, { label: 'หีบในห้องลับ', loot: 'secret' });
    m.secretAt = [x + Math.sign(dirs[0]) * 2, y + Math.sign(dirs[1]) * 2];
    return;
  }
}

// ------------------------------------------------------------------ Hearthchime Camp (hub)
function genCamp(m, R) {
  mk(m); const { w, h } = m, s = m.seed;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    m.t[I(m, x, y)] = A.fbm(x * 0.1, y * 0.1, s) > 0.55 ? T.G2 : T.G; m.v[I(m, x, y)] = Math.floor(A.hash2(x, y, s) * 4);
    const d = Math.min(x, y, w - 1 - x, h - 1 - y); if (d < 2 + A.fbm(x * 0.2, y * 0.2, s) * 3) m.t[I(m, x, y)] = T.WALL;
  }
  // stream on the east side
  for (let y = 0; y < h; y++) { const c = 38 + Math.round(Math.sin(y * 0.18) * 2); for (let j = -1; j <= 1; j++) if (get(m, c + j, y) !== T.WALL) set(m, c + j, y, j === 0 && y % 7 ? T.DEEP : T.WATER); }
  circ(m, 24, 24, 9, T.G); circ(m, 24, 24, 3.5, T.PATH);
  carve(m, 24, 24, 24, 45, T.PATH, 1, R); carve(m, 24, 24, 4, 24, T.PATH, 1, R); carve(m, 24, 24, 24, 5, T.PATH, 1, R); carve(m, 24, 24, 42, 24, T.PATH, 1, R);
  m.portals.push({ x: 24.5, y: 45.5, to: 'groves', back: 'N', side: 'S', label: A.MAPS.groves.th });
  for (let oy = -1; oy <= 1; oy++) for (let ox = -1; ox <= 1; ox++) set(m, 24 + ox, 45 + oy, T.PATH);
  obj(m, 'monolith', 24, 24, { label: 'เสาจูนวิญญาณ · วาร์ป/คืนชีพ/เทียบเสียง' });
  // forge (Vaelen)
  fill(m, 15, 18, 19, 21, T.FLOOR); prop(m, 'forge', 16, 18, { solid: 1 }); obj(m, 'station', 17, 21, { st: 'anvil', label: 'โต๊ะเทียบเสียง (Acoustic Anvil)' }); obj(m, 'npc', 19, 19, { npc: 'vaelen' });
  // Lyra
  obj(m, 'npc', 29, 19, { npc: 'lyra' }); prop(m, 'crate', 30, 18);
  // greenhouse (Maestro Vern)
  fill(m, 9, 28, 16, 34, T.FLOOR); prop(m, 'dome', 12, 30, { s: 1.6 }); obj(m, 'station', 13, 33, { st: 'greenhouse', label: 'แท่นควบคุมเรือนเพาะชำ (Conservatory)' }); obj(m, 'npc', 15, 32, { npc: 'vern' });
  // kitchen + fillet + aquarium + alembic
  fill(m, 28, 28, 34, 33, T.FLOOR); obj(m, 'station', 29, 29, { st: 'kitchen', label: 'ครัวแคมป์ (Resonant Gastronomy)' }); prop(m, 'stove', 29, 28);
  obj(m, 'station', 31, 29, { st: 'fillet', label: 'โต๊ะแล่ปลาฮาร์โมนิก' }); obj(m, 'station', 33, 30, { st: 'aquarium', label: 'ตู้ปลาสะท้อนเสียง' }); prop(m, 'aquarium', 33, 31);
  obj(m, 'station', 29, 32, { st: 'alembic', label: 'หม้อกลั่นเรโซแนนซ์ (Alchemy)' }); prop(m, 'alembic', 28, 32);
  // paddock
  fill(m, 31, 13, 36, 17, T.G2); prop(m, 'fence', 33.5, 15, { s: 1.6 }); obj(m, 'station', 33, 18, { st: 'paddock', label: 'คอกแคมป์ (สัตว์สถิตคลื่น & พาหนะ)' }); obj(m, 'npc', 35, 18, { npc: 'kelgan_camp', hide: '!kelgan_met' });
  // market / vault / mentor / summon / bp / guild
  obj(m, 'station', 21, 30, { st: 'market', label: 'กระดานตลาดกลาง (Exchange)' }); prop(m, 'board', 21, 31);
  obj(m, 'station', 19, 27, { st: 'vault', label: 'คลังเทพ (Celestial Vault)' }); prop(m, 'chest_big', 18, 27);
  obj(m, 'station', 26, 31, { st: 'mentor', label: 'กระดานอาจารย์-ศิษย์ & ผู้บุกเบิก' }); prop(m, 'board', 26, 32);
  fill(m, 23, 10, 27, 13, T.FLOOR); obj(m, 'station', 25, 13, { st: 'gacha', label: 'ประตูอัญเชิญเสียงสะท้อน (Resonance Summon)' }); prop(m, 'gate', 25, 11, { s: 1.4 });
  obj(m, 'station', 21, 15, { st: 'guild', label: 'โถงกิลด์ (Guild Hall)' }); prop(m, 'banner', 20, 15);
  obj(m, 'station', 28, 15, { st: 'wardrobe', label: 'ตู้เสื้อผ้า & ร้านเครื่องแต่งกาย' }); prop(m, 'wardrobe', 28, 14);
  obj(m, 'npc', 22, 21, { npc: 'quartermaster' });
  obj(m, 'station', 6, 24, { st: 'spiregate', label: 'ประตูหอคอยเสียงสะท้อน (Keystone)' }); prop(m, 'gate', 5, 24, { s: 1.2, spire: 1 });
  obj(m, 'station', 41, 21, { st: 'colosseum', label: 'ทางเข้าลานประลอง (PvP)' }); prop(m, 'gate', 42, 20, { s: 1.1, arena: 1 });
  obj(m, 'station', 36, 36, { st: 'blackmarket', label: 'เต็นท์ตลาดมืด (Blind Auction)', need: 'bmah' }); prop(m, 'tent', 37, 37, { need: 'bmah' });
  obj(m, 'station', 24, 37, { st: 'worldboss', label: 'ป้ายเรดบอสโลก (GDKP)' }); prop(m, 'board', 24, 38);
  obj(m, 'fish', 36, 26, { fish: 'fish_guppy', label: 'ลำธารแคมป์' });
  obj(m, 'npc', 27, 25, { npc: 'thomas_monk', hide: '!mia_B' });
  ['tent', 'tent', 'lamp', 'lamp', 'lamp', 'crate', 'barrel', 'barrel', 'campfire'].forEach((p, i) => { const q = findFree(m, R, 24, 24, 10, (x, y) => Math.hypot(x - 24, y - 24) > 4 && !nearProp(m, x, y) && !m.objs.some((o) => Math.abs(o.x - x) < 2 && Math.abs(o.y - y) < 2)); if (q) prop(m, p, q[0], q[1]); });
  prop(m, 'campfire', 24, 27);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if ((get(m, x, y) === T.G || get(m, x, y) === T.G2) && Math.hypot(x - 24, y - 24) > 12 && A.hash2(x, y, s + 3) < 0.09) prop(m, A.pick(['tree', 'tree', 'bush', 'rock']), x, y);
}

// ------------------------------------------------------------------ Boiling Caldera (Gorgoroth hunt)
function genCaldera(m, R) {
  mk(m); const { w, h } = m, c = w / 2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.hypot(x - c, y - c); m.t[I(m, x, y)] = d > 25 ? T.WALL : d > 21 ? T.G : T.BOG; m.v[I(m, x, y)] = Math.floor(A.hash2(x, y, 9) * 4); }
  const isles = [[c - 10, c - 8, 'A'], [c + 11, c + 2, 'B'], [c - 3, c + 12, 'C']];
  isles.forEach(([x, y, n]) => { circ(m, x, y, 2.6, T.BASALT); obj(m, 'winch', Math.floor(x), Math.floor(y), { label: 'แท่นรอกสายกว้านโบราณ ' + n }); });
  for (let k = 0; k < 10; k++) { const a = R() * 6.28, r = 6 + R() * 13; const x = Math.round(c + Math.cos(a) * r), y = Math.round(c + Math.sin(a) * r); if (get(m, x, y) === T.BOG) m.flag[I(m, x, y)] |= 2; }
  for (let k = 0; k < 6; k++) { const a = R() * 6.28, r = 5 + R() * 14; const x = Math.round(c + Math.cos(a) * r), y = Math.round(c + Math.sin(a) * r); if (get(m, x, y) === T.BOG) m.flag[I(m, x, y)] |= 32; }
  fill(m, c - 2, h - 6, c + 2, h - 3, T.PATH); m.entry = [c, h - 4.5];
  m.portals.push({ x: c + 0.5, y: h - 3.5, to: 'steppes', back: 'S', side: 'S', label: A.MAPS.steppes.th });
  obj(m, 'npc', c + 3, h - 5, { npc: 'kelgan' });
  m.bogCenter = [c, c]; m.spawns.push({ type: 'gorgoroth', lv: 38, n: 1, x: c, y: c, r: 0, boss: 1, respawn: 99999, story: 'gorgoroth' });
  for (let a = 0; a < 6.28; a += 0.3) prop(m, 'rock', Math.round(c + Math.cos(a) * 23), Math.round(c + Math.sin(a) * 23));
}

// ------------------------------------------------------------------ Mine Depths (Mia, The Crying Bell)
function genMine(m, R) {
  mk(m); const { w, h } = m;
  fill(m, 0, 0, w - 1, h - 1, T.WALL);
  // tunnel network from entrance (bottom) to boss chamber (top)
  const pts = [[28, 50], [16, 42], [10, 30], [22, 24], [36, 30], [44, 18], [30, 12]];
  for (let i = 0; i < pts.length - 1; i++) { carve(m, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], T.FLOOR, 1, R); circ(m, pts[i][0], pts[i][1], 3, T.FLOOR); }
  circ(m, 28, 8, 6, T.FLOOR); // boss chamber
  fill(m, 27, 13, 29, 15, T.FLOOR); set(m, 28, 14, T.PLATE); // sealed door tile (pitcher puzzle)
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) m.v[I(m, x, y)] = Math.floor(A.hash2(x, y, 4) * 4);
  m.portals.push({ x: 28.5, y: 51.5, to: 'mining', back: 'S', side: 'S', label: A.MAPS.mining.th }); fill(m, 27, 50, 29, 52, T.PATH);
  m.entry = [28.5, 49.5];
  obj(m, 'monolith', 22, 24, { label: 'เสาจูนวิญญาณ (ชั้นลึก)' });
  obj(m, 'lore', 40, 26, { label: 'สมุดบันทึกเปื้อนเลือด', lore: 'mia_diary', give: 'mia_diary' });
  obj(m, 'pitcher', 25, 17, { idx: 0, label: 'โอ่งปรับระดับเสียง I' }); obj(m, 'pitcher', 28, 18, { idx: 1, label: 'โอ่งปรับระดับเสียง II' }); obj(m, 'pitcher', 31, 17, { idx: 2, label: 'โอ่งปรับระดับเสียง III' });
  obj(m, 'door', 28, 14, { label: 'ประตูผนึกเสียง (ต้องปรับโอ่งให้ได้คอร์ด)', door: 'pitcher' });
  obj(m, 'ore', 10, 31, { ore: 'mat_crystal' }); obj(m, 'ore', 44, 19, { ore: 'ivory_resonite' }); obj(m, 'ore', 16, 41, { ore: 'mat_shard' });
  ['cart', 'rock', 'crystal', 'beam', 'beam', 'cart'].forEach((p) => { const q = findFree(m, R, 26, 30, 20); if (q) prop(m, p, q[0], q[1]); });
  [[16, 42, 'slag_crawler'], [10, 30, 'hollow_miner'], [22, 24, 'glass_moth'], [36, 30, 'hollow_miner'], [44, 18, 'glass_moth']].forEach(([x, y, t]) => m.spawns.push({ type: t, lv: 15, n: 4, x: x + 0.5, y: y + 0.5, r: 2.5, respawn: 9999 }));
  m.spawns.push({ type: 'mia', lv: 18, n: 1, x: 28.5, y: 7.5, r: 0, boss: 1, respawn: 99999, story: 'mia' });
}

// ------------------------------------------------------------------ Bell Tower floors
function towerShell(m, R, wallT) {
  mk(m); const { w, h } = m;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { m.t[I(m, x, y)] = T.WALL; m.v[I(m, x, y)] = Math.floor(A.hash2(x, y, 7) * 4); }
}
function genTower1(m, R) {
  towerShell(m, R); const { w, h } = m;
  fill(m, 4, 4, w - 5, h - 5, T.FLOOR); fill(m, w / 2 - 2, 6, w / 2 + 1, h - 6, T.CARPET);
  m.portals.push({ x: w / 2, y: h - 4.5, to: 'precinct', back: 'N', side: 'S', label: A.MAPS.precinct.th }); m.entry = [w / 2, h - 6];
  for (let y = 10; y < h - 10; y += 4) { prop(m, 'pew', w / 2 - 6, y); prop(m, 'pew', w / 2 + 5, y); }
  [[8, 8], [w - 9, 8], [8, h - 12], [w - 9, h - 12], [w / 2 - 8, h / 2], [w / 2 + 7, h / 2]].forEach(([x, y]) => { fill(m, x, y, x, y, T.WALL); prop(m, 'baffle', x, y, { solid: 1, baffle: 1 }); });
  prop(m, 'confession', 6, h / 2, { s: 1.2 }); prop(m, 'confession', w - 7, h / 2, { s: 1.2 });
  obj(m, 'lore', w / 2 - 3, h - 9, { label: 'ชามจุกขี้ผึ้งหล่อตะกั่ว', lore: 'earplugs', give: 'lead_plugs' }); prop(m, 'bowl', w / 2 - 3, h - 9);
  obj(m, 'lore', 10, 12, { label: 'ใบปลิวแจ้งคนหาย', lore: 'missing' }); obj(m, 'lore', w - 11, 12, { label: 'บันทึกคัดแยกพลเมือง', lore: 'sorting' });
  obj(m, 'lore', 7, 7, { label: 'ร่างของกิลเลียต (นายทะเบียน)', lore: 'gilliat', give: 'tuning_key_c' }); prop(m, 'hanged', 7, 6);
  obj(m, 'lift', w / 2, 5, { to: 'tower2', need: 'tuning_key_c', label: 'ลิฟต์ไฮดรอลิก (ต้องการคีย์ระดับ C)' });
  m.bellCenter = [w / 2, h / 2 - 4]; m.purge = { period: 90, warn: 5 };
  [[12, 16, 'orth_knight'], [w - 12, 16, 'bell_warden'], [12, h - 14, 'orth_knight'], [w - 12, h - 14, 'purge_cantor'], [w / 2, 12, 'orth_knight']].forEach(([x, y, t]) => m.spawns.push({ type: t, lv: 41, n: 2, x, y, r: 2, respawn: 9999 }));
}
function genTower2(m, R) {
  towerShell(m, R); const { w, h } = m;
  fill(m, 3, 3, w - 4, h - 4, T.METAL);
  // corridor grid with steam vents in metronome rhythm
  for (let x = 6; x < w - 6; x += 6) for (let y = 4; y < h - 4; y++) if ((y + x) % 5 === 0) m.flag[I(m, x, y)] |= 2;
  // anechoic cells
  [[6, 6], [6, 18], [6, 30], [w - 12, 6], [w - 12, 18]].forEach(([x, y], i) => { fill(m, x - 1, y - 1, x + 5, y + 5, T.WALL); fill(m, x, y, x + 4, y + 4, T.FLOOR); set(m, x + 2, y + 5, T.FLOOR); m.spawns.push({ type: 'dissonant_thrall', lv: 44, n: 2, x: x + 2.5, y: y + 2.5, r: 1.5, respawn: 9999, cell: 1 }); });
  m.silentZones = [[8.5, 8.5, 3], [8.5, 20.5, 3], [8.5, 32.5, 3], [w - 9.5, 8.5, 3], [w - 9.5, 20.5, 3]];
  // ichor boiling vats
  circ(m, w / 2, h / 2, 3, T.BOG);
  m.portals.push({ x: w / 2, y: h - 4.5, to: 'tower1', back: 'N', side: 'S', label: 'ลงชั้น 1' }); m.entry = [w / 2, h - 6];
  // Chime mirror puzzle (emitter -> mirrors -> filter -> lock) along the north wall
  const py = 8; fill(m, 14, py - 2, 34, py + 6, T.FLOOR);
  m.mirror = { emit: [14, py], dir: [1, 0], el: 'ultra', mirrors: [{ x: 22, y: py, s: '\\' }, { x: 22, y: py + 4, s: '/' }, { x: 30, y: py + 4, s: '/' }], filter: { x: 26, y: py + 4, to: 'infra' }, lock: { x: 30, y: py, need: 'infra' }, solved: false };
  m.mirror.mirrors.forEach((mi, i) => obj(m, 'mirror', mi.x, mi.y, { idx: i, label: 'กระจกสะท้อนคลื่น (หมุน)' }));
  obj(m, 'emitter', 14, py, { label: 'เครื่องกำเนิดความถี่ (Ultrasound)' }); obj(m, 'filterobj', 26, py + 4, { label: 'ตัวกรองความถี่ → Infrasound' }); obj(m, 'rlock', 30, py, { label: 'ผลึกรับคลื่น (ต้องการ Infrasound)' });
  obj(m, 'lift', w / 2, 4, { to: 'tower3', need: 'mirror', label: 'ลิฟต์ขึ้นชั้น 3 (ล็อกด้วยผลึกรับคลื่น)' });
  [[14, 24, 'automaton'], [34, 30, 'orth_knight'], [24, 36, 'purge_cantor'], [34, 14, 'bell_warden']].forEach(([x, y, t]) => m.spawns.push({ type: t, lv: 45, n: 3, x, y, r: 2.5, respawn: 9999 }));
  prop(m, 'pipe', 4, 10); prop(m, 'pipe', w - 5, 26); prop(m, 'gear', 4, 30); prop(m, 'tuning_chair', w - 8, 34); obj(m, 'lore', w - 8, 35, { label: 'เก้าอี้ปรับความถี่', lore: 'chairs' });
}
function genTower3(m, R) {
  towerShell(m, R); const { w, h } = m;
  fill(m, 3, 3, w - 4, h - 4, T.VOID);
  fill(m, w / 2 - 3, h - 9, w / 2 + 2, h - 4, T.FLOOR); m.entry = [w / 2, h - 6];
  m.portals.push({ x: w / 2, y: h - 4.5, to: 'tower2', back: 'N', side: 'S', label: 'ลงชั้น 2' });
  // levitating platforms rising & sinking with the chord (flag 4 = platform, phase in v)
  let x = w / 2, y = h - 10; const route = [[0, -3], [-4, -2], [-3, -3], [3, -3], [5, -2], [2, -3], [-2, -3], [0, -3]];
  route.forEach(([dx, dy], i) => { const nx = x + dx, ny = y + dy; for (let yy = Math.min(y, ny); yy <= Math.max(y, ny); yy++) for (let xx = Math.min(x, nx); xx <= Math.max(x, nx); xx++) { set(m, xx, yy, T.FLOOR); m.flag[I(m, xx, yy)] |= 4; m.v[I(m, xx, yy)] = i % 3; } x = nx; y = ny; });
  // landing plaza with organ & tri-tone seal
  fill(m, w / 2 - 8, 4, w / 2 + 7, 12, T.FLOOR); for (let yy = 4; yy <= 12; yy++) for (let xx = w / 2 - 8; xx <= w / 2 + 7; xx++) m.flag[I(m, xx, yy)] &= ~4;
  for (let yy = y; yy <= 12; yy++) { set(m, x, yy, T.FLOOR); m.flag[I(m, x, yy)] &= ~4; }
  prop(m, 'organ', w / 2, 4, { s: 2, solid: 1 }); [-6, -4, 4, 6].forEach((dx) => prop(m, 'coffin', w / 2 + dx, 6));
  obj(m, 'lore', w / 2 + 6, 7, { label: 'โลงแก้วนักร้องสังเวย', lore: 'choir' });
  obj(m, 'fork3', w / 2 - 7, 5, { note: 'C', idx: 0, label: 'ส้อมเสียงทองเหลือง (I)' }); obj(m, 'fork3', w / 2 + 6, 5, { note: 'E', idx: 1, label: 'ส้อมเสียงทองเหลือง (II)' }); obj(m, 'fork3', w / 2 - 7, 11, { note: 'G', idx: 2, label: 'ส้อมเสียงทองเหลือง (III)' });
  obj(m, 'lore', w / 2 + 6, 11, { label: 'รอยขูดเลือดบนกำแพง (กราฟคลื่น)', lore: 'tritone' });
  obj(m, 'lift', w / 2, 3, { to: 'tower4', need: 'tritone', label: 'ประตูสามคอร์ด (Tri-Tone Seal)' });
  m.spawns.push({ type: 'automaton', lv: 48, n: 4, x: w / 2, y: 9, r: 4, respawn: 9999 });
  m.spawns.push({ type: 'purge_cantor', lv: 48, n: 2, x: w / 2 - 4, y: 26, r: 2, respawn: 9999 });
}
function genTower4(m, R) {
  towerShell(m, R); const { w, h } = m, c = w / 2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.hypot(x - c + 0.5, y - c + 0.5); if (d < 16) { m.t[I(m, x, y)] = T.FLOOR; if (d < 14 && A.hash2(x, y, 3) < 0.35) m.flag[I(m, x, y)] |= 8; } else if (d < 18) m.t[I(m, x, y)] = T.VOID; }
  m.entry = [c, c + 13]; m.portals.push({ x: c, y: c + 14.5, to: 'tower3', back: 'N', side: 'S', label: 'ลงชั้น 3' });
  [[c, c - 15], [c + 15, c], [c, c + 15.5], [c - 15, c]].forEach(([x, y], i) => prop(m, 'hammer', x, y, { s: 1.5, solid: 0, dir: i }));
  [[c - 7, c - 3], [c + 7, c - 3], [c - 5, c + 6], [c + 5, c + 6]].forEach(([x, y]) => { set(m, Math.floor(x), Math.floor(y), T.WALL); prop(m, 'baffle', Math.floor(x), Math.floor(y), { solid: 1, baffle: 1 }); });
  [[c - 10, c + 2], [c + 10, c + 2], [c, c + 9]].forEach(([x, y]) => obj(m, 'bigfork', x, y, { label: 'ส้อมเสียงยักษ์ (ปักลงดิน)' }));
  m.bellCenter = [c, c - 2]; m.purge = { period: 30, warn: 5 };
  m.spawns.push({ type: 'aurelius', lv: 50, n: 1, x: c, y: c - 2, r: 0, boss: 1, respawn: 99999, story: 'aurelius' });
}
// ------------------------------------------------------------------ Infinite Echo Spire (Keystone)
function genSpire(m, R) {
  mk(m); const { w, h } = m;
  fill(m, 0, 0, w - 1, h - 1, T.WALL);
  const rooms = []; let cx = w / 2, cy = h - 7;
  for (let i = 0; i < 6; i++) { const rw = 4 + Math.floor(R() * 3), rh = 4 + Math.floor(R() * 2); fill(m, cx - rw, cy - rh, cx + rw, cy + rh, T.FLOOR); rooms.push([cx, cy]); const nx = A.clamp(cx + Math.round((R() * 2 - 1) * 12), 9, w - 10), ny = cy - 7; if (i < 5) carve(m, cx, cy, nx, ny, T.FLOOR, 1, R); cx = nx; cy = ny; }
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) m.v[I(m, x, y)] = Math.floor(A.hash2(x, y, 31) * 4);
  m.entry = [rooms[0][0] + 0.5, rooms[0][1] + 2.5]; m.rooms = rooms;
  m.portals.push({ x: rooms[0][0] + 0.5, y: rooms[0][1] + 4.5, to: 'camp', back: 'W', side: 'S', label: 'ออกจากหอคอย (ยอมแพ้)' });
  rooms.forEach(([x, y], i) => { if (i > 0 && i < rooms.length - 1) m.spawns.push({ type: 'spire_mix', lv: 0, n: 4 + (i % 2), x: x + 0.5, y: y + 0.5, r: 3, respawn: 99999, spire: 1 }); prop(m, 'crystal', x - 3, y - 2); prop(m, 'crystal', x + 3, y + 2); });
  const last = rooms[rooms.length - 1]; m.spawns.push({ type: 'spire_boss', lv: 0, n: 1, x: last[0] + 0.5, y: last[1] + 0.5, r: 0, boss: 1, respawn: 99999, spire: 1 });
}
function genColosseum(m, R) {
  mk(m); const { w, h } = m, c = w / 2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.hypot(x - c + 0.5, y - c + 0.5); m.t[I(m, x, y)] = d < 13 ? (d < 11 ? T.G : T.PATH) : T.WALL; m.v[I(m, x, y)] = Math.floor(A.hash2(x, y, 5) * 4); }
  for (let a = 0; a < 6.28; a += 0.45) prop(m, 'pillar', Math.round(c + Math.cos(a) * 13.5), Math.round(c + Math.sin(a) * 13.5), { onWall: 1 });
  m.entry = [c - 6, c]; m.portals.push({ x: c + 0.5, y: c + 11.5, to: 'camp', back: 'E', side: 'S', label: 'กลับแคมป์' });
}
function genEnding(m, R) {
  mk(m); const { w, h } = m, c = w / 2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const d = Math.hypot(x - c, y - c); m.t[I(m, x, y)] = d < 11 ? T.FLOOR : d < 13 ? T.VOID : T.WALL; }
  m.entry = [c, c + 8];
  obj(m, 'altar', c, c - 2, { label: 'แท่นบทเพลงปฐมกาล' }); prop(m, 'grandbell', c, c - 5, { s: 1.4 });
  m.portals.push({ x: c, y: c + 10, to: 'camp', back: 'W', side: 'S', label: 'กลับแคมป์' });
}

// ------------------------------------------------------------------ build / cache
const cache = {};
A.buildMap = (id) => {
  if (cache[id] && !A.MAPS[id].dungeon) return cache[id];
  const d = A.MAPS[id];
  const m = { id, def: d, w: d.w, h: d.h, biome: d.biome, seed: (A.hashStr ? A.hashStr(id) : id.length * 977) % 10000 };
  const R = A.mulberry(m.seed * 13 + 7);
  d.gen(m, R);
  m.solidAt = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y); if (!inB(m, xi, yi)) return true; const t = m.t[yi * m.w + xi]; if (A.TILES[t].solid) { if (t === T.VOID && (m.flag[yi * m.w + xi] & 1) && A.world && A.world.bridgesOpen(m)) return false; return true; } if (m.flag[yi * m.w + xi] & 4 && A.world && !A.world.platformUp(m, xi, yi)) return true; return false; };
  m.tileAt = (x, y) => get(m, Math.floor(x), Math.floor(y));
  m.flagAt = (x, y) => (inB(m, Math.floor(x), Math.floor(y)) ? m.flag[Math.floor(y) * m.w + Math.floor(x)] : 0);
  m.solidProps = m.props.filter((p) => p.solid);
  cache[id] = m;
  return m;
};
A.hashStr = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
A.clearMapCache = (id) => { delete cache[id]; };
})();
