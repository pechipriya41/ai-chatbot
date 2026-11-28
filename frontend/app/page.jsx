
import Link from "next/link";
import Navbar from "../components/layout/Navbar";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#080b18] text-white">
      <Navbar />

      <section className="flex min-h-[80vh] flex-col items-center justify-center px-6 text-center">
        <div className="mb-6 rounded-full border border-purple-500/30 bg-purple-500/10 px-5 py-2 text-sm text-purple-300">
          Your AI-powered assistant
        </div>

        <h1 className="max-w-4xl text-4xl font-bold leading-tight md:text-6xl">
          Welcome to Your
          <span className="block bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            AI Chatbot
          </span>
        </h1>

        <p className="mt-6 max-w-2xl text-base leading-8 text-gray-400 md:text-lg">
          Ask questions, explore ideas and get intelligent responses
          through an easy-to-use AI chat experience.
        </p>

        <Link
          href="/chat"
          className="mt-10 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-4 font-semibold shadow-lg shadow-purple-500/20 transition hover:scale-105"
        >
          Start Chatting →
        </Link>
      </section>

      <footer className="border-t border-white/10 py-6 text-center text-sm text-gray-500">
        AI Chatbot · Powered by OpenRouter
      </footer>
    </main>
  );
}
