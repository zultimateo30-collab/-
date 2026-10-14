// ASTERFALL Online — เซิร์ฟเวอร์เกม (เสิร์ฟหน้าเว็บ + WebSocket รีเลย์ผู้เล่น)
// รัน: npm install && npm start   (ค่าเริ่มต้นพอร์ต 8080 หรือตามตัวแปร PORT)
const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 8080;
const INDEX = path.join(__dirname, 'public', 'index.html');
const MAX_CLIENTS = 200;
const MAX_MSG_BYTES = 2048;
const MAX_MSGS_PER_SEC = 40;

const server = http.createServer((req, res) => {
  if (req.url === '/health') { res.writeHead(200, { 'Content-Type': 'text/plain' }); return res.end('ok'); }
  if (req.url === '/' || req.url.startsWith('/?') || req.url === '/index.html') {
    fs.readFile(INDEX, (err, data) => {
      if (err) { res.writeHead(500); return res.end('index.html not found'); }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' });
      res.end(data);
    });
    return;
  }
  res.writeHead(404, { 'Content-Type': 'text/plain' }); res.end('Not found');
});

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: MAX_MSG_BYTES });

const esc = (v, n) => String(v == null ? '' : v).slice(0, n).replace(/[<>&"'`]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&#39;', '`': '&#96;' }[c]));
const num = (v, d = 0) => (typeof v === 'number' && isFinite(v) ? Math.max(-1000, Math.min(1000, v)) : d);
const col = (v, d) => (typeof v === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(v) ? v : d);

// กรองแพ็กเก็ตจากผู้เล่น: อนุญาตเฉพาะฟิลด์ที่เกมใช้ และ escape ข้อความกัน XSS
function sanitize(p) {
  if (!p || typeof p !== 'object') return null;
  const type = ['state', 'join', 'chat', 'skill'].includes(p.type) ? p.type : null;
  if (!type) return null;
  const out = { type, uid: esc(p.uid, 24), channel: esc(p.channel, 32), ts: num(p.ts) };
  if (type === 'chat') { out.name = esc(p.name, 24); out.msg = esc(p.msg, 120); return out; }
  if (type === 'skill') {
    out.mapId = esc(p.mapId, 24); out.x = num(p.x); out.y = num(p.y);
    out.radius = Math.max(0.5, Math.min(6, num(p.radius, 2.5))); out.vfx = esc(p.vfx, 24); return out;
  }
  Object.assign(out, {
    name: esc(p.name, 24), job: esc(p.job, 24), mapId: esc(p.mapId, 24),
    x: num(p.x), y: num(p.y), tx: num(p.tx), ty: num(p.ty), dir: num(p.dir, 1),
    sitting: !!p.sitting, hairIdx: Math.max(0, Math.min(20, num(p.hairIdx) | 0)),
    weaponStyle: esc(p.weaponStyle, 24), bladeColor: col(p.bladeColor, '#38bdf8'),
    headStyle: p.headStyle ? esc(p.headStyle, 24) : null,
    swingAnim: num(p.swingAnim), emote: p.emote ? esc(p.emote, 24) : null
  });
  return out;
}

wss.on('connection', (ws, req) => {
  if (wss.clients.size > MAX_CLIENTS) { ws.close(1013, 'full'); return; }
  ws.isAlive = true; ws.bucket = MAX_MSGS_PER_SEC; ws.refill = Date.now();
  ws.on('pong', () => { ws.isAlive = true; });
  ws.on('message', (raw) => {
    const now = Date.now();
    ws.bucket = Math.min(MAX_MSGS_PER_SEC, ws.bucket + ((now - ws.refill) / 1000) * MAX_MSGS_PER_SEC);
    ws.refill = now;
    if (ws.bucket < 1) return;
    ws.bucket -= 1;
    let pkt; try { pkt = sanitize(JSON.parse(raw.toString())); } catch (e) { return; }
    if (!pkt) return;
    ws.uid = pkt.uid;
    const data = JSON.stringify(pkt);
    for (const c of wss.clients) if (c !== ws && c.readyState === 1) c.send(data);
  });
});

// ตัดการเชื่อมต่อที่ตายแล้ว
setInterval(() => {
  for (const c of wss.clients) { if (!c.isAlive) { c.terminate(); continue; } c.isAlive = false; try { c.ping(); } catch (e) {} }
}, 30000);

server.listen(PORT, () => console.log('ASTERFALL Online รันที่พอร์ต ' + PORT));
