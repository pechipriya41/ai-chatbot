
export default function ChatHeader() {
  return (
    <header className="flex h-20 items-center justify-between border-b border-white/10 px-8 text-white">
      <div>
        <h2 className="text-lg font-semibold">
          New Conversation
        </h2>

        <p className="mt-1 text-xs text-gray-400">
          Powered by OpenRouter AI
        </p>
      </div>

      <div className="rounded-full border border-purple-500/30 bg-purple-500/10 px-4 py-2 text-xs text-purple-300">
        ● AI Online
      </div>
    </header>
  );
}