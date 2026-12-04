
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
  mobileOpen = false,
  onClose = () => {},
  onThemeChange,
  onSettingsClick,
}) {
  const router = useRouter();
  const isDark = theme === "dark";

  const [loggedInUser, setLoggedInUser] = useState(null);
  const [settingsExpanded, setSettingsExpanded] = useState(false);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user");

      if (storedUser) {
        const parsedUser = JSON.parse(storedUser);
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
      className={`fixed inset-y-0 left-0 z-50 flex h-dvh w-72 shrink-0 flex-col border-r p-4 transition-transform duration-300 md:relative md:z-auto md:h-full md:translate-x-0 ${
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      } ${
        isDark
          ? "border-white/10 bg-[#0d1020] text-white"
          : "border-gray-200 bg-white text-gray-900"
      }`}
    >
      <button
        type="button"
        onClick={() => {
          router.push("/");
          onClose();
        }}
        className="mb-2 text-left text-xl font-bold text-purple-500"
      >
        {assistantName}
      </button>

      <p className="mb-5 text-xs text-gray-500">
        Your intelligent AI assistant
      </p>

      <button
        type="button"
        onClick={() => {
          onNewChat();
          onClose();
        }}
        className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 p-3 text-sm font-semibold text-white transition hover:opacity-90"
      >
        <span className="text-xl">+</span>
        New Chat
      </button>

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
          onClick={() => {
            router.push("/categories");
            onClose();
          }}
          className={`mt-2 text-xs underline ${
            isDark ? "text-gray-400" : "text-gray-600"
          }`}
        >
          Change assistant
        </button>
      </div>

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
                  onClick={() => {
                    onSelectSession(session._id);
                    onClose();
                  }}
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

      {/* Theme and Settings */}
      <div
        className={`mt-4 space-y-2 border-t pt-4 ${
          isDark ? "border-white/10" : "border-gray-200"
        }`}
      >
        <button
          type="button"
          onClick={() => {
            onThemeChange?.();
            onClose();
          }}
          className={`w-full rounded-xl border p-3 text-left text-sm font-semibold transition ${
            isDark
              ? "border-yellow-400/20 bg-yellow-400/10 text-yellow-300 hover:bg-yellow-400/20"
              : "border-purple-200 bg-purple-50 text-purple-700 hover:bg-purple-100"
          }`}
        >
          {isDark ? "☀️  Light Mode" : "🌙  Dark Mode"}
        </button>

        <button
          type="button"
          onClick={() => {
            setSettingsExpanded((open) => !open);
          }}
          className={`flex w-full items-center justify-between rounded-xl border p-3 text-left text-sm font-semibold transition ${
            isDark
              ? "border-white/10 text-gray-200 hover:bg-white/10"
              : "border-gray-200 text-gray-700 hover:bg-gray-100"
          }`}
        >
          <span>⚙️ Settings</span>
          <span>{settingsExpanded ? "▲" : "▼"}</span>
        </button>

        {settingsExpanded && (
          <div
            className={`space-y-3 rounded-xl border p-3 ${
              isDark
                ? "border-white/10 bg-white/5"
                : "border-gray-200 bg-gray-50"
            }`}
          >
            <div className="flex items-center gap-3">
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
                  className="truncate text-xs text-gray-500"
                  title={userEmail}
                >
                  {userEmail}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onSettingsClick?.();
                onClose();
              }}
              className="w-full rounded-lg border border-purple-500/30 bg-purple-500/10 p-2 text-sm font-medium text-purple-500 hover:bg-purple-500/20"
            >
              Edit Chatbot Name
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="w-full rounded-lg border border-red-500/30 bg-red-500/10 p-2 text-sm font-semibold text-red-500 transition hover:bg-red-500/20"
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}