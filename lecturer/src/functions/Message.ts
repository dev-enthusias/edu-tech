export async function getConversations() {
  const response = await fetch("/api/message/conversation");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.conversations;
}

export async function getMessages(participantId: string) {
  const response = await fetch(`/api/message?participantId=${participantId}`);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.messages;
}

export async function createMessage(participantId: string, content: string) {
  const response = await fetch("/api/message", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ participantId, content }),
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.message;
}
