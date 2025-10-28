"use client";

import { useState } from "react";
import ChatWindow from "../../components/chatbot/ChatWindow";

export default function ChatbotWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<{ text: string; sender: "user" | "bot" }[]>([]);

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {open && (
        <div className="mb-2 w-80">
          <ChatWindow messages={messages} setMessages={setMessages} />
        </div>
      )}
      <button
        onClick={() => setOpen(!open)}
        className="p-4 rounded-full bg-brand hover:bg-brand-light text-black shadow-lg"
      >
        🤖
      </button>
    </div>
  );
}
