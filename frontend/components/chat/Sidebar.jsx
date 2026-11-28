
"use client";

import { useRouter } from "next/navigation";

export default function Sidebar({
  onNewChat,
  sessions = [],
  activeSessionId,
  onSelectSession,
}) {
  const router = useRouter();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    router.push("/auth");
    router.refresh();
  };

  return (
    <aside className="flex w-72 flex-col border-r border-white/10 bg-[#0d1020] p-5 text-white">

      <h2 className="text-xl font-bold">
        AI <span className="text-purple-400">Chatbot</span>
      </h2>

      <p className="mt-2 text-xs text-gray-400">
        Your intelligent AI assistant
      </p>

      <button
        onClick={onNewChat}
        className="mt-8 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 p-3 font-semibold hover:opacity-90"
      >
        + New Chat
      </button>

      <div className="mt-8 flex-1 overflow-y-auto">
        <h3 className="mb-4 text-xs uppercase tracking-wider text-gray-400">
          Chat History
        </h3>

        {sessions.length > 0 ? (
          <div className="space-y-2">
            {sessions.map((session) => (
              <button
                key={session._id}
                onClick={() => onSelectSession(session._id)}
                className={`w-full truncate rounded-lg p-3 text-left text-sm transition ${
                  activeSessionId === session._id
                    ? "bg-purple-500/20 text-purple-300"
                    : "bg-white/5 text-gray-300 hover:bg-white/10"
                }`}
              >
                {session.title || "New Chat"}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500">
            No conversations yet
          </p>
        )}
      </div>

      <div className="mt-auto border-t border-white/10 pt-5">
        <p className="text-sm font-semibold">AI Assistant</p>

        <p className="mt-1 text-xs text-gray-400">
          Ready to help you
        </p>

        <button
          onClick={handleLogout}
          className="mt-5 w-full rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm font-semibold text-red-400 transition hover:bg-red-500/20"
        >
          Logout
        </button>
      </div>

    </aside>
  );
}
