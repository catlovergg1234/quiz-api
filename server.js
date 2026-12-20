const express = require('express');
const app = express();
const {WebSocketServer, WebSocket} = require("ws");
const server = app.listen(process.env.PORT || 3000);
const wss = new WebSocketServer({    server,path:"/ws"    });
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
    while (attempt in not_in) attempt = Math.floor(Math.random()*900000) + 100000;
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
                room.players.set(ws, msg.username)
                room.host = ws;
                rooms[generate_id(rooms)] = room;
                send(ws,{result:"Succesfully created your room."});
            } catch (err) {
                send(ws,{result:"Failed to create your room: "+err.message});
            }
        }
        if (msg.type==="join") {
            if (Object.hasOwn(rooms, msg.id)) {
                if (ws.id === rooms[msg.id].host) {
                    rooms[msg.id].host = ws;
                }
                rooms[msg.id].players.set(ws, msg.username);
                broadcast({type:"join", username:msg.username}, rooms[msg.id].players.keys());
            }
        }
        if (msg.type === "start") {
            if (ws === rooms[msg.id].host) {
                rooms[msg.id].state = "started";
            }
        }
        if (msg.type === "leave") {
            if (Object.hasOwn(rooms, msg.id)) {
                broadcast({type:"leave", username:rooms[msg.id].players.get(ws)}, rooms[msg.id].players.keys()); // So people cant send fake leave messages.
                rooms[msg.id].players.delete(ws);
            }
        }
    });
    ws.on("close", () => {
        for (const room of rooms) {
            if (ws === room.host) {
                room.host = ws.id;
            }
            if (ws in room.keys()) {
                room.delete(ws);
            }
        }
    });
});