"use client";
import API_BASE_URL from "../../services/apiConfig";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { io } from "socket.io-client";

import Sidebar from "../../components/chat/Sidebar";
import ChatMessages from "../../components/chat/ChatMessages";
import MessageInput from "../../components/chat/MessageInput";

import {
  createSession,
  getSessions,
  getSessionMessages,
  sendMessageToAI,
} from "../../services/chatService";

const categoryNames = {
  code: "Code Assistant",
  cooking: "Cooking Assistant",
  business: "Business & Startup Assistant",
  finance: "Personal Finance Assistant",
};

const validCategories = ["code", "cooking", "business", "finance"];

export default function ChatPage() {
  const router = useRouter();

  const initialized = useRef(false);
  const socketRef = useRef(null);
  const activeSessionRef = useRef(null);

  const [token, setToken] = useState("");
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [activeCategory, setActiveCategory] = useState("code");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pageReady, setPageReady] = useState(false);
  const [error, setError] = useState("");
  const [greetingName, setGreetingName] = useState("there");
  const [assistantName, setAssistantName] = useState("AI Chatspace");
  const [assistantNameDraft, setAssistantNameDraft] = useState("AI Chatspace");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [theme, setTheme] = useState("light");

  useEffect(() => {
    activeSessionRef.current = activeSessionId;
  }, [activeSessionId]);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Initialize the page with a fresh chat.
  // A previous conversation opens only when selected from Chat History.
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    const initializeChat = async () => {
      try {
        const savedToken = localStorage.getItem("token");

        if (!savedToken) {
          router.replace("/auth");
          return;
        }

        setToken(savedToken);

        const params = new URLSearchParams(window.location.search);
        const requestedCategory = params.get("category");

        const selectedCategory = validCategories.includes(requestedCategory)
          ? requestedCategory
          : "code";

        setActiveCategory(selectedCategory);

        // Load the user's saved name and theme.
        try {
          const response = await fetch(
            `${API_BASE_URL}/api/users/preferences`,
            {
              headers: {
                Authorization: `Bearer ${savedToken}`,
              },
            }
          );

          const data = await response.json();

          if (response.ok && data.user) {
            setGreetingName(
              data.user.preferredName || data.user.name || "there"
            );

            setTheme(data.user.theme === "dark" ? "dark" : "light");
            const savedAssistantName = data.user.assistantName || "AI Chatspace";
            setAssistantName(savedAssistantName);
            setAssistantNameDraft(savedAssistantName);
          }
        } catch (preferenceError) {
          console.error("Preference Loading Error:", preferenceError);
        }

        // Load history, but never automatically open an old conversation.
        const allSessions = await getSessions(savedToken);

        const categorySessions = allSessions.filter(
          (session) =>
            (session.category || "code") === selectedCategory
        );

        setSessions(categorySessions);

        // Always start with an empty chat on page initialization.
        activeSessionRef.current = null;
        setActiveSessionId(null);
        setMessages([]);

        router.replace(`/chat?category=${selectedCategory}`);
      } catch (err) {
        console.error("Chat Initialization Error:", err);
        setError(err.message || "Unable to load conversations");
      } finally {
        setPageReady(true);
      }
    };

    initializeChat();
  }, [router]);

  // Socket.IO connection.
  useEffect(() => {
    if (!token) return;

    const socket = 	io(API_BASE_URL, {
      auth: { token },
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("Socket connected:", socket.id);

      if (activeSessionRef.current) {
        socket.emit("join_session", activeSessionRef.current);
      }
    });

    socket.on("new_message", (data) => {
      if (
        String(data.sessionId) !== String(activeSessionRef.current)
      ) {
        return;
      }

      setMessages((previous) => {
        const updated = [...previous];

        const userIndex = updated.findIndex(
          (msg) =>
            msg._id &&
            String(msg._id) === String(data.userMessage._id)
        );

        if (userIndex !== -1) {
          updated[userIndex] = data.userMessage;
        } else {
          updated.push(data.userMessage);
        }

        const assistantExists = updated.some(
          (msg) =>
            msg._id &&
            String(msg._id) === String(data.assistantMessage._id)
        );

        if (!assistantExists) {
          updated.push(data.assistantMessage);
        }

        return updated;
      });
    });

    socket.on("connect_error", (err) => {
      console.error("Socket connection error:", err.message);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token]);

  // Join the selected conversation when a session exists.
  useEffect(() => {
    const socket = socketRef.current;

    if (!socket || !socket.connected || !activeSessionId) return;

    socket.emit("join_session", activeSessionId);
  }, [activeSessionId, token]);

  // Start a fresh chat without creating a database session.
  const handleNewChat = () => {
    if (loading) return;

    setError("");
    activeSessionRef.current = null;
    setActiveSessionId(null);
    setMessages([]);

    router.replace(`/chat?category=${activeCategory}`);
  };

  // Change and save the user's theme preference.
  const handleThemeChange = async () => {
    const previousTheme = theme;
    const newTheme = theme === "dark" ? "light" : "dark";

    setTheme(newTheme);
    setError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/users/preferences`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ theme: newTheme }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save theme");
      }
    } catch (err) {
      setTheme(previousTheme);
      setError(err.message || "Could not save theme");
    }
  };

  // Save the user's custom chatbot name to MongoDB.
  const handleSaveAssistantName = async () => {
    const cleanName = assistantNameDraft.trim();
    if (!cleanName || cleanName.length > 40) {
      setError("Chatbot name must be between 1 and 40 characters.");
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/users/preferences`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ assistantName: cleanName }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to save chatbot name");
      setAssistantName(data.user.assistantName || cleanName);
      setAssistantNameDraft(data.user.assistantName || cleanName);
      setSettingsOpen(false);
      setError("");
    } catch (err) {
      setError(err.message || "Could not save chatbot name");
    }
  };

  // Save written feedback for an AI response.
  const handleMessageFeedback = async (messageId, feedback) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/chat/${messageId}/feedback`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ feedback }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Could not save feedback");
      setMessages((previous) => previous.map((message) =>
        String(message._id) === String(messageId)
          ? { ...message, feedback: data.feedbackMessage.feedback }
          : message
      ));
      return true;
    } catch (err) {
      setError(err.message || "Could not save feedback");
      return false;
    }
  };

  // Rate an AI response.
  const handleRateMessage = async (messageId, rating) => {
    try {
      setError("");

      const response = await fetch(
        `${API_BASE_URL}/api/chat/${messageId}/rating`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ rating }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Could not save rating");
      }

      setMessages((previous) =>
        previous.map((message) =>
          String(message._id) === String(messageId)
            ? {
                ...message,
                rating: data.ratedMessage.rating,
              }
            : message
        )
      );
    } catch (err) {
      console.error("Rating Error:", err);
      setError(err.message || "Could not save rating");
    }
  };

  // Open a previous conversation selected from Chat History.
  // This works without automatically restoring it after a browser refresh.
  const handleSelectSession = async (sessionId) => {
    try {
      setError("");

      const selectedSession = sessions.find(
        (session) => String(session._id) === String(sessionId)
      );

      if (!selectedSession) {
        throw new Error("Conversation not found in this category");
      }

      activeSessionRef.current = sessionId;
      setActiveSessionId(sessionId);
      setMessages([]);

      router.replace(
        `/chat?category=${activeCategory}&sessionId=${sessionId}`
      );

      const previousMessages = await getSessionMessages(token, sessionId);

      if (String(activeSessionRef.current) === String(sessionId)) {
        setMessages(previousMessages);
      }
    } catch (err) {
      setError(err.message || "Could not load conversation");
    }
  };

  // Send a message. Create a session only when the first message is sent.
  const handleSendMessage = async (message) => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || loading || !token) {
      return;
    }

    setError("");
    setLoading(true);

    const temporaryId = `temp-${Date.now()}`;

    setMessages((previous) => [
      ...previous,
      {
        _id: temporaryId,
        role: "user",
        content: trimmedMessage,
      },
    ]);

    let sessionId = activeSessionRef.current;

    try {
      // Create a session only when the first message is submitted.
      if (!sessionId) {
        const newSession = await createSession(token, activeCategory);

        sessionId = newSession._id;

        activeSessionRef.current = sessionId;
        setActiveSessionId(sessionId);

        router.replace(
          `/chat?category=${activeCategory}&sessionId=${sessionId}`
        );
      }

      const result = await sendMessageToAI(
        trimmedMessage,
        token,
        sessionId
      );

      setMessages((previous) => {
        const updated = [...previous];

        const temporaryIndex = updated.findIndex(
          (msg) => msg._id === temporaryId
        );

        const savedUserIndex = updated.findIndex(
          (msg) =>
            msg._id &&
            String(msg._id) === String(result.userMessage._id)
        );

        if (temporaryIndex !== -1) {
          if (
            savedUserIndex !== -1 &&
            savedUserIndex !== temporaryIndex
          ) {
            updated.splice(temporaryIndex, 1);
          } else {
            updated[temporaryIndex] = result.userMessage;
          }
        } else if (savedUserIndex === -1) {
          updated.push(result.userMessage);
        }

        const assistantExists = updated.some(
          (msg) =>
            msg._id &&
            String(msg._id) === String(result.assistantMessage._id)
        );

        if (!assistantExists) {
          updated.push(result.assistantMessage);
        }

        return updated;
      });

      // Refresh history after a successful message.
      const updatedSessions = await getSessions(token);

      setSessions(
        updatedSessions.filter(
          (session) =>
            (session.category || "code") === activeCategory
        )
      );
    } catch (err) {
      console.error("Send Message Error:", err);

      if (sessionId) {
        try {
          const savedMessages = await getSessionMessages(token, sessionId);

          if (
            String(activeSessionRef.current) === String(sessionId) &&
            savedMessages.length > 0
          ) {
            setMessages(savedMessages);
          } else if (savedMessages.length === 0) {
            setMessages((previous) =>
              previous.map((msg) =>
                msg._id === temporaryId
                  ? {
                      ...msg,
                      content: `${msg.content} (Not sent)`,
                    }
                  : msg
              )
            );
          }

          const updatedSessions = await getSessions(token);

          setSessions(
            updatedSessions.filter(
              (session) =>
                (session.category || "code") === activeCategory
            )
          );
        } catch (refreshError) {
          console.error("Conversation Refresh Error:", refreshError);

          setMessages((previous) =>
            previous.map((msg) =>
              msg._id === temporaryId
                ? {
                    ...msg,
                    content: `${msg.content} (Not sent)`,
                  }
                : msg
            )
          );
        }
      } else {
        setMessages((previous) =>
          previous.map((msg) =>
            msg._id === temporaryId
              ? {
                  ...msg,
                  content: `${msg.content} (Not sent)`,
                }
              : msg
          )
        );
      }

      setError(err.message || "Failed to send message");
    } finally {
      setLoading(false);
    }
  };

  // Wait until saved preferences are loaded.
  if (!pageReady) {
    return (
      <main className="flex h-screen items-center justify-center bg-white text-gray-700">
        <p className="text-sm">Loading your conversations...</p>
      </main>
    );
  }

  return (
    <main
      className={`flex h-screen overflow-hidden ${
        theme === "dark"
          ? "bg-[#080b18] text-white"
          : "bg-gray-100 text-gray-900"
      }`}
    >
      <Sidebar
        onNewChat={handleNewChat}
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={handleSelectSession}
        theme={theme}
        category={activeCategory}
        assistantName={assistantName}
      />

      <section className="flex min-w-0 flex-1 flex-col">
        {/* Chat toolbar */}
        <div
          className={`flex items-center justify-between border-b px-5 py-4 ${
            theme === "dark"
              ? "border-white/10"
              : "border-gray-200"
          }`}
        >
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => router.push("/categories")}
              className={`rounded-lg border px-3 py-2 text-sm transition ${
                theme === "dark"
                  ? "border-white/15 hover:bg-white/10"
                  : "border-gray-300 bg-white hover:bg-gray-50"
              }`}
            >
              ← Back
            </button>

            <h2 className="text-lg font-semibold">
              {categoryNames[activeCategory]}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleThemeChange}
              className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
                theme === "dark"
                  ? "bg-yellow-400/10 text-yellow-300 hover:bg-yellow-400/20"
                  : "bg-purple-100 text-purple-700 hover:bg-purple-200"
              }`}
            >
              {theme === "dark" ? "☀️ Light Mode" : "🌙 Dark Mode"}
            </button>

            <button
              type="button"
              onClick={() => {
                setAssistantNameDraft(assistantName);
                setSettingsOpen((open) => !open);
              }}
              className={`rounded-lg border px-3 py-2 text-sm transition ${
                theme === "dark"
                  ? "border-white/15 hover:bg-white/10"
                  : "border-gray-300 bg-white hover:bg-gray-50"
              }`}
            >
              ⚙ Settings
            </button>
          </div>
        </div>

        {settingsOpen && (
          <div
            className={`border-b px-5 py-4 ${
              theme === "dark"
                ? "border-white/10 bg-[#101528]"
                : "border-gray-200 bg-white"
            }`}
          >
            <div className="mx-auto flex max-w-3xl flex-wrap items-end gap-3">
              <label className="min-w-[220px] flex-1 text-sm font-medium">
                Custom chatbot name
                <input
                  value={assistantNameDraft}
                  onChange={(event) => setAssistantNameDraft(event.target.value)}
                  maxLength={40}
                  placeholder="Enter chatbot name"
                  className={`mt-1 w-full rounded-lg border px-3 py-2 outline-none focus:border-purple-500 ${
                    theme === "dark"
                      ? "border-white/15 bg-[#080b18] text-white"
                      : "border-gray-300 bg-white text-gray-900"
                  }`}
                />
              </label>

              <button
                type="button"
                onClick={handleSaveAssistantName}
                className="rounded-lg bg-purple-600 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-700"
              >
                Save name
              </button>

              <button
                type="button"
                onClick={() => setSettingsOpen(false)}
                className={`rounded-lg px-3 py-2 text-sm ${
                  theme === "dark"
                    ? "text-gray-300 hover:bg-white/10"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                Cancel
              </button>
            </div>

            <p
              className={`mx-auto mt-2 max-w-3xl text-xs ${
                theme === "dark" ? "text-gray-500" : "text-gray-500"
              }`}
            >
              Name is saved to your account and will appear when you return.
            </p>
          </div>
        )}

        {error && (
          <p className="bg-red-500/10 px-5 py-2 text-sm text-red-500">
            {error}
          </p>
        )}

        <ChatMessages
          messages={messages}
          loading={loading}
          theme={theme}
          onRate={handleRateMessage}
          onFeedback={handleMessageFeedback}
          greetingName={greetingName}
          categoryName={categoryNames[activeCategory]}
          assistantName={assistantName}
        />

        <MessageInput
          onSendMessage={handleSendMessage}
          loading={loading}
          theme={theme}
        />
      </section>
    </main>
  );
}