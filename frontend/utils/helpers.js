
export function formatMessageTime(date) {
  return new Date(date).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function generateChatTitle(message) {
  const title = message.trim();

  return title.length > 30
    ? `${title.substring(0, 30)}...`
    : title || "New Chat";
}
