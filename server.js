// ASTERFALL Online — เซิร์ฟเวอร์เกม (เสิร์ฟหน้าเว็บ + ไฟล์ภาพ + WebSocket รีเลย์ผู้เล่น)
// รัน: npm install && npm start   (ค่าเริ่มต้นพอร์ต 8080 หรือตามตัวแปร PORT)
// หมายเหตุ: เซิร์ฟเวอร์นี้เป็นตัว "รีเลย์" (ไม่ใช่ผู้ตัดสินกลาง) — การเทรด/ประลองเชื่อข้อมูลจากเครื่องผู้เล่น
const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 8080;
const PUB = path.join(__dirname, 'public');
const INDEX = path.join(PUB, 'index.html');
const MAX_CLIENTS = 200;
const MAX_MSG_BYTES = 4096;
const MAX_MSGS_PER_SEC = 40;
const MIME = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };

const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  if (url === '/health') { res.writeHead(200, { 'Content-Type': 'text/plain' }); return res.end('ok'); }
  if (url === '/' || url === '/index.html') {
    return fs.readFile(INDEX, (err, data) => {
      if (err) { res.writeHead(500); return res.end('index.html not found'); }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' }); res.end(data);
    });
  }
  if (url.startsWith('/assets/')) {
    const f = path.normalize(path.join(PUB, url)); const ext = path.extname(f).toLowerCase();
    if (!f.startsWith(path.join(PUB, 'assets')) || !MIME[ext]) { res.writeHead(404); return res.end(); }
    return fs.readFile(f, (err, data) => { if (err) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': MIME[ext], 'Cache-Control': 'public, max-age=86400' }); res.end(data); });
  }
  res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('Not found');
});

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: MAX_MSG_BYTES });

// ---------------------------------------------------------------- packet sanitizer (whitelist per type)
const esc = (v, n) => String(v == null ? '' : v).slice(0, n).replace(/[<>&"'`]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;', '`': '&#96;' }[c]));
const id = (v, n = 32) => String(v == null ? '' : v).slice(0, n).replace(/[^A-Za-z0-9_\-#.]/g, '');
const num = (v, lo = -1e9, hi = 1e9, d = 0) => (typeof v === 'number' && isFinite(v) ? Math.max(lo, Math.min(hi, v)) : d);
const bool = (v) => !!v;
const col = (v) => (typeof v === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(v) ? v : null);
const S = {
  state: { n: [esc, 16], lv: [num, 1, 60], x: [num, 0, 200], y: [num, 0, 200], m: [id, 16], f: [num, -1, 1], mv: [bool], a: [bool], hp: [num, 0, 1e7], mhp: [num, 1, 1e7], mt: [id, 12], wc: [id, 12], el: [id, 6], ws: [id, 12], ti: [esc, 32], pw: [num, 0, 1e9], g: [esc, 20], ch: [id, 12], cl: [id, 16], hair: [col], sk: [col], hs: [num, 0, 9], bd: [id, 1], ey: [col], out: [col], trim: [col], back: [id, 10], ar: [id, 6], pr: [num, 0, 5000] },
  chat: { n: [esc, 16], msg: [esc, 140], ch: [id, 10], to: [esc, 16] },
  fx: { k: [id, 16], x: [num, 0, 200], y: [num, 0, 200], m: [id, 16] },
  req: { n: [esc, 16], kind: [id, 10], to: [esc, 16], ans: [id, 8] },
  trade: { n: [esc, 16], to: [esc, 16], gold: [num, 0, 1e10], items: 'items', lock: [bool], ok: [bool], cancel: [bool] },
  pvp: { n: [esc, 16], to: [esc, 16], dmg: [num, 0, 1e6], el: [id, 6], end: [id, 8] },
  spire: { prov: [id, 16], al: [id, 8] },
  mentor: { n: [esc, 16], to: [esc, 16], lv: [num, 1, 60] },
  wboss: { dmg: [num, 0, 1e8], m: [id, 16] },
  leave: {}
};
function sanitize(p) {
  if (!p || typeof p !== 'object' || !S[p.t]) return null;
  const out = { t: p.t, id: id(p.id, 24), ts: num(p.ts, 0, 1e15) };
  for (const [k, spec] of Object.entries(S[p.t])) {
    if (p[k] === undefined) continue;
    if (spec === 'items') { out[k] = Array.isArray(p[k]) ? p[k].slice(0, 12).map((x) => ({ id: id(x && x.id, 32), n: num(x && x.n, 1, 9999, 1), ref: num(x && x.ref, 0, 10, 0) })) : []; continue; }
    const [fn, a, b] = spec; out[k] = fn(p[k], a, b);
  }
  return out;
}

const last = new Map(); // latest state per client, sent to newcomers
wss.on('connection', (ws) => {
  if (wss.clients.size > MAX_CLIENTS) { ws.close(1013, 'full'); return; }
  ws.isAlive = true; ws.bucket = MAX_MSGS_PER_SEC; ws.refill = Date.now();
  for (const s of last.values()) ws.send(s);
  ws.send(JSON.stringify({ t: 'hello', count: wss.clients.size }));
  ws.on('pong', () => { ws.isAlive = true; });
  ws.on('message', (raw) => {
    const now = Date.now();
    ws.bucket = Math.min(MAX_MSGS_PER_SEC, ws.bucket + ((now - ws.refill) / 1000) * MAX_MSGS_PER_SEC); ws.refill = now;
    if (ws.bucket < 1) return; ws.bucket -= 1;
    let p; try { p = JSON.parse(raw.toString()); } catch (e) { return; }
    if (p && p.t === 'ping') { ws.send(JSON.stringify({ t: 'pong', ts: num(p.ts, 0, 1e15), count: wss.clients.size })); return; }
    const pkt = sanitize(p); if (!pkt) return;
    ws.pid = pkt.id;
    const data = JSON.stringify(pkt);
    if (pkt.t === 'state') last.set(ws, data);
    for (const c of wss.clients) if (c !== ws && c.readyState === 1) c.send(data);
  });
  ws.on('close', () => {
    last.delete(ws);
    if (ws.pid) { const bye = JSON.stringify({ t: 'leave', id: ws.pid }); for (const c of wss.clients) if (c.readyState === 1) c.send(bye); }
  });
});
setInterval(() => { for (const c of wss.clients) { if (!c.isAlive) { c.terminate(); continue; } c.isAlive = false; try { c.ping(); } catch (e) {} } }, 30000);
server.listen(PORT, () => console.log('ASTERFALL Online รันที่พอร์ต ' + PORT));
