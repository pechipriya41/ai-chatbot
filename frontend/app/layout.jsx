
import "./globals.css";

export const metadata = {
  title: "AI Chatbot",
  description: "An AI-powered chatbot application",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
