export async function getAllDepartments() {
  const response = await fetch("/api/department");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.departments;
}

export async function getOneDepartment(departmentId: string) {
  const response = await fetch(`/api/department?departmentId=${departmentId}`);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.department;
}
