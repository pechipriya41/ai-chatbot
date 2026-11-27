
import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Chatbot",
  description: "An AI-powered chatbot application",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
