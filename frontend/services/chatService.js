
import API_BASE_URL from "./apiConfig";

const API_URL = `${API_BASE_URL}/api`;

const CONNECTION_ERROR =
  "Unable to connect to the server. Please try again in a moment.";

// Common API request handler
async function apiRequest(
  url,
  options = {},
  fallbackMessage = "Something went wrong. Please try again."
) {
  let response;

  try {
    response = await fetch(url, options);
  } catch (error) {
    console.error("API Connection Error:", error);
    throw new Error(CONNECTION_ERROR);
  }

  let data;

  try {
    data = await response.json();
  } catch (error) {
    console.error("API Response Error:", error);
    throw new Error(
      response.ok
        ? "The server returned an invalid response. Please try again."
        : fallbackMessage
    );
  }

  if (!response.ok) {
    throw new Error(data.message || fallbackMessage);
  }

  return data;
}

// Create a new conversation with selected category
export async function createSession(token, category = "code") {
  const data = await apiRequest(
    `${API_URL}/sessions`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ category }),
    },
    "Failed to create conversation"
  );

  return data.session;
}

// Get all previous conversations
export async function getSessions(token) {
  const data = await apiRequest(
    `${API_URL}/sessions`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
    "Failed to fetch conversations"
  );

  return data.sessions;
}

// Get messages from a selected conversation
export async function getSessionMessages(token, sessionId) {
  const data = await apiRequest(
    `${API_URL}/sessions/${sessionId}/messages`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
    "Failed to fetch messages"
  );

  return data.messages;
}

// Send a message to AI
export async function sendMessageToAI(message, token, sessionId) {
  const data = await apiRequest(
    `${API_URL}/chat`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ message, sessionId }),
    },
    "Failed to get AI response"
  );

  return data;
}