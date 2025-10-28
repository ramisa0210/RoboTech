'use client';

import { Bot, User } from 'lucide-react';

interface ChatMessageProps {
  message: {
    sender: 'user' | 'ai';
    text: string;
  };
}

export default function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.sender === 'user';
  return (
    <div className={`flex items-start gap-3 my-4 ${isUser ? 'justify-end' : ''}`}>
      {!isUser && (
        <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center text-white">
          <Bot size={20} />
        </div>
      )}
      <div
        className={`px-4 py-2 rounded-lg max-w-lg ${
          isUser
            ? 'bg-blue-600 text-white rounded-br-none'
            : 'bg-gray-700 text-gray-200 rounded-bl-none'
        }`}
      >
        <p>{message.text}</p>
      </div>
      {isUser && (
        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-white">
          <User size={20} />
        </div>
      )}
    </div>
  );
}