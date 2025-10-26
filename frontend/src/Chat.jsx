import { useState, useEffect } from "react";
import io from "socket.io-client";

const socket = io("http://localhost:3001");

export default function Chat() {
  const [salas, setSalas] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [mensagem, setMensagem] = useState("");
  const [chat, setChat] = useState([]);
  const [sala, setSala] = useState("");
  const [nome, setNome] = useState("");
  const [conectado, setConectado] = useState(false);

  useEffect(() => {
    socket.on("lista_salas", (lista) => setSalas(lista));
    socket.on("usuarios_sala", (lista) => setUsuarios(lista));
    socket.on("receber_mensagem", (data) => setChat((prev) => [...prev, data]));
    return () => {
      socket.off("lista_salas");
      socket.off("usuarios_sala");
      socket.off("receber_mensagem");
    };
  }, []);

  const entrarNaSala = () => {
    if (nome && sala) {
      socket.emit("entrar_sala", { nome, sala });
      setConectado(true);''
    }
  };

  const enviarMensagem = () => {
    if (mensagem.trim() !== "") {
      const data = { autor: nome, mensagem, sala };
      socket.emit("enviar_mensagem", data);
      setChat((prev) => [...prev, data]);
      setMensagem("");
    }
  };

  return (
    <div className="chat-container">
      {!conectado ? (
        <div className="login-container">
          <input
            type="text"
            placeholder="Digite seu nome..."
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />
          <select value={sala} onChange={(e) => setSala(e.target.value)}>
            <option value="">Escolha uma sala</option>
            {salas.map((sala, index) => (
              <option key={index} value={sala}>
                {sala}
              </option>
            ))}
          </select>
          <button onClick={entrarNaSala}>Entrar</button>
        </div>
      ) : (
        <div className="chat-box">
          <div className="usuarios">
            <h3>👥 Usuários em {sala}</h3>
            <ul>
              {usuarios.map((u) => (
                <li key={u.id}>{u.nome}</li>
              ))}
            </ul>
          </div>

          <div className="mensagens">
            <div className="mensagens-box">
              {chat.map((msg, i) => (
                <p
                  key={i}
                  className={msg.autor === nome ? "minha-msg" : "outra-msg"}
                >
                  <strong>{msg.autor}:</strong> {msg.mensagem}
                </p>
              ))}
            </div>
            <div className="enviar">
              <input
                type="text"
                placeholder="Digite sua mensagem..."
                value={mensagem}
                onChange={(e) => setMensagem(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && enviarMensagem()}
              />
              <button onClick={enviarMensagem}>Enviar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
