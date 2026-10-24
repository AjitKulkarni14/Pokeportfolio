type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

let chatHistory: ChatMessage[] = [];

export const sendMessage = async (
  message: string
): Promise<string> => {
  const trimmed = message.trim();

  if (!trimmed) {
    throw new Error("Please enter a message.");
  }

  // Prepare history without modifying it before success.
  const messages: ChatMessage[] = [
    ...chatHistory,
    { role: "user", content: trimmed },
  ].slice(-20);

  const response = await fetch("/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ messages }),
  });

  const text = await response.text();

  let data: { reply?: string; error?: string };

  try {
    data = JSON.parse(text);
  } catch {
    throw new Error(
      `Chat API returned HTTP ${response.status}. Check that /api/chat is deployed.`
    );
  }
  // console.log(data)

  if (!response.ok) {
    throw new Error(
      data.error || `Chatbot request failed (${response.status})`
    );
  }

  if (typeof data.reply !== "string" || !data.reply.trim()) {
    throw new Error("No reply received");
  }

  // Save conversation only after a successful response.
  chatHistory = [
    ...messages,
    { role: "assistant", content: data.reply },
  ].slice(-20);
  // console.log(data.reply)
  return data.reply;
};
