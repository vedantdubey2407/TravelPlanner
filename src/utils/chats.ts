// src/utils/chat.ts
export interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

export async function getAIResponse(message: string): Promise<string> {
  // Simple mock logic
  if (message.toLowerCase().includes("beach")) {
    return "🏖️ You’ll love Goa! Beaches, parties, and seafood make it perfect for relaxation.";
  } else if (message.toLowerCase().includes("mountain")) {
    return "🏔️ Himachal or Uttarakhand are amazing for mountain getaways and adventure sports!";
  } else if (message.toLowerCase().includes("heritage")) {
    return "🏰 Jaipur and Agra are great for heritage trips — forts, palaces, and history.";
  } else if (message.toLowerCase().includes("budget")) {
    return "💰 You can explore Mysuru or Coorg on a budget under ₹15,000!";
  } else {
    return "🌍 I can help you find destinations, hotels, and trip ideas. Try asking like: 'Suggest me a 3-day mountain trip under 20k.'";
  }
}
