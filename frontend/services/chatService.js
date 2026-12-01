
const API_URL = "http://localhost:5000/api";

// Create a new conversation with selected category
export async function createSession(token, category = "code") {
  const response = await fetch(`${API_URL}/sessions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ category }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to create conversation");
  }

  return data.session;
}

// Get all previous conversations
export async function getSessions(token) {
  const response = await fetch(`${API_URL}/sessions`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch conversations");
  }

  return data.sessions;
}

// Get messages from a selected conversation
export async function getSessionMessages(token, sessionId) {
  const response = await fetch(
    `${API_URL}/sessions/${sessionId}/messages`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch messages");
  }

  return data.messages;
}

// Send a message to AI
export async function sendMessageToAI(message, token, sessionId) {
  const response = await fetch(`${API_URL}/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ message, sessionId }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Failed to get AI response");
  }

  return data;
}
