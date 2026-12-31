const http = require('http'), fs = require('fs'), path = require('path');
const { WebSocketServer } = require('ws');
const page = fs.readFileSync(path.join(__dirname, 'index.html'));
const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(page);
});
const wss = new WebSocketServer({ server, maxPayload: 4 * 1024 });
const players = new Map();
let nextId = 0;
const send = (ws, o) => { if (ws.readyState === 1) ws.send(JSON.stringify(o)); };
const all = o => players.forEach((p, ws) => send(ws, o));

wss.on('connection', ws => {
  ws.on('error', () => {});
  ws.on('message', data => {
    let m; try { m = JSON.parse(data); } catch { return; }
    if (!m) return;
    let p = players.get(ws);
    if (p) {
      if (m.t === 'st') p.st = m.s;
      else if (m.t === 'chat') all({ t: 'chat', n: p.name, m: String(m.m || '').slice(0, 120) });
      return;
    }
    if (m.t !== 'hello') return;
    if (players.size >= 100) { send(ws, { t: 'deny', r: 'Мир заполнен (100 игроков)' }); return ws.close(); }
    const base = String(m.n || 'Игрок').slice(0, 16);
    const used = new Set([...players.values()].map(x => x.name));
    let name = base, k = 2;
    while (used.has(name)) name = base + k++;
    p = { id: ++nextId, name, st: null };
    all({ t: 'join', id: p.id, n: name });
    players.set(ws, p);
    send(ws, { t: 'welcome', id: p.id, name, world: 'Общий мир', players: [...players.values()].map(x => ({ id: x.id, n: x.name })) });
  });
  ws.on('close', () => {
    const p = players.get(ws);
    if (p && players.delete(ws)) all({ t: 'leave', id: p.id, n: p.name });
  });
});
let tick = 0;
setInterval(() => {
  tick++;
  const list = [...players.values()].filter(p => p.st).map(p => ({ id: p.id, n: p.name, s: p.st }));
  players.forEach((me, ws) => {
    if (ws.bufferedAmount > 65536) return;
    const my = me.st && (me.st.p || me.st.v);
    // ближние игроки обновляются 5 раз в секунду, дальние раз в 2 секунды
    const seen = list.filter(o => {
      const q = o.s.p || o.s.v;
      return (o.id + tick) % 10 === 0 || !my || !q || Math.hypot(my.x - q.x, my.z - q.z) < 160;
    });
    if (seen.length) send(ws, { t: 'snap', p: seen });
  });
}, 200);
server.listen(process.env.PORT || 3000);
