export async function getAllCourseMates() {
  const response = await fetch("/api/student");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.students;
}
