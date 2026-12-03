
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const categoryNames = {
  code: "Code Assistant",
  cooking: "Cooking Assistant",
  business: "Business & Startup",
  finance: "Personal Finance",
};

export default function Sidebar({
  onNewChat,
  sessions = [],
  activeSessionId,
  onSelectSession,
  theme = "dark",
  category = "code",
  assistantName = "AI Chatspace",
}) {
  const router = useRouter();
  const isDark = theme === "dark";

  const [loggedInUser, setLoggedInUser] = useState(null);

  // Load logged-in user's details
  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");

      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);

        // Support different possible user object structures
        const userDetails =
          parsedUser.user ||
          parsedUser.data?.user ||
          parsedUser.data ||
          parsedUser;

        setLoggedInUser(userDetails);
      }
    } catch (error) {
      console.error("Could not load user details:", error);
    }
  }, []);

  const userName =
    loggedInUser?.name ||
    loggedInUser?.fullName ||
    loggedInUser?.username ||
    loggedInUser?.preferredName ||
    "User";

  const userEmail =
    loggedInUser?.email ||
    loggedInUser?.mail ||
    "Logged-in account";

  const userInitial = userName.charAt(0).toUpperCase();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/auth");
    router.refresh();
  };

  return (
    <aside
      className={`flex h-full w-72 shrink-0 flex-col border-r p-4 transition-colors duration-300 ${
        isDark
          ? "border-white/10 bg-[#0d1020] text-white"
          : "border-gray-200 bg-white text-gray-900"
      }`}
    >
      {/* Brand */}
      <button
        type="button"
        onClick={() => router.push("/")}
        className="mb-2 text-left text-xl font-bold text-purple-500"
      >
        {assistantName}
      </button>

      <p className="mb-5 text-xs text-gray-500">
        Your intelligent AI assistant
      </p>

      {/* New Chat */}
      <button
        type="button"
        onClick={onNewChat}
        className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 p-3 text-sm font-semibold text-white transition hover:opacity-90"
      >
        <span className="text-xl">+</span>
        New Chat
      </button>

      {/* Selected Category */}
      <div
        className={`mt-5 rounded-xl border p-3 ${
          isDark
            ? "border-purple-500/20 bg-purple-500/10"
            : "border-purple-200 bg-purple-50"
        }`}
      >
        <p className="text-xs text-gray-500">
          CURRENT ASSISTANT
        </p>

        <p className="mt-1 text-sm font-semibold text-purple-500">
          {categoryNames[category] || "AI Assistant"}
        </p>

        <button
          type="button"
          onClick={() => router.push("/categories")}
          className={`mt-2 text-xs underline ${
            isDark ? "text-gray-400" : "text-gray-600"
          }`}
        >
          Change assistant
        </button>
      </div>

      {/* Chat History */}
      <div className="mt-7 min-h-0 flex-1 overflow-y-auto">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-gray-500">
          Chat History
        </h3>

        {sessions.length > 0 ? (
          <div className="space-y-2">
            {sessions.map((session) => {
              const isActive =
                String(activeSessionId) === String(session._id);

              return (
                <button
                  key={session._id}
                  type="button"
                  onClick={() => onSelectSession(session._id)}
                  title={session.title || "New Chat"}
                  className={`w-full truncate rounded-lg px-3 py-3 text-left text-sm transition ${
                    isDark
                      ? isActive
                        ? "bg-purple-500/20 text-purple-300"
                        : "text-gray-300 hover:bg-white/10"
                      : isActive
                        ? "bg-purple-100 text-purple-700"
                        : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  <span className="mr-2">💬</span>
                  {session.title || "New Chat"}
                </button>
              );
            })}
          </div>
        ) : (
          <p className="text-sm text-gray-500">
            No conversations yet
          </p>
        )}
      </div>

      {/* Footer */}
      <div
        className={`mt-4 border-t pt-4 ${
          isDark ? "border-white/10" : "border-gray-200"
        }`}
      >
        <p className="text-sm font-semibold text-purple-500">
          {assistantName}
        </p>

        <p className="mt-1 text-xs text-gray-500">
          Ready to help you
        </p>

        {/* Logged-in User Details */}
        <div
          className={`mt-4 flex items-center gap-3 rounded-xl border p-3 ${
            isDark
              ? "border-white/10 bg-white/5"
              : "border-gray-200 bg-gray-50"
          }`}
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-purple-600 text-lg font-bold text-white">
            {userInitial}
          </div>

          <div className="min-w-0 flex-1">
            <p
              className={`truncate text-sm font-semibold ${
                isDark ? "text-white" : "text-gray-900"
              }`}
              title={userName}
            >
              {userName}
            </p>

            <p
              className={`truncate text-xs ${
                isDark ? "text-gray-400" : "text-gray-500"
              }`}
              title={userEmail}
            >
              {userEmail}
            </p>
          </div>
        </div>

        {/* Logout */}
        <button
          type="button"
          onClick={handleLogout}
          className="mt-3 w-full rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-sm font-semibold text-red-500 transition hover:bg-red-500/20"
        >
          Logout
        </button>
      </div>
    </aside>
  );
}
