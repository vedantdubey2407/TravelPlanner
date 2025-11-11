import "./globals.css";
import Navbar from "./components/Navbar";
import { Footer } from "./components/Footer";
import ChatAssistant from "./components/ChatAssistant";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "next-themes";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Tourism Platform",
  description: "AI-driven tourism recommendation platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${inter.className} bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-gray-100 transition-colors duration-300 flex flex-col min-h-screen`}
      >
        {/* ✅ Theme Provider wraps client components */}
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <Navbar />
          <main className="grow pt-20">{children}</main>
          <ChatAssistant />
          <Footer />
        </ThemeProvider>
      </body>
    </html>
  );
}
