import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

// Cria o servidor HTTP e conecta ao Socket.IO
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173", // endereço do React (Vite)
    methods: ["GET", "POST"],
  },
});

// 🔹 Salas predefinidas
let salas = {
  geral: [],
  tecnologia: [],
  jogos: [],
  musica: [],
};

// 🔹 Endpoint comum (HTTP)
app.get("/api/salas", (req, res) => {
  res.json(Object.keys(salas));
  console.log("🟢 Listando salas", salas);
});

// 🔹 Comunicação via WebSocket
io.on("connection", (socket) => {
  console.log("🟢 Usuário conectado:", socket.id);

  // Envia lista de salas
  socket.emit("lista_salas", Object.keys(salas));

  // Entrar em sala
  socket.on("entrar_sala", ({ nome, sala }) => {
    socket.join(sala);
    socket.nome = nome;
    socket.sala = sala;

    // Adiciona o usuário
    salas[sala].push({ id: socket.id, nome });

    // Atualiza a lista de usuários da sala
    io.to(sala).emit("usuarios_sala", salas[sala]);

    // Mensagem automática de entrada
    io.to(sala).emit("receber_mensagem", {
      autor: "Sistema",
      mensagem: `${nome} entrou na sala.`,
    });

    console.log(`👤 ${nome} entrou na sala ${sala}`);
  });

  // Enviar mensagem
  socket.on("enviar_mensagem", (data) => {
    io.to(socket.sala).emit("receber_mensagem", data);
  });

  // Desconectar
  socket.on("disconnect", () => {
    if (socket.sala && salas[socket.sala]) {
      salas[socket.sala] = salas[socket.sala].filter(
        (u) => u.id !== socket.id
      );
      io.to(socket.sala).emit("usuarios_sala", salas[socket.sala]);

      io.to(socket.sala).emit("receber_mensagem", {
        autor: "Sistema",
        mensagem: `${socket.nome} saiu da sala.`,
      });

      console.log(`🔴 ${socket.nome} saiu da sala ${socket.sala}`);
    }
  });
});

server.listen(3001, () => console.log("🚀 Servidor rodando na porta 3001"));
