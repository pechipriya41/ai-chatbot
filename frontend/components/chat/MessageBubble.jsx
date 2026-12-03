"use client";

import { useState } from "react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function MessageBubble({
  role,
  content,
  theme = "light",
  messageId,
  rating = null,
  feedback = "",
  onRate,
  onFeedback,
}) {
  const isUser = role === "user";
  const [feedbackOpen, setFeedbackOpen] = useState(false);
  const [feedbackText, setFeedbackText] = useState(feedback || "");
  const [feedbackSaved, setFeedbackSaved] = useState(Boolean(feedback));

  const submitFeedback = async () => {
    if (!feedbackText.trim()) return;
    const saved = await onFeedback?.(messageId, feedbackText.trim());
    if (saved) {
      setFeedbackSaved(true);
      setFeedbackOpen(false);
    }
  };

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div className="max-w-[85%] min-w-0">
        <div
          className={`rounded-2xl px-5 py-4 text-sm leading-7 ${
            isUser
              ? "rounded-br-sm bg-gradient-to-r from-blue-600 to-purple-600 text-white"
              : theme === "dark"
                ? "rounded-bl-sm border border-white/10 bg-[#151a2d] text-gray-200"
                : "rounded-bl-sm border border-gray-200 bg-white text-gray-800 shadow-sm"
          }`}
        >
          {isUser ? (
            <div className="whitespace-pre-wrap break-words">
              {content}
            </div>
          ) : (
            <div
              className={`markdown-content break-words ${
                theme === "dark" ? "text-gray-200" : "text-gray-800"
              }`}
            >
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  h1: ({ children }) => (
                    <h1 className="mb-3 mt-5 text-xl font-bold first:mt-0">
                      {children}
                    </h1>
                  ),
                  h2: ({ children }) => (
                    <h2 className="mb-3 mt-5 text-lg font-bold first:mt-0">
                      {children}
                    </h2>
                  ),
                  h3: ({ children }) => (
                    <h3 className="mb-2 mt-4 text-base font-bold">
                      {children}
                    </h3>
                  ),
                  p: ({ children }) => (
                    <p className="mb-3 last:mb-0">{children}</p>
                  ),
                  ul: ({ children }) => (
                    <ul className="mb-3 ml-5 list-disc space-y-1">
                      {children}
                    </ul>
                  ),
                  ol: ({ children }) => (
                    <ol className="mb-3 ml-5 list-decimal space-y-1">
                      {children}
                    </ol>
                  ),
                  li: ({ children }) => (
                    <li className="pl-1">{children}</li>
                  ),
                  strong: ({ children }) => (
                    <strong className="font-bold">{children}</strong>
                  ),
                  blockquote: ({ children }) => (
                    <blockquote className="my-3 border-l-4 border-purple-500 pl-4 italic opacity-90">
                      {children}
                    </blockquote>
                  ),
                  a: ({ children, href }) => (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500 underline hover:text-purple-500"
                    >
                      {children}
                    </a>
                  ),
                  pre: ({ children }) => (
                    <pre className="my-4 overflow-x-auto rounded-xl border border-gray-700/20 bg-gray-950 p-4 text-xs leading-6 text-gray-100">
                      {children}
                    </pre>
                  ),
                  code: ({ children, className }) => {
                    const isBlock = Boolean(className);

                    return isBlock ? (
                      <code className={className}>{children}</code>
                    ) : (
                      <code
                        className={`rounded px-1.5 py-0.5 font-mono text-xs ${
                          theme === "dark"
                            ? "bg-white/10 text-purple-300"
                            : "bg-purple-50 text-purple-700"
                        }`}
                      >
                        {children}
                      </code>
                    );
                  },
                  table: ({ children }) => (
                    <div className="my-4 overflow-x-auto">
                      <table className="w-full border-collapse text-left text-sm">
                        {children}
                      </table>
                    </div>
                  ),
                  th: ({ children }) => (
                    <th className="border border-gray-400/30 bg-purple-500/10 px-3 py-2 font-semibold">
                      {children}
                    </th>
                  ),
                  td: ({ children }) => (
                    <td className="border border-gray-400/30 px-3 py-2">
                      {children}
                    </td>
                  ),
                  hr: () => (
                    <hr className="my-4 border-gray-400/30" />
                  ),
                }}
              >
                {content || ""}
              </ReactMarkdown>
            </div>
          )}
        </div>

        {!isUser && messageId && (
          <div className="mt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={() => onRate?.(messageId, "like")}
              className={`rounded-lg px-3 py-1.5 text-sm transition ${
                rating === "like"
                  ? "bg-green-500/20 text-green-500"
                  : theme === "dark"
                    ? "text-gray-400 hover:bg-white/10 hover:text-green-400"
                    : "text-gray-500 hover:bg-gray-200 hover:text-green-600"
              }`}
              title="Like this response"
            >
              👍 {rating === "like" ? "Liked" : "Like"}
            </button>

            <button
              type="button"
              onClick={() => onRate?.(messageId, "dislike")}
              className={`rounded-lg px-3 py-1.5 text-sm transition ${
                rating === "dislike"
                  ? "bg-red-500/20 text-red-500"
                  : theme === "dark"
                    ? "text-gray-400 hover:bg-white/10 hover:text-red-400"
                    : "text-gray-500 hover:bg-gray-200 hover:text-red-600"
              }`}
              title="Dislike this response"
            >
              👎 {rating === "dislike" ? "Disliked" : "Dislike"}
            </button>
          </div>
        )}

        {!isUser && messageId && (
          <div className="mt-2">
            <button
              type="button"
              onClick={() => setFeedbackOpen((open) => !open)}
              className={`text-xs underline ${theme === "dark" ? "text-gray-400 hover:text-purple-300" : "text-gray-500 hover:text-purple-700"}`}
            >
              {feedbackSaved ? "Edit written feedback" : "Write feedback"}
            </button>

            {feedbackOpen && (
              <div className={`mt-2 rounded-xl border p-3 ${theme === "dark" ? "border-white/10 bg-[#111629]" : "border-gray-200 bg-white"}`}>
                <textarea
                  value={feedbackText}
                  onChange={(event) => { setFeedbackText(event.target.value); setFeedbackSaved(false); }}
                  maxLength={2000}
                  rows={3}
                  placeholder="Tell us what was helpful or what could be improved..."
                  className={`w-full resize-y rounded-lg border p-2 text-sm outline-none focus:border-purple-500 ${theme === "dark" ? "border-white/10 bg-[#080b18] text-white placeholder:text-gray-500" : "border-gray-200 bg-gray-50 text-gray-900"}`}
                />
                <div className="mt-2 flex items-center justify-between gap-3">
                  <span className={`text-xs ${theme === "dark" ? "text-gray-500" : "text-gray-400"}`}>{feedbackText.length}/2000</span>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setFeedbackOpen(false)} className="rounded-lg px-3 py-1.5 text-xs">Cancel</button>
                    <button type="button" onClick={submitFeedback} disabled={!feedbackText.trim()} className="rounded-lg bg-purple-600 px-3 py-1.5 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">Save feedback</button>
                  </div>
                </div>
              </div>
            )}
            {feedbackSaved && !feedbackOpen && (
              <p className={`mt-1 text-xs ${theme === "dark" ? "text-green-400" : "text-green-600"}`}>Written feedback saved</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
