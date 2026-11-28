
import MessageBubble from "./MessageBubble";

export default function ChatMessages({ messages = [], loading = false }) {
  return (
    <div className="flex-1 overflow-y-auto p-8">
      <div className="mx-auto max-w-3xl space-y-6">

        {messages.length === 0 && (
          <div className="flex min-h-[60vh] flex-col items-center justify-center text-center text-white">
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-blue-500 to-purple-600 text-3xl">
              ✦
            </div>

            <h2 className="text-3xl font-bold">
              How can I help you today?
            </h2>

            <p className="mt-3 text-gray-400">
              Start a conversation and explore the power of AI.
            </p>
          </div>
        )}

        {messages.map((message, index) => (
          <MessageBubble
            key={index}
            role={message.role}
            content={message.content}
          />
        ))}

        {loading && (
          <div className="text-sm text-purple-300">
            AI is thinking...
          </div>
        )}

      </div>
    </div>
  );
}
