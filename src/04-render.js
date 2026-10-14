// =====================================================================
// RENDER — 2.5D isometric canvas renderer (layer 1). Procedural sprites,
// tile cache, depth sorting, FX pool, dynamic lights, minimap.
// =====================================================================
(() => {
const A = window.A, T = A.T;
const HW = 32, HH = 16, WH = 38; // half tile w/h, wall height
const R = (A.R = { zoom: 1, W: 0, H: 0, dpr: 1, cam: { x: 24, y: 24, px: 0, py: 0, shake: 0 }, fx: { parts: [], rings: [], nums: [], teles: [], beams: [], pillars: [], bubbles: [], flash: 0, flashCol: '#fff' } });
let cv, ctx, tiles = null, tileBiome = null, light, lctx, mini, mctx, miniBase = null, miniMapId = null;
A.isoPx = (x, y) => [(x - y) * HW, (x + y) * HH];

R.init = () => {
  cv = A.$('game'); ctx = cv.getContext('2d');
  light = document.createElement('canvas'); lctx = light.getContext('2d');
  mini = A.$('miniCanvas'); mctx = mini.getContext('2d');
  const rs = () => { R.dpr = Math.min(2, window.devicePixelRatio || 1); R.W = innerWidth; R.H = innerHeight; cv.width = R.W * R.dpr; cv.height = R.H * R.dpr; light.width = Math.ceil(R.W / 2); light.height = Math.ceil(R.H / 2); };
  addEventListener('resize', rs); rs();
};
// screen <-> world
R.toScreen = (x, y, z = 0) => { const [px, py] = A.isoPx(x, y); return [(px - R.cam.px) * R.zoom + R.W / 2, (py - z - R.cam.py) * R.zoom + R.H / 2]; };
R.toWorld = (sx, sy) => { const px = (sx - R.W / 2) / R.zoom + R.cam.px, py = (sy - R.H / 2) / R.zoom + R.cam.py; return [(py / HH + px / HW) / 2, (py / HH - px / HW) / 2]; };

// ------------------------------------------------------------------ tile sprite cache
function shade(hex, f) { const n = parseInt(hex.slice(1), 16); const c = (s) => A.clamp(Math.round(((n >> s) & 255) * f), 0, 255); return `rgb(${c(16)},${c(8)},${c(0)})`; }
function diamond(c, x, y, w, h) { c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w, y + h / 2); c.lineTo(x + w / 2, y + h); c.lineTo(x, y + h / 2); c.closePath(); }
function buildTiles(biome) {
  const B = A.BIOMES[biome]; const out = {};
  const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const ground = (col, v, deco) => {
    const c = mkc(64, 32), g = c.getContext('2d'); diamond(g, 0, 0, 64, 32); g.fillStyle = col; g.fill(); g.save(); g.clip();
    const rnd = A.mulberry(v * 31 + col.length);
    for (let i = 0; i < 14; i++) { g.fillStyle = shade(col, 0.82 + rnd() * 0.35); g.globalAlpha = 0.5; g.fillRect(rnd() * 64, rnd() * 32, 2 + rnd() * 3, 1 + rnd() * 2); }
    g.globalAlpha = 1;
    if (deco === 'grass') for (let i = 0; i < 5; i++) { const x = 8 + rnd() * 48, y = 6 + rnd() * 20; g.strokeStyle = shade(col, 1.35); g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 1.5, y - 4); g.moveTo(x, y); g.lineTo(x + 1.5, y - 3.5); g.stroke(); }
    if (deco === 'tile') { g.strokeStyle = 'rgba(0,0,0,0.12)'; g.beginPath(); g.moveTo(16, 8); g.lineTo(48, 24); g.moveTo(48, 8); g.lineTo(16, 24); g.stroke(); g.strokeStyle = 'rgba(180,140,60,0.35)'; diamond(g, 1, 0.5, 62, 31); g.stroke(); }
    if (deco === 'metal') { g.strokeStyle = 'rgba(255,200,120,0.15)'; for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(k * 16, 0); g.lineTo(k * 16 + 32, 32); g.stroke(); } g.fillStyle = 'rgba(255,220,150,0.35)'; [[20, 10], [44, 10], [32, 22]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 1.3, 0, 7); g.fill(); }); }
    g.restore(); g.strokeStyle = 'rgba(0,0,0,0.10)'; diamond(g, 0.5, 0.5, 63, 31); g.stroke();
    return c;
  };
  const isGrassy = ['camp', 'groves', 'steppes', 'peaks'].includes(biome);
  const stone = ['tower', 'precinct'].includes(biome);
  out[T.G] = [0, 1, 2, 3].map((v) => ground(B.g[0], v, isGrassy ? 'grass' : stone ? 'tile' : null));
  out[T.G2] = [0, 1, 2, 3].map((v) => ground(B.g[1], v, isGrassy ? 'grass' : stone ? 'tile' : null));
  out[T.PATH] = [0, 1, 2, 3].map((v) => ground(B.p, v, stone ? 'tile' : null));
  out[T.FLOOR] = [0, 1, 2, 3].map((v) => ground(B.floor, v, 'tile'));
  out[T.CARPET] = [0, 1, 2, 3].map((v) => ground('#8b1e2b', v, null));
  out[T.METAL] = [0, 1, 2, 3].map((v) => ground('#4a4036', v, 'metal'));
  out[T.PLATE] = [0, 1, 2, 3].map((v) => ground('#8a6a25', v, 'metal'));
  out[T.BASALT] = [0, 1, 2, 3].map((v) => ground(B.basalt || '#26262c', v, null));
  out[T.BRIDGE] = [0, 1, 2, 3].map((v) => { const c = ground('#6b4f2a', v, null), g = c.getContext('2d'); g.save(); diamond(g, 0, 0, 64, 32); g.clip(); g.strokeStyle = 'rgba(30,18,6,0.6)'; for (let k = -2; k < 6; k++) { g.beginPath(); g.moveTo(k * 12, 0); g.lineTo(k * 12 + 32, 32); g.stroke(); } g.restore(); return c; });
  out[T.WATER] = [0, 1, 2, 3].map((v) => ground(B.w, v, null));
  out[T.DEEP] = [0, 1, 2, 3].map((v) => ground(B.deep || shade(B.w, 0.5), v, null));
  out[T.BOG] = [0, 1, 2, 3].map((v) => ground(B.bog || '#c2410c', v, null));
  out[T.VOID] = [0, 1, 2, 3].map(() => { const c = mkc(64, 32); return c; });
  // wall blocks
  const wall = (v, hollow) => {
    const c = mkc(64, 32 + WH), g = c.getContext('2d'); const top = B.wall[0], side = B.wall[1];
    g.fillStyle = shade(side, 1.05); g.beginPath(); g.moveTo(0, 16); g.lineTo(32, 32); g.lineTo(32, 32 + WH); g.lineTo(0, 16 + WH); g.closePath(); g.fill();
    g.fillStyle = shade(side, 0.78); g.beginPath(); g.moveTo(64, 16); g.lineTo(32, 32); g.lineTo(32, 32 + WH); g.lineTo(64, 16 + WH); g.closePath(); g.fill();
    const rnd = A.mulberry(v * 97 + 3);
    g.strokeStyle = 'rgba(0,0,0,0.18)'; for (let k = 0; k < 3; k++) { const y = 22 + k * 11 + rnd() * 4; g.beginPath(); g.moveTo(0, y - 6); g.lineTo(32, y + 10); g.lineTo(64, y - 6); g.stroke(); }
    diamond(g, 0, 0, 64, 32); g.fillStyle = top; g.fill(); g.strokeStyle = 'rgba(255,255,255,0.12)'; g.stroke();
    if (stone) { g.strokeStyle = 'rgba(176,141,69,0.8)'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, 16); g.lineTo(32, 32); g.lineTo(64, 16); g.stroke(); }
    if (hollow) { g.fillStyle = 'rgba(0,0,0,0.22)'; g.beginPath(); g.moveTo(20, 30); g.lineTo(28, 40); g.lineTo(22, 52); g.lineTo(30, 62); g.lineWidth = 2; g.strokeStyle = 'rgba(0,0,0,0.35)'; g.stroke(); }
    return c;
  };
  out[T.WALL] = [0, 1, 2, 3].map((v) => wall(v)); out[T.HOLLOW] = [0, 1, 2, 3].map((v) => wall(v, 1));
  const tex = A.texImg(biome); if (tex) texTiles(out, tex, B); out.tex = !!tex;
  return out;
}
// ---- textured tiles: strip of 7 squares (ground, ground2, path, floor, wall_top, wall_side, water).
// Each square covers a 4x4 block of tiles, so tile (x&3, y&3) samples its own quarter -> seamless across tiles.
const TEXC = {};
A.texImg = (b) => { let im = TEXC[b]; if (im === undefined) { const src = A.ASSETS && A.ASSETS['tex_' + b]; if (!src) return (TEXC[b] = null); im = TEXC[b] = new Image(); im.src = src; } return im && im.complete && im.naturalWidth ? im : null; };
function texTiles(out, tex, B) {
  const S = tex.naturalHeight, q = S / 4;
  const mkc = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const top = (slot, tint, k) => { const c = mkc(64, 32), g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.save(); diamond(g, 0, 0, 64, 32); g.clip();
    const a = k & 3, b = k >> 2; g.setTransform(32 / q, 16 / q, -32 / q, 16 / q, 32, 0); g.translate(-a * q, -b * q);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) g.drawImage(tex, slot * S, 0, S, S, dx * S, dy * S, S, S);
    g.restore(); if (tint) { g.save(); diamond(g, 0, 0, 64, 32); g.clip(); g.fillStyle = tint; g.fillRect(0, 0, 64, 32); g.restore(); }
    g.strokeStyle = 'rgba(0,0,0,0.06)'; diamond(g, 0.5, 0.5, 63, 31); g.stroke(); return c; };
  const sixteen = (slot, tint) => Array.from({ length: 16 }, (_, k) => top(slot, tint, k));
  out[T.G] = sixteen(0); out[T.G2] = sixteen(1); out[T.PATH] = sixteen(2); out[T.FLOOR] = sixteen(3);
  out[T.WATER] = sixteen(6); out[T.DEEP] = sixteen(6, 'rgba(0,10,30,0.45)'); if (tex.naturalWidth >= S * 8) out[T.BOG] = sixteen(7);
  const wall = (k, hollow) => { const c = mkc(64, 32 + WH), g = c.getContext('2d'); g.imageSmoothingEnabled = false; const a = k & 3;
    // left face (lit) then right face (shaded), texture u along the edge, v downward
    g.setTransform(32 / q, 16 / q, 0, WH / q, 0, 16); g.drawImage(tex, 5 * S + a * q, 0, q, q, 0, 0, q, q);
    g.setTransform(32 / q, -16 / q, 0, WH / q, 32, 32); g.drawImage(tex, 5 * S + ((a + 1) & 3) * q, q, q, q, 0, 0, q, q);
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = 'rgba(0,0,0,0.32)'; g.beginPath(); g.moveTo(64, 16); g.lineTo(32, 32); g.lineTo(32, 32 + WH); g.lineTo(64, 16 + WH); g.closePath(); g.fill();
    const grd = g.createLinearGradient(0, 16, 0, 32 + WH); grd.addColorStop(0, 'rgba(0,0,0,0)'); grd.addColorStop(1, 'rgba(0,0,0,0.35)'); g.fillStyle = grd; g.beginPath(); g.moveTo(0, 16); g.lineTo(32, 32); g.lineTo(64, 16); g.lineTo(64, 16 + WH); g.lineTo(32, 32 + WH); g.lineTo(0, 16 + WH); g.closePath(); g.fill();
    g.drawImage(top(4, null, k), 0, 0); g.strokeStyle = 'rgba(255,255,255,0.14)'; g.beginPath(); g.moveTo(0, 16); g.lineTo(32, 32); g.lineTo(64, 16); g.stroke();
    if (hollow) { g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(20, 30); g.lineTo(28, 40); g.lineTo(22, 52); g.lineTo(30, 62); g.stroke(); }
    return c; };
  out[T.WALL] = Array.from({ length: 16 }, (_, k) => wall(k)); out[T.HOLLOW] = Array.from({ length: 16 }, (_, k) => wall(k, 1));
  // edge overlays: grass spilling onto paths, foam on shorelines. edge e: 0=N(top-right),1=E(right-bottom),2=S(bottom-left),3=W(left-top)
  const V = [[32, 0], [64, 16], [32, 32], [0, 16]];
  const band = (e, v, fill, depth) => { const c = mkc(64, 32), g = c.getContext('2d'); g.imageSmoothingEnabled = false; const [a0, a1] = [V[e], V[(e + 1) & 3]], rnd = A.mulberry(e * 13 + v * 7 + 5);
    g.save(); diamond(g, 0, 0, 64, 32); g.clip(); g.beginPath(); g.moveTo(a0[0], a0[1]); const N = 9;
    for (let i = N; i >= 0; i--) { const t = i / N, x = a0[0] + (a1[0] - a0[0]) * t, y = a0[1] + (a1[1] - a0[1]) * t, d = (depth[0] + rnd() * depth[1]) * Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.02)) ** 0.4; const k = d / 18; g.lineTo(Math.round(x + (32 - x) * k), Math.round(y + (16 - y) * k)); }
    g.lineTo(a1[0], a1[1]); g.closePath(); g.clip(); fill(g); g.restore(); return c; };
  const grassFill = (g) => g.drawImage(out[T.G][5], 0, 0);
  const foamFill = (g) => { g.fillStyle = 'rgba(220,245,255,0.45)'; g.fillRect(0, 0, 64, 32); };
  out.edgeGrass = [0, 1, 2, 3].map((e) => [0, 1, 2, 3].map((v) => band(e, v, grassFill, [3, 6])));
  out.edgeFoam = [0, 1, 2, 3].map((e) => [0, 1, 2, 3].map((v) => band(e, v, foamFill, [1.5, 3])));
}

// ------------------------------------------------------------------ human sprite (players / npcs / humanoid monsters)
const SKIN = ['#f1c9a5', '#d9a27a', '#b07a55', '#8a5a3c'];
// hair styles: 0 short, 1 long, 2 ponytail, 3 spiky, 4 bun, 5 mohawk, 6 braid, 7 shaved
A.HAIR_STYLES = ['สั้นเรียบ', 'ยาวสยาย', 'หางม้า', 'ชี้ฟู', 'มวยผม', 'โมฮอว์ก', 'เปียยาว', 'เกรียน'];
A.drawHair = (c, hs, hair, hy, back, old, t, moving) => {
  const sway = Math.sin((t || 0) * 9) * (moving ? 1.5 : 0.4);
  c.fillStyle = hair;
  const cap = (a0, a1) => { c.beginPath(); c.arc(0, hy - 2, 9, Math.PI * a0, Math.PI * a1); c.fill(); };
  switch (hs) {
    case 1: cap(back ? 0 : 1.0, back ? 2 : 2.0); c.beginPath(); c.moveTo(-9, hy - 3); c.quadraticCurveTo(-11, hy + 10, -8 + sway * 0.3, hy + 17); c.lineTo(-3, hy + 8); c.lineTo(-6, hy - 2); c.fill(); c.beginPath(); c.moveTo(9, hy - 3); c.quadraticCurveTo(11, hy + 10, 8 + sway * 0.3, hy + 17); c.lineTo(4, hy + 8); c.lineTo(6, hy - 2); c.fill(); if (back) { c.fillRect(-8, hy - 2, 16, 18); } break;
    case 2: cap(back ? 0 : 1.05, back ? 2 : 1.95); c.beginPath(); c.moveTo(-6, hy - 7); c.quadraticCurveTo(-16 - sway, hy - 2, -13 - sway, hy + 12); c.quadraticCurveTo(-10, hy + 2, -4, hy - 5); c.fill(); break;
    case 3: cap(back ? 0 : 1.05, back ? 2 : 1.95); for (let k = 0; k < 5; k++) { const a = Math.PI * (1.1 + k * 0.2); c.beginPath(); c.moveTo(Math.cos(a - 0.2) * 8, hy - 2 + Math.sin(a - 0.2) * 8); c.lineTo(Math.cos(a) * 15, hy - 2 + Math.sin(a) * 15); c.lineTo(Math.cos(a + 0.2) * 8, hy - 2 + Math.sin(a + 0.2) * 8); c.fill(); } break;
    case 4: cap(back ? 0 : 1.05, back ? 2 : 1.95); c.beginPath(); c.arc(0, hy - 12, 5, 0, 7); c.fill(); c.fillStyle = '#c9a14a'; c.fillRect(-5, hy - 10, 10, 1.5); break;
    case 5: c.beginPath(); c.arc(0, hy - 2, 9, Math.PI * 1.15, Math.PI * 1.85); c.fill(); c.beginPath(); c.moveTo(-3, hy - 9); for (let k = 0; k < 4; k++) { c.lineTo(-2 + k * 2, hy - 17 + (k % 2) * 3); } c.lineTo(4, hy - 9); c.fill(); break;
    case 6: cap(back ? 0 : 1.05, back ? 2 : 1.95); for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(-7 + sway * 0.2 * k / 4 + (k % 2 ? -1 : 1), hy + 2 + k * 4, 2.6, 0, 7); c.fill(); } break;
    case 7: c.globalAlpha = 0.55; cap(back ? 0 : 1.0, back ? 2 : 2.0); c.globalAlpha = 1; break;
    default: cap(back ? 0 : 1.05, back ? 2 : 1.95); if (!back) { c.beginPath(); c.moveTo(-9, hy - 2); c.quadraticCurveTo(-11, hy + 6, -7, hy + 8); c.lineTo(-6, hy - 2); c.fill(); }
  }
  if (old) { c.fillStyle = 'rgba(255,255,255,0.5)'; c.fillRect(-7, hy - 9, 14, 2); }
};
A.SKINS = SKIN.concat(['#f6dcc3', '#5e3b26']);
// ------------------------------------------------------------------ pixel sprites (Gemini-generated, public/assets/spr)
const SPRC = {};
A.sprImg = (key) => { if (!key) return null; let im = SPRC[key]; if (im === undefined) { const src = A.ASSETS && A.ASSETS['spr_' + key]; if (!src) { SPRC[key] = null; return null; } im = SPRC[key] = new Image(); im.src = src; } return im && im.complete && im.naturalWidth ? im : null; };
const SMETA = new WeakMap();
A.sprMeta = (img, n) => { let m = SMETA.get(img); if (m) return m; m = { r: 1 };
  try { const cw = Math.floor(img.naturalWidth / n), hh = img.naturalHeight, cv = document.createElement('canvas'); cv.width = cw; cv.height = hh; const g = cv.getContext('2d'); g.drawImage(img, 0, 0, cw, hh, 0, 0, cw, hh); const d = g.getImageData(0, 0, cw, hh).data; let top = hh; for (let y = 0; y < hh && top === hh; y++) for (let x = 0; x < cw; x++) if (d[(y * cw + x) * 4 + 3] > 40) { top = y; break; } m.r = hh / Math.max(8, hh - top); } catch (e) {}
  SMETA.set(img, m); return m; };
A.drawSprite = (c, img, look, an) => {
  const f = an.face || 1, t = an.walk || 0, big = look.big || 1;
  const H = 58 * big, W = (img.naturalWidth * H) / img.naturalHeight;
  const bob = an.moving ? Math.abs(Math.sin(t * 9)) * 2.2 : 0, sq = an.moving ? 1 + Math.sin(t * 18) * 0.03 : 1 + Math.sin(t * 2.2) * 0.015;
  c.save();
  if (an.roll) {
    const p = an.roll, rs = look.spr && A.sprImg(look.spr + '_roll');
    if (rs) { // pixel roll frames: 4 cells (crouch, tuck, tuck, rise) + afterimages
      const cw = rs.naturalWidth / 4, Hs = H * 1.05, Ws = (cw * Hs) / rs.naturalHeight, fr = Math.min(3, Math.floor(p * 4));
      c.scale(f, 1);
      for (let k = 2; k >= 0; k--) { const pf = Math.max(0, fr - k); c.globalAlpha = k ? 0.18 / k : 1; c.drawImage(rs, pf * cw, 0, cw, rs.naturalHeight, -Ws / 2 - k * 9, -Hs, Ws, Hs); }
      c.globalAlpha = 1; c.restore(); return;
    }
    // fallback tumble around body centre, squashed into a ball, with afterimages
    const cy = -H * 0.38, ang = Math.sin(p * Math.PI / 2) * 6.28 * f, sqz = 0.62 + 0.38 * Math.abs(Math.cos(p * Math.PI));
    for (let k = 2; k >= 0; k--) {
      c.save(); c.globalAlpha = k ? 0.16 / k : 1; c.translate(-f * k * 8, cy * sqz); c.rotate(ang - f * k * 0.5); c.scale(f * sqz, sqz); c.drawImage(img, -W / 2, -cy - H, W, H); c.restore();
    }
    c.restore(); return;
  }
  const sw = an.attacking && !(look.spr && A.sprImg(look.spr + '_anim')) ? Math.sin((an.swing || 0) * Math.PI) : 0;
  c.scale(f, 1); c.translate(sw * 5, -bob); c.rotate(sw * 0.16);
  const sheet = look.spr && A.sprImg(look.spr + '_anim');
  if (sheet) {
    const cw = sheet.naturalWidth / 6, Hs = H * 1.18, Ws = (cw * Hs) / sheet.naturalHeight;
    const fr = an.attacking ? ((an.swing || 0) < 0.45 ? 4 : 5) : an.moving ? Math.floor(t * 9) % 4 : 0;
    c.drawImage(sheet, fr * cw, 0, cw, sheet.naturalHeight, -Ws / 2, -Hs * (an.moving ? 1 : sq), Ws, Hs * (an.moving ? 1 : sq));
  } else { const idl = !an.moving && look.spr && A.sprImg(look.spr + '_idle');
    if (idl) { const cw = idl.naturalWidth / 4, Hs = H * A.sprMeta(idl, 4).r, Ws = (cw * Hs) / idl.naturalHeight, fr = Math.floor(t * 2.2 + (look.seed || 0)) % 4; c.drawImage(idl, fr * cw, 0, cw, idl.naturalHeight, -Ws / 2, -Hs, Ws, Hs); }
    else { if (!an.moving && !an.attacking) c.transform(1, 0, Math.sin(t * 1.3 + (look.seed || 0)) * 0.035, 1, 0, 0); c.drawImage(img, -W / 2, -H * sq, W, H * sq); } }
  if (an.attacking && !sheet) { const col = (A.ELC && A.ELC[an.el]) || '#e5e7eb'; c.strokeStyle = col; c.globalAlpha = 0.75 * sw; c.lineWidth = 3; c.shadowColor = col; c.shadowBlur = 8; c.beginPath(); c.arc(10, -28, 22, -1.3, -1.3 + 2.4 * (an.swing || 0)); c.stroke(); c.shadowBlur = 0; c.globalAlpha = 1; }
  c.restore();
};
const SPR_H = { organ_strider: 170, gorgoroth: 130, aurelius: 86, spire_boss: 84, phantom: 64, mia: 56, shattered_golem: 74, bell_warden: 64, silt_lurker: 40, slag_crawler: 36, brass_scarab: 36, geyser_toad: 42, void_eel: 50, glass_moth: 44, needle_beak: 44, storm_harpy: 58, screamer_polyp: 50, automaton: 62 };
A.drawMonSprite = (c, img, e, t) => {
  const H = (SPR_H[e.kind] || 54) * (SPR_H[e.kind] ? 1 : Math.min(1.6, e.size || 1));
  const W = (img.naturalWidth * H) / img.naturalHeight;
  const fly = e.def && (e.def.fly || e.kind === 'glass_moth' || e.kind === 'needle_beak' || e.kind === 'storm_harpy' || e.kind === 'void_eel' || e.kind === 'phantom' || e.kind === 'spire_boss');
  const bob = fly ? Math.sin(t * 3 + (e.seed || 0)) * 3 - 6 : e.moving ? Math.abs(Math.sin(t * 8)) * 2 : 0;
  const sq = e.moving ? 1 + Math.sin(t * 16) * 0.03 : 1 + Math.sin(t * 2) * 0.02;
  const atk = e.atkT > 0 ? Math.sin(Math.min(1, e.swing || 0.5) * Math.PI) : 0;
  c.save(); c.scale(-(e.face || 1), 1); c.translate(-atk * 6, -bob);
  if (e.submerged) c.globalAlpha *= 0.35;
  if (e.def && e.def.boss) { c.shadowColor = 'rgba(181,108,255,.55)'; c.shadowBlur = 12; }
  const sh = A.sprImg('m_' + e.kind + '_anim'); let src = img, sx = 0, sw = img.naturalWidth, dw = W, dh = H * sq;
  if (sh) { c.scale(-1, 1); const cw = sh.naturalWidth / 4, Hs = H * A.sprMeta(sh, 4).r; const fr = (e.windUp > 0 || e.tele > 0) ? 2 : e.atkT > 0 ? 3 : (e.moving || fly) ? Math.floor(t * (fly ? 8 : 6) + (e.seed || 0) * 5) % 2 : (Math.floor(t * 1.5 + (e.seed || 0) * 5) % 2); src = sh; sx = fr * cw; sw = cw; dh = Hs * (fr < 2 && !e.moving ? sq : 1); dw = (cw * Hs) / sh.naturalHeight; c.translate(-atk * 6, 0); }
  c.drawImage(src, sx, 0, sw, src.naturalHeight, -dw / 2, -dh, dw, dh); c.shadowBlur = 0;
  if (e.windUp > 0 || e.tele > 0) { c.globalAlpha = 0.25 + Math.sin(t * 30) * 0.15; c.globalCompositeOperation = 'lighter'; c.drawImage(src, sx, 0, sw, src.naturalHeight, -dw / 2, -dh, dw, dh); c.globalCompositeOperation = 'source-over'; }
  c.restore();
};
A.drawHuman = (c, look, an) => {
  { const si = look && look.spr && A.sprImg(look.spr); if (si) return A.drawSprite(c, si, look, an || {}); }
  // c is translated to feet position; scale already applied
  look = look || {}; an = an || {};
  const f = an.face || 1, back = an.back, t = an.walk || 0, big = look.big || 1;
  const leg = Math.sin(t * 9) * (an.moving ? 3.2 : 0), bob = an.moving ? Math.abs(Math.sin(t * 9)) * 1.2 : 0;
  c.save(); c.scale(f * big, big);
  if (an.roll) { c.rotate(an.roll * 6.28 * f); c.translate(0, -12); }
  const out = look.outfit || '#4b5563', trim = look.trim || '#c9a14a', skin = look.skin || SKIN[0], hair = look.hair || '#e5e7eb';
  if (look.cape) { c.fillStyle = look.cape; c.beginPath(); c.moveTo(-8, -30); c.lineTo(8, -30); c.lineTo(11, -6 + leg * 0.3); c.lineTo(-11, -6 - leg * 0.3); c.closePath(); c.fill(); }
  // legs
  c.fillStyle = shade(out, 0.55); c.fillRect(-6, -14 - bob, 5, 14 + leg * 0.2); c.fillRect(1, -14 - bob, 5, 14 - leg * 0.2);
  c.fillStyle = '#1f1a17'; c.fillRect(-6.5, -2 + leg * 0.25, 6, 3); c.fillRect(0.5, -2 - leg * 0.25, 6, 3);
  // body
  const by = -31 - bob;
  const fem = look.body === 'f', sh = fem ? 7.5 : 9;
  c.fillStyle = out; c.beginPath(); c.moveTo(-sh, by + 3); c.quadraticCurveTo(0, by - 3, sh, by + 3); if (fem) { c.lineTo(5.5, by + 11); c.lineTo(8.5, by + 19); c.lineTo(-8.5, by + 19); c.lineTo(-5.5, by + 11); } else { c.lineTo(8, by + 19); c.lineTo(-8, by + 19); } c.closePath(); c.fill();
  if (look.apron) { c.fillStyle = '#6b4a2b'; c.fillRect(-6, by + 6, 12, 15); }
  if (look.chitin) { c.fillStyle = '#b45309'; for (let k = 0; k < 3; k++) c.fillRect(-7, by + 5 + k * 5, 14, 2); }
  c.fillStyle = trim; c.fillRect(-8, by + 15, 16, 2.5); c.fillRect(-1, by + 3, 2, 12);
  if (look.armorW === 'heavy') { c.fillStyle = shade(trim, 1.2); c.beginPath(); c.arc(-9, by + 4, 4.5, 0, 7); c.arc(9, by + 4, 4.5, 0, 7); c.fill(); }
  // back arm
  const sw = an.swing || 0;
  c.strokeStyle = shade(out, 0.75); c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-7, by + 5); c.lineTo(-9 - leg * 0.4, by + 16); c.stroke();
  // head
  const hy = by - 7;
  c.fillStyle = skin; c.beginPath(); c.arc(0, hy, 8.5, 0, 7); c.fill();
  if (!back) { c.fillStyle = '#111'; if (look.mask) { c.fillStyle = '#9ca3af'; c.fillRect(-6, hy - 4, 13, 5); c.fillStyle = '#e5e7eb'; c.fillRect(-6, hy - 4, 13, 1.5); } else { c.fillStyle = look.eye || '#111'; c.fillRect(2, hy - 1.5, 2, 2.5); c.fillRect(-3, hy - 1.5, 2, 2.5); if (look.scar) { c.strokeStyle = 'rgba(120,40,30,.8)'; c.lineWidth = 1; c.beginPath(); c.moveTo(3, hy - 5); c.lineTo(6, hy + 3); c.stroke(); } } }
  if (look.helm) { c.fillStyle = shade(trim, 1.15); c.beginPath(); c.arc(0, hy - 1, 9.5, Math.PI, 0); c.fill(); c.fillRect(-9.5, hy - 1, 19, 3); c.fillStyle = '#111'; if (!back) c.fillRect(-1, hy + 1, 7, 1.5); }
  else if (look.hood) { c.fillStyle = shade(out, 0.85); c.beginPath(); c.arc(0, hy - 1, 10, Math.PI * 0.9, Math.PI * 2.1); c.lineTo(9, hy + 6); c.lineTo(-9, hy + 6); c.fill(); }
  else A.drawHair(c, look.hs || 0, hair, hy, back, look.old, t, an.moving);
  if (look.beard && !back) { c.fillStyle = look.old ? '#d6d3d1' : shade(hair, 0.9); c.beginPath(); c.moveTo(-5, hy + 3); c.quadraticCurveTo(0, hy + 13, 5, hy + 3); c.fill(); }
  // weapon & front arm
  const wcls = an.weapon || look.weapon;
  c.save(); c.translate(7, by + 8);
  const ang = an.attacking ? -1.6 + sw * 3.0 : 0.45 + Math.sin(t * 2) * 0.05;
  c.rotate(ang);
  if (wcls) A.drawWeapon(c, wcls, an.el || 'phys', an.skin);
  c.restore();
  c.strokeStyle = out; c.lineWidth = 4; c.beginPath(); c.moveTo(7, by + 5); c.lineTo(7 + Math.cos(ang) * 5, by + 8 + Math.sin(ang) * 5); c.stroke();
  if (look.shield) { c.fillStyle = shade(trim, 0.95); c.strokeStyle = '#5b4421'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(-10, by + 11, 6, 9, 0, 0, 7); c.fill(); c.stroke(); }
  c.restore();
};
const ELC = { phys: '#e5e7eb', infra: '#ff7a3d', ultra: '#3aa8ff', over: '#b56cff', sil: '#8f98a8' };
A.ELC = ELC;
A.drawWeapon = (c, cls, el, skin) => {
  const g = skin === 'void' ? '#1f2937' : skin === 'aurora' ? '#7dd3fc' : ELC[el] || '#ddd';
  c.lineCap = 'round';
  const glow = (r) => { c.shadowColor = g; c.shadowBlur = r; };
  switch (cls) {
    case 'hammer': c.strokeStyle = '#6b4a2b'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(24, 0); c.stroke(); glow(6); c.fillStyle = '#c9a14a'; c.beginPath(); c.moveTo(20, -8); c.quadraticCurveTo(30, -9, 32, 0); c.quadraticCurveTo(30, 9, 20, 8); c.closePath(); c.fill(); c.fillStyle = g; c.fillRect(23, -2, 6, 4); break;
    case 'broadsword': c.fillStyle = '#5b4421'; c.fillRect(-2, -2, 7, 4); c.fillStyle = '#c9a14a'; c.fillRect(5, -6, 2, 12); glow(5); c.fillStyle = '#d6dae3'; c.beginPath(); c.moveTo(7, -4.5); c.lineTo(32, -3); c.lineTo(36, 0); c.lineTo(32, 3); c.lineTo(7, 4.5); c.closePath(); c.fill(); c.fillStyle = g; c.fillRect(9, -0.8, 22, 1.6); break;
    case 'estoc': case 'katana': c.fillStyle = '#3b2f2a'; c.fillRect(-2, -1.5, 7, 3); c.fillStyle = '#c9a14a'; c.beginPath(); c.arc(5, 0, 3, 0, 7); c.fill(); glow(6); c.strokeStyle = cls === 'katana' ? '#f1f5f9' : '#cbd5e1'; c.lineWidth = cls === 'katana' ? 2.6 : 1.6; c.beginPath(); c.moveTo(6, 0); if (cls === 'katana') c.quadraticCurveTo(22, -4, 36, -2); else c.lineTo(38, 0); c.stroke(); c.strokeStyle = g; c.lineWidth = 0.8; c.stroke(); break;
    case 'scythe': c.strokeStyle = '#2b2b2b'; c.lineWidth = 3; c.beginPath(); c.moveTo(-4, 0); c.lineTo(30, 0); c.stroke(); glow(8); c.fillStyle = '#94a3b8'; c.beginPath(); c.moveTo(28, -1); c.quadraticCurveTo(26, -22, 6, -24); c.quadraticCurveTo(20, -16, 24, -1); c.closePath(); c.fill(); c.strokeStyle = g; c.lineWidth = 1; c.stroke(); break;
    case 'staff': c.strokeStyle = '#7c5a2b'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-6, 0); c.lineTo(28, 0); c.stroke(); glow(10); c.strokeStyle = '#facc15'; c.lineWidth = 1.5; const rot = performance.now() / 300; for (let k = 0; k < 3; k++) { const a = rot + k * 2.09; c.beginPath(); c.moveTo(28, 0); c.lineTo(28 + Math.cos(a) * 3 + 6, Math.sin(a) * 6); c.stroke(); } c.fillStyle = g; c.beginPath(); c.arc(30, 0, 2.5, 0, 7); c.fill(); break;
    case 'knuckles': glow(10); c.fillStyle = '#c9a14a'; c.beginPath(); c.arc(4, 0, 5, 0, 7); c.fill(); c.fillStyle = g; c.beginPath(); c.arc(4, 0, 2.2, 0, 7); c.fill(); break;
    case 'lance': c.strokeStyle = '#6b4a2b'; c.lineWidth = 3; c.beginPath(); c.moveTo(-8, 0); c.lineTo(40, 0); c.stroke(); glow(7); c.fillStyle = '#e2e8f0'; c.beginPath(); c.moveTo(38, -4); c.lineTo(52, 0); c.lineTo(38, 4); c.closePath(); c.fill(); c.fillStyle = '#c9a14a'; c.fillRect(32, -3, 4, 6); break;
    default: break;
  }
  c.shadowBlur = 0;
};

// ------------------------------------------------------------------ monster sprites
const MD = {};
A.MDRAW = MD;
MD.clapper = (c, m, t) => { // body withered human with broken brass bell for head
  const s = m.size || 1; c.scale(s, s); const bob = Math.sin(t * 6) * (m.moving ? 1.5 : 0.3);
  c.fillStyle = '#5b4a3a'; c.fillRect(-5, -14, 4, 14); c.fillRect(1, -14, 4, 14);
  c.fillStyle = m.variant === 'miner' ? '#4b4b4b' : '#6b5b4b'; c.fillRect(-7, -30 + bob, 14, 17);
  c.strokeStyle = '#3d3226'; c.lineWidth = 3; c.beginPath(); c.moveTo(-7, -27 + bob); c.lineTo(-11, -16); c.moveTo(7, -27 + bob); c.lineTo(11, -16 + (m.atkT > 0 ? -8 : 0)); c.stroke();
  if (m.variant === 'miner') { c.strokeStyle = '#78716c'; c.lineWidth = 2; c.beginPath(); c.moveTo(11, -16); c.lineTo(18, -26); c.moveTo(14, -29); c.lineTo(21, -22); c.stroke(); }
  c.fillStyle = '#b8860b'; c.beginPath(); c.moveTo(-9, -31 + bob); c.quadraticCurveTo(-8, -46 + bob, 0, -47 + bob); c.quadraticCurveTo(8, -46 + bob, 9, -31 + bob); c.closePath(); c.fill();
  c.strokeStyle = '#3a2a10'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(1, -47 + bob); c.lineTo(-2, -39 + bob); c.lineTo(3, -35 + bob); c.stroke();
  c.fillStyle = m.alert ? '#ff7a3d' : '#111'; c.beginPath(); c.arc(0, -31 + bob, 2.4, 0, 7); c.fill();
};
MD.wisp = (c, m, t) => { const col = m.variant === 'storm' ? '#7dd3fc' : '#6ee7b7'; const r = 7 * (m.size || 1) + Math.sin(t * 8) * 1.2; c.translate(0, -26 + Math.sin(t * 3) * 4); c.shadowColor = col; c.shadowBlur = 16; c.fillStyle = col; c.globalAlpha = 0.85; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.globalAlpha = 1; c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, r * 0.4, 0, 7); c.fill(); c.shadowBlur = 0; c.strokeStyle = col; c.lineWidth = 1.5; for (let k = 0; k < 3; k++) { const a = t * 2 + k * 2.1; c.beginPath(); c.moveTo(Math.cos(a) * r, Math.sin(a) * r); c.lineTo(Math.cos(a) * (r + 6), Math.sin(a) * (r + 6)); c.stroke(); } };
MD.bird = (c, m, t) => { const harpy = m.variant === 'harpy'; const fl = Math.sin(t * (m.diving ? 30 : 12)) * 0.6; c.translate(0, -34 - (m.z || 0)); c.scale(m.size || 1, m.size || 1); c.fillStyle = harpy ? '#4c1d95' : '#1e293b'; c.beginPath(); c.ellipse(0, 0, 10, 6, 0, 0, 7); c.fill(); c.fillStyle = harpy ? 'rgba(181,108,255,0.55)' : 'rgba(186,230,253,0.55)'; c.strokeStyle = harpy ? '#c4b5fd' : '#e0f2fe'; c.lineWidth = 1; [-1, 1].forEach((sd) => { c.beginPath(); c.moveTo(0, -2); c.lineTo(sd * 24, -10 - fl * 14 * sd * sd); c.lineTo(sd * 16, 4); c.closePath(); c.fill(); c.stroke(); }); c.fillStyle = '#e5e7eb'; c.beginPath(); c.moveTo(9, -2); c.lineTo(22, 0); c.lineTo(9, 2); c.fill(); c.fillStyle = m.alert ? '#f43f5e' : '#facc15'; c.beginPath(); c.arc(6, -2, 1.6, 0, 7); c.fill(); };
MD.moth = (c, m, t) => { const fl = Math.sin(t * 22); c.translate(0, -22 + Math.sin(t * 5) * 3); c.fillStyle = '#0a0a0a'; c.beginPath(); c.ellipse(0, 0, 2.5, 5, 0, 0, 7); c.fill(); c.fillStyle = 'rgba(20,20,30,0.9)'; c.strokeStyle = 'rgba(160,160,220,0.6)'; [-1, 1].forEach((sd) => { c.beginPath(); c.ellipse(sd * 6, -2, 6, 3 + fl * 2, sd * 0.4, 0, 7); c.fill(); c.stroke(); }); };
MD.crawler = (c, m, t) => { const s = m.size || 1; c.scale(s, s); for (let k = 3; k >= 0; k--) { const x = -12 + k * 8, y = -7 + Math.sin(t * 6 + k) * 1.5; c.fillStyle = k === 3 ? '#57534e' : '#44403c'; c.beginPath(); c.ellipse(x, y, 7, 6, 0, 0, 7); c.fill(); c.fillStyle = '#f59e0b'; c.globalAlpha = 0.6; c.beginPath(); c.arc(x - 2, y - 4, 1.6, 0, 7); c.fill(); c.globalAlpha = 1; } c.fillStyle = '#ef4444'; c.beginPath(); c.arc(16, -9, 1.6, 0, 7); c.fill(); };
MD.wraith = (c, m, t) => { c.translate(0, -30 + Math.sin(t * 2) * 3); c.globalAlpha = 0.85; const g = c.createLinearGradient(0, -16, 0, 26); g.addColorStop(0, '#f5f5f4'); g.addColorStop(1, 'rgba(181,108,255,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(-10, -10); c.quadraticCurveTo(0, -24, 10, -10); c.lineTo(13, 24); c.lineTo(5, 16); c.lineTo(0, 26); c.lineTo(-5, 16); c.lineTo(-13, 24); c.closePath(); c.fill(); c.globalAlpha = 1; c.fillStyle = '#7e22ce'; c.beginPath(); c.arc(-3, -8, 2, 0, 7); c.arc(3, -8, 2, 0, 7); c.fill(); };
MD.polyp = (c, m, t) => { const p = m.alert ? 1 + Math.sin(t * 12) * 0.08 : 1; c.scale(p, p); c.fillStyle = '#78350f'; c.fillRect(-3, -14, 6, 14); [-1, 1, 0].forEach((sd, i) => { c.fillStyle = i === 2 ? '#d97706' : '#b45309'; c.beginPath(); c.moveTo(sd * 4, -14 - i * 6); c.quadraticCurveTo(sd * 16, -24 - i * 6, sd * 12 + (sd ? 0 : 0), -30 - i * 6); c.quadraticCurveTo(sd * 4 + 6, -26 - i * 6, sd * 4, -14 - i * 6); c.fill(); }); c.fillStyle = '#fde68a'; c.beginPath(); c.ellipse(0, -42, 9, 4, 0, 0, 7); c.fill(); c.fillStyle = '#451a03'; c.beginPath(); c.ellipse(0, -42, 6, 2.4, 0, 0, 7); c.fill(); };
MD.strider = (c, m, t) => { // 4 legged organ titan
  const s = (m.size || 3) * 0.55; c.scale(s, s); const st = Math.sin(t * 2.4);
  [[-26, 1], [26, -1], [-14, -1], [14, 1]].forEach(([x, p], i) => { c.strokeStyle = '#57301a'; c.lineWidth = 6; c.beginPath(); c.moveTo(x * 0.6, -62); c.lineTo(x * 1.2, -30 + st * p * 4); c.lineTo(x * 1.1, 0); c.stroke(); if (m.pipesPlugged && m.pipesPlugged > i) { c.fillStyle = '#22c55e'; c.beginPath(); c.arc(x * 1.2, -30, 5, 0, 7); c.fill(); } });
  c.fillStyle = '#7c4a24'; c.beginPath(); c.ellipse(0, -72, 40, 18, 0, 0, 7); c.fill(); c.strokeStyle = '#3a1f0e'; c.lineWidth = 2; c.stroke();
  for (let k = -5; k <= 5; k++) { const h = 30 + ((k * 7919) % 19 + 19) % 19; c.fillStyle = k % 2 ? '#a16207' : '#854d0e'; c.fillRect(k * 6 - 2.5, -82 - h, 5, h); c.fillStyle = '#1c1917'; c.fillRect(k * 6 - 2, -84 - h, 4, 3); }
  c.fillStyle = m.alert ? '#fb923c' : '#78716c'; c.beginPath(); c.arc(34, -70, 6, 0, 7); c.fill();
};
MD.eel = (c, m, t) => { c.translate(0, -24); c.strokeStyle = '#1e1b4b'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); for (let k = 0; k <= 10; k++) { const x = -20 + k * 4, y = Math.sin(t * 6 + k * 0.7) * 5; k ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); c.strokeStyle = 'rgba(167,139,250,0.6)'; c.lineWidth = 1.5; c.stroke(); c.fillStyle = '#c4b5fd'; c.beginPath(); c.arc(20, Math.sin(t * 6 + 7) * 5 - 1, 1.8, 0, 7); c.fill(); };
MD.stalker = (c, m, t) => { const vis = m.revealed > 0 ? 1 : 0.12; c.globalAlpha = vis; c.fillStyle = '#0f0f17'; c.beginPath(); c.moveTo(-8, 0); c.lineTo(-10, -30); c.quadraticCurveTo(0, -48, 10, -30); c.lineTo(8, 0); c.closePath(); c.fill(); c.strokeStyle = '#a78bfa'; c.lineWidth = 1; c.stroke(); c.fillStyle = '#e9d5ff'; c.beginPath(); c.arc(3, -34, 1.6, 0, 7); c.fill(); c.strokeStyle = '#0f0f17'; c.lineWidth = 3; c.beginPath(); c.moveTo(8, -26); c.lineTo(20, -18 + (m.atkT > 0 ? -8 : 0)); c.stroke(); c.globalAlpha = 1; };
MD.scarab = (c, m, t) => { c.translate(0, -10); c.fillStyle = '#a16207'; c.beginPath(); c.ellipse(0, 0, 14, 9, 0, 0, 7); c.fill(); c.strokeStyle = '#422006'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(0, -9); c.lineTo(0, 9); c.stroke(); c.fillStyle = '#facc15'; c.globalAlpha = 0.5; c.beginPath(); c.ellipse(-5, -3, 4, 2, 0, 0, 7); c.fill(); c.globalAlpha = 1; c.strokeStyle = '#422006'; for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(k * 6, 6); c.lineTo(k * 8 + Math.sin(t * 14 + k) * 2, 12); c.stroke(); } c.fillStyle = '#1c1917'; c.beginPath(); c.arc(13, 0, 4, 0, 7); c.fill(); };
MD.toad = (c, m, t) => { const p = 1 + Math.sin(t * 4) * 0.05; c.translate(0, -12); c.scale(p, 1 / p); c.fillStyle = '#7c2d12'; c.beginPath(); c.ellipse(0, 0, 15, 11, 0, 0, 7); c.fill(); c.fillStyle = '#fb923c'; c.globalAlpha = 0.6; [[-6, -5], [5, -6], [0, 2]].forEach(([x, y]) => { c.beginPath(); c.arc(x, y, 2.5, 0, 7); c.fill(); }); c.globalAlpha = 1; c.fillStyle = '#fde68a'; c.beginPath(); c.arc(9, -8, 3, 0, 7); c.fill(); c.fillStyle = '#111'; c.beginPath(); c.arc(10, -8, 1.4, 0, 7); c.fill(); };
MD.lurker = (c, m, t) => { if (m.buried) { c.fillStyle = 'rgba(80,60,30,0.7)'; c.beginPath(); c.ellipse(0, -2, 14, 5, 0, 0, 7); c.fill(); c.fillStyle = '#a16207'; c.fillRect(-1, -8, 2, 6); return; } c.fillStyle = '#5c4a2e'; c.beginPath(); c.moveTo(-14, 0); c.quadraticCurveTo(-14, -26, 0, -30); c.quadraticCurveTo(14, -26, 14, 0); c.fill(); c.fillStyle = '#1c1917'; c.beginPath(); c.ellipse(0, -20, 8, 5 + (m.atkT > 0 ? 3 : 0), 0, 0, 7); c.fill(); c.fillStyle = '#f5f5f4'; for (let k = -3; k <= 3; k++) c.fillRect(k * 2.2 - 0.6, -24, 1.2, 3); };
MD.thrall = (c, m, t) => { A.drawHuman(c, { outfit: '#3f3f46', trim: '#18181b', hair: '#52525b', skin: '#a8a29e' }, { moving: m.moving, walk: t, face: m.face, attacking: m.atkT > 0, swing: m.swing }); c.strokeStyle = 'rgba(255,255,255,0.5)'; c.beginPath(); c.arc(0, -38, 11, 0.3, 2.8); c.stroke(); };
MD.automaton = (c, m, t) => { c.fillStyle = '#a16207'; c.fillRect(-9, -16, 18, 16); c.fillStyle = '#ca8a04'; c.beginPath(); c.moveTo(-11, -16); c.lineTo(11, -16); c.lineTo(8, -38); c.lineTo(-8, -38); c.closePath(); c.fill(); c.fillStyle = '#fde68a'; c.beginPath(); c.arc(0, -46, 8, 0, 7); c.fill(); c.fillStyle = '#422006'; c.beginPath(); c.ellipse(0, -43, 3, 2 + Math.abs(Math.sin(t * 6)) * 2.5, 0, 0, 7); c.fill(); c.fillStyle = '#111'; c.fillRect(-4, -49, 2, 2); c.fillRect(2, -49, 2, 2); c.strokeStyle = '#78350f'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -38); c.lineTo(0, -54); c.stroke(); const r = t * 3; c.strokeStyle = '#fbbf24'; c.lineWidth = 1.5; c.beginPath(); c.arc(0, -27, 5, r, r + 4); c.stroke(); };
MD.golem = (c, m, t) => { const s = (m.size || 1.8) * 0.75, echo = m.variant === 'echo'; c.scale(s, s); c.fillStyle = echo ? '#4c1d95' : '#64748b'; c.strokeStyle = echo ? '#c4b5fd' : '#cbd5e1'; c.lineWidth = 1.2; const bob = Math.sin(t * 3) * 1.5; [[-16, -6, 10, 18], [6, -6, 10, 18], [-14, -38 + bob, 28, 30], [-24, -36 + bob, 9, 22], [15, -36 + bob, 9, 22], [-8, -54 + bob, 16, 14]].forEach(([x, y, w, h]) => { c.beginPath(); c.moveTo(x, y + 3); c.lineTo(x + 3, y); c.lineTo(x + w, y + 2); c.lineTo(x + w - 2, y + h); c.lineTo(x + 1, y + h - 1); c.closePath(); c.fill(); c.stroke(); }); c.fillStyle = echo ? '#e9d5ff' : '#7dd3fc'; c.shadowColor = c.fillStyle; c.shadowBlur = 12; c.beginPath(); c.arc(0, -24 + bob, 4, 0, 7); c.fill(); c.shadowBlur = 0; };
MD.human = (c, m, t) => A.drawHuman(c, m.look, { moving: m.moving, walk: t, face: m.face, attacking: m.atkT > 0, swing: m.swing, el: m.def.el });
MD.mia = (c, m, t) => { const s = 1.4; c.scale(s, s); const sway = Math.sin(t * 1.6) * 2; c.strokeStyle = '#e2e8f0'; c.lineWidth = 2; for (let k = 0; k < 5; k++) { c.beginPath(); c.moveTo(-8 + k * 4, -8); c.lineTo(-8 + k * 4 + sway * 0.3, 0); c.stroke(); } c.fillStyle = 'rgba(203,213,225,0.85)'; c.beginPath(); c.moveTo(-12, -10); c.quadraticCurveTo(0, -48, 12, -10); c.closePath(); c.fill(); c.fillStyle = '#b8860b'; c.shadowColor = '#3aa8ff'; c.shadowBlur = 14 + Math.sin(t * 6) * 6; c.beginPath(); c.moveTo(-7, -18); c.quadraticCurveTo(0, -36, 7, -18); c.closePath(); c.fill(); c.shadowBlur = 0; c.fillStyle = '#e2e8f0'; c.beginPath(); c.arc(sway * 0.5, -44, 7, 0, 7); c.fill(); c.fillStyle = '#0ea5e9'; c.fillRect(-3 + sway * 0.5, -46, 2, 3); c.fillRect(1 + sway * 0.5, -46, 2, 3); c.fillStyle = 'rgba(56,189,248,0.7)'; c.fillRect(-3 + sway * 0.5, -43, 1, 5); };
MD.aurelius = (c, m, t) => { const s = 1.5, sw = Math.sin(t * (m.phase === 3 ? 5 : 1.4)) * 0.35; c.scale(s, s); c.save(); c.rotate(sw * 0.25); c.fillStyle = '#b8860b'; c.beginPath(); c.moveTo(-10, -18); c.quadraticCurveTo(0, -4, 10, -18); c.lineTo(5, 0); c.lineTo(-5, 0); c.closePath(); c.fill(); c.fillStyle = '#f1f1f1'; c.beginPath(); c.moveTo(-12, -48); c.lineTo(12, -48); c.lineTo(9, -18); c.lineTo(-9, -18); c.closePath(); c.fill(); c.fillStyle = '#ffcc00'; c.fillRect(-12, -40, 24, 3); c.fillStyle = '#facc15'; c.shadowColor = '#ffcc00'; c.shadowBlur = 10; c.beginPath(); c.arc(0, -56, 9, 0, 7); c.fill(); c.shadowBlur = 0; c.fillStyle = '#7c2d12'; c.beginPath(); c.arc(-3, -57, 1.4, 0, 7); c.arc(3, -57, 1.4, 0, 7); c.fill(); c.strokeStyle = '#7c2d12'; c.lineWidth = 1.3; c.beginPath(); c.arc(0, -54, 4, 0.2, 2.9); c.stroke(); c.fillStyle = '#38bdf8'; c.fillRect(-3.5, -55, 1, 5); c.fillRect(2.5, -55, 1, 5); c.strokeStyle = '#94a3b8'; c.lineWidth = 3; [-1, 1].forEach((sd) => { c.beginPath(); c.moveTo(sd * 12, -44); c.lineTo(sd * 30, -44 + Math.sin(t * 3 + sd) * 10 - 10); c.stroke(); c.fillStyle = '#3aa8ff'; c.beginPath(); c.arc(sd * 30, -54 + Math.sin(t * 3 + sd) * 10, 2.5, 0, 7); c.fill(); }); c.restore(); if (m.phase === 3) { c.strokeStyle = 'rgba(181,108,255,0.6)'; for (let k = 0; k < 4; k++) { c.beginPath(); c.moveTo((Math.random() - 0.5) * 40, -60 + Math.random() * 50); c.lineTo((Math.random() - 0.5) * 40, -60 + Math.random() * 50); c.stroke(); } } };
MD.gorgoroth = (c, m, t) => { const s = (m.size || 3.6) * 0.6, sub = m.submerged ? 1 : 0; c.scale(s, s); if (sub) { c.fillStyle = 'rgba(40,20,10,0.6)'; c.beginPath(); c.ellipse(0, -2, 40, 12, 0, 0, 7); c.fill(); c.fillStyle = '#b8860b'; for (let k = -4; k <= 4; k++) { c.beginPath(); c.moveTo(k * 8 - 3, -2); c.lineTo(k * 8, -12 - Math.abs(Math.sin(t * 3 + k)) * 4); c.lineTo(k * 8 + 3, -2); c.fill(); } return; } c.fillStyle = '#292524'; c.beginPath(); c.ellipse(0, -18, 44, 22, 0, 0, 7); c.fill(); c.fillStyle = '#44403c'; c.beginPath(); c.ellipse(-4, -28, 34, 16, 0, 0, 7); c.fill(); c.fillStyle = '#a16207'; for (let k = -3; k <= 3; k++) { c.beginPath(); c.moveTo(k * 9 - 4, -38); c.lineTo(k * 9, -50); c.lineTo(k * 9 + 4, -38); c.fill(); } for (let k = 0; k < 4; k++) { const open = m.vents && m.vents[k] === 0; c.fillStyle = open ? '#38bdf8' : '#b45309'; c.fillRect(-24 + k * 14, -40, 6, 8); if (open && !m.ventsBroken?.[k]) { c.fillStyle = 'rgba(186,230,253,0.5)'; c.beginPath(); c.ellipse(-21 + k * 14, -50 - Math.random() * 6, 5, 8, 0, 0, 7); c.fill(); } } c.fillStyle = '#1c1917'; c.beginPath(); c.ellipse(40, -18, 14, 10, 0, 0, 7); c.fill(); c.fillStyle = '#fb923c'; c.beginPath(); c.arc(46, -22, 2.5, 0, 7); c.fill(); if (m.phase === 3) { c.fillStyle = '#fb7185'; c.shadowColor = '#f43f5e'; c.shadowBlur = 20; c.beginPath(); c.arc(0, -26, 7 + Math.sin(t * 14) * 2, 0, 7); c.fill(); c.shadowBlur = 0; } };

// ------------------------------------------------------------------ familiars & mounts
A.drawFam = (c, kind, t, moving) => {
  const b = moving ? Math.abs(Math.sin(t * 10)) * 2 : 0;
  switch (kind) {
    case 'fox': c.fillStyle = '#e5e7eb'; c.beginPath(); c.ellipse(0, -9 - b, 9, 5, 0, 0, 7); c.fill(); c.beginPath(); c.arc(9, -13 - b, 4.5, 0, 7); c.fill(); c.fillStyle = '#cbd5e1'; c.beginPath(); c.moveTo(7, -16 - b); c.lineTo(8, -22 - b); c.lineTo(11, -17 - b); c.moveTo(10, -16 - b); c.lineTo(13, -21 - b); c.lineTo(13, -15 - b); c.fill(); c.strokeStyle = '#e5e7eb'; c.lineWidth = 4; c.beginPath(); c.moveTo(-8, -10 - b); c.quadraticCurveTo(-16, -18, -12, -22 + Math.sin(t * 6) * 2); c.stroke(); c.fillStyle = '#7dd3fc'; c.beginPath(); c.arc(-12, -22 + Math.sin(t * 6) * 2, 2, 0, 7); c.fill(); break;
    case 'badger': c.fillStyle = '#3f3f46'; c.beginPath(); c.ellipse(0, -8 - b, 11, 6, 0, 0, 7); c.fill(); c.fillStyle = '#e5e7eb'; c.fillRect(6, -13 - b, 6, 2); c.fillStyle = '#c9a14a'; c.fillRect(8, -4, 4, 3); c.fillRect(-6, -4, 4, 3); break;
    case 'owl': c.translate(0, -26 + Math.sin(t * 4) * 3); c.fillStyle = '#6b7280'; c.beginPath(); c.ellipse(0, 0, 7, 9, 0, 0, 7); c.fill(); c.fillStyle = '#c084fc'; c.beginPath(); c.arc(-2.5, -3, 2, 0, 7); c.arc(2.5, -3, 2, 0, 7); c.fill(); c.fillStyle = 'rgba(107,114,128,0.8)'; c.beginPath(); c.ellipse(-8, 0, 6, 3, 0.5 + Math.sin(t * 8) * 0.4, 0, 7); c.ellipse(8, 0, 6, 3, -0.5 - Math.sin(t * 8) * 0.4, 0, 7); c.fill(); break;
    case 'hound': c.fillStyle = '#b45309'; c.beginPath(); c.ellipse(0, -12 - b, 13, 7, 0, 0, 7); c.fill(); c.beginPath(); c.arc(13, -17 - b, 6, 0, 7); c.fill(); c.fillStyle = '#78350f'; c.fillRect(-6, -18 - b, 9, 7); c.fillStyle = '#7c2d12'; [-8, -3, 4, 9].forEach((x) => c.fillRect(x, -6, 2.5, 6)); break;
    case 'strider': { const s = 1.2; c.scale(s, s); c.strokeStyle = '#a3a3a3'; c.lineWidth = 2.5; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sy], i) => { const ph = Math.sin(t * 9 + i * 1.6) * (moving ? 4 : 0); c.beginPath(); c.moveTo(sx * 6, -44); c.lineTo(sx * 22, -30 + ph); c.lineTo(sx * 18 + sy * 4, 0); c.stroke(); }); c.fillStyle = 'rgba(203,213,225,0.85)'; c.beginPath(); c.ellipse(0, -46, 16, 8, 0, 0, 7); c.fill(); c.strokeStyle = '#64748b'; c.stroke(); break; }
    case 'behemoth': { c.fillStyle = '#57534e'; c.beginPath(); c.ellipse(0, -18 - b * 0.5, 24, 15, 0, 0, 7); c.fill(); c.fillStyle = '#44403c'; c.beginPath(); c.ellipse(-2, -26, 18, 9, 0, 0, 7); c.fill(); c.fillStyle = '#c9a14a'; c.beginPath(); c.moveTo(-8, -32); c.lineTo(-12, -46); c.lineTo(-4, -34); c.moveTo(6, -32); c.lineTo(8, -46); c.lineTo(12, -32); c.fill(); c.fillStyle = '#292524'; [-14, -6, 6, 14].forEach((x, i) => c.fillRect(x, -6 + (moving ? Math.sin(t * 8 + i) * 2 : 0), 6, 8)); c.fillStyle = '#e7e5e4'; c.beginPath(); c.moveTo(24, -16); c.lineTo(34, -22); c.lineTo(25, -12); c.fill(); break; }
    case 'skimmer': { c.translate(0, -12 + Math.sin(t * 3) * 2); c.fillStyle = '#334155'; c.beginPath(); c.moveTo(22, 0); c.quadraticCurveTo(0, -18 - Math.sin(t * 6) * 4, -22, 0); c.quadraticCurveTo(0, 10, 22, 0); c.fill(); c.strokeStyle = '#38bdf8'; c.lineWidth = 1.5; c.stroke(); c.strokeStyle = '#334155'; c.lineWidth = 2; c.beginPath(); c.moveTo(-20, 0); c.quadraticCurveTo(-34, 4, -40, -2 + Math.sin(t * 5) * 3); c.stroke(); break; }
    case 'tortoise': { c.fillStyle = '#292524'; c.beginPath(); c.ellipse(0, -10, 16, 10, 0, 0, 7); c.fill(); c.fillStyle = '#a16207'; for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(k * 8 - 2, -16); c.lineTo(k * 8, -24); c.lineTo(k * 8 + 2, -16); c.fill(); } c.fillStyle = '#44403c'; c.beginPath(); c.arc(16, -10, 5, 0, 7); c.fill(); c.fillStyle = 'rgba(186,230,253,0.4)'; c.beginPath(); c.ellipse(-4, -26 - (t * 20) % 10, 3, 4, 0, 0, 7); c.fill(); break; }
  }
};

// ------------------------------------------------------------------ props
const PD = {};
PD.tree = (c, p) => { c.fillStyle = '#3d2b1f'; c.fillRect(-3, -26, 6, 26); const g = ['#2f5d3a', '#3b6e45', '#24492e']; for (let k = 0; k < 3; k++) { c.fillStyle = g[k]; c.beginPath(); c.arc((k - 1) * 8, -36 - (k % 2) * 8, 14, 0, 7); c.fill(); } };
PD.bush = (c) => { c.fillStyle = '#2f4f35'; c.beginPath(); c.arc(-5, -6, 7, 0, 7); c.arc(5, -7, 8, 0, 7); c.fill(); };
PD.bamboo = (c, p, t) => { for (let k = 0; k < 3; k++) { const x = (k - 1) * 6, h = 50 + ((p.seed * 100 + k * 13) % 30), sw = Math.sin(t * 1.3 + p.seed * 9 + k) * 2.5; c.strokeStyle = '#e8e4cf'; c.lineWidth = 3.4; c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x, -h / 2, x + sw, -h); c.stroke(); c.strokeStyle = 'rgba(80,80,60,0.6)'; c.lineWidth = 1; for (let j = 12; j < h; j += 12) { c.beginPath(); c.moveTo(x - 2 + sw * j / h, -j); c.lineTo(x + 2 + sw * j / h, -j); c.stroke(); } c.fillStyle = '#4d7c5a'; c.beginPath(); c.ellipse(x + sw + 4, -h + 4, 6, 2, 0.5, 0, 7); c.fill(); } };
PD.reed = (c, p, t) => { c.strokeStyle = '#8fbf8a'; c.lineWidth = 1.5; for (let k = 0; k < 5; k++) { const x = (k - 2) * 3, sw = Math.sin(t * 2 + k) * 2; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + sw, -18 - k % 2 * 4); c.lineTo(x + sw - 2, -22); c.moveTo(x + sw, -18); c.lineTo(x + sw + 2, -22); c.stroke(); } };
PD.rock = (c, p) => { const s = 0.7 + p.seed * 0.6; c.scale(s, s); c.fillStyle = '#5b5e66'; c.beginPath(); c.moveTo(-12, 0); c.lineTo(-9, -10); c.lineTo(2, -14); c.lineTo(12, -6); c.lineTo(11, 0); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,255,255,0.1)'; c.beginPath(); c.moveTo(-9, -10); c.lineTo(2, -14); c.lineTo(0, -8); c.fill(); };
PD.crystal = (c, p, t) => { const col = p.col || '#7dd3fc'; c.shadowColor = col; c.shadowBlur = 10 + Math.sin(t * 2 + p.seed * 9) * 4; c.fillStyle = col; c.globalAlpha = 0.8; [[-5, 22], [3, 30], [9, 16]].forEach(([x, h]) => { c.beginPath(); c.moveTo(x - 3, 0); c.lineTo(x, -h); c.lineTo(x + 3, 0); c.fill(); }); c.globalAlpha = 1; c.shadowBlur = 0; };
PD.crystal_small = (c, p, t) => { c.translate(0, -WH); PD.crystal(c, Object.assign({}, p, { col: '#a5f3fc' }), t); };
PD.cart = (c) => { c.fillStyle = '#5b4636'; c.fillRect(-12, -14, 24, 10); c.fillStyle = '#78716c'; c.beginPath(); c.arc(-7, -3, 3.5, 0, 7); c.arc(7, -3, 3.5, 0, 7); c.fill(); c.fillStyle = '#9ca3af'; c.beginPath(); c.arc(0, -16, 6, Math.PI, 0); c.fill(); };
PD.spire_rock = (c, p) => { c.fillStyle = '#c9c3b2'; c.beginPath(); c.moveTo(-8, 0); c.lineTo(-2, -40 - p.seed * 20); c.lineTo(8, 0); c.closePath(); c.fill(); c.fillStyle = 'rgba(0,0,0,0.12)'; c.beginPath(); c.moveTo(-2, -40 - p.seed * 20); c.lineTo(8, 0); c.lineTo(1, 0); c.fill(); };
PD.thorn = (c, p, t) => { c.strokeStyle = '#6b7280'; c.lineWidth = 1.5; for (let k = 0; k < 7; k++) { const a = -Math.PI / 2 + (k - 3) * 0.3 + Math.sin(t * 30 + k) * 0.03; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 16, Math.sin(a) * 16); c.stroke(); } };
PD.bone = (c) => { c.strokeStyle = '#e7e5e4'; c.lineWidth = 3; c.beginPath(); c.moveTo(-10, -2); c.quadraticCurveTo(0, -18, 10, -4); c.stroke(); };
PD.pipe = (c) => { c.fillStyle = '#a16207'; c.fillRect(-4, -34, 8, 34); c.fillStyle = '#854d0e'; c.fillRect(-6, -36, 12, 4); c.fillRect(-6, -16, 12, 3); c.fillStyle = '#4fd1a5'; c.globalAlpha = 0.5; c.fillRect(-4, -10, 3, 6); c.globalAlpha = 1; };
PD.fern = (c, p, t) => { c.strokeStyle = '#b45309'; c.lineWidth = 2; for (let k = 0; k < 4; k++) { const a = -Math.PI / 2 + (k - 1.5) * 0.4; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(Math.cos(a) * 10, -14, Math.cos(a) * 16, Math.sin(a) * 18); c.stroke(); } };
PD.gear = (c, p, t) => { c.save(); c.translate(0, -12); c.rotate(t * 0.5 + p.seed); c.fillStyle = '#a16207'; for (let k = 0; k < 8; k++) { c.rotate(0.785); c.fillRect(-2, -12, 4, 4); } c.beginPath(); c.arc(0, 0, 9, 0, 7); c.fill(); c.fillStyle = '#422006'; c.beginPath(); c.arc(0, 0, 3, 0, 7); c.fill(); c.restore(); };
PD.sponge = (c) => { c.fillStyle = '#111'; c.beginPath(); c.ellipse(0, -8, 12, 9, 0, 0, 7); c.fill(); c.fillStyle = '#2a2a35'; for (let k = 0; k < 9; k++) { c.beginPath(); c.arc(-7 + (k % 3) * 7, -13 + Math.floor(k / 3) * 4, 1.4, 0, 7); c.fill(); } };
PD.stalag = (c, p) => { c.fillStyle = '#272733'; c.beginPath(); c.moveTo(-6, 0); c.lineTo(0, -30 - p.seed * 20); c.lineTo(6, 0); c.fill(); };
PD.statue = (c) => { c.fillStyle = '#e7e5e4'; c.fillRect(-7, -8, 14, 8); c.fillRect(-5, -38, 10, 30); c.beginPath(); c.arc(0, -44, 6, 0, 7); c.fill(); c.fillStyle = '#b08d45'; c.beginPath(); c.moveTo(-2, -42); c.lineTo(6, -46); c.lineTo(6, -38); c.closePath(); c.fill(); };
PD.lamp = (c, p, t) => { c.fillStyle = '#3f3f46'; c.fillRect(-1.5, -32, 3, 32); c.fillStyle = '#facc15'; c.shadowColor = '#facc15'; c.shadowBlur = 12; c.beginPath(); c.arc(0, -34, 4, 0, 7); c.fill(); c.shadowBlur = 0; };
PD.pillar = (c) => { c.fillStyle = '#e7e2d4'; c.fillRect(-7, -56, 14, 56); c.fillStyle = 'rgba(0,0,0,0.1)'; c.fillRect(2, -56, 5, 56); c.fillStyle = '#b08d45'; c.fillRect(-9, -60, 18, 5); c.fillRect(-9, -4, 18, 4); };
PD.hedge = (c) => { c.fillStyle = '#365e3c'; c.fillRect(-12, -12, 24, 12); };
PD.house = (c, p) => { const s = p.s || 1; c.scale(s, s); c.fillStyle = p.orth ? '#ece7da' : '#5a4a3a'; c.beginPath(); c.moveTo(-22, 0); c.lineTo(0, 11); c.lineTo(22, 0); c.lineTo(22, -26); c.lineTo(0, -15); c.lineTo(-22, -26); c.closePath(); c.fill(); c.fillStyle = p.orth ? '#b08d45' : '#7c2d12'; c.beginPath(); c.moveTo(-25, -26); c.lineTo(0, -48); c.lineTo(25, -26); c.lineTo(0, -13); c.closePath(); c.fill(); c.fillStyle = '#facc15'; c.globalAlpha = 0.7; c.fillRect(-12, -14, 5, 6); c.fillRect(8, -14, 5, 6); c.globalAlpha = 1; };
PD.minehead = (c) => { c.fillStyle = '#3f2e1e'; c.fillRect(-16, -30, 4, 30); c.fillRect(12, -30, 4, 30); c.fillRect(-18, -34, 36, 5); c.fillStyle = '#0a0a0a'; c.beginPath(); c.moveTo(-12, 0); c.lineTo(-12, -24); c.lineTo(12, -24); c.lineTo(12, 0); c.fill(); };
PD.bspire = (c, p, t) => { const al = A.world ? A.world.spireAlign(p.prov || A.G.map.id) : null; const col = { orth: '#ffcc00', drift: '#64748b', chitin: '#b45309', silent: '#1f2937' }[al] || '#3ad1ff'; c.fillStyle = '#3f3f46'; c.beginPath(); c.moveTo(-14, 0); c.lineTo(-5, -110); c.lineTo(5, -110); c.lineTo(14, 0); c.closePath(); c.fill(); c.fillStyle = '#a16207'; for (let k = 0; k < 5; k++) c.fillRect(-12 + k * 1.6, -20 - k * 20, 24 - k * 3.2, 3); c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 20; c.beginPath(); c.arc(0, -118, 7 + Math.sin(t * 3) * 1.5, 0, 7); c.fill(); c.shadowBlur = 0; c.strokeStyle = A.hexA(col.length === 7 ? col : '#3ad1ff', 0.5); c.lineWidth = 1.5; const r = ((t * 30) % 60); c.beginPath(); c.ellipse(0, -118, r, r * 0.5, 0, 0, 7); c.stroke(); };
PD.forge = (c, p, t) => { c.fillStyle = '#44403c'; c.fillRect(-18, -30, 36, 30); c.fillStyle = '#292524'; c.fillRect(-14, -48, 10, 20); c.fillStyle = '#f97316'; c.shadowColor = '#f97316'; c.shadowBlur = 18; c.fillRect(-10, -20, 20, 10 + Math.sin(t * 9) * 1); c.shadowBlur = 0; c.fillStyle = '#1c1917'; c.fillRect(6, -40, 14, 6); };
PD.crate = (c) => { c.fillStyle = '#7c5a2b'; c.fillRect(-9, -16, 18, 16); c.strokeStyle = '#3d2b14'; c.strokeRect(-9, -16, 18, 16); c.beginPath(); c.moveTo(-9, -16); c.lineTo(9, 0); c.stroke(); };
PD.barrel = (c) => { c.fillStyle = '#6b4a2b'; c.beginPath(); c.ellipse(0, -9, 7, 10, 0, 0, 7); c.fill(); c.fillStyle = '#a16207'; c.fillRect(-7, -14, 14, 2); c.fillRect(-7, -5, 14, 2); };
PD.dome = (c, p, t) => { const s = p.s || 1; c.scale(s, s); c.fillStyle = 'rgba(165,243,252,0.18)'; c.strokeStyle = 'rgba(201,161,74,0.9)'; c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, 40, 20, 0, Math.PI, 0); c.lineTo(40, 0); c.ellipse(0, 0, 40, 20, 0, 0, Math.PI); c.fill(); c.beginPath(); c.moveTo(-40, 0); c.quadraticCurveTo(-40, -60, 0, -64); c.quadraticCurveTo(40, -60, 40, 0); c.fill(); c.stroke(); for (let k = -2; k <= 2; k++) { c.beginPath(); c.moveTo(k * 16, Math.abs(k) * -2); c.quadraticCurveTo(k * 14, -50, 0, -64); c.stroke(); } c.fillStyle = '#4ade80'; for (let k = 0; k < 6; k++) { c.beginPath(); c.arc(-24 + k * 10, -8 - (k % 2) * 6, 4, 0, 7); c.fill(); } };
PD.stove = (c, p, t) => { c.fillStyle = '#57534e'; c.fillRect(-10, -14, 20, 14); c.fillStyle = '#f97316'; c.globalAlpha = 0.6 + Math.sin(t * 8) * 0.2; c.fillRect(-6, -8, 12, 4); c.globalAlpha = 1; };
PD.aquarium = (c, p, t) => { c.fillStyle = 'rgba(56,189,248,0.35)'; c.strokeStyle = '#c9a14a'; c.lineWidth = 2; c.fillRect(-16, -24, 32, 22); c.strokeRect(-16, -24, 32, 22); const n = (A.S.aquarium || []).length; for (let k = 0; k < Math.min(6, n); k++) { c.fillStyle = ['#e0f2fe', '#fde68a', '#f0abfc', '#c7d2fe'][k % 4]; c.beginPath(); c.ellipse(-10 + ((t * 8 + k * 9) % 22), -16 + (k % 3) * 5, 3, 1.6, 0, 0, 7); c.fill(); } };
PD.alembic = (c, p, t) => { c.fillStyle = 'rgba(165,243,252,0.5)'; c.beginPath(); c.arc(0, -14, 8, 0, 7); c.fill(); c.strokeStyle = '#c9a14a'; c.lineWidth = 1.5; c.beginPath(); c.ellipse(0, -14, 12, 4, t, 0, 7); c.stroke(); c.beginPath(); c.moveTo(4, -21); c.lineTo(14, -28); c.stroke(); };
PD.fence = (c) => { c.strokeStyle = '#6b4a2b'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-60, 0); c.lineTo(0, -30); c.lineTo(60, 0); c.moveTo(-60, -8); c.lineTo(0, -38); c.lineTo(60, -8); c.stroke(); };
PD.board = (c) => { c.fillStyle = '#5b4636'; c.fillRect(-1.5, -26, 3, 26); c.fillStyle = '#a16207'; c.fillRect(-12, -34, 24, 14); c.fillStyle = '#fef3c7'; c.fillRect(-9, -31, 7, 8); c.fillRect(1, -31, 7, 6); };
PD.chest_big = (c) => { c.fillStyle = '#7c4a1e'; c.fillRect(-12, -14, 24, 14); c.fillStyle = '#facc15'; c.fillRect(-12, -10, 24, 2); c.fillRect(-2, -12, 4, 5); };
PD.gate = (c, p, t) => { const col = p.spire ? '#a78bfa' : p.arena ? '#fb923c' : '#38bdf8'; c.fillStyle = '#3f3f46'; c.fillRect(-20, -54, 6, 54); c.fillRect(14, -54, 6, 54); c.fillRect(-22, -58, 44, 6); c.fillStyle = A.hexA(col, 0.25 + Math.sin(t * 2) * 0.08); c.beginPath(); c.ellipse(0, -28, 13, 24, 0, 0, 7); c.fill(); c.strokeStyle = col; c.lineWidth = 2; c.stroke(); };
PD.banner = (c, p, t) => { c.fillStyle = '#3f3f46'; c.fillRect(-1, -46, 2, 46); c.fillStyle = '#7c2d12'; c.beginPath(); c.moveTo(1, -46); c.lineTo(16 + Math.sin(t * 2) * 2, -42); c.lineTo(14, -28); c.lineTo(1, -30); c.fill(); };
PD.wardrobe = (c) => { c.fillStyle = '#4c1d95'; c.fillRect(-10, -34, 20, 34); c.fillStyle = '#facc15'; c.fillRect(-1, -20, 2, 4); };
PD.tent = (c, p) => { if (p.need && !A.econ2?.bmahOpen()) return; c.fillStyle = p.need ? '#1f2937' : '#7c5a2b'; c.beginPath(); c.moveTo(-22, 0); c.lineTo(0, -30); c.lineTo(22, 0); c.closePath(); c.fill(); c.fillStyle = 'rgba(0,0,0,0.4)'; c.beginPath(); c.moveTo(-5, 0); c.lineTo(0, -18); c.lineTo(5, 0); c.fill(); };
PD.campfire = (c, p, t) => { c.fillStyle = '#3f2e1e'; c.fillRect(-9, -3, 18, 3); for (let k = 0; k < 3; k++) { c.fillStyle = ['#f97316', '#facc15', '#fb923c'][k]; c.beginPath(); c.moveTo(-6 + k * 4, -2); c.quadraticCurveTo(-4 + k * 4 + Math.sin(t * 10 + k) * 2, -16 - Math.sin(t * 7 + k) * 4, -2 + k * 4, -2); c.fill(); } };
PD.pew = (c) => { c.fillStyle = '#7c4a1e'; c.fillRect(-22, -10, 44, 5); c.fillRect(-22, -18, 44, 3); };
PD.baffle = (c, p) => { const cracked = A.G.bossPhase3; c.fillStyle = cracked ? '#57534e' : '#d6d3d1'; c.fillRect(-10, -60 + WH * 0, 20, 60); c.fillStyle = '#a8a29e'; for (let k = 0; k < 6; k++) c.fillRect(-10, -56 + k * 9, 20, 3); if (cracked) { c.strokeStyle = '#1c1917'; c.beginPath(); c.moveTo(-6, -50); c.lineTo(3, -30); c.lineTo(-4, -10); c.stroke(); } };
PD.confession = (c) => { c.fillStyle = '#7c4a1e'; c.fillRect(-12, -36, 24, 36); c.fillStyle = '#c9a14a'; c.beginPath(); c.arc(0, -36, 12, Math.PI, 0); c.fill(); c.strokeStyle = '#c9a14a'; c.beginPath(); c.moveTo(10, -28); c.quadraticCurveTo(18, -28, 18, -12); c.stroke(); };
PD.bowl = (c) => { c.fillStyle = '#b08d45'; c.beginPath(); c.ellipse(0, -6, 10, 4, 0, 0, 7); c.fill(); c.fillStyle = '#6b7280'; for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(-6 + k * 3, -8, 1.5, 0, 7); c.fill(); } };
PD.hanged = (c, p, t) => { c.strokeStyle = '#a8a29e'; c.beginPath(); c.moveTo(0, -70); c.lineTo(0, -46); c.stroke(); c.save(); c.translate(0, -2); c.rotate(Math.sin(t * 0.8) * 0.05); A.drawHuman(c, { outfit: '#1f2937', trim: '#b08d45', hair: '#57534e' }, { face: 1 }); c.restore(); };
PD.tuning_chair = (c) => { c.fillStyle = '#52525b'; c.fillRect(-8, -20, 16, 20); c.strokeStyle = '#c9a14a'; c.lineWidth = 2; c.beginPath(); c.moveTo(-10, -30); c.lineTo(-10, -44); c.moveTo(-13, -44); c.lineTo(-13, -36); c.moveTo(10, -30); c.lineTo(10, -44); c.moveTo(13, -44); c.lineTo(13, -36); c.stroke(); c.fillStyle = 'rgba(127,29,29,0.5)'; c.beginPath(); c.ellipse(4, -1, 8, 3, 0, 0, 7); c.fill(); };
PD.organ = (c, p, t) => { c.fillStyle = '#7c4a1e'; c.fillRect(-60, -40, 120, 40); for (let k = -12; k <= 12; k++) { const h = 50 + Math.abs(k) * -2 + 40; c.fillStyle = k % 2 ? '#ca8a04' : '#a16207'; c.fillRect(k * 4.6 - 2, -40 - h, 4, h); } };
PD.coffin = (c, p, t) => { c.fillStyle = 'rgba(165,243,252,0.35)'; c.strokeStyle = '#c9a14a'; c.fillRect(-6, -34, 12, 34); c.strokeRect(-6, -34, 12, 34); c.fillStyle = 'rgba(241,245,249,0.6)'; c.fillRect(-3, -30, 6, 26); c.strokeStyle = '#b08d45'; c.beginPath(); c.moveTo(0, -34); c.lineTo(0, -70); c.stroke(); };
PD.hammer = (c, p, t) => { const lift = A.G.purgeWarn ? Math.min(1, A.G.purgeWarn) : 0; c.fillStyle = '#44403c'; c.fillRect(-4, -90, 8, 90); c.save(); c.translate(0, -90); c.rotate(-lift * 0.9); c.fillStyle = '#b8860b'; c.fillRect(-4, -4, 40, 8); c.fillRect(32, -14, 14, 28); c.restore(); };
PD.grandbell = (c, p, t) => { const s = p.s || 1; c.scale(s, s); c.fillStyle = '#b8860b'; c.beginPath(); c.moveTo(-38, 0); c.quadraticCurveTo(-36, -80, 0, -86); c.quadraticCurveTo(36, -80, 38, 0); c.closePath(); c.fill(); c.strokeStyle = '#78350f'; c.lineWidth = 3; c.stroke(); };
PD.beam = (c) => { c.fillStyle = '#5b4636'; c.fillRect(-14, -36, 4, 36); c.fillRect(10, -36, 4, 36); c.fillRect(-16, -38, 32, 4); };
A.PDRAW = PD;
// pixel prop sprites (assets/prop/<type>_<v>.webp) override the vector props above; drawn at 2x, bottom-centre anchored
const PSPR = {};
const propSprites = (type) => { let a = PSPR[type]; if (a === undefined) { a = []; for (const pre of ['_h', '_']) { for (let v = 0; v < 6; v++) { const src = A.ASSETS && A.ASSETS['prop_' + type + pre + v]; if (!src) break; const im = new Image(); im.src = src; im.hd = pre === '_h'; a.push(im); } if (a.length) break; } PSPR[type] = a; } return a; };
const SWAY = { tree: 0.025, bamboo: 0.06, reed: 0.09, banner: 0.05, fern: 0.05, thorn: 0.02 };
const TUFT = { camp: ['#5d7a45', '#7c9a5a', 0.3], groves: ['#3f6b4f', '#5f8c66', 0.45], steppes: ['#9a7c3f', '#b8954f', 0.35], colosseum: ['#8c7a4a', '#a8935c', 0.15], peaks: ['#6b7a8c', '#8fa0b4', 0.12] };
A.drawPropSprite = (c, p, t) => {
  const a = propSprites(p.type); if (!a.length) return false; const im = a[Math.floor((p.seed || 0) * 997) % a.length]; if (!im.complete || !im.naturalWidth) return true;
  const ps = im.hd ? 0.5 : 2, w = im.naturalWidth * ps, h = im.naturalHeight * ps, flip = ((p.seed || 0) * 7919 % 1) > 0.5 ? -1 : 1;
  c.imageSmoothingEnabled = !im.hd;
  if (p.type === 'gear') { c.save(); c.translate(0, -h / 2); c.rotate(t * 0.5 + (p.seed || 0) * 6); c.drawImage(im, -w / 2, -h / 2, w, h); c.restore(); }
  else {
    const sw = SWAY[p.type] ? Math.sin(t * 1.4 + (p.seed || 0) * 9) * SWAY[p.type] : 0;
    c.save(); c.transform(flip, 0, sw, 1, 0, 0);
    if (p.type === 'crystal') { c.shadowColor = '#7dd3fc'; c.shadowBlur = 10 + Math.sin(t * 2 + (p.seed || 0) * 9) * 5; }
    c.drawImage(im, -w / 2, -h, w, h); c.restore();
    if (p.type === 'lamp' || p.type === 'pipe' && 0) { c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(0, -h + 10, 1, 0, -h + 10, 26); g.addColorStop(0, 'rgba(253,224,138,0.55)'); g.addColorStop(1, 'rgba(253,224,138,0)'); c.fillStyle = g; c.fillRect(-26, -h - 16, 52, 52); c.globalCompositeOperation = 'source-over'; }
  }
  c.imageSmoothingEnabled = true; return true;
};

// ------------------------------------------------------------------ object visuals (interactables)
const OD = {};
OD.monolith = (c, o, t) => { c.fillStyle = '#334155'; c.beginPath(); c.moveTo(-9, 0); c.lineTo(-6, -64); c.lineTo(0, -72); c.lineTo(6, -64); c.lineTo(9, 0); c.closePath(); c.fill(); c.fillStyle = '#3ad1ff'; c.shadowColor = '#3ad1ff'; c.shadowBlur = 16; for (let k = 0; k < 4; k++) c.fillRect(-2, -58 + k * 12, 4, 6); c.shadowBlur = 0; c.strokeStyle = 'rgba(58,209,255,0.5)'; c.beginPath(); c.ellipse(0, -36, 18, 6, 0, t % 6.28, (t % 6.28) + 4); c.stroke(); };
OD.plant = (c, o, t) => { const P = A.PLANTS[o.plant]; if (o.cd > 0) { c.globalAlpha = 0.25; } const col = A.ELC[P.el]; c.shadowColor = col; c.shadowBlur = 8; c.font = '20px serif'; c.textAlign = 'center'; c.fillText(P.icon, 0, -6 + Math.sin(t * 2 + o.x) * 1.5); c.shadowBlur = 0; c.globalAlpha = 1; };
OD.ore = (c, o, t) => { if (o.cd > 0) c.globalAlpha = 0.3; c.fillStyle = '#4b5563'; c.beginPath(); c.moveTo(-12, 0); c.lineTo(-8, -14); c.lineTo(4, -18); c.lineTo(12, -6); c.lineTo(10, 0); c.fill(); const d = A.ITEMS[o.ore]; const col = d ? A.RARITY[d.rarity].c : '#93c5fd'; c.fillStyle = col; c.shadowColor = col; c.shadowBlur = 10; [[-4, -12], [3, -14], [6, -7]].forEach(([x, y]) => { c.beginPath(); c.moveTo(x - 2, y + 3); c.lineTo(x, y - 4); c.lineTo(x + 2, y + 3); c.fill(); }); c.shadowBlur = 0; c.globalAlpha = 1; };
OD.fish = (c, o, t) => { c.strokeStyle = 'rgba(186,230,253,0.65)'; c.lineWidth = 1.2; for (let k = 0; k < 3; k++) { const r = ((t * 10 + k * 7) % 21); c.globalAlpha = 1 - r / 21; c.beginPath(); c.ellipse(14, 6, r, r * 0.5, 0, 0, 7); c.stroke(); } c.globalAlpha = 1; c.fillStyle = '#e0f2fe'; c.font = '12px serif'; c.textAlign = 'center'; c.fillText('🎣', 0, -4); };
OD.npc = (c, o, t) => { const N = A.NPCS[o.npc]; if (!N) return; A.drawHuman(c, N.look, { walk: t, face: o.face || -1 }); };
OD.station = (c, o, t) => { if (o.need === 'bmah' && !(A.econ2 && A.econ2.bmahOpen())) return; c.fillStyle = A.hexA('#ffcc00', 0.25 + Math.sin(t * 3) * 0.1); c.beginPath(); c.ellipse(0, 0, 12, 6, 0, 0, 7); c.fill(); };
OD.chest = (c, o) => { c.fillStyle = o.opened ? '#3f2e1e' : '#92400e'; c.fillRect(-10, -12, 20, 12); c.fillStyle = '#facc15'; c.fillRect(-10, -9, 20, 2); if (!o.opened) { c.shadowColor = '#facc15'; c.shadowBlur = 12; c.fillRect(-2, -11, 4, 4); c.shadowBlur = 0; } };
OD.lore = (c, o, t) => { if (o.read && !o.give) return; c.fillStyle = '#fef3c7'; c.shadowColor = '#facc15'; c.shadowBlur = 10; c.fillRect(-5, -14 + Math.sin(t * 3) * 1.5, 10, 7); c.shadowBlur = 0; };
OD.pitcher = (c, o, t) => { const lv = (A.G.pitchers || [0, 0, 0])[o.idx]; c.fillStyle = '#9a3412'; c.beginPath(); c.moveTo(-8, 0); c.quadraticCurveTo(-12, -14, -5, -22); c.lineTo(5, -22); c.quadraticCurveTo(12, -14, 8, 0); c.closePath(); c.fill(); c.fillStyle = '#3ad1ff'; c.fillRect(-6, -4 - lv * 5, 12, 2); c.fillStyle = '#fff'; c.font = '9px sans-serif'; c.textAlign = 'center'; c.fillText(['ต่ำ', 'กลาง', 'สูง', 'สุด'][lv] || '', 0, -26); };
OD.door = (c, o) => { if (A.G.doorOpen && A.G.doorOpen[o.door]) return; c.fillStyle = '#78350f'; c.fillRect(-14, -46, 28, 46); c.strokeStyle = '#facc15'; c.strokeRect(-14, -46, 28, 46); c.fillStyle = '#facc15'; c.beginPath(); c.arc(0, -24, 5, 0, 7); c.fill(); };
OD.lift = (c, o, t) => { c.fillStyle = '#a16207'; c.fillRect(-14, -4, 28, 4); c.strokeStyle = '#78350f'; c.lineWidth = 2; c.beginPath(); c.moveTo(-12, -4); c.lineTo(-12, -60); c.moveTo(12, -4); c.lineTo(12, -60); c.stroke(); const open = A.dungeon && A.dungeon.liftOpen(o); c.fillStyle = open ? '#4ade80' : '#ef4444'; c.beginPath(); c.arc(0, -52, 3, 0, 7); c.fill(); };
OD.mirror = (c, o) => { const mi = A.G.map.mirror.mirrors[o.idx]; c.strokeStyle = '#facc15'; c.lineWidth = 4; c.beginPath(); if (mi.s === '/') { c.moveTo(-10, 5); c.lineTo(10, -25); } else { c.moveTo(-10, -25); c.lineTo(10, 5); } c.stroke(); };
OD.emitter = (c, o, t) => { c.fillStyle = '#334155'; c.fillRect(-8, -18, 16, 18); c.fillStyle = '#3aa8ff'; c.beginPath(); c.arc(0, -12, 4 + Math.sin(t * 9), 0, 7); c.fill(); };
OD.filterobj = (c, o, t) => { c.fillStyle = 'rgba(255,122,61,0.35)'; c.fillRect(-10, -30, 20, 30); c.strokeStyle = '#ff7a3d'; c.strokeRect(-10, -30, 20, 30); };
OD.rlock = (c, o, t) => { const ok = A.G.map.mirror && A.G.map.mirror.solved; c.fillStyle = ok ? '#4ade80' : '#ff7a3d'; c.shadowColor = c.fillStyle; c.shadowBlur = 14; c.beginPath(); c.moveTo(0, -30); c.lineTo(8, -14); c.lineTo(0, 0); c.lineTo(-8, -14); c.fill(); c.shadowBlur = 0; };
OD.fork3 = (c, o, t) => { const hit = (A.G.triTone || []).includes(o.idx); c.strokeStyle = hit ? '#facc15' : '#a16207'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -20); c.moveTo(-5, -40); c.lineTo(-5, -20); c.lineTo(5, -20); c.lineTo(5, -40); c.stroke(); };
OD.bigfork = (c, o, t) => { if (o.used) return; c.strokeStyle = '#facc15'; c.lineWidth = 4; c.save(); c.rotate(1.2); c.beginPath(); c.moveTo(-20, 0); c.lineTo(10, 0); c.moveTo(10, -6); c.lineTo(28, -6); c.moveTo(10, 6); c.lineTo(28, 6); c.moveTo(10, -6); c.lineTo(10, 6); c.stroke(); c.restore(); };
OD.winch = (c) => { c.fillStyle = '#57534e'; c.fillRect(-10, -18, 20, 18); c.strokeStyle = '#c9a14a'; c.lineWidth = 2; c.beginPath(); c.arc(0, -18, 7, 0, 7); c.stroke(); };
OD.pitchnode = (c, o, t) => { c.fillStyle = '#a5b4fc'; c.shadowColor = '#a5b4fc'; c.shadowBlur = 12 + Math.sin(t * 6) * 4; c.beginPath(); c.moveTo(0, -30); c.lineTo(7, -12); c.lineTo(0, 0); c.lineTo(-7, -12); c.fill(); c.shadowBlur = 0; };
OD.wildfam = (c, o, t) => { if (o.tamed) return; A.drawFam(c, o.fam, t, false); };
OD.altar = (c, o, t) => { c.fillStyle = '#334155'; c.fillRect(-16, -14, 32, 14); c.fillStyle = '#facc15'; c.shadowColor = '#facc15'; c.shadowBlur = 16; c.beginPath(); c.arc(0, -22, 5 + Math.sin(t * 3), 0, 7); c.fill(); c.shadowBlur = 0; };
OD.spire = () => {};
A.ODRAW = OD;

// ------------------------------------------------------------------ minimap
R.miniReset = () => { miniBase = null; };
function buildMini(m) {
  const c = document.createElement('canvas'); c.width = m.w; c.height = m.h; const g = c.getContext('2d'); const B = A.BIOMES[m.biome];
  const img = g.createImageData(m.w, m.h);
  const hx = (h) => { const n = parseInt(h.replace('#', '').slice(0, 6), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const cols = {}; [[T.G, B.g[0]], [T.G2, B.g[1]], [T.PATH, B.p], [T.WATER, B.w], [T.DEEP, B.deep || '#0f3d5a'], [T.BOG, B.bog || '#c2410c'], [T.BASALT, '#3a3a40'], [T.WALL, B.wall[1]], [T.VOID, '#05060a'], [T.FLOOR, B.floor], [T.BRIDGE, '#8a6a3a'], [T.HOLLOW, B.wall[1]], [T.CARPET, '#8b1e2b'], [T.METAL, '#4a4036'], [T.PLATE, '#8a6a25']].forEach(([k, v]) => (cols[k] = hx(v)));
  for (let i = 0; i < m.w * m.h; i++) { const [r, gg, b] = cols[m.t[i]] || [0, 0, 0]; const f = m.t[i] === T.WALL ? 0.6 : 1; img.data[i * 4] = r * f; img.data[i * 4 + 1] = gg * f; img.data[i * 4 + 2] = b * f; img.data[i * 4 + 3] = 255; }
  g.putImageData(img, 0, 0); return c;
}
R.drawMini = () => {
  const G = A.G, m = G.map; if (!m) return;
  if (!miniBase || miniMapId !== m.id) { miniBase = buildMini(m); miniMapId = m.id; }
  const S = 176, P = G.P, view = 40, sc = S / view;
  mctx.save(); mctx.clearRect(0, 0, S, S); mctx.fillStyle = '#05070c'; mctx.fillRect(0, 0, S, S);
  mctx.translate(S / 2, S / 2); mctx.rotate(Math.PI / 4); mctx.scale(sc * 0.72, sc * 0.72); mctx.translate(-P.x, -P.y);
  mctx.imageSmoothingEnabled = false; mctx.drawImage(miniBase, 0, 0);
  const dot = (x, y, col, r) => { mctx.fillStyle = col; mctx.beginPath(); mctx.arc(x, y, r, 0, 7); mctx.fill(); };
  m.portals.forEach((p) => dot(p.x, p.y, '#a78bfa', 1.2));
  m.objs.forEach((o) => { if (o.kind === 'monolith') dot(o.x, o.y, '#3ad1ff', 1.3); else if (o.kind === 'npc' && !A.objHidden(o)) dot(o.x, o.y, '#facc15', 0.9); else if (o.kind === 'spire') dot(o.x, o.y, '#fb923c', 1.2); else if (o.kind === 'station') dot(o.x, o.y, '#fde68a', 0.6); });
  G.ents.forEach((e) => { if (e.type === 'mon' && !e.dead && (!e.def.invis || e.revealed > 0)) dot(e.x, e.y, e.def.boss ? '#f43f5e' : '#ef4444', e.def.boss ? 1.4 : 0.7); else if (e.type === 'remote') dot(e.x, e.y, '#4ade80', 0.9); });
  (G.navTarget ? [G.navTarget] : []).forEach((n) => { mctx.strokeStyle = '#facc15'; mctx.lineWidth = 0.3; mctx.beginPath(); mctx.arc(n.x, n.y, 1.6, 0, 7); mctx.stroke(); });
  mctx.restore();
  mctx.fillStyle = '#fff'; mctx.beginPath(); mctx.moveTo(S / 2, S / 2 - 5); mctx.lineTo(S / 2 + 4, S / 2 + 4); mctx.lineTo(S / 2 - 4, S / 2 + 4); mctx.fill();
};

// ------------------------------------------------------------------ FX api
const F = R.fx;
A.fx = {
  part(x, y, o) { if (F.parts.length > 700) F.parts.shift(); F.parts.push(Object.assign({ x, y, z: 10, vx: 0, vy: 0, vz: 0, life: 0.6, t: 0, col: '#fff', s: 2, g: 0 }, o)); },
  burst(x, y, col, n = 14, sp = 2.5, o = {}) { const k = A.S.settings.fxAlpha; for (let i = 0; i < n * k; i++) { const a = Math.random() * 6.28, v = sp * (0.4 + Math.random()); this.part(x, y, Object.assign({ vx: Math.cos(a) * v, vy: Math.sin(a) * v, vz: 20 + Math.random() * 40, g: 80, col, life: 0.5 + Math.random() * 0.4, s: 1.5 + Math.random() * 2 }, o)); } },
  ring(x, y, r1, col, dur = 0.5, o = {}) { F.rings.push(Object.assign({ x, y, r0: 0.2, r1, col, t: 0, dur, w: 3 }, o)); },
  num(x, y, txt, col = '#fff', o = {}) { if (!A.S.settings.showDmg && !o.force) return; F.nums.push(Object.assign({ x: x + (Math.random() - 0.5) * 0.5, y, txt: String(txt), col, t: 0, dur: 0.95, z: 40 }, o)); },
  tele(o) { const t = Object.assign({ t: 0, col: '#ff7a3d' }, o); F.teles.push(t); return t; },
  beam(x1, y1, x2, y2, col, dur = 0.25, w = 4) { F.beams.push({ x1, y1, x2, y2, col, t: 0, dur, w }); },
  pillar(x, y, col, dur = 6) { F.pillars.push({ x, y, col, t: 0, dur }); },
  bubble(ent, txt, dur = 3.2) { F.bubbles = F.bubbles.filter((b) => b.ent !== ent); F.bubbles.push({ ent, txt, t: 0, dur }); },
  flash(col = '#fff', a = 0.5) { if (!A.S.settings.flash) return; F.flash = a; F.flashCol = col; },
  shake(n = 6) { R.cam.shake = Math.max(R.cam.shake, n * A.S.settings.shake); if (n >= 6 && A.S.settings.shake) { const st = A.$('stage'); st.classList.remove('shake'); void st.offsetWidth; st.classList.add('shake'); } }
};

// ------------------------------------------------------------------ main draw
let lastT = 0;
R.draw = (dt) => {
  const G = A.G, m = G.map; if (!m) return;
  const t = (lastT += dt), W = R.W, H = R.H, z = R.zoom, P = G.P;
  if (tileBiome !== m.biome || !tiles || (!tiles.tex && A.texImg(m.biome))) { tiles = buildTiles(m.biome); tileBiome = m.biome; }
  const tv = (tt, i, x, y) => { const a = tiles[tt]; return a.length === 16 ? a[(x & 3) | ((y & 3) << 2)] : a[m.v[i] & 3]; };
  // camera
  const [ppx, ppy] = A.isoPx(P.x, P.y);
  R.cam.px = A.lerp(R.cam.px || ppx, ppx, Math.min(1, dt * 8)); R.cam.py = A.lerp(R.cam.py || ppy, ppy - 20, Math.min(1, dt * 8));
  let sx = 0, sy = 0; if (R.cam.shake > 0) { sx = (Math.random() - 0.5) * R.cam.shake; sy = (Math.random() - 0.5) * R.cam.shake; R.cam.shake = Math.max(0, R.cam.shake - dt * 30); }
  ctx.setTransform(R.dpr, 0, 0, R.dpr, 0, 0);
  const B = A.BIOMES[m.biome]; const sky = A.world ? A.world.skyColors(B) : B.sky;
  const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, sky[0]); gr.addColorStop(1, sky[1]); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  if (A.world) A.world.drawSkyFx(ctx, W, H, t);
  ctx.setTransform(R.dpr * z, 0, 0, R.dpr * z, R.dpr * (W / 2 - R.cam.px * z + sx), R.dpr * (H / 2 - R.cam.py * z + sy));
  // visible tile bounds
  const cs = [[0, 0], [W, 0], [0, H], [W, H]].map(([a, b]) => R.toWorld(a, b));
  const x0 = Math.max(0, Math.floor(Math.min(...cs.map((c) => c[0]))) - 2), x1 = Math.min(m.w - 1, Math.ceil(Math.max(...cs.map((c) => c[0]))) + 3);
  const y0 = Math.max(0, Math.floor(Math.min(...cs.map((c) => c[1]))) - 2), y1 = Math.min(m.h - 1, Math.ceil(Math.max(...cs.map((c) => c[1]))) + 3);
  const draws = [];
  const bridgesOpen = A.world && A.world.bridgesOpen(m);
  // floor pass
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const i = y * m.w + x, tt = m.t[i];
    const px = (x - y) * HW, py = (x + y) * HH;
    if (px < R.cam.px - W / z / 2 - 70 || px > R.cam.px + W / z / 2 + 70 || py < R.cam.py - H / z / 2 - 80 || py > R.cam.py + H / z / 2 + 40) continue;
    if (tt === T.WALL || tt === T.HOLLOW) { draws.push({ d: x + y + 1, k: 0, x, y, tt, px, py, v: m.v[i], img: tv(tt, i, x, y) }); continue; }
    if (tt === T.VOID) { if ((m.flag[i] & 1) && bridgesOpen) { ctx.globalAlpha = 0.55 + Math.sin(t * 4 + x) * 0.15; ctx.fillStyle = '#7dd3fc'; diamond(ctx, px - HW, py, 64, 32); ctx.fill(); ctx.globalAlpha = 1; } continue; }
    if ((m.flag[i] & 4) && A.world && !A.world.platformUp(m, x, y)) { ctx.globalAlpha = 0.25; ctx.drawImage(tv(tt, i, x, y), px - HW, py + 10); ctx.globalAlpha = 1; continue; }
    ctx.drawImage(tv(tt, i, x, y), px - HW, py);
    if (tiles.edgeGrass && (tt === T.PATH || tt === T.WATER || tt === T.FLOOR && m.biome === 'camp')) {
      const isG = (nx, ny) => { if (nx < 0 || ny < 0 || nx >= m.w || ny >= m.h) return false; const n = m.t[ny * m.w + nx]; return n === T.G || n === T.G2 || (tt === T.WATER && (n === T.PATH || n === T.FLOOR)); };
      const set = tt === T.WATER ? tiles.edgeFoam : tiles.edgeGrass, vv = (x * 7 + y * 3) & 3;
      if (isG(x, y - 1)) ctx.drawImage(set[0][vv], px - HW, py); if (isG(x + 1, y)) ctx.drawImage(set[1][vv], px - HW, py);
      if (isG(x, y + 1)) ctx.drawImage(set[2][vv], px - HW, py); if (isG(x - 1, y)) ctx.drawImage(set[3][vv], px - HW, py);
    }
    if (tt === T.WATER || tt === T.DEEP) { // drifting glints + expanding ripple rings
      ctx.strokeStyle = 'rgba(255,255,255,0.16)'; ctx.lineWidth = 1; const o = Math.sin(t * 2 + x * 0.7 + y * 0.4) * 6; ctx.beginPath(); ctx.moveTo(px - 10 + o, py + 14); ctx.lineTo(px + 4 + o, py + 14); ctx.stroke();
      const h1 = A.hash2(x, y, 7); if (h1 < 0.45) { const ph = (t * 0.45 + h1 * 9) % 1, rx = px + (A.hash2(x, y, 8) - 0.5) * 30, ry = py + 16 + (A.hash2(x, y, 9) - 0.5) * 10; ctx.strokeStyle = `rgba(220,245,255,${0.42 * (1 - ph)})`; ctx.beginPath(); ctx.ellipse(rx, ry, 2 + ph * 11, 1 + ph * 5.5, 0, 0, 7); ctx.stroke(); if (ph > 0.25) { ctx.strokeStyle = `rgba(220,245,255,${0.25 * (1 - ph)})`; ctx.beginPath(); ctx.ellipse(rx, ry, 1 + (ph - 0.25) * 9, 0.5 + (ph - 0.25) * 4.5, 0, 0, 7); ctx.stroke(); } }
      const sp = Math.sin(t * 3.1 + A.hash2(x, y, 10) * 40); if (sp > 0.93) { ctx.fillStyle = `rgba(255,255,255,${(sp - 0.93) * 10})`; ctx.fillRect(px + (A.hash2(x, y, 11) - 0.5) * 34, py + 10 + A.hash2(x, y, 12) * 12, 2, 1); }
    }
    else if ((tt === T.G || tt === T.G2) && TUFT[m.biome]) { // swaying grass tufts
      const hh = A.hash2(x, y, 13); if (hh < TUFT[m.biome][2]) { const n = 1 + ((hh * 97) | 0) % 2; for (let k = 0; k < n; k++) { const tx = px + (A.hash2(x, y, 14 + k) - 0.5) * 34, ty = py + 9 + A.hash2(x, y, 16 + k) * 14, sw = Math.sin(t * 1.8 + tx * 0.05) * 1.6;
        for (let b = -2; b <= 2; b++) { ctx.strokeStyle = b & 1 ? TUFT[m.biome][0] : TUFT[m.biome][1]; ctx.lineWidth = 1.3; ctx.beginPath(); ctx.moveTo(tx + b * 1.6, ty); ctx.quadraticCurveTo(tx + b * 2.2 + sw * 0.5, ty - 4, tx + b * 3 + sw, ty - 6 - (2 - Math.abs(b)) * 1.6); ctx.stroke(); } } }
    }
    else if (tt === T.BOG) { const ph = (t * 1.5 + A.hash2(x, y, 1) * 6) % 1; ctx.fillStyle = `rgba(255,200,120,${0.5 - ph * 0.5})`; ctx.beginPath(); ctx.arc(px + (A.hash2(x, y, 2) - 0.5) * 30, py + 16 - ph * 6, 2 + ph * 3, 0, 7); ctx.fill(); }
    const fl = m.flag[i];
    if (fl & 2) { const vent = A.world ? A.world.ventState(m, x, y) : 0; ctx.fillStyle = vent > 0.6 ? 'rgba(255,255,255,0.7)' : vent > 0 ? 'rgba(255,160,60,0.6)' : 'rgba(80,40,20,0.5)'; ctx.beginPath(); ctx.ellipse(px, py + 16, 9, 4.5, 0, 0, 7); ctx.fill(); if (vent > 0.6) draws.push({ d: x + y + 1, k: 9, px, py, h: vent }); }
    if (fl & 32) { ctx.fillStyle = '#bae6fd'; ctx.globalAlpha = 0.85; ctx.beginPath(); ctx.moveTo(px, py + 4); ctx.lineTo(px + 7, py + 16); ctx.lineTo(px, py + 26); ctx.lineTo(px - 7, py + 16); ctx.fill(); ctx.globalAlpha = 1; }
    if ((fl & 16) && A.world && A.world.ebbTide()) { ctx.fillStyle = '#d6c7a1'; ctx.fillRect(px - 8, py + 12, 16, 3); }
    if ((fl & 8) && G.safeGlow) { ctx.fillStyle = `rgba(58,209,255,${0.25 + Math.sin(t * 5) * 0.12})`; diamond(ctx, px - HW + 4, py + 2, 56, 28); ctx.fill(); }
    if (G.dissolved && G.dissolved[i]) { ctx.fillStyle = 'rgba(0,0,0,0.85)'; diamond(ctx, px - HW, py, 64, 32); ctx.fill(); }
  }
  // silence zones overlay
  (m.silentZones || []).forEach(([sx2, sy2, r]) => { const [px, py] = A.isoPx(sx2, sy2); ctx.fillStyle = 'rgba(10,10,20,0.35)'; ctx.beginPath(); ctx.ellipse(px, py, r * HW * 1.4, r * HH * 1.4, 0, 0, 7); ctx.fill(); });
  // telegraphs on floor
  F.teles.forEach((tl) => drawTele(tl));
  // portals
  m.portals.forEach((p) => { const [px, py] = A.isoPx(p.x, p.y); ctx.strokeStyle = `rgba(167,139,250,${0.6 + Math.sin(t * 4) * 0.3})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(px, py, 22, 11, 0, 0, 7); ctx.stroke(); ctx.fillStyle = 'rgba(167,139,250,0.18)'; ctx.fill(); });
  // drawables
  m.props.forEach((p) => { if (p.x < x0 - 2 || p.x > x1 + 2 || p.y < y0 - 2 || p.y > y1 + 2) return; draws.push({ d: p.x + p.y + (p.onWall ? 1 : 0), k: 1, p }); });
  m.objs.forEach((o) => { if (o.x < x0 - 2 || o.x > x1 + 2 || o.y < y0 - 2 || o.y > y1 + 2 || A.objHidden(o)) return; draws.push({ d: o.x + o.y, k: 2, o }); });
  G.ents.forEach((e) => { if (e.x < x0 - 3 || e.x > x1 + 3 || e.y < y0 - 3 || e.y > y1 + 3) return; draws.push({ d: e.x + e.y, k: 3, e }); });
  G.loot.forEach((l) => draws.push({ d: l.x + l.y - 0.01, k: 4, l }));
  G.projs.forEach((p) => draws.push({ d: p.x + p.y + 0.1, k: 5, p }));
  draws.push({ d: P.x + P.y, k: 3, e: P });
  draws.sort((a, b) => a.d - b.d);
  for (const dr of draws) {
    if (dr.k === 0) { ctx.drawImage(dr.img, dr.px - HW, dr.py - WH); if (dr.tt === T.HOLLOW && G.revealHollow > 0) { ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2; diamond(ctx, dr.px - HW, dr.py - WH, 64, 32); ctx.stroke(); } continue; }
    if (dr.k === 9) { ctx.fillStyle = 'rgba(240,250,255,0.55)'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(dr.px + Math.sin(t * 9 + k) * 4, dr.py + 10 - k * 18 * dr.h, 8 + k * 2, 10, 0, 0, 7); ctx.fill(); } continue; }
    if (dr.k === 1) { const [px, py] = A.isoPx(dr.p.x, dr.p.y); const f = PD[dr.p.type]; if (!f) continue; ctx.save(); ctx.translate(px, py); if (dr.p.s && dr.p.type !== 'house' && dr.p.type !== 'dome' && dr.p.type !== 'grandbell') ctx.scale(dr.p.s, dr.p.s); if (!dr.p.onWall) { ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(0, 0, 14, 6, 0, 0, 7); ctx.fill(); } if (!A.drawPropSprite(ctx, dr.p, t)) f(ctx, dr.p, t); ctx.restore(); continue; }
    if (dr.k === 2) { const [px, py] = A.isoPx(dr.o.x, dr.o.y); const f = OD[dr.o.kind]; if (!f) continue; ctx.save(); ctx.translate(px, py); f(ctx, dr.o, t); ctx.restore(); continue; }
    if (dr.k === 3) { drawEnt(dr.e, t); continue; }
    if (dr.k === 4) { drawLoot(dr.l, t); continue; }
    if (dr.k === 5) { drawProj(dr.p, t); continue; }
  }
  // beams
  F.beams.forEach((b) => { const [ax, ay] = A.isoPx(b.x1, b.y1), [bx, by] = A.isoPx(b.x2, b.y2); ctx.strokeStyle = b.col; ctx.globalAlpha = 1 - b.t / b.dur; ctx.lineWidth = b.w; ctx.shadowColor = b.col; ctx.shadowBlur = 14; ctx.beginPath(); ctx.moveTo(ax, ay - 20); ctx.lineTo(bx, by - 20); ctx.stroke(); ctx.shadowBlur = 0; ctx.globalAlpha = 1; });
  // mirror puzzle beam
  if (m.mirror && A.dungeon) A.dungeon.drawMirrorBeam(ctx);
  // rings
  F.rings.forEach((r) => { const k = r.t / r.dur, rr = A.lerp(r.r0, r.r1, k); const [px, py] = A.isoPx(r.x, r.y); ctx.strokeStyle = r.col; ctx.globalAlpha = (1 - k) * (r.a || 1); ctx.lineWidth = r.w * (1 - k * 0.5); ctx.beginPath(); ctx.ellipse(px, py, rr * HW * 1.41, rr * HH * 1.41, 0, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; });
  // particles
  F.parts.forEach((p) => { const [px, py] = A.isoPx(p.x, p.y); ctx.globalAlpha = Math.max(0, 1 - p.t / p.life); ctx.fillStyle = p.col; ctx.fillRect(px - p.s / 2, py - p.z - p.s / 2, p.s, p.s); }); ctx.globalAlpha = 1;
  // loot pillars
  F.pillars.forEach((p) => { const [px, py] = A.isoPx(p.x, p.y); const a = Math.min(1, (p.dur - p.t)); const g = ctx.createLinearGradient(0, py - 160, 0, py); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, A.hexA(p.col, 0.55 * a)); ctx.fillStyle = g; ctx.fillRect(px - 6, py - 160, 12, 160); });
  // world-space overlays: names, hp bars, bubbles
  ctx.font = '600 10px "Chakra Petch",sans-serif'; ctx.textAlign = 'center';
  G.ents.forEach((e) => drawPlate(e));
  drawPlate(P);
  F.bubbles.forEach((b) => { const e = b.ent; if (!e) return; const [px, py] = A.isoPx(e.x, e.y); const yy = py - 78 - (e.size || 1) * 10; ctx.font = '500 11px Sarabun,sans-serif'; const w = Math.min(220, ctx.measureText(b.txt).width + 14); ctx.globalAlpha = Math.min(1, (b.dur - b.t) * 2); ctx.fillStyle = 'rgba(13,17,27,0.88)'; ctx.strokeStyle = 'rgba(255,255,255,0.25)'; roundRect(ctx, px - w / 2, yy - 16, w, 20, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#e8ecf4'; ctx.fillText(b.txt.length > 40 ? b.txt.slice(0, 39) + '…' : b.txt, px, yy - 2); ctx.globalAlpha = 1; });
  // damage numbers
  F.nums.forEach((n) => { const [px, py] = A.isoPx(n.x, n.y); const k = n.t / n.dur; const pop = k < 0.15 ? 1 + (0.15 - k) * 4 : 1; ctx.globalAlpha = 1 - Math.max(0, k - 0.6) / 0.4; ctx.font = `800 ${Math.round((n.crit ? 20 : n.small ? 11 : 15) * pop)}px "Chakra Petch",sans-serif`; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.85)'; const yy = py - n.z - k * 36; ctx.strokeText(n.txt, px, yy); ctx.fillStyle = n.col; ctx.fillText(n.txt, px, yy); }); ctx.globalAlpha = 1;
  // player wave reticle & cadence bar (world-space under feet)
  drawReticle(P, t); if (A.combat) A.combat.drawCadence(ctx, P, t);
  // lighting
  ctx.setTransform(R.dpr, 0, 0, R.dpr, 0, 0);
  drawLight(G, m, B, t, W, H);
  drawAmbient(m, t, W, H, dt);
  if (F.flash > 0) { ctx.fillStyle = F.flashCol; ctx.globalAlpha = F.flash; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; F.flash = Math.max(0, F.flash - dt * 2.5); }
  if (A.world) A.world.drawScreenFx(ctx, W, H, t);
  // update fx lifetimes
  stepFx(dt);
};
function roundRect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
R.roundRect = roundRect;
function drawTele(tl) {
  const k = Math.min(1, tl.t / tl.dur); const [px, py] = A.isoPx(tl.x, tl.y);
  ctx.save(); ctx.translate(px, py); ctx.scale(1, 0.5); ctx.rotate(Math.PI / 4);
  const S = HW * 1.414;
  ctx.fillStyle = A.hexA(tl.col, 0.14); ctx.strokeStyle = A.hexA(tl.col, 0.75); ctx.lineWidth = 2;
  if (tl.kind === 'circle') { ctx.beginPath(); ctx.arc(0, 0, tl.r * S, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = A.hexA(tl.col, 0.28); ctx.beginPath(); ctx.arc(0, 0, tl.r * S * k, 0, 7); ctx.fill(); if (tl.gap) { ctx.globalCompositeOperation = 'destination-out'; ctx.beginPath(); ctx.arc(0, 0, tl.r * S, tl.gap - 0.4, tl.gap + 0.4); ctx.lineTo(0, 0); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; } }
  else if (tl.kind === 'cone') { const a = Math.atan2(tl.dy, tl.dx); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, tl.r * S, a - tl.ang / 2, a + tl.ang / 2); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = A.hexA(tl.col, 0.28); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, tl.r * S * k, a - tl.ang / 2, a + tl.ang / 2); ctx.closePath(); ctx.fill(); }
  else if (tl.kind === 'line') { const a = Math.atan2(tl.dy, tl.dx); ctx.rotate(a); ctx.fillRect(0, -tl.w * S / 2, tl.r * S, tl.w * S); ctx.strokeRect(0, -tl.w * S / 2, tl.r * S, tl.w * S); ctx.fillStyle = A.hexA(tl.col, 0.3); ctx.fillRect(0, -tl.w * S / 2, tl.r * S * k, tl.w * S); }
  else if (tl.kind === 'ringwave') { ctx.lineWidth = tl.w || 10; ctx.strokeStyle = A.hexA(tl.col, 0.5); ctx.beginPath(); ctx.arc(0, 0, tl.r * S * k, 0, 7); ctx.stroke(); }
  ctx.restore();
}
function drawEnt(e, t) {
  const [px, py] = A.isoPx(e.x, e.y); const G = A.G;
  if (e.type === 'mon' && e.dead && e.deadT > 0.6) return;
  ctx.save(); ctx.translate(px, py - (e.z || 0));
  if (e.type === 'mon' && e.dead) ctx.globalAlpha = Math.max(0, 1 - e.deadT / 0.6);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, (e.z || 0), 12 * (e.size || 1), 5 * (e.size || 1), 0, 0, 7); ctx.fill();
  if (e.hitFlash > 0) ctx.filter = 'brightness(2.2)';
  const msp = e.type === 'mon' ? A.sprImg('m_' + e.kind) : null;
  if (msp) { A.drawMonSprite(ctx, msp, e, t); if (e.status) drawStatusFx(e, t); }
  else if (e.type === 'mon') { const f = MD[e.def.draw]; ctx.save(); if (e.face && e.def.draw !== 'human' && e.def.draw !== 'thrall') ctx.scale(e.face, 1); if (f) f(ctx, e, t + e.seed); ctx.restore(); if (e.status) drawStatusFx(e, t); }
  else if (e.type === 'fam') { ctx.scale(e.face || 1, 1); A.drawFam(ctx, e.kind, t, e.moving); }
  else if (e.type === 'companion' || e.type === 'npcwalk') A.drawHuman(ctx, e.look, { moving: e.moving, walk: t, face: e.face, attacking: e.atkT > 0, swing: e.swing, el: e.el });
  else if (e.type === 'player' || e.type === 'remote') drawPlayerSprite(e, t);
  ctx.filter = 'none'; ctx.restore();
}
function drawPlayerSprite(e, t) {
  const look = e.look || {}; const mounted = e.mount;
  if (mounted) { ctx.save(); ctx.scale(e.face || 1, 1); A.drawFam(ctx, mounted, t, e.moving); ctx.restore(); ctx.translate(0, mounted === 'strider' ? -52 : mounted === 'behemoth' ? -30 : mounted === 'skimmer' ? -16 : -18); }
  if (e.aura === 'ichor') { ctx.strokeStyle = 'rgba(58,209,255,0.45)'; ctx.lineWidth = 2; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.ellipse(0, -24, 14 + k * 3, 26 + k * 2, Math.sin(t + k), 0, 7); ctx.stroke(); } }
  if (e.aura === 'wings') { ctx.fillStyle = 'rgba(250,204,21,0.35)'; [-1, 1].forEach((sd) => { ctx.beginPath(); ctx.moveTo(0, -30); ctx.quadraticCurveTo(sd * 30, -60 - Math.sin(t * 3) * 6, sd * 34, -20); ctx.quadraticCurveTo(sd * 16, -26, 0, -24); ctx.fill(); }); }
  if (e.glow) { ctx.shadowColor = '#7dd3fc'; ctx.shadowBlur = 18; }
  if (e.invis) ctx.globalAlpha = 0.35;
  A.drawHuman(ctx, look, { moving: e.moving && !mounted, walk: t, face: e.face, back: e.back, attacking: e.atkT > 0, swing: e.swing, roll: e.rollT > 0 ? 1 - e.rollT / 0.45 : 0, weapon: e.wcls, el: e.wel, skin: e.wskin });
  ctx.shadowBlur = 0; ctx.globalAlpha = 1;
  if (e.statusMoth) { ctx.fillStyle = '#111'; ctx.beginPath(); ctx.ellipse(6, -30, 5, 3, 0.4, 0, 7); ctx.fill(); }
  if (e.blocking) { ctx.strokeStyle = 'rgba(250,204,21,0.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -24, 22, -1.2 * e.face, 1.2 * e.face, e.face < 0); ctx.stroke(); }
  if (e.shield > 0) { ctx.strokeStyle = 'rgba(181,108,255,0.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(0, -24, 20, 30, 0, 0, 7); ctx.stroke(); }
}
function drawStatusFx(e, t) {
  const s = e.status; let k = 0;
  const ic = (txt, col) => { ctx.fillStyle = col; ctx.font = '10px sans-serif'; ctx.fillText(txt, -14 + k * 11, -62 * (e.size || 1)); k++; };
  if (s.shatter > 0) ic('🔶', '#ff7a3d'); if (s.bleed > 0) ic('🩸', '#3aa8ff'); if (s.distort > 0) ic('🌀', '#b56cff'); if (s.nullify > 0) ic('🔇', '#8f98a8'); if (s.root > 0) { ic('⛓', '#fff'); ctx.strokeStyle = 'rgba(181,108,255,0.7)'; ctx.beginPath(); ctx.ellipse(0, 0, 16, 7, 0, 0, 7); ctx.stroke(); } if (s.stun > 0) ic('💫', '#facc15'); if (s.slow > 0) ic('🐌', '#93c5fd'); if (s.blind > 0) ic('🙈', '#fde68a');
}
function drawPlate(e) {
  const G = A.G; const [px, py] = A.isoPx(e.x, e.y);
  if (e.type === 'mon') {
    if (e.dead || (e.def.invis && !(e.revealed > 0))) return;
    if (e.def.boss && !e.def.field) return;
    const showBar = e.hp < e.maxHp || e.alert;
    const yy = py - 52 * (e.size || 1) - (e.z || 0) - (e.def.fly ? 18 : 0);
    if (showBar) { const w = e.def.boss ? 60 : 34; ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(px - w / 2, yy, w, 4); ctx.fillStyle = e.elite ? '#f59e0b' : '#ef4444'; ctx.fillRect(px - w / 2, yy, w * Math.max(0, e.hp / e.maxHp), 4); }
    if (e.alert || e.def.boss || e.elite) { ctx.fillStyle = e.elite ? '#fbbf24' : '#fca5a5'; ctx.font = '600 10px "Chakra Petch",sans-serif'; ctx.fillText(`Lv${e.lv} ${e.def.th}${e.elite ? ' ★' : ''}`, px, yy - 4); }
    if (e.buildup) { let k = 0; for (const el in e.buildup) { const v = e.buildup[el]; if (v > 0) { ctx.fillStyle = A.ELC[el]; ctx.fillRect(px - 17, yy + 6 + k * 3, 34 * Math.min(1, v / 100), 2); k++; } } }
    if (e.alert && e.alertT > 0) { ctx.fillStyle = '#fbbf24'; ctx.font = '900 16px sans-serif'; ctx.fillText('!', px, yy - 16); }
  } else if (e.type === 'remote' || e.type === 'player' || e.type === 'companion') {
    const yy = py - 66 - (e.mount ? 40 : 0);
    if (e.title) { ctx.font = '700 9px "Chakra Petch",sans-serif'; ctx.fillStyle = '#ffd27a'; ctx.fillText('«' + e.title + '»', px, yy - 12); }
    ctx.font = '600 10px "Chakra Petch",sans-serif'; ctx.fillStyle = e.type === 'player' ? '#e0f2fe' : e.type === 'companion' ? '#fde68a' : '#bbf7d0';
    ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.7)'; ctx.strokeText(e.name || '', px, yy); ctx.fillText(e.name || '', px, yy);
    if (e.type !== 'player' && e.maxHp) { ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(px - 16, yy + 3, 32, 3); ctx.fillStyle = '#4ade80'; ctx.fillRect(px - 16, yy + 3, 32 * A.clamp(e.hp / e.maxHp, 0, 1), 3); }
  }
}
function drawLoot(l, t) {
  const [px, py] = A.isoPx(l.x, l.y); const d = A.ITEMS[l.id]; const col = l.gold ? '#facc15' : d ? A.RARITY[d.rarity].c : '#fff';
  ctx.save(); ctx.translate(px, py - 6 - Math.abs(Math.sin(t * 3 + l.seed)) * 4);
  if (d && ['rare', 'epic', 'legend'].includes(d.rarity)) { ctx.shadowColor = col; ctx.shadowBlur = 14; }
  ctx.font = '15px serif'; ctx.textAlign = 'center'; ctx.fillText(l.gold ? '🪙' : d ? d.icon : '❔', 0, 0); ctx.shadowBlur = 0; ctx.restore();
}
function drawProj(p, t) {
  const [px, py] = A.isoPx(p.x, p.y); const col = A.ELC[p.el] || '#fff';
  ctx.save(); ctx.translate(px, py - (p.z != null ? p.z : 22)); ctx.shadowColor = col; ctx.shadowBlur = 12; ctx.fillStyle = col;
  if (p.kind === 'needle') { ctx.rotate(Math.atan2(p.vy + p.vx, p.vx - p.vy)); ctx.fillRect(-8, -1.5, 16, 3); } else if (p.kind === 'flask') { ctx.font = '14px serif'; ctx.fillText(p.icon || '💥', -7, 5); } else { ctx.beginPath(); ctx.arc(0, 0, p.r ? p.r * 16 : 4.5, 0, 7); ctx.fill(); }
  ctx.restore();
}
function drawReticle(P, t) {
  if (!A.G.combatT && !A.G.showReticle) return;
  const [px, py] = A.isoPx(P.x, P.y); const db = A.player ? A.player.noise : 0; const r = 14 + db * 0.45;
  ctx.save(); ctx.translate(px, py); ctx.scale(1, 0.5);
  ctx.strokeStyle = 'rgba(58,209,255,0.45)'; ctx.lineWidth = 1.5; ctx.beginPath();
  for (let a = 0; a <= 6.3; a += 0.12) { const rr = r + Math.sin(a * 12 + t * 10) * (db / 25); const x = Math.cos(a) * rr * 2, y = Math.sin(a) * rr * 2; a ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
  ctx.closePath(); ctx.stroke(); ctx.strokeStyle = 'rgba(255,179,71,0.35)'; ctx.beginPath(); ctx.arc(0, 0, (r + 10) * 2, 0, 7); ctx.stroke(); ctx.restore();
}
function drawLight(G, m, B, t, W, H) {
  const dark = A.world ? A.world.darkness(m) : 0;
  if (B.tint) { ctx.fillStyle = A.world ? A.world.tint(B) : B.tint; ctx.fillRect(0, 0, W, H); }
  if (dark <= 0.02) return;
  const lw = light.width, lh = light.height, s = 0.5;
  lctx.globalCompositeOperation = 'source-over'; lctx.clearRect(0, 0, lw, lh); lctx.fillStyle = `rgba(4,6,16,${dark})`; lctx.fillRect(0, 0, lw, lh);
  lctx.globalCompositeOperation = 'destination-out';
  const L = (x, y, r, a = 1, z = 20) => { const [sx, sy] = R.toScreen(x, y, z); const rr = r * R.zoom * s; const g = lctx.createRadialGradient(sx * s, sy * s, 0, sx * s, sy * s, rr); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); lctx.fillStyle = g; lctx.beginPath(); lctx.arc(sx * s, sy * s, rr, 0, 7); lctx.fill(); };
  L(G.P.x, G.P.y, A.G.P.glow ? 240 : 170, 0.95);
  m.objs.forEach((o) => { if (o.kind === 'monolith') L(o.x, o.y, 160, 0.8, 40); else if (o.kind === 'plant' || o.kind === 'pitchnode') L(o.x, o.y, 60, 0.5); });
  m.props.forEach((p) => { if (p.type === 'campfire' || p.type === 'forge') L(p.x, p.y, 200, 0.95); else if (p.type === 'lamp') L(p.x, p.y, 120, 0.8, 34); else if (p.type === 'crystal' || p.type === 'bspire') L(p.x, p.y, 90, 0.6); });
  G.projs.forEach((p) => L(p.x, p.y, 60, 0.6));
  F.rings.forEach((r) => L(r.x, r.y, 80, 0.4));
  G.ents.forEach((e) => { if (e.type === 'remote' || e.type === 'companion') L(e.x, e.y, 100, 0.6); });
  lctx.globalCompositeOperation = 'source-over';
  ctx.imageSmoothingEnabled = true; ctx.drawImage(light, 0, 0, W, H);
}
// ---- ambient atmosphere per biome (screen-space particles with camera parallax, light shafts, vignette)
const AMB = {
  camp: [{ n: 26, k: 'mote', col: '#fde68a', a: 0.5, vy: -6, sz: 1.5 }, { n: 10, k: 'fly', col: '#bef264', night: 1 }],
  groves: [{ n: 26, k: 'fly', col: '#86efac' }, { n: 14, k: 'leaf', col: '#4d7c5a' }],
  mining: [{ n: 40, k: 'mote', col: '#fdba74', a: 0.35, vy: 4, sz: 1.5 }],
  chalk: [{ n: 50, k: 'flake', col: '#f5f5f4', a: 0.55, vx: 14, vy: 10, sz: 2 }],
  steppes: [{ n: 60, k: 'streak', col: '#fcd34d', a: 0.28, vx: 90, vy: 6 }],
  trenches: [{ n: 34, k: 'bubble', col: '#7dd3fc', vy: -14 }, { n: 16, k: 'fly', col: '#a78bfa' }],
  precinct: [{ n: 30, k: 'mote', col: '#fde68a', a: 0.6, vy: -4, sz: 1.5 }], tower: [{ n: 30, k: 'mote', col: '#fde68a', a: 0.6, vy: -4, sz: 1.5 }],
  peaks: [{ n: 90, k: 'flake', col: '#ffffff', a: 0.85, vx: -18, vy: 34, sz: 2 }],
  caldera: [{ n: 50, k: 'ember', col: '#fb923c', vy: -26 }, { n: 30, k: 'flake', col: '#57534e', a: 0.6, vx: 6, vy: 12, sz: 2 }],
  foundry: [{ n: 26, k: 'ember', col: '#fde047', vy: -18 }], spire: [{ n: 40, k: 'mote', col: '#c4b5fd', a: 0.7, vy: -8, sz: 2 }],
  colosseum: [{ n: 40, k: 'mote', col: '#fcd34d', a: 0.35, vy: 2, sz: 1.5 }],
};
const SHAFTS = { groves: '#d9f99d', precinct: '#fef3c7', tower: '#fef3c7', camp: '#fde68a' };
let ambBiome = null, ambP = [];
function drawAmbient(m, t, W, H, dt) {
  const b = m.biome, cfg = AMB[b] || [], night = A.world ? A.world.night() : 0, z = R.zoom;
  if (ambBiome !== b) { ambBiome = b; ambP = []; cfg.forEach((c, ci) => { for (let i = 0; i < c.n; i++) ambP.push({ ci, x: Math.random() * 2000, y: Math.random() * 1400, ph: Math.random() * 7, r: Math.random() }); }); }
  if (A.S.settings.fxAlpha <= 0) return;
  // light shafts (daytime, outdoor)
  const sc = SHAFTS[b]; if (sc && night < 0.6 && !m.def.dungeon) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (let k = 0; k < 4; k++) { const x = ((k * 397 - R.cam.px * 0.15) % (W + 400) + W + 400) % (W + 400) - 200, a = (0.05 + Math.sin(t * 0.4 + k * 2) * 0.025) * (1 - night); const g = ctx.createLinearGradient(x, 0, x - 200, H); g.addColorStop(0, A.hexA(sc, a)); g.addColorStop(1, A.hexA(sc, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 30, 0); ctx.lineTo(x + 40, 0); ctx.lineTo(x - 160, H); ctx.lineTo(x - 300, H); ctx.closePath(); ctx.fill(); } ctx.restore(); }
  const SW = 2000, SH = 1400;
  for (const p of ambP) {
    const c = cfg[p.ci]; if (c.night && night < 0.3) continue;
    p.x += ((c.vx || 0) + (c.k === 'fly' ? Math.sin(t * 0.7 + p.ph) * 12 : c.k === 'leaf' ? Math.sin(t * 1.5 + p.ph) * 30 : 0)) * dt;
    p.y += ((c.vy != null ? c.vy : c.k === 'leaf' ? 22 : 0) + (c.k === 'fly' ? Math.cos(t * 0.9 + p.ph) * 10 : 0)) * dt * (0.6 + p.r * 0.8);
    const sx = ((p.x - R.cam.px * z * 0.9) % SW + SW) % SW - (SW - W) / 2, sy = ((p.y - R.cam.py * z * 0.9) % SH + SH) % SH - (SH - H) / 2;
    if (sx < -10 || sy < -10 || sx > W + 10 || sy > H + 10) continue;
    let a = (c.a || 0.8) * (0.5 + p.r * 0.5);
    if (c.k === 'fly') { a = Math.max(0, Math.sin(t * 2 + p.ph * 3)) * (0.4 + night * 0.6); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, 7); g.addColorStop(0, A.hexA(c.col, a)); g.addColorStop(1, A.hexA(c.col, 0)); ctx.fillStyle = g; ctx.fillRect(sx - 7, sy - 7, 14, 14); ctx.globalCompositeOperation = 'source-over'; continue; }
    if (c.k === 'ember') { const fl = 0.5 + Math.sin(t * 9 + p.ph * 5) * 0.5; ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = A.hexA(c.col, 0.4 + fl * 0.5); ctx.fillRect(sx, sy, 2, 2); ctx.globalCompositeOperation = 'source-over'; continue; }
    ctx.globalAlpha = a; ctx.fillStyle = c.col;
    if (c.k === 'leaf') { ctx.save(); ctx.translate(sx, sy); ctx.rotate(Math.sin(t * 2 + p.ph) * 1.2); ctx.fillRect(-3, -1, 6, 2); ctx.fillStyle = '#86b46a'; ctx.fillRect(-3, -1, 3, 1); ctx.restore(); }
    else if (c.k === 'streak') ctx.fillRect(sx, sy, 10 + p.r * 14, 1);
    else if (c.k === 'bubble') { ctx.strokeStyle = c.col; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(sx + Math.sin(t * 2 + p.ph) * 3, sy, 1.5 + p.r * 2.5, 0, 7); ctx.stroke(); }
    else { const sz = (c.sz || 1.5) * (0.6 + p.r * 0.7); ctx.fillRect(sx, sy, sz, sz); }
  }
  ctx.globalAlpha = 1;
  // vignette
  const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.38)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
}
function stepFx(dt) {
  F.parts = F.parts.filter((p) => { p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vz -= p.g * dt; p.z = Math.max(0, p.z + p.vz * dt); return p.t < p.life; });
  F.rings = F.rings.filter((r) => (r.t += dt) < r.dur);
  F.nums = F.nums.filter((n) => (n.t += dt) < n.dur);
  F.teles = F.teles.filter((tl) => !tl.done && (tl.t += dt) < tl.dur + (tl.hold || 0));
  F.beams = F.beams.filter((b) => (b.t += dt) < b.dur);
  F.pillars = F.pillars.filter((p) => (p.t += dt) < p.dur);
  F.bubbles = F.bubbles.filter((b) => (b.t += dt) < b.dur);
}
A.objHidden = (o) => {
  if (o.tamed) return true;
  if (o.kind === 'npc') { const N = A.NPCS[o.npc]; const cond = o.hide || (N && N.hide); if (cond) { const neg = cond[0] === '!', f = A.S.flags[cond.replace('!', '')]; return neg ? !f : !!f; } }
  if (o.kind === 'station' && o.need === 'bmah') return !(A.econ2 && A.econ2.bmahOpen());
  return false;
};
})();
