
"use client";

import { useState } from "react";

export default function MessageInput({
  onSendMessage,
  loading = false,
  theme = "dark",
}) {
  const [message, setMessage] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!message.trim() || loading) return;

    onSendMessage(message.trim());
    setMessage("");
  };

  return (
    <footer
      className={`border-t p-6 ${
        theme === "dark" ? "border-white/10" : "border-gray-200"
      }`}
    >
      <form
        onSubmit={handleSubmit}
        className={`mx-auto flex max-w-3xl items-center gap-3 rounded-2xl border p-3 focus-within:border-purple-500/60 ${
          theme === "dark"
            ? "border-white/10 bg-[#151a2d]"
            : "border-gray-200 bg-white shadow-sm"
        }`}
      >
        <input
          type="text"
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder="Message your AI assistant..."
          disabled={loading}
          className={`flex-1 bg-transparent px-3 py-2 text-sm outline-none ${
            theme === "dark"
              ? "text-white placeholder:text-gray-500"
              : "text-gray-900 placeholder:text-gray-400"
          }`}
        />

        <button
          type="submit"
          disabled={!message.trim() || loading}
          className="rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-6 py-3 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-40"
        >
          {loading ? "Sending..." : "Send"}
        </button>
      </form>

      <p className={`mt-3 text-center text-xs ${
        theme === "dark" ? "text-gray-500" : "text-gray-600"
      }`}>
        AI can make mistakes. Please verify important information.
      </p>
    </footer>
  );
}
