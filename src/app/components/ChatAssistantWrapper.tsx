"use client";

import { useSession } from "next-auth/react";
import ChatAssistant from "./ChatAssistant";

export default function ChatAssistantWrapper() {
  const { data: session } = useSession();

  // ✅ Only show when logged in
  if (!session) return null;

  return <ChatAssistant />;
}
