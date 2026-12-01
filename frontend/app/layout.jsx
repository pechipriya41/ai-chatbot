import "./globals.css";

export const metadata = {
  title: "AI Chatspace",
  description: "Your personal AI assistant",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-theme="light">
      <body>{children}</body>
    </html>
  );
}