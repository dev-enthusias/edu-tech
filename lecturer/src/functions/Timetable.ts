export async function getTimetable() {
  const response = await fetch("/api/timetable");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.timetables;
}
