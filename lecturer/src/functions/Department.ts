export async function getAllDepartments() {
  const response = await fetch("/api/department");
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return data.departments;
}

export async function getDepartmentStats(departmentId: string) {
  const response = await fetch(
    `/api/department/stats?departmentId=${departmentId}`,
  );
  const data = await response.json();
  if (!response.ok) throw new Error(data.message);
  return {
    message: data.message,
    countCourses: data.countCourses,
    countStudents: data.countStudents,
    countLecturers: data.countLecturers,
    department: data.department,
  };
}
