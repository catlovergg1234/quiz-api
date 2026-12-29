const express = require('express');
const path = require("path");
const app = express();
const sets = {"1": [{q:"TEST", a: {"TEST 1":false,"TEST 2":true}, p: 30}]}
const {WebSocketServer, WebSocket} = require("ws");
const ROOT = path.join(__dirname, "public");

app.get("/", (req, res) => {
    res.sendFile(path.join(ROOT, "index.html"));
});

const server = app.listen(process.env.PORT || 3000);
const wss = new WebSocketServer({    server,path:"/ws"    });
const ANSWER_TIME_MS = process.env.ANSWER_TIME_MS || 60000;
const BROADCAST_MS = process.env.BROADCAST_MS || 5000;
let rooms = {};
function send(ws, payload) {
    ws.send(JSON.stringify(payload));
}
function broadcast(payload, group=null) {
    if (!group) {
        group = wss.clients;
    }
    for (const client of group) {
        if (client.id && client.readyState == WebSocket.OPEN) {
            send(client, payload)
        }
    }
}
function generate_id(not_in) {
    let attempt = Math.floor(Math.random()*900000) + 100000;
    while (Object.hasOwn(not_in, attempt)) attempt = Math.floor(Math.random()*900000) + 100000;
    return attempt
}
wss.on("connection", ws => {
    ws.on("message", data => {
        const msg = JSON.parse(data.toString());
        if (msg.type === "id") {
            ws.id = msg.id;
        }
        if (!ws.id) return;
        if (msg.type === "create") {
            try {
                let room = {};
                room.state = "lobby";
                room.players = new Map();
                room.set_id = msg.set_id;
                const id = generate_id(rooms);
                rooms[id] = room;
                send(ws,{result:"success", id});
            } catch (err) {
                send(ws,{result:"failed", msg: err.message});
            }
        }
        if (!rooms[msg.id]) return;
        if (msg.type==="join") {
            if (Object.hasOwn(rooms, msg.id)) {
                if (rooms[msg.id].players.size === 0) {
                    rooms[msg.id].host = ws;
                }
                rooms[msg.id].players.set(ws, msg.username);
                broadcast({type:"join", username:msg.username}, rooms[msg.id].players.keys());
                send({"result": success, people: rooms[msg.id].players.values()})
            } else {
                send({result: "failed"});
            }
        }
        if (msg.type === "start") {
            if (rooms[msg.id].state!=="lobby") return;
            if (ws === rooms[msg.id].host) {
                let q_id = -1; // Not the best fix but I am too lazy.
                rooms[msg.id].state = "started";
                rooms[msg.id].scores = new Map();
                rooms[msg.id].tempanswers=  new Map();
                const update = () => {
                    rooms[msg.id].state = "broadcast";
                    const room = rooms[msg.id];
                    if (q_id >= 0) {
                        const q = sets[room.set_id][q_id];
                        for (const [s, answer] of room.tempanswers) {
                            room.scores.set(s.id,
                                (room.scores.get(s.id) ?? 0) +
                                (q.a[answer] === true ? q.p : 0)
                            );
                        }
                        room.tempanswers.clear();
                    }
                    broadcast({type:"scores", scores: Object.fromEntries(rooms[msg.id].scores)}, rooms[msg.id].players.keys());
                    q_id+=1;
                    setTimeout(()=>{
                        if (q_id >= sets[rooms[msg.id].set_id].length) {
                            rooms[msg.id].state = "finished";
                            return;
                        }
                        rooms[msg.id].state = "started";
                        const q = sets[rooms[msg.id].set_id][q_id];
                        broadcast({type:"question", question:{q: q.q,a: Object.keys(q.a),p: q.p}}, rooms[msg.id].players.keys());
                        setTimeout(update, ANSWER_TIME_MS);
                    }, BROADCAST_MS);
                }
                update();
            }
        }
        if (msg.type === "leave") {
            if (Object.hasOwn(rooms, msg.id)) {
                const username = rooms[msg.id].players.get(ws);
                rooms[msg.id].players.delete(ws);
                if (ws === rooms[msg.id].host) {
                    rooms[msg.id].host = rooms[msg.id].players.keys().next().value ?? undefined;
                }
                broadcast({type:"leave", username}, rooms[msg.id].players.keys());
            }
        }
        if (msg.type === "answer") {
            if (rooms[msg.id].state === "started") {
                rooms[msg.id].tempanswers.set(ws, msg.answer);
            }
        }
    });
    ws.on("close", () => {
        for (const room of Object.values(rooms)) {
            if (room.players.has(ws)) {
                room.players.delete(ws);
            }
            if (ws === room.host) {
                room.host = room.players.keys().next().value ?? undefined;
            }
        }
    });
});