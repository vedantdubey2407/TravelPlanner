import ChatAssistant from "@/app/components/ChatAssistant";
export default function AssistantPage() {
  return (
    <main className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <div className="container mx-auto py-10 px-4">
        <h1 className="text-3xl font-bold text-center mb-6">
          Your AI Travel Companion 🤖
        </h1>
        <ChatAssistant />
      </div>
    </main>
  );
}
