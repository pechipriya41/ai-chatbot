
export default function ChatHeader({ theme }) {
  return (
    <header
      className={`flex h-20 flex-1 items-center justify-between border-b px-8 ${
        theme === "dark"
          ? "border-white/10 text-white"
          : "border-gray-200 text-gray-900"
      }`}
    >
      <div>
        <h2 className="text-lg font-semibold">
          New Conversation
        </h2>

        <p className={`mt-1 text-xs ${
          theme === "dark" ? "text-gray-400" : "text-gray-600"
        }`}>
          Powered by OpenRouter AI
        </p>
      </div>

      <div className={`rounded-full border px-4 py-2 text-xs ${
        theme === "dark"
          ? "border-purple-500/30 bg-purple-500/10 text-purple-300"
          : "border-purple-200 bg-purple-100 text-purple-700"
      }`}>
        ● AI Online
      </div>
    </header>
  );
}
