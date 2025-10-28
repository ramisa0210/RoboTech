"use client";

import { useState } from "react";

interface ChatWindowProps {
  messages: { text: string; sender: "user" | "bot" }[];
  setMessages: React.Dispatch<React.SetStateAction<{ text: string; sender: "user" | "bot" }[]>>;
}

export default function ChatWindow({ messages, setMessages }: ChatWindowProps) {
  const [input, setInput] = useState("");

  const sendMessage = () => {
    if (!input.trim()) return;
    setMessages([...messages, { text: input, sender: "user" }]);
    setInput("");

    // Fake AI response
    setTimeout(() => {
      setMessages((prev) => [...prev, { text: "This is AI response for: " + input, sender: "bot" }]);
    }, 1000);
  };

  return (
    <div className="w-full max-w-xl flex flex-col bg-gray-800 p-4 rounded-lg">
      <div className="flex-1 overflow-y-auto h-96 mb-4">
        {messages.map((msg, i) => (
          <div
            key={i}
            className={`p-2 my-1 rounded ${msg.sender === "user" ? "bg-brand self-end" : "bg-gray-700 self-start"}`}
          >
            {msg.text}
          </div>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 p-2 rounded bg-gray-700 text-white"
        />
        <button onClick={sendMessage} className="px-4 py-2 bg-brand rounded hover:bg-brand-light">
          Send
        </button>
      </div>
    </div>
  );
}
