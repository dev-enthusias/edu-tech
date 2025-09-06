export async function getAllPeriods() {
  const response = await fetch("/api/period");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.periods;
}
