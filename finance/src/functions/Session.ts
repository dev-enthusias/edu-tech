export async function getAllSessions() {
  const response = await fetch("/api/session");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.sessions;
}
