export async function getAllStudentByDepartment(departmentId: string) {
  const response = await fetch(`/api/student?departmentId=${departmentId}`);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.students;
}
