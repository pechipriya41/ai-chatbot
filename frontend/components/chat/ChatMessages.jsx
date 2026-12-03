
import MessageBubble from "./MessageBubble";

export default function ChatMessages({
  messages = [],
  loading = false,
  theme = "dark",
  onRate,
  onFeedback,
  greetingName = "there",
  categoryName,
  assistantName = "AI Chatspace",
}) {
  return (
    <div className="flex-1 overflow-y-auto p-8">
      <div className="mx-auto max-w-3xl space-y-6">
        {messages.length === 0 && (
          <div
            className={`flex min-h-[60vh] flex-col items-center justify-center text-center ${
              theme === "dark" ? "text-white" : "text-gray-900"
            }`}
          >
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-500 to-purple-600 text-3xl">
              ✦
            </div>

            <h2 className="text-3xl font-bold">
              Hi {greetingName}!
            </h2>

            <p className={`mt-3 text-xl font-semibold ${
              theme === "dark" ? "text-white" : "text-gray-900"
            }`}>
              How can I help you today?
            </p>

            <p className={`mt-3 ${
              theme === "dark" ? "text-gray-400" : "text-gray-600"
            }`}>
              Welcome to {assistantName} — your {categoryName || "AI Assistant"}.
              Start a conversation and explore the power of AI.
            </p>
          </div>
        )}

        {messages.map((message, index) => (
          <MessageBubble
            key={message._id || `temporary-message-${index}`}
            role={message.role}
            content={message.content}
            theme={theme}
            messageId={message._id}
            rating={message.rating}
            feedback={message.feedback}
            onRate={onRate}
            onFeedback={onFeedback}
          />
        ))}

        {loading && (
          <div className={`text-sm ${
            theme === "dark" ? "text-purple-300" : "text-purple-700"
          }`}>
            AI is thinking...
          </div>
        )}
      </div>
    </div>
  );
}