// server.js
const express = require("express");
const http = require("http");
const WebSocket = require("ws");

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

app.use(express.static("public"));

const clients = new Map();

wss.on("connection", (ws) => {
  console.log("New client connected");

  // Default room
  clients.set(ws, { room: "general", name: "Anonymous" });

  ws.on("message", (msg) => {
    const data = JSON.parse(msg);
    const clientInfo = clients.get(ws);

    if (data.type === "setName") {
      clientInfo.name = data.name;
    }

    if (data.type === "joinRoom") {
      clientInfo.room = data.room;
    }

    if (data.type === "chatMessage") {
      wss.clients.forEach((client) => {
        if (
          client.readyState === WebSocket.OPEN &&
          clients.get(client).room === clientInfo.room
        ) {
          client.send(
            JSON.stringify({
              type: "chatMessage",
              room: clientInfo.room,
              name: clientInfo.name,
              text: data.text,
            })
          );
        }
      });
    }
  });

  ws.on("close", () => {
    console.log("Client disconnected");
    clients.delete(ws);
  });
});

server.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
