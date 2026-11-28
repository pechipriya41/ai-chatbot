
export default function MessageBubble({ role, content }) {
  const isUser = role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[80%] rounded-2xl px-5 py-3 text-sm leading-7 ${
          isUser
            ? "rounded-br-sm bg-gradient-to-r from-blue-600 to-purple-600 text-white"
            : "rounded-bl-sm border border-white/10 bg-[#151a2d] text-gray-200"
        }`}
      >
        {content}
      </div>
    </div>
  );
}
