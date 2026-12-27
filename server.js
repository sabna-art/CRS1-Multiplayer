const WebSocket = require("ws");
const { randomUUID } = require("crypto");
const wss = new WebSocket.Server({ port: process.env.PORT || 8080 });
const rooms = new Map();
const send = (ws, data) => { if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(data)); };
function roomPlayers(code) { return [...(rooms.get(code) || [])].filter(c => c.readyState === WebSocket.OPEN); }
function broadcast(code, data, except) { for (const c of roomPlayers(code)) if (c !== except) send(c, data); }
wss.on("connection", ws => {
  ws.id = randomUUID(); ws.room = null; ws.name = "Driver"; ws.state = null;
  ws.on("message", raw => {
    let m; try { m = JSON.parse(raw.toString()); } catch { return; }
    if (m.type === "create" || m.type === "join") {
      let code = String(m.room || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6);
      if (m.type === "create") {
        do { code = Math.random().toString(36).slice(2, 8).toUpperCase(); } while (rooms.has(code));
        rooms.set(code, new Set());
      } else if (!rooms.has(code)) { send(ws, {type:"error", message:"Room not found. Ask the host for the correct code."}); return; }
      if (roomPlayers(code).length >= 8) { send(ws, {type:"error", message:"Room is full (maximum 8 drivers)."}); return; }
      ws.room = code; ws.name = String(m.name || "Driver").slice(0,12);
      rooms.get(code).add(ws);
      send(ws, {type:"joined", room:code, id:ws.id});
      broadcast(code, {type:"players", names:roomPlayers(code).map(c=>c.name)});
      return;
    }
    if (m.type === "state" && ws.room) {
      const n = v => Number.isFinite(Number(v)) ? Math.max(-1000, Math.min(1000, Number(v))) : 0;
      ws.state = {id:ws.id,name:ws.name,x:n(m.x),z:n(m.z),angle:n(m.angle),color:n(m.color)};
      const players = roomPlayers(ws.room).filter(c=>c.state).map(c=>c.state);
      broadcast(ws.room, {type:"state", players}, ws);
    }
  });
  ws.on("close", () => {
    if (!ws.room) return;
    const code = ws.room, set = rooms.get(code);
    if (set) { set.delete(ws); broadcast(code,{type:"left",id:ws.id}); broadcast(code,{type:"players",names:roomPlayers(code).map(c=>c.name)}); if (!set.size) rooms.delete(code); }
  });
});
console.log(`CRS 1 multiplayer server listening on port ${process.env.PORT || 8080}`);
