import "./globals.css";
import Navbar from "./components/Navbar";
import { Footer } from "./components/Footer";
import ChatAssistantWrapper from "./components/ChatAssistantWrapper"; // ✅ Updated
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { SessionProvider } from "./providers/SessionProvider";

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
        <SessionProvider>
          <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
            <Navbar />
            <main className="grow pt-20">{children}</main>

            {/* ✅ Chat now shows only after login */}
            <ChatAssistantWrapper />

            <Footer />
          </ThemeProvider>
        </SessionProvider>
      </body>
    </html>
  );
}
