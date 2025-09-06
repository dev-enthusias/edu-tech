export async function getAllSubmission() {
  const response = await fetch("/api/assessment/submission");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.submissions;
}
