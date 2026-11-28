
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { loginUser, registerUser } from "../../services/authService";

export default function AuthPage() {
  const router = useRouter();

  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const data = isLogin
        ? await loginUser(email, password)
        : await registerUser(name, email, password);

      // Save authentication details in the browser
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      router.push("/chat");
    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
<main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#111a3a] via-[#0b1024] to-[#24103d] px-5 py-10 text-white">      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#11162a] p-8 shadow-2xl shadow-purple-900/20">

        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold">
            AI <span className="text-purple-400">Chatbot</span>
          </h1>

          <p className="mt-3 text-sm text-gray-400">
            {isLogin
              ? "Welcome back! Sign in to continue."
              : "Create an account to get started."}
          </p>
        </div>

        <div className="mb-7 grid grid-cols-2 rounded-xl bg-[#080b18] p-1">
          <button
            type="button"
            onClick={() => {
              setIsLogin(true);
              setError("");
            }}
            className={`rounded-lg py-3 text-sm font-semibold ${
              isLogin
                ? "bg-gradient-to-r from-blue-600 to-purple-600"
                : "text-gray-400"
            }`}
          >
            Login
          </button>

          <button
            type="button"
            onClick={() => {
              setIsLogin(false);
              setError("");
            }}
            className={`rounded-lg py-3 text-sm font-semibold ${
              !isLogin
                ? "bg-gradient-to-r from-blue-600 to-purple-600"
                : "text-gray-400"
            }`}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">

          {!isLogin && (
            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Full Name
              </label>

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                required
                className="w-full rounded-xl border border-white/10 bg-[#080b18] px-4 py-3 outline-none focus:border-purple-500"
              />
            </div>
          )}

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Email Address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              className="w-full rounded-xl border border-white/10 bg-[#080b18] px-4 py-3 outline-none focus:border-purple-500"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
              minLength={6}
              className="w-full rounded-xl border border-white/10 bg-[#080b18] px-4 py-3 outline-none focus:border-purple-500"
            />
          </div>

          {error && (
            <p className="rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 py-3 font-semibold transition hover:opacity-90 disabled:opacity-50"
          >
            {loading
              ? "Please wait..."
              : isLogin
              ? "Login"
              : "Create Account"}
          </button>

        </form>

        <p className="mt-7 text-center text-sm text-gray-400">
          {isLogin ? "Don't have an account?" : "Already have an account?"}

          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setError("");
            }}
            className="ml-2 font-semibold text-purple-400 hover:text-purple-300"
          >
            {isLogin ? "Register" : "Login"}
          </button>
        </p>

      </div>
    </main>
  );
}
