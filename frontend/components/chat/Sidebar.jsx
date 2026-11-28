
"use client";

export default function Sidebar({ onNewChat, messages = [] }) {
  return (
    <aside className="flex w-72 flex-col border-r border-white/10 bg-[#0d1020] p-5 text-white">
      <h2 className="text-xl font-bold">AI Chatbot</h2>

      <p className="mt-2 text-xs text-gray-400">
        Your intelligent AI assistant
      </p>

      <button
        onClick={onNewChat}
        className="mt-8 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 p-3 font-semibold hover:opacity-90"
      >
        + New Chat
      </button>

      <div className="mt-8">
        <h3 className="mb-4 text-xs uppercase tracking-wider text-gray-400">
          Chat History
        </h3>

        {messages.length > 0 ? (
          <p className="rounded-lg bg-white/5 p-3 text-sm text-gray-300">
            Current Conversation
          </p>
        ) : (
          <p className="text-sm text-gray-500">
            No conversations yet
          </p>
        )}
      </div>

      <div className="mt-auto border-t border-white/10 pt-5">
        <p className="text-sm font-semibold">AI Assistant</p>
        <p className="mt-1 text-xs text-gray-400">Ready to help you</p>
      </div>
    </aside>
  );
}