
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { io } from "socket.io-client";

import Sidebar from "../../components/chat/Sidebar";
import ChatHeader from "../../components/chat/ChatHeader";
import ChatMessages from "../../components/chat/ChatMessages";
import MessageInput from "../../components/chat/MessageInput";

import {
  createSession,
  getSessions,
  getSessionMessages,
  sendMessageToAI,
} from "../../services/chatService";

export default function ChatPage() {
  const router = useRouter();
  const initialized = useRef(false);
  const socketRef = useRef(null);

  const [token, setToken] = useState("");
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Load saved conversations
  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    const initializeChat = async () => {
      try {
        const savedToken = localStorage.getItem("token");

        if (!savedToken) {
          router.push("/auth");
          return;
        }

        setToken(savedToken);

        let savedSessions = await getSessions(savedToken);

        if (savedSessions.length === 0) {
          const newSession = await createSession(savedToken);
          savedSessions = [newSession];
        }

        setSessions(savedSessions);

        const currentSession = savedSessions[0];
        setActiveSessionId(currentSession._id);

        const previousMessages = await getSessionMessages(
          savedToken,
          currentSession._id
        );

        setMessages(previousMessages);
      } catch (err) {
        console.error("Chat Initialization Error:", err);
        setError(err.message || "Unable to load conversations");
      }
    };

    initializeChat();
  }, [router]);

  // Connect to Socket.io
  useEffect(() => {
    if (!token) return;

    const socket = io("http://localhost:5000", {
      auth: { token },
    });

    socketRef.current = socket;

    socket.on("connect", () => {
      console.log("Socket.io connected successfully:", socket.id);

      if (activeSessionId) {
        socket.emit("join_session", activeSessionId, (response) => {
          console.log("Join session response:", response);
        });
      }
    });

    // Receive messages from other connected clients
    socket.on("new_message", (data) => {
      console.log("Real-time message received:", data);

      if (data.sessionId !== activeSessionId) return;

      setMessages((previous) => {
        const alreadyExists = previous.some(
          (msg) =>
            String(msg._id) === String(data.userMessage._id) ||
            String(msg._id) === String(data.assistantMessage._id)
        );

        if (alreadyExists) return previous;

        return [
          ...previous,
          data.userMessage,
          data.assistantMessage,
        ];
      });
    });

    socket.on("connect_error", (err) => {
      console.error("Socket.io connection error:", err.message);
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
      console.log("Socket.io disconnected");
    };
  }, [token, activeSessionId]);

  // Join the selected conversation
  useEffect(() => {
    const socket = socketRef.current;

    if (!socket || !socket.connected || !activeSessionId) return;

    socket.emit("join_session", activeSessionId, (response) => {
      console.log("Join session response:", response);
    });
  }, [activeSessionId, token]);

  // Create a new conversation
  const handleNewChat = async () => {
    try {
      setError("");

      const newSession = await createSession(token);

      setSessions((previous) => [newSession, ...previous]);
      setActiveSessionId(newSession._id);
      setMessages([]);
    } catch (err) {
      setError(err.message || "Could not create a new conversation");
    }
  };

  // Open an existing conversation
  const handleSelectSession = async (sessionId) => {
    try {
      setError("");
      setActiveSessionId(sessionId);

      const previousMessages = await getSessionMessages(token, sessionId);
      setMessages(previousMessages);
    } catch (err) {
      setError(err.message || "Could not load conversation");
    }
  };

  // Send a message to AI
  const handleSendMessage = async (message) => {
    if (!message.trim() || loading || !activeSessionId || !token) return;

    setError("");

    setMessages((previous) => [
      ...previous,
      { role: "user", content: message },
    ]);

    setLoading(true);

    try {
      const result = await sendMessageToAI(
        message,
        token,
        activeSessionId
      );

      // Prevent duplicate AI messages if Socket.io already delivered them
      setMessages((previous) => {
        const alreadyExists = previous.some(
          (msg) =>
            String(msg._id) === String(result.assistantMessage._id)
        );

        if (alreadyExists) return previous;

        return [...previous, result.assistantMessage];
      });

      const updatedSessions = await getSessions(token);
      setSessions(updatedSessions);
    } catch (err) {
      console.error("Send Message Error:", err);

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: "Sorry, something went wrong. Please try again.",
        },
      ]);

      setError(err.message || "Failed to send message");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex h-screen overflow-hidden bg-[#080b18] text-white">
      <Sidebar
        onNewChat={handleNewChat}
        messages={messages}
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={handleSelectSession}
      />

      <section className="flex min-w-0 flex-1 flex-col">
        <ChatHeader />

        {error && (
          <p className="bg-red-500/10 px-5 py-2 text-sm text-red-400">
            {error}
          </p>
        )}

        <ChatMessages messages={messages} loading={loading} />

        <MessageInput
          onSendMessage={handleSendMessage}
          loading={loading}
        />
      </section>
    </main>
  );
}
