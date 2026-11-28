
const API_URL = "http://localhost:5000/api";

export async function sendMessageToAI(message) {
  try {
    const response = await fetch(`${API_URL}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to get AI response");
    }

    return data.aiResponse;

  } catch (error) {
    console.error("Chat Service Error:", error);
    throw error;
  }
}
