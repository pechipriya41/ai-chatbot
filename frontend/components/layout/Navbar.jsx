
import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="flex items-center justify-between border-b border-white/10 bg-[#0d1020] px-8 py-5">
      <Link
        href="/"
        className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent"
      >
        AI Chatbot
      </Link>

      <div className="flex items-center gap-8 text-sm text-gray-300">
        <Link href="/" className="hover:text-blue-400">
          Home
        </Link>

        <Link href="/chat" className="hover:text-blue-400">
          Chat
        </Link>
      </div>
    </nav>
  );
}
