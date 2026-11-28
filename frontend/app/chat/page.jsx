
"use client";

import { useState } from "react";

import Sidebar from "../../components/chat/Sidebar";
import ChatHeader from "../../components/chat/ChatHeader";
import ChatMessages from "../../components/chat/ChatMessages";
import MessageInput from "../../components/chat/MessageInput";

import { sendMessageToAI } from "../../services/chatService";

export default function ChatPage() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  const handleSendMessage = async (message) => {
    if (!message.trim() || loading) return;

    setMessages((previous) => [
      ...previous,
      { role: "user", content: message },
    ]);

    setLoading(true);

    try {
      const aiResponse = await sendMessageToAI(message);

      setMessages((previous) => [
        ...previous,
        { role: "assistant", content: aiResponse },
      ]);
    } catch (error) {
      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: "Sorry, something went wrong. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleNewChat = () => {
    setMessages([]);
  };

  return (
    <main className="flex h-screen overflow-hidden bg-[#080b18] text-white">
      <Sidebar
        onNewChat={handleNewChat}
        messages={messages}
      />

      <section className="flex min-w-0 flex-1 flex-col">
        <ChatHeader />

        <ChatMessages
          messages={messages}
          loading={loading}
        />

        <MessageInput
          onSendMessage={handleSendMessage}
          loading={loading}
        />
      </section>
    </main>
  );
}
