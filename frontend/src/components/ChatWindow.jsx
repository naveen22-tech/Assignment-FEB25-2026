import { useEffect, useState } from "react";
import axios from "axios";
import { getSessionId } from "../api";

export default function ChatWindow() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const sessionId = getSessionId();

  useEffect(() => {
    axios.get(`/api/conversations/${sessionId}`).then(res => {
      setMessages(res.data);
    });
  }, [sessionId]);

  const sendMessage = async () => {
    if (!input) return;

    const msg = { role: "user", content: input };
    setMessages([...messages, msg]);
    setInput("");
    setLoading(true);

    const res = await axios.post("/api/chat", {
      sessionId,
      message: msg.content
    });

    setMessages(prev => [
      ...prev,
      { role: "assistant", content: res.data.reply }
    ]);

    setLoading(false);
  };

  return (
    <div style={{ width: "500px", margin: "auto", padding: 20 }}>
      <h2>AI Support Assistant</h2>

      <div
        style={{
          height: "400px",
          overflowY: "auto",
          border: "1px solid #ccc",
          padding: 10,
          marginBottom: 10
        }}
      >
        {messages.map((m, i) => (
          <p key={i}>
            <strong>{m.role}:</strong> {m.content}
          </p>
        ))}

        {loading && <p><i>Assistant typing...</i></p>}
      </div>

      <input
        value={input}
        onChange={e => setInput(e.target.value)}
        style={{ width: "80%", padding: 8 }}
        placeholder="Ask something..."
      />
      <button onClick={sendMessage} style={{ padding: "8px 12px" }}>
        Send
      </button>
    </div>
  );
}