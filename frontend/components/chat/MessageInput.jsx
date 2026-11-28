
"use client";

import { useState } from "react";

export default function MessageInput({ onSendMessage, loading = false }) {
  const [message, setMessage] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!message.trim() || loading) return;

    onSendMessage(message.trim());
    setMessage("");
  };

  return (
    <footer className="border-t border-white/10 p-6">
      <form
        onSubmit={handleSubmit}
        className="mx-auto flex max-w-3xl items-center gap-3 rounded-2xl border border-white/10 bg-[#151a2d] p-3 focus-within:border-purple-500/60"
      >
        <input
          type="text"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Message your AI assistant..."
          disabled={loading}
          className="flex-1 bg-transparent px-3 py-2 text-sm text-white outline-none placeholder:text-gray-500"
        />

        <button
          type="submit"
          disabled={!message.trim() || loading}
          className="rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-40"
        >
          {loading ? "Sending..." : "Send"}
        </button>
      </form>

      <p className="mt-3 text-center text-xs text-gray-500">
        AI can make mistakes. Please verify important information.
      </p>
    </footer>
  );
}
