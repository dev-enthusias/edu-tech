export async function getAllDepartments() {
  const response = await fetch("/api/department");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.departments;
}
