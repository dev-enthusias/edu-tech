export async function getAllElectives() {
  const response = await fetch("/api/elective");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.electives;
}
