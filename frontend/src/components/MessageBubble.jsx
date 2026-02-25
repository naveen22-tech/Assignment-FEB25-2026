import { API_ENDPOINTS } from "../config/api";

function MessageBubble({ message }) {

  async function fetchAIResponse() {
    const res = await fetch(API_ENDPOINTS.CHAT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt: message })
    });

    const data = await res.json();
    console.log("AI Response:", data);
  }

  return (
    <div className="p-2 rounded-lg bg-gray-100">
      <p>{message}</p>
      <button onClick={fetchAIResponse}>Ask AI</button>
    </div>
  );
}

export default MessageBubble;